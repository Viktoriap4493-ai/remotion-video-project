"""necix's Baby & Kids — red romper with heart-print top, ruffles, bow and bow headband, Christmas Reel.

Same engine and style as hoho_reel.py (60 fps slow motion, soft zooms, short dissolves on
the beat, light snowfall). Music: our own kids' arrangement of "Good King Wenceslas"
(public domain), rendered by music/good_king_kids.py. No text, logos or grading.

Run:  python3 brands/necixs/bow_romper_reel.py [out.mp4] [--preview DIR]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import hoho_reel as eng  # noqa: E402  (shared engine)

BAR = 4 * 60 / 138  # 4/4 at 138 BPM = 1.739 s
H = BAR / 2
B = [round(k * H, 4) for k in range(20)]  # half-bar grid
DUR = 16.8

SHOTS = [
    dict(t=B[0], c="R", src=0.10, speed=0.5, zoom=(1.0, 1.08), c0=(0.5, 0.45), c1=(0.5, 0.43)),
    dict(t=B[2], c="R", src=2.00, speed=0.5, zoom=(1.2, 1.26), c0=(0.5, 0.6), c1=(0.5, 0.6), tin=0.14),
    dict(t=B[3], c="R", src=5.00, speed=0.5, zoom=(1.35, 1.4), c0=(0.5, 0.25), c1=(0.5, 0.25), tin=0.14),
    dict(t=B[4], c="R", src=4.20, speed=0.5, zoom=(1.1, 1.18), c0=(0.5, 0.5), c1=(0.5, 0.48), tin=0.14),
    dict(t=B[6], c="R", src=6.20, speed=0.5, zoom=(1.35, 1.4), c0=(0.35, 0.6), c1=(0.36, 0.6), tin=0.14),
    dict(t=B[7], c="R", src=6.60, speed=0.5, zoom=(1.12, 1.16), c0=(0.5, 0.45), c1=(0.5, 0.45), tin=0.14),
    dict(t=B[8], c="R", src=7.50, speed=0.5, zoom=(1.2, 1.28), c0=(0.65, 0.32), c1=(0.63, 0.32), tin=0.14),
    dict(t=B[10], c="R", src=8.30, speed=0.5, zoom=(1.0, 1.1), c0=(0.5, 0.48), c1=(0.5, 0.46), tin=0.35,
         glow=0.15),  # "Brightly shone the moon"
    dict(t=B[12], c="R", src=2.60, speed=0.5, zoom=(1.3, 1.34), c0=(0.6, 0.55), c1=(0.6, 0.55), tin=0.14),
    dict(t=B[13], c="R", src=13.50, speed=0.5, zoom=(1.2, 1.24), c0=(0.5, 0.3), c1=(0.5, 0.3), tin=0.14),
    dict(t=B[14], c="R", src=0.90, speed=0.5, zoom=(1.25, 1.15), c0=(0.5, 0.4), c1=(0.5, 0.42), tin=0.14),
    dict(t=B[16], c="R", src=14.70, speed=0.5, zoom=(1.15, 1.0), c0=(0.5, 0.45), c1=(0.5, 0.48), tin=0.45,
         glow=0.15),  # "cru-el": the whole set, slow zoom-out, fade to light
]
for i, s in enumerate(SHOTS):
    s.setdefault("tin", 0.0)
    s["end"] = SHOTS[i + 1]["t"] if i + 1 < len(SHOTS) else DUR

eng.CLIPS = {"R": HERE / "assets/video/bow_romper.mp4"}
eng.MUSIC = HERE / "music/good_king_kids.wav"
eng.SHOTS = SHOTS
eng.DUR = DUR
eng.NFR = int(round(eng.DUR * eng.FPS))
if not [a for a in sys.argv[1:] if not a.startswith("--") and a != str(eng.PREVIEW)]:
    eng.OUT = HERE.parent.parent / "Final Videos/NECIXS_Bow_Romper_Reel.mp4"

if __name__ == "__main__":
    eng.main()
