"""necix's Baby & Kids — "HO HO" Santa set (bodysuit, hat, plaid pants), gentle Christmas Reel.

Same style as reindeer_reel.py: 60 fps slow motion, eased dissolves on the bars, soft
zooms and a light snowfall. Music: our own kids' arrangement of "Jingle Bells" (public
domain), rendered by music/jingle_bells_kids.py. No text, no logos, no colour grading.

Run:  python3 brands/necixs/hoho_reel.py [out.mp4] [--preview DIR]
"""
import math
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import reindeer_reel as base  # noqa: E402  (shared engine: decode, place, Snow, easing)
import cv2  # noqa: E402

HERE = Path(__file__).resolve().parent
VID = HERE / "assets/video"
CLIPS = {"C": VID / "hoho_bodysuit_hat.mp4", "D": VID / "hoho_plaid_pants.mp4"}
MUSIC = HERE / "music/jingle_bells_kids.wav"

args = list(sys.argv[1:])
PREVIEW = None
if "--preview" in args:
    PREVIEW = Path(args[args.index("--preview") + 1])
    args = [a for a in args if a not in ("--preview", str(PREVIEW))]
OUT = Path(args[0]) if args else HERE.parent.parent / "Final Videos/NECIXS_HoHo_Reel.mp4"

FPS, W, H = 30, base.W, base.H
DUR = 19.97
NFR = int(round(DUR * FPS))
SRC_FPS = 59.94
BAR = [round(k * 4 * 60 / 116, 3) for k in range(10)]  # 116 BPM, 4/4; melody from bar 1
HB = [b + 1.034 for b in BAR]  # half-bar points

SHOTS = [
    dict(t=BAR[0], c="C", src=0.05, speed=0.5, zoom=(1.0, 1.08), c0=(0.5, 0.5), c1=(0.5, 0.46)),
    dict(t=BAR[1], c="C", src=1.55, speed=0.5, zoom=(1.08, 1.14), c0=(0.55, 0.45), c1=(0.6, 0.45), tin=0.4),
    dict(t=BAR[2], c="C", src=3.05, speed=0.5, zoom=(1.12, 1.2), c0=(0.62, 0.42), c1=(0.6, 0.45), tin=0.3),
    dict(t=HB[2], c="D", src=0.05, speed=0.5, zoom=(1.08, 1.0), c0=(0.5, 0.45), c1=(0.5, 0.5), tin=0.3),
    dict(t=BAR[3], c="D", src=1.10, speed=0.5, zoom=(1.0, 1.1), c0=(0.5, 0.5), c1=(0.5, 0.55), tin=0.4),
    dict(t=BAR[4], c="C", src=6.60, speed=0.5, zoom=(1.18, 1.26), c0=(0.42, 0.45), c1=(0.42, 0.42), tin=0.35,
         glow=0.15),
    dict(t=HB[4], c="C", src=7.85, speed=0.5, zoom=(1.1, 1.18), c0=(0.5, 0.45), c1=(0.5, 0.42), tin=0.3),
    dict(t=BAR[5], c="C", src=10.95, speed=0.42, zoom=(1.0, 1.1), c0=(0.5, 0.45), c1=(0.48, 0.42), tin=0.4),
    dict(t=BAR[6], c="D", src=7.05, speed=0.5, zoom=(1.3, 1.38), c0=(0.45, 0.4), c1=(0.52, 0.4), tin=0.3),
    dict(t=HB[6], c="C", src=4.20, speed=0.5, zoom=(1.06, 1.12), c0=(0.5, 0.45), c1=(0.5, 0.48), tin=0.3),
    dict(t=BAR[7], c="D", src=3.05, speed=0.5, zoom=(1.14, 1.0), c0=(0.5, 0.45), c1=(0.5, 0.5), tin=0.4),
    dict(t=BAR[8], c="C", src=6.85, speed=0.5, zoom=(1.16, 1.02), c0=(0.45, 0.5), c1=(0.5, 0.5), tin=0.4),
    dict(t=BAR[9], c="C", src=0.30, speed=0.5, zoom=(1.1, 1.0), c0=(0.5, 0.48), c1=(0.5, 0.5), tin=0.45,
         glow=0.15),
]
for i, s in enumerate(SHOTS):
    s.setdefault("tin", 0.0)
    # same clip on both sides: a short soft cut instead of a long dissolve (avoids double images)
    if i and s["tin"] and s["c"] == SHOTS[i - 1]["c"] and i != len(SHOTS) - 1:
        s["tin"] = 0.14
    elif i and s["tin"] and i != len(SHOTS) - 1:
        s["tin"] = min(s["tin"], 0.27)
    s["end"] = SHOTS[i + 1]["t"] if i + 1 < len(SHOTS) else DUR
