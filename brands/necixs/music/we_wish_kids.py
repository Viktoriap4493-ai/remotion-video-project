"""Kids' Christmas waltz: "We Wish You a Merry Christmas" (traditional English carol — public domain).

Music-box style in 3/4: music box + celesta melody, glockenspiel sparkle, pizzicato
"oom-pah-pah" bass, soft strings, sleigh bells, triangle and bell-tree sweeps.
Writes MIDI and renders it with FluidSynth (FluidR3_GM), mastered with ffmpeg.

Run:  python3 brands/necixs/music/we_wish_kids.py
Out:  brands/necixs/music/we_wish_kids.wav  (~20 s)
"""
import subprocess
from pathlib import Path

import mido

HERE = Path(__file__).resolve().parent
MID = HERE / "we_wish_kids.mid"
RAW = HERE / "we_wish_kids_raw.wav"
OUT = HERE / "we_wish_kids.wav"
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"

BPM = 160
TPB = 480
BAR = 3  # 3/4
INTRO = 1  # bars before the melody (the pickup "We" falls on its last beat)

D4, E4, Fs4, G4, A4, B4, C5, D5 = 62, 64, 66, 67, 69, 71, 72, 74
OCT = 12  # melody one octave up: bright music-box register

# melody bars (note, beats); bar 0 = the pickup inside the intro bar
PICKUP = (D4, 1)
MELODY = [
    [(G4, 1), (G4, .5), (A4, .5), (G4, .5), (Fs4, .5)],   # wish you a mer-ry
    [(E4, 1), (E4, 1), (E4, 1)],                          # Christ-mas, we
    [(A4, 1), (A4, .5), (B4, .5), (A4, .5), (G4, .5)],    # wish you a mer-ry
    [(Fs4, 1), (D4, 1), (D4, 1)],                         # Christ-mas, we
    [(B4, 1), (B4, .5), (C5, .5), (B4, .5), (A4, .5)],    # wish you a mer-ry
    [(G4, 1), (E4, 1), (D4, .5), (D4, .5)],               # Christ-mas and a
    [(E4, 1), (A4, 1), (Fs4, 1)],                         # hap-py new
    [(G4, 2), (D4, 1)],                                   # year. Good
    [(G4, 1), (G4, 1), (G4, 1)],                          # ti-dings we
    [(Fs4, 2), (Fs4, 1)],                                 # bring to
    [(G4, 1), (Fs4, 1), (E4, 1)],                         # you and your
    [(D4, 2), (A4, 1)],                                   # kin. Good
    [(B4, 1), (A4, 1), (G4, 1)],                          # ti-dings for
    [(D5, 1), (D4, 1), (D4, .5), (D4, .5)],               # Christ-mas and a
    [(E4, 1), (A4, 1), (Fs4, 1)],                         # hap-py new
    [(G4, 3)],                                            # year!
]

# chords: (bass root, bass fifth, tones)
G = (43, 50, [59, 62, 67])
Cc = (48, 43, [60, 64, 67])
A7 = (45, 52, [61, 64, 67])
Dd = (50, 45, [62, 66, 69])
D7 = (50, 45, [60, 62, 66])
B7 = (47, 54, [59, 63, 66])
Em = (52, 47, [59, 64, 67])
HARMONY = [[G], [Cc], [A7], [Dd], [B7], [Em], [Cc, D7], [G],
           [G], [Dd], [A7], [Dd], [G], [Dd], [Cc, D7], [G]]

CH_BOX, CH_CEL, CH_GLOCK, CH_PIZZ, CH_STR, CH_PIANO, CH_DRUM = 0, 1, 2, 3, 4, 5, 9
PROGRAMS = {CH_BOX: 10, CH_CEL: 8, CH_GLOCK: 9, CH_PIZZ: 45, CH_STR: 48, CH_PIANO: 0}
JINGLE, KICK, BELLTREE, TRIANGLE, SHAKER = 83, 36, 84, 81, 82


