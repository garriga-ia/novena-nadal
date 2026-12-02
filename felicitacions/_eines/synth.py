"""Sintetitzador senzill: capsa de música + coixí d'acords + reverberació.

Genera WAV a 44,1 kHz a partir d'una llista de notes. Tot és sintetitzat
aquí mateix: no hi ha cap gravació amb drets.
"""
import wave
import numpy as np

SR = 44100
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(name):
    """'G5', 'C#4', 'Bb3' -> número MIDI."""
    n = NOTE[name[0]]
    rest = name[1:]
    if rest.startswith('#'):
        n += 1; rest = rest[1:]
    elif rest.startswith('b'):
        n -= 1; rest = rest[1:]
    return 12 * (int(rest) + 1) + n


def freq(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def music_box(f, dur, vel=1.0):
    """Nota de capsa de música / celesta: atac ràpid i caiguda llarga."""
    n = int(SR * max(dur, 1.6))
    t = np.arange(n) / SR
    env = np.exp(-t * 2.6) * np.minimum(1, t / 0.004)
    s = (np.sin(2 * np.pi * f * t)
         + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
         + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 5)
         + 0.08 * np.sin(2 * np.pi * 4.2 * f * t) * np.exp(-t * 9))
    return vel * env * s


def pad(freqs, dur, vel=1.0):
    """Coixí suau d'acord (sinus lleugerament desafinats)."""
    n = int(SR * (dur + 0.8))
    t = np.arange(n) / SR
    env = np.minimum(1, t / 0.35) * np.where(t < dur, 1.0, np.exp(-(t - dur) * 5))
    s = np.zeros(n)
    for f in freqs:
        for det in (-0.6, 0.6):
            s += np.sin(2 * np.pi * (f + det) * t) + 0.18 * np.sin(2 * np.pi * 2 * (f + det) * t)
    return vel * env * s / (2 * len(freqs))


def bell(f, dur=4.0, vel=1.0):
    """Campana de campanar: parcials inharmònics i caiguda molt llarga."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    parts = [(0.5, 0.9, 0.8), (1.0, 1.0, 1.1), (1.19, 0.55, 1.6), (1.5, 0.45, 1.8),
             (2.0, 0.35, 2.4), (2.51, 0.22, 3.2), (3.0, 0.15, 4.0)]
    s = np.zeros(n)
    for ratio, amp, dec in parts:
        s += amp * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t * dec)
    return vel * s * np.minimum(1, t / 0.003)


def add(buf, sig, at):
    i = int(at * SR)
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[:j - i]


def comb(x, d, g):
    y = x.copy()
    for start in range(d, len(y), d):
        end = min(start + d, len(y))
        y[start:end] += g * y[start - d:end - d]
    return y


def reverb(x, mix=0.25):
    combs = [(1557, .80), (1617, .79), (1491, .81), (1422, .82)]
    wet = sum(comb(x, d, g) for d, g in combs) / len(combs)
    # dos all-pass simples per difuminar
    for d, g in ((225, .5), (556, .5)):
        y = np.zeros_like(wet)
        y[:d] = -g * wet[:d]
        y[d:] = -g * wet[d:] + wet[:-d]
        # aproximació (sense realimentació) suficient per a un fons suau
        wet = y + g * np.concatenate([np.zeros(d), y[:-d]])
    return (1 - mix) * x + mix * wet


def write_wav(path, x, fade_out=1.5):
    n = int(fade_out * SR)
    x = x.copy()
    x[-n:] *= np.linspace(1, 0, n)
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.82
    st = np.stack([x, x], axis=1)
    data = (st * 32767).astype('<i2').tobytes()
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(data)