FADE_IN, FADE_OUT = 0.5, 0.9


class Sources:
    def __init__(self):
        self.clips = {k: base.decode(p) for k, p in CLIPS.items()}
        self.cache = {}

    def frame(self, c, i):
        clip = self.clips[c]
        i = min(max(i, 0), len(clip) - 1)
        if (c, i) not in self.cache:
            if len(self.cache) > 80:
                self.cache.clear()
            up = cv2.resize(clip[i], (W, H), interpolation=cv2.INTER_LANCZOS4)
            blur = cv2.GaussianBlur(up, (0, 0), 1.2)
            self.cache[(c, i)] = cv2.addWeighted(up, 1.35, blur, -0.35, 0)
        return self.cache[(c, i)]


def shot_frame(src, shot, t):
    i = SHOTS.index(shot)
    nxt = SHOTS[i + 1] if i + 1 < len(SHOTS) else None
    lo = shot["t"] - shot["tin"] / 2
    hi = shot["end"] + (nxt["tin"] / 2 if nxt else 0)
    e = base.sine_io((t - lo) / (hi - lo))
    fi = int(round((shot["src"] + (t - shot["t"]) * shot["speed"]) * SRC_FPS))
    z0, z1 = shot["zoom"]
    c = (shot["c0"][0] + (shot["c1"][0] - shot["c0"][0]) * e, shot["c0"][1] + (shot["c1"][1] - shot["c0"][1]) * e)
    return base.place(src.frame(shot["c"], fi), z0 + (z1 - z0) * e, c)


def render_frame(src, snow, t):
    img = None
    for i, s in enumerate(SHOTS):
        if i > 0 and s["tin"] > 0 and abs(t - s["t"]) < s["tin"] / 2:
            p = base.sine_io((t - (s["t"] - s["tin"] / 2)) / s["tin"])
            a = shot_frame(src, SHOTS[i - 1], t).astype(np.float32)
            b = shot_frame(src, s, t).astype(np.float32)
            img = a * (1 - p) + b * p
            if s.get("glow"):
                k = math.sin(math.pi * p) * s["glow"]
                img = img * (1 - k) + base.SOFT_WHITE * k
            img = img.astype(np.uint8)
            break
    if img is None:
        img = shot_frame(src, next(s for s in reversed(SHOTS) if t >= s["t"] - 1e-9), t)
    img = snow.draw(img, t)
    k = 0.0
    if t < FADE_IN:
        k = 0.55 * (1 - base.smooth(t / FADE_IN))
    if t > DUR - FADE_OUT:
        k = base.smooth((t - (DUR - FADE_OUT)) / (FADE_OUT - 1 / FPS))
    if k > 0:
        img = (img.astype(np.float32) * (1 - k) + base.SOFT_WHITE * k).astype(np.uint8)
    return img


def main():
    src, snow = Sources(), base.Snow(seed=11)
    if PREVIEW:
        PREVIEW.mkdir(parents=True, exist_ok=True)
        for n in range(0, NFR, 6):
            cv2.imwrite(str(PREVIEW / f"p{n:04d}.jpg"), cv2.resize(render_frame(src, snow, n / FPS), (270, 480)))
        return
    OUT.parent.mkdir(parents=True, exist_ok=True)
    enc = subprocess.Popen([
        "ffmpeg", "-v", "error", "-y",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", str(MUSIC), "-map", "0:v", "-map", "1:a",
        "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-profile:v", "high",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-c:a", "aac", "-b:a", "256k", "-t", f"{DUR}", "-movflags", "+faststart", str(OUT)],
        stdin=subprocess.PIPE)
    for n in range(NFR):
        enc.stdin.write(render_frame(src, snow, n / FPS).tobytes())
    enc.stdin.close()
    enc.wait()
    print("wrote", OUT)


if __name__ == "__main__":
    main()
