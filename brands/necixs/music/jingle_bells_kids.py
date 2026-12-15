"""Kids' Christmas arrangement of "Jingle Bells" (J. Pierpont, 1857 — public domain).

Music-box style: celesta + glockenspiel melody, pizzicato oom-pah bass, soft strings,
bouncy piano off-beats, sleigh bells, light kick and claps, bell-tree sweeps.
Writes a MIDI file and renders it with FluidSynth (FluidR3_GM soundfont), then
masters it with ffmpeg.

Run:  python3 brands/necixs/music/jingle_bells_kids.py
Out:  brands/necixs/music/jingle_bells_kids.wav  (~20 s)
"""
import subprocess
from pathlib import Path

import mido

HERE = Path(__file__).resolve().parent
MID = HERE / "jingle_bells_kids.mid"
RAW = HERE / "jingle_bells_kids_raw.wav"
OUT = HERE / "jingle_bells_kids.wav"
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"

BPM = 116
TPB = 480  # ticks per beat
BAR = 4  # beats per bar
INTRO = 1  # bars before the melody

N = dict(G4=67, A4=69, B4=71, C5=72, D5=74, E5=76, F5=77, G5=79, A5=81, C6=84, E6=88, G6=91)

# melody: (note, beats)
B1 = [("E5", .5), ("E5", .5), ("E5", 1), ("E5", .5), ("E5", .5), ("E5", 1)]
B2 = [("E5", .5), ("G5", .5), ("C5", .75), ("D5", .25), ("E5", 2)]
B3 = [("F5", .5), ("F5", .5), ("F5", .75), ("F5", .25), ("F5", .5), ("E5", .5), ("E5", .5), ("E5", .25),
      ("E5", .25)]
B4 = [("E5", .5), ("D5", .5), ("D5", .5), ("E5", .5), ("D5", 1), ("G5", 1)]
B8 = [("G5", .5), ("G5", .5), ("F5", .5), ("D5", .5), ("C5", 2)]
MELODY = [B1, B2, B3, B4, B1, B2, B3, B8]

# chords per half bar: (root midi for bass, fifth, chord tones)
C = (48, 55, [60, 64, 67])
F = (53, 48, [60, 65, 69])
G = (43, 50, [59, 62, 67])
G7 = (43, 50, [59, 62, 65, 67])
D7 = (50, 45, [60, 62, 66, 69])
HARMONY = [(C, C), (C, C), (F, C), (D7, G), (C, C), (C, C), (F, C), (G7, C)]

CH_CELESTA, CH_GLOCK, CH_PIZZ, CH_STR, CH_PIANO, CH_DRUM = 0, 1, 2, 3, 4, 9
PROGRAMS = {CH_CELESTA: 8, CH_GLOCK: 9, CH_PIZZ: 45, CH_STR: 48, CH_PIANO: 0}
JINGLE, KICK, CLAP, BELLTREE, TRIANGLE = 83, 36, 39, 84, 81


