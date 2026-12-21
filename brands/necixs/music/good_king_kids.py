"""Bouncy kids' arrangement of "Good King Wenceslas" (Neale, 1853, on "Tempus adest floridum" — public domain).

Playful: xylophone + music box melody, glockenspiel sparkle, harp broken chords, soft strings,
pizzicato bass on every beat, sleigh bells, shaker, bell-tree sweeps.
Lines 1 and 3 ("Good King Wenceslas… Brightly shone the moon…"), 138 BPM, 4/4, ~16.8 s.

Run:  python3 brands/necixs/music/good_king_kids.py
"""
import subprocess
from pathlib import Path

import mido

HERE = Path(__file__).resolve().parent
MID = HERE / "good_king_kids.mid"
RAW = HERE / "good_king_kids_raw.wav"
OUT = HERE / "good_king_kids.wav"
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"

BPM = 138
TPB = 480
BAR = 4
INTRO = 1
DUR = 16.8

D5, E5, Fs5, G5, A5, B5, C6, D6 = 74, 76, 78, 79, 81, 83, 84, 86
MELODY = [
    [(G5, 1), (G5, 1), (G5, 1), (A5, 1)],      # Good King Wen-
    [(G5, 1), (G5, 1), (D5, 2)],               # ces-las looked out
    [(E5, 1), (D5, 1), (E5, 1), (Fs5, 1)],     # on the feast of
    [(G5, 2), (G5, 2)],                        # Ste-phen
    [(D6, 1), (C6, 1), (B5, 1), (A5, 1)],      # Bright-ly shone the
    [(B5, 1), (A5, 1), (G5, 2)],               # moon that night
    [(E5, 1), (D5, 1), (E5, 1), (Fs5, 1)],     # though the frost was
    [(G5, 2), (G5, 2)],                        # cru-el
]
G = (43, 50, [59, 62, 67])
D = (38, 45, [57, 62, 66])
D7 = (38, 45, [57, 60, 66])
Cc = (36, 43, [60, 64, 67])
Em = (40, 47, [59, 64, 67])
HARMONY = [(G, G), (G, D), (Cc, D7), (G, G), (G, D), (G, Em), (Cc, D7), (G, G)]

CH_CEL, CH_BOX, CH_GLOCK, CH_HARP, CH_STR, CH_PIZZ, CH_DRUM = 0, 1, 2, 3, 4, 5, 9
PROGRAMS = {CH_CEL: 13, CH_BOX: 10, CH_GLOCK: 9, CH_HARP: 46, CH_STR: 48, CH_PIZZ: 45}
JINGLE, KICK, SHAKER, BELLTREE, TRIANGLE = 83, 36, 82, 84, 81


def build():
    ev = []

    def note(ch, n, beat, dur, vel):
        t0 = int(round(beat * TPB))
        t1 = max(t0 + 10, int(round((beat + dur) * TPB)) - 8)
        ev.append((t0, mido.Message("note_on", channel=ch, note=n, velocity=min(127, int(vel)))))
        ev.append((t1, mido.Message("note_off", channel=ch, note=n, velocity=0)))

    def harp(ch_def, beat, beats):
        root, fifth, tones = ch_def
        pat = [root, fifth, tones[1], tones[2], tones[1] + 12, tones[2], tones[1], fifth]
        for i in range(int(beats * 2)):
            note(CH_HARP, pat[i % len(pat)], beat + i * .5, .9, 58 if i % 2 == 0 else 46)

    # intro: bell-tree, twinkling arpeggio, harp on C
    note(CH_DRUM, BELLTREE, 0, 2, 72)
    for i, n in enumerate([D5, G5, B5, D6, B5, G5, A5, Fs5]):
        note(CH_CEL, n, i * .5, .5, 58 + (i % 4) * 5)
        note(CH_GLOCK, n + 12, i * .5, .4, 26)
    harp(G, 0, 4)
    for n in G[2]:
        note(CH_STR, n, 0, 4, 30)
    for i in range(8):
        note(CH_DRUM, JINGLE, i * .5, .5, 20 + i * 5)

    for bar, (mel, harm) in enumerate(zip(MELODY, HARMONY)):
        b0 = (INTRO + bar) * BAR
        pos = b0
        for n, d in mel:
            note(CH_CEL, n, pos, d, 94)
            note(CH_BOX, n, pos, d, 70)
            note(CH_GLOCK, n + 12, pos, min(d, .6), 40)
            pos += d
        last = bar == len(MELODY) - 1
        for half, ch in enumerate(harm):
            h0 = b0 + half * 2
            harp(ch, h0, 2)
            note(CH_PIZZ, ch[0], h0, 1, 84)
            note(CH_PIZZ, ch[1], h0 + 1, 1, 66)
            for n in ch[2]:
                note(CH_STR, n, h0, 4 if last else 2, 34)
            if last:
                break
        if last:
            break
        for i in range(8):
            note(CH_DRUM, JINGLE, b0 + i * .5, .5, 48 if i % 2 == 0 else 32)
            note(CH_DRUM, SHAKER, b0 + i * .5, .5, 34 if i % 2 else 26)
        note(CH_DRUM, KICK, b0, .5, 50)
        note(CH_DRUM, KICK, b0 + 2, .5, 42)
        if bar in (3, 6):
            note(CH_DRUM, TRIANGLE, b0 + 3, 1, 56)
        if bar == 4:
            note(CH_DRUM, BELLTREE, b0, 2, 60)

    # "cru-el": final shimmer
    e0 = (INTRO + len(MELODY) - 1) * BAR
    note(CH_DRUM, BELLTREE, e0, 3, 80)
    note(CH_PIZZ, 43, e0, 1, 90)
    for n in (43, 50, 59, 62, 67):
        note(CH_STR, n, e0, 6, 40)
    for i, n in enumerate([D6, G5 + 12, B5 + 12]):
        note(CH_GLOCK, n, e0 + 1 + i * .5, 2, 38)

    mid = mido.MidiFile(ticks_per_beat=TPB)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(BPM)))
    for ch, prog in PROGRAMS.items():
        tr.append(mido.Message("program_change", channel=ch, program=prog))
    for ch, vol, rev, pan in [(CH_CEL, 112, 70, 62), (CH_BOX, 90, 70, 68), (CH_GLOCK, 70, 80, 76),
                              (CH_HARP, 96, 75, 52), (CH_STR, 76, 90, 64), (CH_PIZZ, 92, 35, 58),
                              (CH_DRUM, 80, 50, 64)]:
        for cc, v in ((7, vol), (91, rev), (10, pan)):
            tr.append(mido.Message("control_change", channel=ch, control=cc, value=v))
    t_last = 0
    for t, msg in sorted(ev, key=lambda e: (e[0], e[1].type == "note_on")):
        tr.append(msg.copy(time=t - t_last))
        t_last = t
    mid.save(MID)


def render():
    subprocess.run(["fluidsynth", "-ni", "-g", "0.6", "-r", "48000", "-R", "1", "-C", "1",
                    "-F", str(RAW), SF2, str(MID)], check=True, capture_output=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(RAW), "-t", f"{DUR:.2f}", "-af",
                    "highpass=f=35,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,"
                    f"loudnorm=I=-14:TP=-1.5:LRA=9,afade=t=out:st={DUR - 1.3:.2f}:d=1.3",
                    "-ar", "48000", "-ac", "2", str(OUT)], check=True)
    RAW.unlink()
    print("wrote", OUT)


if __name__ == "__main__":
    build()
    render()
