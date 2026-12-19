"""Playful kids' arrangement of "Deck the Halls" (traditional Welsh carol — public domain).

Bouncy and bright for a dynamic edit: xylophone + celesta melody, pizzicato bass,
off-beat piano, claps, kick, shaker and sleigh bells, little tom fills and soft crashes
on section starts. Shortened form: line 1, "Don we now…", final line. 150 BPM, 4/4.

Run:  python3 brands/necixs/music/deck_the_halls_kids.py
Out:  brands/necixs/music/deck_the_halls_kids.wav  (~21.8 s)
"""
import subprocess
from pathlib import Path

import mido

HERE = Path(__file__).resolve().parent
MID = HERE / "deck_the_halls_kids.mid"
RAW = HERE / "deck_the_halls_kids_raw.wav"
OUT = HERE / "deck_the_halls_kids.wav"
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"

BPM = 150
TPB = 480
BAR = 4
INTRO = 1

B4, C5, D5, E5, F5, Fs5, G5, A5, B5, C6 = 71, 72, 74, 76, 77, 78, 79, 81, 83, 84
LINE1 = [
    [(G5, 1.5), (F5, .5), (E5, 1), (D5, 1)],                          # Deck the halls with
    [(C5, 1), (D5, 1), (E5, 1), (C5, 1)],                             # boughs of hol-ly
    [(D5, .5), (E5, .5), (F5, .5), (D5, .5), (E5, 1.5), (D5, .5)],    # fa la la la la la
    [(C5, 1), (B4, 1), (C5, 2)],                                      # la la la
]
BRIDGE = [
    [(D5, 1.5), (E5, .5), (F5, 1), (D5, 1)],                          # Don we now our
    [(E5, 1.5), (F5, .5), (G5, 1), (D5, 1)],                          # gay ap-par-el
    [(E5, .5), (Fs5, .5), (G5, 1), (A5, .5), (B5, .5), (C6, 1)],      # fa la la la la la
    [(B5, 1), (A5, 1), (G5, 2)],                                      # la la la
]
FINAL = [
    [(G5, 1.5), (F5, .5), (E5, 1), (D5, 1)],                          # Sing we joy-ous
    [(C5, 1), (D5, 1), (E5, 1), (C5, 1)],                             # all to-ge-ther
    [(A5, .5), (A5, .5), (A5, .5), (A5, .5), (G5, 1.5), (F5, .5)],    # fa la la la la la
    [(E5, 1), (D5, 1), (C5, 2)],                                      # la la la!
]
MELODY = LINE1 + BRIDGE + FINAL

C = (48, 43, [60, 64, 67])
F = (41, 48, [60, 65, 69])
G = (43, 50, [59, 62, 67])
G7 = (43, 50, [59, 62, 65])
D7 = (50, 45, [60, 62, 66])
HARMONY = [(C, C), (C, G7), (G7, C), (G7, C),
           (G7, G7), (C, G), (D7, G), (D7, G7),
           (C, C), (C, G7), (F, F), (G7, C)]
SECTION_STARTS = {0, 4, 8}

CH_XYL, CH_CEL, CH_PIZZ, CH_PIANO, CH_STR, CH_DRUM = 0, 1, 2, 3, 4, 9
PROGRAMS = {CH_XYL: 13, CH_CEL: 8, CH_PIZZ: 45, CH_PIANO: 0, CH_STR: 48}
JINGLE, KICK, CLAP, SHAKER, CRASH, TOM_HI, TOM_MID, TOM_LO, BELLTREE = 83, 36, 39, 82, 49, 50, 47, 45, 84