def build():
    events = []  # (tick, msg)

    def note(ch, n, start_beat, dur_beats, vel):
        t0 = int(round(start_beat * TPB))
        t1 = int(round((start_beat + dur_beats) * TPB)) - 8
        events.append((t0, mido.Message("note_on", channel=ch, note=n, velocity=vel)))
        events.append((max(t1, t0 + 10), mido.Message("note_off", channel=ch, note=n, velocity=0)))

    # intro bar: rising celesta arpeggio over C, bell tree sweep, bells fading in
    arp = ["G4", "C5", "E5", "G5", "C6", "G5", "E5", "G5"]
    for i, n in enumerate(arp):
        note(CH_CELESTA, N[n], i * .5, .5, 70 + i * 3)
        note(CH_GLOCK, N[n] + 12, i * .5, .5, 30 + i * 2)
    note(CH_DRUM, BELLTREE, 0, 2, 70)
    for i in range(8):
        note(CH_DRUM, JINGLE, i * .5, .5, 30 + i * 8)
    for n in C[2]:
        note(CH_STR, n, 0, 4, 40)

    for bar, (mel, harm) in enumerate(zip(MELODY, HARMONY)):
        b0 = (INTRO + bar) * BAR
        pos = b0
        for n, d in mel:
            note(CH_CELESTA, N[n], pos, d, 96)
            note(CH_GLOCK, N[n] + 12, pos, min(d, .5), 46)
            pos += d
        for half, ch in enumerate(harm):
            h0 = b0 + half * 2
            root, fifth, tones = ch
            note(CH_PIZZ, root, h0, 1, 92)          # oom
            note(CH_PIZZ, fifth, h0 + 1, 1, 78)     # pah
            for n in tones:
                note(CH_STR, n, h0, 2, 38)
                note(CH_PIANO, n, h0 + .5, .35, 48)  # bouncy off-beats
                note(CH_PIANO, n, h0 + 1.5, .35, 44)
        # drums
        for i in range(8):
            note(CH_DRUM, JINGLE, b0 + i * .5, .5, 78 if i % 2 == 0 else 58)
        for k in (0, 2):
            note(CH_DRUM, KICK, b0 + k, .5, 72)
        for k in (1, 3):
            note(CH_DRUM, CLAP, b0 + k, .5, 40)
        if bar in (3, 7):
            note(CH_DRUM, TRIANGLE, b0 + 3, 1, 60)
        if bar == 4:
            note(CH_DRUM, BELLTREE, b0, 2, 55)

    # ending: final C with a bell-tree shimmer
    e0 = (INTRO + len(MELODY)) * BAR
    for n in (48, 60, 64, 67, 72):
        note(CH_STR, n, e0, 3, 50)
    note(CH_PIZZ, 36, e0, 1, 90)
    note(CH_CELESTA, N["C6"], e0, 2.5, 90)
    note(CH_CELESTA, N["G5"], e0, 2.5, 70)
    note(CH_GLOCK, N["C6"] + 12, e0, 2, 50)
    note(CH_DRUM, BELLTREE, e0, 3, 80)
    note(CH_DRUM, JINGLE, e0, 1, 80)
    note(CH_DRUM, KICK, e0, 1, 70)

    mid = mido.MidiFile(ticks_per_beat=TPB)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(BPM)))
    for ch, prog in PROGRAMS.items():
        tr.append(mido.Message("program_change", channel=ch, program=prog))
    # mix: volume (7) and reverb send (91), pan (10)
    for ch, vol, rev, pan in [(CH_CELESTA, 112, 60, 64), (CH_GLOCK, 80, 70, 72), (CH_PIZZ, 100, 30, 58),
                              (CH_STR, 78, 80, 64), (CH_PIANO, 70, 50, 74), (CH_DRUM, 90, 40, 64)]:
        tr.append(mido.Message("control_change", channel=ch, control=7, value=vol))
        tr.append(mido.Message("control_change", channel=ch, control=91, value=rev))
        tr.append(mido.Message("control_change", channel=ch, control=10, value=pan))
    last = 0
    for t, msg in sorted(events, key=lambda e: (e[0], e[1].type == "note_on")):
        tr.append(msg.copy(time=t - last))
        last = t
    mid.save(MID)
    return mid


def render():
    subprocess.run(["fluidsynth", "-ni", "-g", "0.6", "-r", "48000", "-R", "1", "-C", "1",
                    "-F", str(RAW), SF2, str(MID)], check=True, capture_output=True)
    dur = (INTRO + len(MELODY)) * BAR * 60 / BPM + 1.35
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(RAW), "-t", f"{dur:.2f}", "-af",
                    f"highpass=f=35,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,"
                    f"loudnorm=I=-14:TP=-1.5:LRA=9,afade=t=out:st={dur - 1.0:.2f}:d=1.0",
                    "-ar", "48000", "-ac", "2", str(OUT)], check=True)
    RAW.unlink()
    print("wrote", OUT, f"{dur:.2f}s")


if __name__ == "__main__":
    build()
    render()
