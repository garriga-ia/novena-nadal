"""Música del vídeo de Nadal: «Santa nit» (F. X. Gruber, 1818, domini públic)
en versió de capsa de música, en Do major i 6/8."""
import sys
import numpy as np
from synth import SR, midi, freq, music_box, pad, add, reverb, write_wav

EIGHTH = 0.21          # segons per corxera -> cada compàs dura 1,26 s
START = 0.5            # silenci inicial

# (nota, durada en corxeres)
MEL = [
    ('G4', 3), ('A4', 1), ('G4', 2), ('E4', 6),
    ('G4', 3), ('A4', 1), ('G4', 2), ('E4', 6),
    ('D5', 4), ('D5', 2), ('B4', 6),
    ('C5', 4), ('C5', 2), ('G4', 6),
    ('A4', 4), ('A4', 2), ('C5', 3), ('B4', 1), ('A4', 2),
    ('G4', 3), ('A4', 1), ('G4', 2), ('E4', 6),
    ('A4', 4), ('A4', 2), ('C5', 3), ('B4', 1), ('A4', 2),
    ('G4', 3), ('A4', 1), ('G4', 2), ('E4', 6),
    ('D5', 4), ('D5', 2), ('F5', 3), ('D5', 1), ('B4', 2),
    ('C5', 6), ('E5', 6),
    ('C5', 3), ('G4', 1), ('E4', 2), ('G4', 3), ('F4', 1), ('D4', 2),
    ('C4', 12),
]
# un acord per compàs (24 compassos)
CHORDS = ['C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'C',
          'F', 'F', 'C', 'C', 'G7', 'G7', 'C', 'C', 'C', 'G7', 'C', 'C']
CHORD_NOTES = {'C': ['C3', 'E3', 'G3'], 'F': ['F3', 'A3', 'C4'],
               'G': ['G2', 'B2', 'D3'], 'G7': ['G2', 'B2', 'F3']}
BASS = {'C': 'C2', 'F': 'F2', 'G': 'G2', 'G7': 'G2'}


def main(out):
    total = sum(d for _, d in MEL)
    assert total == 24 * 6, total
    length = START + total * EIGHTH + 3.0
    buf = np.zeros(int(SR * length))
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
    buf = reverb(buf, 0.3)
    write_wav(out, buf, fade_out=2.0)
    print('durada', round(length, 2), 's')


if __name__ == '__main__':
    main(sys.argv[1])
