"""Original arrangement of "Shchedryk" (M. Leontovych, 1916, public domain)
for the New Year photoshoot reel. 3/4, quarter = 144 BPM -> one bar = 1.25 s,
so every cut in the edit can land on a bar or beat.

Sections (bars): intro (celesta + pad) -> groove (pizz + beat) ->
                 climax (strings, choir, bells) -> finale (soft, Picardy G major).
Default 2 + 6 + 4 + 4 = 16 bars = 20 s (the 25 s cut used 4 + 8 + 4 + 4).

Usage: python3 -I shchedryk_midi.py out.mid [intro groove climax finale]
"""
import random
import sys

import mido

TPB = 480
BPM = 144
INTRO, GROOVE, CLIMAX, FINALE = (int(x) for x in (sys.argv[2:6] or (2, 6, 4, 4)))
I_END = INTRO
G_END = I_END + GROOVE
C_END = G_END + CLIMAX
BARS = C_END + FINALE
random.seed(11)

# GM programs
CELESTA, GLOCK, MUSICBOX, TUBULAR = 8, 9, 10, 14
PIZZ, STRINGS, SLOW_STR, CHOIR, HARP, CONTRABASS, TIMPANI = 45, 48, 49, 52, 46, 43, 47

# Descending bass under the ostinato: G - F - Eb - D (the classic lament line)
BASS = [43, 41, 39, 38]
# Pad voicings per bar of the 4-bar cycle (Gm, Gm/F, Ebmaj7, D7 colour)
PADS = [[55, 58, 62], [53, 58, 62], [55, 58, 62], [54, 57, 62]]

OSTINATO = [(0, 1.0, 70), (1, 0.5, 69), (1.5, 0.5, 70), (2, 1.0, 67)]  # Bb A Bb G
THIRDS = [(0, 1.0, 74), (1, 0.5, 72), (1.5, 0.5, 74), (2, 1.0, 70)]  # D C D Bb
SIXTHS = [(0, 1.0, 79), (1, 0.5, 77), (1.5, 0.5, 79), (2, 1.0, 75)]  # G F G Eb

events = []  # (abs_tick, priority, msg)


def at(bar, beat):
    return int(((bar - 1) * 3 + beat) * TPB)


def note(ch, bar, beat, dur, pitch, vel):
    vel = max(1, min(127, vel + random.randint(-5, 5)))
    t0 = at(bar, beat) + random.randint(0, 6)
    events.append((t0, 1, mido.Message("note_on", channel=ch, note=pitch, velocity=vel)))
    events.append((t0 + int(dur * TPB) - 4, 0, mido.Message("note_off", channel=ch, note=pitch, velocity=0)))


def cc(ch, bar, beat, ctl, val):
    events.append((at(bar, beat), 0, mido.Message("control_change", channel=ch, control=ctl, value=val)))


def pattern(ch, bar, pat, shift=0, vel=80, dur_scale=1.0):
    for beat, dur, p in pat:
        note(ch, bar, beat, dur * dur_scale, p + shift, vel)


# channels
C_CEL, C_PIZZ, C_GLOCK, C_STR, C_CHOIR, C_BASS, C_BELL, C_HARP, C_PAD, C_DRUM, C_TIMP = 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10
programs = {C_CEL: CELESTA, C_PIZZ: PIZZ, C_GLOCK: GLOCK, C_STR: STRINGS, C_CHOIR: CHOIR,
            C_BASS: CONTRABASS, C_BELL: TUBULAR, C_HARP: HARP, C_PAD: SLOW_STR, C_TIMP: TIMPANI}
pans = {C_CEL: 44, C_PIZZ: 80, C_GLOCK: 90, C_STR: 64, C_CHOIR: 54, C_BASS: 64, C_BELL: 70,
        C_HARP: 36, C_PAD: 64, C_TIMP: 64, C_DRUM: 64}
for ch, prog in programs.items():
    events.append((0, 0, mido.Message("program_change", channel=ch, program=prog)))
for ch, pan in pans.items():
    events.append((0, 0, mido.Message("control_change", channel=ch, control=10, value=pan)))
    events.append((0, 0, mido.Message("control_change", channel=ch, control=91, value=70)))  # reverb send
    events.append((0, 0, mido.Message("control_change", channel=ch, control=7, value=100)))

KICK, CLAP, SHAKER, TAMB, CRASH, RIDEBELL, TRIANGLE, JINGLE = 36, 39, 82, 54, 49, 53, 81, 83

