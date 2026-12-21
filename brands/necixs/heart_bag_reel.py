"""necix's Baby & Kids — red bodysuit-dress with heart-print sleeves and heart bag, Christmas Reel.

Same engine and style as hoho_reel.py (60 fps slow motion, soft zooms, short dissolves on
the beat, light snowfall). Music: our own original kids' tune "Snowy Sleigh",
rendered by music/snowy_sleigh_kids.py. No text, logos or grading.

Run:  python3 brands/necixs/heart_bag_reel.py [out.mp4] [--preview DIR]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import hoho_reel as eng  # noqa: E402  (shared engine)

BAR = 4 * 60 / 140  # 4/4 at 140 BPM = 1.714 s
H = BAR / 2
B = [round(k * H, 4) for k in range(20)]  # half-bar grid
DUR = 17.5

SHOTS = [
    dict(t=B[0], c="R", src=0.10, speed=0.5, zoom=(1.0, 1.08), c0=(0.5, 0.45), c1=(0.5, 0.43)),
    dict(t=B[2], c="R", src=2.00, speed=0.5, zoom=(1.3, 1.35), c0=(0.55, 0.6), c1=(0.55, 0.6), tin=0.14),
    dict(t=B[3], c="R", src=4.00, speed=0.5, zoom=(1.3, 1.35), c0=(0.3, 0.35), c1=(0.3, 0.35), tin=0.14),
    dict(t=B[4], c="R", src=5.00, speed=0.5, zoom=(1.1, 1.18), c0=(0.5, 0.5), c1=(0.5, 0.48), tin=0.14),
    dict(t=B[6], c="R", src=6.60, speed=0.5, zoom=(1.3, 1.35), c0=(0.72, 0.6), c1=(0.72, 0.6), tin=0.14),
    dict(t=B[7], c="R", src=8.00, speed=0.5, zoom=(1.25, 1.3), c0=(0.45, 0.6), c1=(0.45, 0.6), tin=0.14),
    dict(t=B[8], c="R", src=9.00, speed=0.5, zoom=(1.15, 1.05), c0=(0.5, 0.45), c1=(0.5, 0.47), tin=0.14),
    dict(t=B[10], c="R", src=13.00, speed=0.5, zoom=(1.0, 1.1), c0=(0.5, 0.48), c1=(0.5, 0.46), tin=0.35,
         glow=0.15),  # second half of the tune
    dict(t=B[12], c="R", src=2.80, speed=0.5, zoom=(1.35, 1.4), c0=(0.3, 0.22), c1=(0.31, 0.22), tin=0.14),
    dict(t=B[13], c="R", src=14.50, speed=0.5, zoom=(1.25, 1.3), c0=(0.5, 0.6), c1=(0.5, 0.6), tin=0.14),
    dict(t=B[14], c="R", src=7.40, speed=0.5, zoom=(1.2, 1.1), c0=(0.5, 0.45), c1=(0.5, 0.45), tin=0.14),
    dict(t=B[16], c="R", src=15.40, speed=0.5, zoom=(1.3, 1.35), c0=(0.5, 0.72), c1=(0.5, 0.72), tin=0.14),
    dict(t=B[17], c="R", src=3.40, speed=0.5, zoom=(1.25, 1.3), c0=(0.5, 0.45), c1=(0.5, 0.45), tin=0.14),
    dict(t=B[18], c="R", src=16.00, speed=0.5, zoom=(1.15, 1.0), c0=(0.5, 0.45), c1=(0.5, 0.48), tin=0.4,
         glow=0.15),  # final chord: the whole set, slow zoom-out, fade to light
]
for i, s in enumerate(SHOTS):
    s.setdefault("tin", 0.0)
    s["end"] = SHOTS[i + 1]["t"] if i + 1 < len(SHOTS) else DUR

eng.CLIPS = {"R": HERE / "assets/video/heart_bag_bodysuit.mp4"}
eng.MUSIC = HERE / "music/snowy_sleigh_kids.wav"
eng.SHOTS = SHOTS
eng.DUR = DUR
eng.NFR = int(round(eng.DUR * eng.FPS))
if not [a for a in sys.argv[1:] if not a.startswith("--") and a != str(eng.PREVIEW)]:
    eng.OUT = HERE.parent.parent / "Final Videos/NECIXS_Heart_Bag_Reel.mp4"

if __name__ == "__main__":
    eng.main()