def build():
    ev = []

    def note(ch, n, beat, dur, vel):
        t0 = int(round(beat * TPB))
        t1 = max(t0 + 10, int(round((beat + dur) * TPB)) - 8)
        ev.append((t0, mido.Message("note_on", channel=ch, note=n, velocity=vel)))
        ev.append((t1, mido.Message("note_off", channel=ch, note=n, velocity=0)))

    def mel(n, beat, dur, accent=1.0):
        note(CH_BOX, n + OCT, beat, dur, int(92 * accent))
        note(CH_CEL, n + OCT, beat, dur, int(70 * accent))
        note(CH_GLOCK, n + 2 * OCT, beat, min(dur, .5), int(36 * accent))

    # intro: twinkling G arpeggio on beats 1-2, bell tree, pickup "We" on beat 3
    for i, n in enumerate([G4, B4, D5, G4 + 12]):
        note(CH_CEL, n + OCT, i * .5, .5, 64 + i * 6)
        note(CH_GLOCK, n + 2 * OCT, i * .5, .5, 30 + i * 4)
    note(CH_DRUM, BELLTREE, 0, 2, 72)
    for n in G[2]:
        note(CH_STR, n, 0, 3, 34)
    mel(PICKUP[0], 2, PICKUP[1], 0.9)

    for bar, (m, harm) in enumerate(zip(MELODY, HARMONY)):
        b0 = (INTRO + bar) * BAR
        pos = b0
        for n, d in m:
            mel(n, pos, d, 1.0 if (pos - b0) == 0 else 0.88)
            pos += d
        # waltz accompaniment: oom (bass) - pah - pah (piano chord + soft pizz fifth)
        for bt in range(BAR):
            ch = harm[0] if len(harm) == 1 or bt < 2 else harm[1]
            root, fifth, tones = ch
            first = bt == 0 or (len(harm) > 1 and bt == 2)
            note(CH_PIZZ, root if first else fifth, b0 + bt, 1, 92 if first else 58)
            for n in tones:
                note(CH_STR, n, b0 + bt, 1, 34)
                if not first:
                    note(CH_PIANO, n, b0 + bt, .4, 40)
        if bar == len(MELODY) - 1:
            break
        for i in range(6):  # sleigh bells on eighths
            note(CH_DRUM, JINGLE, b0 + i * .5, .5, 74 if i % 2 == 0 else 50)
        note(CH_DRUM, KICK, b0, .5, 66)
        if bar in (3, 7, 11):
            note(CH_DRUM, TRIANGLE, b0 + 2, 1, 58)
        if bar == 8:
            note(CH_DRUM, BELLTREE, b0, 2, 58)

    # ending on "year!": held G chord with a shimmer
    e0 = (INTRO + len(MELODY) - 1) * BAR
    for n in (43, 55, 59, 62, 67, 71):
        note(CH_STR, n, e0, 5, 46)
    note(CH_PIZZ, 31, e0, 1, 92)
    note(CH_CEL, G4 + 2 * OCT, e0 + 1, 3, 60)
    note(CH_GLOCK, D5 + 2 * OCT, e0 + 1.5, 2, 40)
    note(CH_DRUM, BELLTREE, e0, 3, 82)
    note(CH_DRUM, JINGLE, e0, 1, 80)
    note(CH_DRUM, KICK, e0, 1, 66)

    mid = mido.MidiFile(ticks_per_beat=TPB)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(BPM)))
    tr.append(mido.MetaMessage("time_signature", numerator=3, denominator=4))
    for ch, prog in PROGRAMS.items():
        tr.append(mido.Message("program_change", channel=ch, program=prog))
    for ch, vol, rev, pan in [(CH_BOX, 110, 60, 60), (CH_CEL, 86, 70, 70), (CH_GLOCK, 72, 75, 76),
                              (CH_PIZZ, 100, 30, 56), (CH_STR, 76, 85, 64), (CH_PIANO, 66, 55, 74),
                              (CH_DRUM, 84, 45, 64)]:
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
    dur = 19.97
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(RAW), "-t", f"{dur:.2f}", "-af",
                    "highpass=f=35,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,"
                    f"loudnorm=I=-14:TP=-1.5:LRA=9,afade=t=out:st={dur - 1.1:.2f}:d=1.1",
                    "-ar", "48000", "-ac", "2", str(OUT)], check=True)
    RAW.unlink()
    print("wrote", OUT)


if __name__ == "__main__":
    build()
    render()
