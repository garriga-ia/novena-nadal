"""Música de Sant Esteve i d'Any Nou (melodies tradicionals de domini públic).

Ús: python3 musica_esteve_anynou.py esteve sortida.wav
    python3 musica_esteve_anynou.py anynou sortida.wav
"""
import sys
import numpy as np
from synth import SR, midi, freq, music_box, pad, bell, add, reverb, write_wav

CH = {'G': ['G2', 'B2', 'D3'], 'C': ['C3', 'E3', 'G3'], 'D': ['D3', 'F#3', 'A3'], 'D7': ['D3', 'F#3', 'C4'],
      'A7': ['A2', 'C#3', 'G3'], 'Em': ['E3', 'G3', 'B3'], 'Am': ['A2', 'C3', 'E3'], 'B7': ['B2', 'D#3', 'A3']}
ROOT = {'G': 'G2', 'C': 'C2', 'D': 'D2', 'D7': 'D2', 'A7': 'A2', 'Em': 'E2', 'Am': 'A2', 'B7': 'B2'}


def clink(vel=0.5):
    """So de dues copes que brinden."""
    n = int(SR * 2.0); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d)
            for f, a, d in ((2637, 1, 3.0), (3950, .6, 4.0), (5274, .35, 5.5), (6620, .2, 7)))
    return vel * s * np.minimum(1, t / 0.002)


def tick(vel=0.25):
    n = int(SR * 0.06); t = np.arange(n) / SR
    return vel * np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 120)


def play(buf, mel, chords, start, beat, bar_beats, vel=0.55, pickup=0):
    """Melodia (nota, temps) + un acord per compàs. Retorna el moment final."""
    t = start
    for name, d in mel:
        if name != 'R':
            add(buf, music_box(freq(midi(name) + 12), d * beat, vel), t)
        t += d * beat
    bar = bar_beats * beat
    for i, ch in enumerate(chords):
        at = start + pickup * beat + i * bar
        add(buf, pad([freq(midi(n)) for n in CH[ch]], bar, 0.26), at)
        add(buf, music_box(freq(midi(ROOT[ch]) + 12), beat, 0.24), at)          # baix pizzicato
        for k in range(1, bar_beats):
            add(buf, music_box(freq(midi(CH[ch][1]) + 12), beat, 0.08), at + k * beat)
    return t


# --- «We Wish You a Merry Christmas» (tradicional anglesa), Sol major, 3/4
WISH_A = [('D4', 1),
          ('G4', 1), ('G4', .5), ('A4', .5), ('G4', .5), ('F#4', .5), ('E4', 1), ('E4', 1), ('E4', 1),
          ('A4', 1), ('A4', .5), ('B4', .5), ('A4', .5), ('G4', .5), ('F#4', 1), ('D4', 1), ('D4', 1),
          ('B4', 1), ('B4', .5), ('C5', .5), ('B4', .5), ('A4', .5), ('G4', 1), ('E4', 1), ('D4', .5), ('D4', .5),
          ('E4', 1), ('A4', 1), ('F#4', 1), ('G4', 2)]
WISH_A_CH = ['G', 'C', 'A7', 'D', 'B7', 'Em', 'Am', 'G']
WISH_B = [('D4', 1),
          ('G4', 1), ('G4', 1), ('G4', 1), ('F#4', 2), ('F#4', 1), ('G4', 1), ('F#4', 1), ('E4', 1), ('D4', 2),
          ('A4', 1), ('B4', 1), ('A4', 1), ('G4', 1), ('D5', 1), ('D4', 1), ('D4', .5), ('D4', .5),
          ('E4', 1), ('A4', 1), ('F#4', 1), ('G4', 2)]
WISH_B_CH = ['G', 'D', 'C', 'D', 'G', 'C', 'Am', 'G']


def esteve(out):
    beat, start = 0.40, 0.6
    buf = np.zeros(int(SR * 36))
    t = play(buf, WISH_A, WISH_A_CH, start, beat, 3, pickup=1)
    t = play(buf, WISH_B, WISH_B_CH, t, beat, 3, pickup=1)
    t = play(buf, WISH_A, WISH_A_CH, t, beat, 3, pickup=1)
    add(buf, clink(0.45), 20.6)                           # el brindis del vídeo
    buf = reverb(buf, 0.28)
    write_wav(out, buf[:int(SR * 34.5)], fade_out=2.5)
    print('final de la melodia', round(t, 2))


# --- «Auld Lang Syne» (tradicional escocesa), Sol major, 4/4
AULD = [('D4', 1),
        ('G4', 1.5), ('F#4', .5), ('G4', 1), ('B4', 1), ('A4', 1.5), ('G4', .5), ('A4', 1), ('B4', 1),
        ('G4', 1.5), ('G4', .5), ('B4', 1), ('D5', 1), ('E5', 3), ('E5', 1),
        ('D5', 1.5), ('B4', .5), ('B4', 1), ('G4', 1), ('A4', 1.5), ('G4', .5), ('A4', 1), ('B4', 1),
        ('G4', 1.5), ('E4', .5), ('E4', 1), ('D4', 1), ('G4', 4)]
AULD_CH = ['G', 'D', 'G', 'C', 'G', 'D', 'Em', 'G']
STRIKES = [5.0 + i * 1.15 for i in range(12)]          # les dotze campanades


def anynou(out):
    buf = np.zeros(int(SR * 38))
    for s in range(5):                                   # tic-tac abans de les campanades
        add(buf, tick(0.22), 0.4 + s * 0.92)
    for i, s in enumerate(STRIKES):
        add(buf, bell(freq(midi('A3')), 5.0, 0.55), s)
    add(buf, pad([freq(midi(n)) for n in ['G3', 'B3', 'D4']], 2.5, 0.15), 18.8)
    play(buf, AULD, AULD_CH, 19.2, 0.52, 4, vel=0.6, pickup=1)
    buf = reverb(buf, 0.32)
    write_wav(out, buf[:int(SR * 37)], fade_out=3.0)


if __name__ == '__main__':
    {'esteve': esteve, 'anynou': anynou}[sys.argv[1]](sys.argv[2])
