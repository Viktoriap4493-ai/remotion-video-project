"""necix's Baby & Kids — red romper with the fawn "Merry Christmas" print, gentle Christmas Reel.

Same engine and style as hoho_reel.py (60 fps slow motion, soft zooms, short dissolves on
the bars, light snowfall). Music: our own kids' waltz arrangement of "We Wish You a Merry
Christmas" (public domain), rendered by music/we_wish_kids.py. No text, logos or grading.

Run:  python3 brands/necixs/deer_romper_reel.py [out.mp4] [--preview DIR]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import hoho_reel as eng  # noqa: E402  (shared engine)

BAR = 3 * 60 / 160  # 3/4 at 160 BPM = 1.125 s
B = [round(k * BAR, 4) for k in range(18)]

# c="E": the single romper clip. Positions are normalised; the print moves around the frame.
SHOTS = [
    dict(t=B[0], c="E", src=5.00, speed=0.5, zoom=(1.0, 1.08), c0=(0.55, 0.45), c1=(0.58, 0.4)),
    dict(t=B[2], c="E", src=3.00, speed=0.5, zoom=(1.12, 1.22), c0=(0.6, 0.55), c1=(0.6, 0.53), tin=0.14),
    dict(t=B[4], c="E", src=0.95, speed=0.5, zoom=(1.18, 1.24), c0=(0.45, 0.4), c1=(0.5, 0.42), tin=0.14),
    dict(t=B[5], c="E", src=9.00, speed=0.5, zoom=(1.14, 1.2), c0=(0.47, 0.53), c1=(0.47, 0.55), tin=0.14),
    dict(t=B[6], c="E", src=6.00, speed=0.5, zoom=(1.12, 1.0), c0=(0.48, 0.4), c1=(0.5, 0.45), tin=0.14),
    dict(t=B[8], c="E", src=7.65, speed=0.5, zoom=(1.3, 1.42), c0=(0.5, 0.5), c1=(0.5, 0.5), tin=0.35,
         glow=0.15),  # "Good tidings": macro on the print
    dict(t=B[9], c="E", src=11.60, speed=0.5, zoom=(1.1, 1.16), c0=(0.55, 0.58), c1=(0.55, 0.56), tin=0.14),
    dict(t=B[10], c="E", src=12.55, speed=0.5, zoom=(1.08, 1.18), c0=(0.47, 0.38), c1=(0.46, 0.36), tin=0.14),
    dict(t=B[12], c="E", src=0.10, speed=0.5, zoom=(1.08, 1.14), c0=(0.6, 0.5), c1=(0.6, 0.48), tin=0.14),
    dict(t=B[13], c="E", src=14.15, speed=0.5, zoom=(1.16, 1.24), c0=(0.47, 0.33), c1=(0.47, 0.32), tin=0.14),
    dict(t=B[14], c="E", src=15.00, speed=0.5, zoom=(1.14, 1.04), c0=(0.55, 0.32), c1=(0.55, 0.38), tin=0.14),
    dict(t=B[16], c="E", src=5.55, speed=0.5, zoom=(1.12, 1.0), c0=(0.55, 0.42), c1=(0.5, 0.48), tin=0.45,
         glow=0.15),  # "year!" — the whole romper, slow zoom-out, fade to light
]
for i, s in enumerate(SHOTS):
    s.setdefault("tin", 0.0)
    s["end"] = SHOTS[i + 1]["t"] if i + 1 < len(SHOTS) else 19.97

eng.CLIPS = {"E": HERE / "assets/video/deer_romper.mp4"}
eng.MUSIC = HERE / "music/we_wish_kids.wav"
eng.SHOTS = SHOTS
eng.DUR = 19.97
eng.NFR = int(round(eng.DUR * eng.FPS))
if not [a for a in sys.argv[1:] if not a.startswith("--") and a != str(eng.PREVIEW)]:
    eng.OUT = HERE.parent.parent / "Final Videos/NECIXS_Deer_Romper_Reel.mp4"

if __name__ == "__main__":
    eng.main()
