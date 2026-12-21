"""necix's Baby & Kids — red "HO HO HO" Santa bodysuit + snowflake pants, gentle Christmas Reel.

Same engine and style as hoho_reel.py (60 fps slow motion, soft zooms, short dissolves on
the bars, light snowfall). Music: our own kids' arrangement of "Joy to the World"
(public domain), rendered by music/joy_to_the_world_kids.py. No text, logos or grading.

Run:  python3 brands/necixs/santa_reel.py [out.mp4] [--preview DIR]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import hoho_reel as eng  # noqa: E402  (shared engine)

BAR = 4 * 60 / 126  # 4/4 at 126 BPM = 1.905 s
H = BAR / 2
B = [round(k * H, 4) for k in range(20)]  # half-bar grid
DUR = 16.5

SHOTS = [
    dict(t=B[0], c="S", src=0.05, speed=0.5, zoom=(1.0, 1.08), c0=(0.5, 0.45), c1=(0.5, 0.42)),
    dict(t=B[2], c="S", src=2.00, speed=0.5, zoom=(1.05, 1.15), c0=(0.55, 0.5), c1=(0.55, 0.48), tin=0.14),
    dict(t=B[4], c="S", src=6.60, speed=0.5, zoom=(1.1, 1.16), c0=(0.5, 0.5), c1=(0.5, 0.52), tin=0.14),
    dict(t=B[5], c="S", src=3.60, speed=0.5, zoom=(1.25, 1.3), c0=(0.35, 0.32), c1=(0.36, 0.3), tin=0.14),
    dict(t=B[6], c="S", src=9.60, speed=0.5, zoom=(1.12, 1.0), c0=(0.5, 0.45), c1=(0.5, 0.48), tin=0.14),
    dict(t=B[8], c="S", src=19.40, speed=0.5, zoom=(1.05, 1.15), c0=(0.55, 0.5), c1=(0.55, 0.48), tin=0.35,
         glow=0.15),
    dict(t=B[10], c="S", src=7.50, speed=0.5, zoom=(1.15, 1.2), c0=(0.5, 0.55), c1=(0.5, 0.57), tin=0.14),
    dict(t=B[11], c="S", src=11.00, speed=0.5, zoom=(1.08, 1.14), c0=(0.5, 0.45), c1=(0.5, 0.45), tin=0.14),
    dict(t=B[12], c="S", src=4.10, speed=0.5, zoom=(1.4, 1.5), c0=(0.36, 0.58), c1=(0.37, 0.57), tin=0.14),
    dict(t=B[14], c="S", src=1.00, speed=0.5, zoom=(1.15, 1.0), c0=(0.5, 0.45), c1=(0.5, 0.48), tin=0.45,
         glow=0.15),  # "King!": the whole set, slow zoom-out, fade to light
]
for i, s in enumerate(SHOTS):
    s.setdefault("tin", 0.0)
    s["end"] = SHOTS[i + 1]["t"] if i + 1 < len(SHOTS) else DUR

eng.CLIPS = {"S": HERE / "assets/video/santa_bodysuit.mp4"}
eng.MUSIC = HERE / "music/joy_to_the_world_kids.wav"
eng.SHOTS = SHOTS
eng.DUR = DUR
eng.NFR = int(round(eng.DUR * eng.FPS))
if not [a for a in sys.argv[1:] if not a.startswith("--") and a != str(eng.PREVIEW)]:
    eng.OUT = HERE.parent.parent / "Final Videos/NECIXS_Santa_Reel.mp4"

if __name__ == "__main__":
    eng.main()
