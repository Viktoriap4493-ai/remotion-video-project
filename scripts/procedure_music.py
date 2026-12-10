"""Original instrumental beauty tracks for the text-free procedure reels.

Reuses the synth from blackfriday_audio.py (pads, soft e-piano, upper piano,
sub bass, shaker, short reverb) with a different progression and tempo per
procedure, then fades in/out and limits.

Usage: python3 -I scripts/procedure_music.py <ipl|rf|smas> <seconds> <out.wav>
"""
import os
import sys
import wave

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import blackfriday_audio as bf  # noqa: E402

TRACKS = {
    # light and airy
    "ipl": {"bpm": 84, "chords": [[53, 60, 64, 67, 69], [57, 60, 64, 67, 71], [50, 57, 60, 64, 65], [46, 53, 57, 62, 65]]},
    # brighter, a touch quicker
    "rf": {"bpm": 92, "chords": [[48, 55, 59, 62, 64], [52, 55, 59, 62, 67], [45, 52, 55, 59, 60], [41, 48, 52, 57, 60]]},
    # warm and slower
    "smas": {"bpm": 78, "chords": [[43, 50, 54, 57, 59], [47, 54, 57, 62, 64], [40, 47, 50, 54, 55], [48, 55, 59, 62, 64]]},
}


def main(name, seconds, out_path):
    track = TRACKS[name]
    bf.BPM = track["bpm"]
    bf.BAR = 4 * 60 / track["bpm"]
    bf.CHORDS = track["chords"]
    bf.DURATION = seconds
    bf.rng = np.random.default_rng(len(name) * 17)
    n = int(seconds * bf.SR)
    music = bf.build_music()[:, :n]
    fade_in = np.ones(n)
    fi = int(0.8 * bf.SR)
    fade_in[:fi] = np.linspace(0, 1, fi)
    fade_out = np.ones(n)
    fo = int(2.0 * bf.SR)
    fade_out[-fo:] = np.linspace(1, 0, fo) ** 1.5
    mix = music * fade_in * fade_out
    mix *= 0.89 / np.abs(mix).max()
    with wave.open(out_path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(bf.SR)
        w.writeframes((np.clip(mix.T, -1, 1) * 32767).astype(np.int16).tobytes())


if __name__ == "__main__":
    main(sys.argv[1], float(sys.argv[2]), sys.argv[3])
