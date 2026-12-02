"""Música del muntatge de Nadal: «Santa nit» (domini públic) en capsa de música,
amb tres campanades quan l'estrella arriba al campanar i cascavells suaus a la casa."""
import sys
import numpy as np
from synth import SR, midi, freq, music_box, pad, bell, add, reverb, write_wav
from musica_nadal import MEL, CHORDS, CHORD_NOTES, BASS

EIGHTH, START, LENGTH = 0.255, 1.0, 41.0
BELLS = [15.0, 16.2, 17.4]
JINGLE = (19.6, 36.5)


def jingle(vel):
    n = int(SR * 0.35); t = np.arange(n) / SR
    rng = np.random.default_rng(int(vel * 1000))
    s = sum(np.sin(2 * np.pi * f * t) for f in rng.uniform(4800, 9200, 7)) / 7
    s += 0.5 * rng.standard_normal(n) * np.exp(-t * 70)
    return vel * s * np.exp(-t * 14)


def main(out):
    buf = np.zeros(int(SR * LENGTH))
    t = START
    for name, d in MEL:
        add(buf, music_box(freq(midi(name) + 12), d * EIGHTH, 0.55), t)
        t += d * EIGHTH
    bar = 6 * EIGHTH
    for i, ch in enumerate(CHORDS):
        at = START + i * bar
        dur = bar * (2 if i == len(CHORDS) - 1 else 1)
        add(buf, pad([freq(midi(n)) for n in CHORD_NOTES[ch]], dur, 0.28), at)
        add(buf, music_box(freq(midi(BASS[ch]) + 12), bar, 0.22), at)
        add(buf, music_box(freq(midi(BASS[ch]) + 19), bar, 0.10), at + 3 * EIGHTH)
    for i, b in enumerate(BELLS):
        add(buf, bell(freq(midi('C4')), 5.0, 0.42), b)
    k = 0
    while True:   # cascavells a cada temps (cada 3 corxeres), molt fluixos
        at = START + k * 3 * EIGHTH; k += 1
        if at > JINGLE[1]: break
        if at >= JINGLE[0]: add(buf, jingle(0.10 if k % 2 else 0.06), at)
    buf = reverb(buf, 0.3)
    write_wav(out, buf, fade_out=2.5)


if __name__ == '__main__':
    main(sys.argv[1])