for bar in range(1, BARS + 1):
    k = (bar - 1) % 4
    # ---------- intro: celesta ostinato + soft pad + jingle shimmer ----------
    if bar <= I_END:
        ib = bar + 4 - I_END  # intensity: last intro bar = 4
        pattern(C_CEL, bar, OSTINATO, 12, vel=72 + ib * 4)
        for p in PADS[k]:
            note(C_PAD, bar, 0, 3.0, p, 46 + ib * 3)
        note(C_PAD, bar, 0, 3.0, BASS[k] + 12, 44)
        for b in (0, 1, 2):
            note(C_DRUM, bar, b + 0.5, 0.25, JINGLE, 34 + ib * 4)
        if bar == I_END - 1:
            pattern(C_HARP, bar, OSTINATO, 0, vel=60)
        if bar == I_END:
            # little lift into the groove
            for i, p in enumerate([62, 67, 70, 74, 79, 82]):
                note(C_HARP, bar, 1 + i * (2 / 6), 0.6, p, 64 + i * 4)
    # ---------- groove ----------
    elif bar <= G_END:
        pattern(C_PIZZ, bar, OSTINATO, 0, vel=92, dur_scale=0.6)
        pattern(C_CEL, bar, OSTINATO, 12, vel=70)
        if bar >= I_END + GROOVE // 2 + 1:
            pattern(C_GLOCK, bar, THIRDS, 12, vel=60)
            pattern(C_PIZZ, bar, THIRDS, 0, vel=74, dur_scale=0.6)
        for p in PADS[k]:
            note(C_PAD, bar, 0, 3.0, p, 58)
        note(C_BASS, bar, 0, 1.6, BASS[k], 96)
        note(C_BASS, bar, 2, 0.9, BASS[k] + 12 if k % 2 else BASS[k], 80)
        # drums: kick on 1 (+ pickup), clap on 3, jingle/shaker eighths
        note(C_DRUM, bar, 0, 0.25, KICK, 104)
        if bar % 2 == 0:
            note(C_DRUM, bar, 1.5, 0.25, KICK, 78)
        if bar != G_END:
            note(C_DRUM, bar, 2, 0.25, CLAP, 82)
        for e in range(6):
            note(C_DRUM, bar, e * 0.5, 0.2, SHAKER, 54 if e % 2 else 40)
            if e % 2:
                note(C_DRUM, bar, e * 0.5, 0.2, JINGLE, 52)
        if bar == I_END + 1:
            note(C_DRUM, bar, 0, 1, CRASH, 70)
        if bar == G_END:
            # tension before the climax: timpani roll on beat 3
            for i in range(8):
                note(C_TIMP, bar, 2 + i / 8, 0.12, 43, 50 + i * 8)
    # ---------- climax ----------
    elif bar <= C_END:
        pattern(C_STR, bar, OSTINATO, 12, vel=96)
        pattern(C_STR, bar, OSTINATO, 0, vel=88)
        pattern(C_CHOIR, bar, THIRDS, 0, vel=84)
        pattern(C_GLOCK, bar, SIXTHS, 12, vel=66)
        pattern(C_PIZZ, bar, OSTINATO, -12, vel=90, dur_scale=0.6)
        pattern(C_CEL, bar, OSTINATO, 24, vel=60)
        for p in PADS[k]:
            note(C_PAD, bar, 0, 3.0, p + 12, 70)
        note(C_BASS, bar, 0, 2.8, BASS[k], 104)
        note(C_BELL, bar, 0, 3.0, [79, 77, 75, 74][k], 88)
        note(C_TIMP, bar, 0, 1.0, 43 if k != 3 else 38, 96)
        note(C_DRUM, bar, 0, 0.25, KICK, 112)
        note(C_DRUM, bar, 1.5, 0.25, KICK, 84)
        note(C_DRUM, bar, 2, 0.25, CLAP, 92)
        for e in range(6):
            note(C_DRUM, bar, e * 0.5, 0.2, SHAKER, 62 if e % 2 else 46)
            note(C_DRUM, bar, e * 0.5, 0.2, JINGLE, 60 if e % 2 else 40)
        if bar == G_END + 1:
            note(C_DRUM, bar, 0, 1, CRASH, 100)
    # ---------- finale ----------
    else:
        if bar <= BARS - 1:
            f = bar - C_END  # 1..FINALE-1
            vel = max(50, 82 - 8 * f)
            pattern(C_CEL, bar, OSTINATO, 12, vel=vel)
            pattern(C_HARP, bar, OSTINATO, 0, vel=vel - 6)
            for p in PADS[k]:
                note(C_CHOIR, bar, 0, 3.0, p, vel - 10)
            note(C_BASS, bar, 0, 3.0, BASS[k], vel)
            note(C_BELL, bar, 0, 3.0, [79, 77, 75, 74][(f - 1) % 4], vel + 8)
            note(C_DRUM, bar, 0.5, 0.25, JINGLE, 36)
            note(C_DRUM, bar, 1.5, 0.25, JINGLE, 34)
            if f == 1:
                note(C_DRUM, bar, 0, 1, TRIANGLE, 60)
        else:
            # Picardy third: warm G major ending, bells and celesta ringing out
            for p in [43, 55, 59, 62, 67]:
                note(C_CHOIR, bar, 0, 3.0, p, 60)
                note(C_PAD, bar, 0, 3.0, p, 50)
            for i, p in enumerate([67, 71, 74, 79, 83, 86]):
                note(C_CEL, bar, i * 0.12, 2.8, p, 70 - i * 3)
            note(C_BELL, bar, 0, 3.0, 79, 72)
            note(C_HARP, bar, 0, 3.0, 55, 60)
            note(C_DRUM, bar, 0, 1, TRIANGLE, 56)

# held reverb tail: one extra silent bar so the render rings out
events.append((at(BARS + 2, 0), 0, mido.MetaMessage("end_of_track")))

mid = mido.MidiFile(ticks_per_beat=TPB)
track = mido.MidiTrack()
mid.tracks.append(track)
track.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(BPM)))
track.append(mido.MetaMessage("time_signature", numerator=3, denominator=4))
last = 0
for t, _, msg in sorted(events, key=lambda e: (e[0], e[1])):
    if msg.type == "end_of_track":
        track.append(mido.MetaMessage("end_of_track", time=t - last))
        break
    msg.time = t - last
    track.append(msg)
    last = t
mid.save(sys.argv[1])
print("saved", sys.argv[1], "length", mid.length)