def build():
    ev = []

    def note(ch, n, beat, dur, vel):
        t0 = int(round(beat * TPB))
        t1 = max(t0 + 10, int(round((beat + dur) * TPB)) - 8)
        ev.append((t0, mido.Message("note_on", channel=ch, note=n, velocity=min(127, int(vel)))))
        ev.append((t1, mido.Message("note_off", channel=ch, note=n, velocity=0)))

    # intro: bell tree, xylophone run up, little tom fill into bar 1
    note(CH_DRUM, BELLTREE, 0, 2, 70)
    for i, n in enumerate([C5, E5, G5, C6]):
        note(CH_XYL, n, 2 + i * .5, .5, 80 + i * 8)
        note(CH_CEL, n, 2 + i * .5, .5, 60)
    for n in C[2]:
        note(CH_STR, n, 0, 4, 36)
    for i, tom in enumerate([TOM_HI, TOM_MID, TOM_LO, TOM_LO]):
        note(CH_DRUM, tom, 3 + i * .25, .25, 70)
    for i in range(8):
        note(CH_DRUM, SHAKER, i * .5, .5, 30 + i * 6)

    for bar, (mel, harm) in enumerate(zip(MELODY, HARMONY)):
        b0 = (INTRO + bar) * BAR
        pos = b0
        for n, d in mel:
            acc = 1.0 if (pos - b0) % 1 == 0 else 0.85
            note(CH_XYL, n, pos, min(d, 1), 100 * acc)
            note(CH_CEL, n, pos, d, 66 * acc)
            pos += d
        for half, ch in enumerate(harm):
            h0 = b0 + half * 2
            root, fifth, tones = ch
            note(CH_PIZZ, root, h0, .6, 96)
            note(CH_PIZZ, fifth, h0 + 1, .6, 80)
            note(CH_PIZZ, root + 12, h0 + 1.5, .4, 60)
            for n in tones:
                note(CH_STR, n, h0, 2, 32)
                note(CH_PIANO, n, h0 + .5, .3, 46)
                note(CH_PIANO, n, h0 + 1.5, .3, 42)
        for i in range(8):
            note(CH_DRUM, SHAKER, b0 + i * .5, .5, 46 if i % 2 else 60)
            note(CH_DRUM, JINGLE, b0 + i * .5, .5, 62 if i % 2 == 0 else 40)
        note(CH_DRUM, KICK, b0, .5, 80)
        note(CH_DRUM, KICK, b0 + 2, .5, 74)
        note(CH_DRUM, KICK, b0 + 2.5, .5, 50)
        note(CH_DRUM, CLAP, b0 + 1, .5, 62)
        note(CH_DRUM, CLAP, b0 + 3, .5, 62)
        if bar in SECTION_STARTS:
            note(CH_DRUM, CRASH, b0, 2, 52)
        if bar + 1 in SECTION_STARTS:  # tom fill into the next section
            for i, tom in enumerate([TOM_HI, TOM_HI, TOM_MID, TOM_LO]):
                note(CH_DRUM, tom, b0 + 3 + i * .25, .25, 72)

    # "ta-da!" ending one bar after the last melody note
    e0 = (INTRO + len(MELODY)) * BAR
    for n in (36, 48, 60, 64, 67, 72):
        note(CH_STR, n, e0, 3, 50)
    note(CH_PIZZ, 36, e0, 1, 100)
    note(CH_XYL, C6, e0, 1, 110)
    note(CH_XYL, G5, e0, 1, 90)
    note(CH_CEL, C6 + 12, e0, 2, 70)
    for n in (60, 64, 67, 72):
        note(CH_PIANO, n, e0, 1.5, 60)
    note(CH_DRUM, CRASH, e0, 3, 58)
    note(CH_DRUM, KICK, e0, 1, 84)
    note(CH_DRUM, BELLTREE, e0, 3, 70)

    mid = mido.MidiFile(ticks_per_beat=TPB)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(BPM)))
    for ch, prog in PROGRAMS.items():
        tr.append(mido.Message("program_change", channel=ch, program=prog))
    for ch, vol, rev, pan in [(CH_XYL, 112, 40, 60), (CH_CEL, 80, 65, 70), (CH_PIZZ, 104, 25, 56),
                              (CH_PIANO, 72, 40, 74), (CH_STR, 70, 80, 64), (CH_DRUM, 96, 30, 64)]:
        for cc, v in ((7, vol), (91, rev), (10, pan)):
            tr.append(mido.Message("control_change", channel=ch, control=cc, value=v))
    last = 0
    for t, msg in sorted(ev, key=lambda e: (e[0], e[1].type == "note_on")):
        tr.append(msg.copy(time=t - last))
        last = t
    mid.save(MID)


def render():
    subprocess.run(["fluidsynth", "-ni", "-g", "0.6", "-r", "48000", "-R", "1", "-C", "1",
                    "-F", str(RAW), SF2, str(MID)], check=True, capture_output=True)
    dur = (INTRO + len(MELODY)) * BAR * 60 / BPM + 1.0
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(RAW), "-t", f"{dur:.2f}", "-af",
                    "highpass=f=35,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,"
                    f"loudnorm=I=-14:TP=-1.5:LRA=9,afade=t=out:st={dur - 0.7:.2f}:d=0.7",
                    "-ar", "48000", "-ac", "2", str(OUT)], check=True)
    RAW.unlink()
    print("wrote", OUT, f"{dur:.2f}s")


if __name__ == "__main__":
    build()
    render()
