"""necix's Baby & Kids — "Happy" reindeer set, gentle Christmas Reel (9:16, 1080x1920, 30 fps).

Soft, cosy edit: slow motion from the 60 fps clips, slow Ken Burns moves on the photo,
eased dissolves on the bars of "Christmas Is Coming" (taken from the screen recording),
and a light, sparse snowfall. No text, no logos, no colour grading.

Run:  python3 brands/necixs/reindeer_reel.py [out.mp4] [--preview DIR]
"""
import math
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
VID = HERE / "assets/video"
CLIPS = {"A": VID / "reindeer_bodysuit.mp4", "B": VID / "reindeer_tutu_skirt.mp4"}
PHOTO = HERE / "assets/images/reindeer_set.jpg"
MUSIC = VID / "christmas_is_coming_music.mp4"
MUSIC_IN = 1.63  # the song starts here; before that the recording plays another clip

args = [a for a in sys.argv[1:]]
PREVIEW = None
if "--preview" in args:
    PREVIEW = Path(args[args.index("--preview") + 1])
    args = [a for a in args if a not in ("--preview", str(PREVIEW))]
OUT = Path(args[0]) if args else HERE.parent.parent / "Final Videos/NECIXS_Reindeer_Reel.mp4"

FPS = 30
W, H = 1080, 1920
DUR = 19.62  # 10 bars of the song, ends on a bar line
NFR = int(round(DUR * FPS))
SRC_FPS = 60.0

# Bar lines of the song (output time). Melody only until 5.94, then the beat comes in.
BAR = [0.0, 2.02, 3.97, 5.94, 7.84, 9.77, 11.77, 13.74, 15.72, 17.71, 19.62]
HALF = {"b4h": 8.80, "b6h": 12.74, "b8h": 16.71}

# Photo coordinates are in the 1512x2016 photo. "w" = width of the 9:16 window in photo px.
# Video shots: src = clip time at shot start, speed, zoom (z0, z1), centre c0 -> c1 (normalised).
SHOTS = [
    dict(t=BAR[0], kind="A", src=0.05, speed=0.5, zoom=(1.0, 1.1), c0=(0.5, 0.5), c1=(0.5, 0.45)),
    dict(t=BAR[1], kind="A", src=1.60, speed=0.5, zoom=(1.16, 1.24), c0=(0.66, 0.42), c1=(0.62, 0.38),
         tin=0.5),
    dict(t=BAR[2], kind="P", p0=(700, 940, 700), p1=(690, 920, 520), tin=0.5),   # reindeer face, push in
    dict(t=BAR[3], kind="B", src=0.40, speed=0.5, zoom=(1.12, 1.0), c0=(0.5, 0.55), c1=(0.5, 0.5),
         tin=0.35, glow=0.22),
    dict(t=BAR[4], kind="B", src=2.00, speed=0.5, zoom=(1.55, 1.45), c0=(0.36, 0.6), c1=(0.46, 0.6),
         tin=0.3),  # tulle snowflakes
    dict(t=HALF["b4h"], kind="A", src=4.05, speed=0.5, zoom=(1.02, 1.08), c0=(0.5, 0.5), c1=(0.5, 0.5),
         tin=0.3),
    dict(t=BAR[5], kind="A", src=2.35, speed=0.5, zoom=(1.0, 1.1), c0=(0.55, 0.45), c1=(0.55, 0.5),
         tin=0.4),
    dict(t=BAR[6], kind="P", p0=(630, 1060, 620), p1=(780, 1080, 620), tin=0.3),  # "Happy" + rib knit
    dict(t=HALF["b6h"], kind="B", src=4.00, speed=0.5, zoom=(1.45, 1.55), c0=(0.45, 0.62), c1=(0.52, 0.62),
         tin=0.3),
    dict(t=BAR[7], kind="A", src=6.40, speed=0.5, zoom=(1.12, 1.0), c0=(0.5, 0.45), c1=(0.5, 0.5),
         tin=0.4),
    dict(t=BAR[8], kind="B", src=7.00, speed=0.5, zoom=(1.3, 1.36), c0=(0.5, 0.42), c1=(0.5, 0.45),
         tin=0.3),
    dict(t=HALF["b8h"], kind="P", p0=(690, 930, 520), p1=(690, 925, 450), tin=0.3),  # nose + bow macro
    dict(t=BAR[9], kind="P", p0=(690, 1180, 1000), p1=(680, 1150, 1134), tin=0.45, glow=0.15),  # finale
]
for i, s in enumerate(SHOTS):
    s.setdefault("tin", 0.0)
    s["end"] = SHOTS[i + 1]["t"] if i + 1 < len(SHOTS) else DUR
FADE_IN = 0.5
FADE_OUT = 0.9
SOFT_WHITE = np.float32([246, 248, 251])  # BGR


def smooth(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def sine_io(x):
    x = min(max(x, 0.0), 1.0)
    return 0.5 - 0.5 * math.cos(math.pi * x)


# --------------------------------------------------------------------------- sources
def decode(path):
    cmd = ["ffmpeg", "-v", "error", "-i", str(path), "-vf",
           "scale=in_color_matrix=bt709:in_range=tv:out_range=full,format=bgr24", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    w, h = 720, 1280
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)


class Sources:
    def __init__(self):
        self.clips = {k: decode(p) for k, p in CLIPS.items()}
        self.cache = {}
        self.photo = cv2.imread(str(PHOTO))  # EXIF orientation applied -> 1512x2016

    def frame(self, kind, i):
        clip = self.clips[kind]
        i = min(max(i, 0), len(clip) - 1)
        key = (kind, i)
        if key not in self.cache:
            if len(self.cache) > 80:
                self.cache.clear()
            up = cv2.resize(clip[i], (W, H), interpolation=cv2.INTER_LANCZOS4)
            blur = cv2.GaussianBlur(up, (0, 0), 1.2)
            self.cache[key] = cv2.addWeighted(up, 1.35, blur, -0.35, 0)
        return self.cache[key]


def place(img, z, c):
    cx = min(max(c[0], 0.5 / z), 1 - 0.5 / z) * W
    cy = min(max(c[1], 0.5 / z), 1 - 0.5 / z) * H
    m = np.float32([[z, 0, W / 2 - z * cx], [0, z, H / 2 - z * cy]])
    return cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def photo_window(src, cx, cy, w):
    h = w * H / W
    ph, pw = src.shape[:2]
    w = min(w, pw, ph * W / H)
    h = w * H / W
    cx = min(max(cx, w / 2), pw - w / 2)
    cy = min(max(cy, h / 2), ph - h / 2)
    s = W / w
    m = np.float32([[s, 0, W / 2 - s * cx], [0, s, H / 2 - s * cy]])
    flags = cv2.INTER_AREA if s < 1 else cv2.INTER_LANCZOS4
    return cv2.warpAffine(src, m, (W, H), flags=flags | cv2.WARP_FILL_OUTLIERS, borderMode=cv2.BORDER_REFLECT)


def shot_frame(src, shot, t):
    d = shot["end"] - shot["t"]
    # moves run across the whole visible span, including the dissolve overlap
    nxt = next((s for s in SHOTS if s["t"] > shot["t"]), None)
    lo = shot["t"] - shot["tin"] / 2
    hi = shot["end"] + (nxt["tin"] / 2 if nxt else 0)
    e = sine_io((t - lo) / (hi - lo))
    if shot["kind"] == "P":
        (x0, y0, w0), (x1, y1, w1) = shot["p0"], shot["p1"]
        img = photo_window(src.photo, x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, w0 + (w1 - w0) * e)
    else:
        u = t - shot["t"]
        fi = int(round((shot["src"] + u * shot["speed"]) * SRC_FPS))
        img = src.frame(shot["kind"], fi)
        z0, z1 = shot["zoom"]
        c = (shot["c0"][0] + (shot["c1"][0] - shot["c0"][0]) * e,
             shot["c0"][1] + (shot["c1"][1] - shot["c0"][1]) * e)
        img = place(img, z0 + (z1 - z0) * e, c)
    del d
    return img


# --------------------------------------------------------------------------- snow
class Snow:
    """Sparse, slow, semi-transparent snowflakes; denser near the edges, light over the centre."""

    def __init__(self, n=34, seed=7):
        rng = np.random.default_rng(seed)
        self.flakes = []
        for _ in range(n):
            # bias x toward the sides so the clothes in the middle stay clear
            side = rng.random()
            if side < 0.38:
                x = rng.uniform(0, 0.24)
            elif side < 0.76:
                x = rng.uniform(0.76, 1.0)
            else:
                x = rng.uniform(0.24, 0.76)
            depth = rng.uniform(0, 1)  # 0 far .. 1 near
            self.flakes.append(dict(
                x=x * W, y=rng.uniform(-0.1, 1.1) * H,
                r=2.6 + depth * 5.0 + (rng.random() < 0.08) * 3,
                vy=28 + depth * 42,                     # px / s
                amp=10 + rng.uniform(0, 26), freq=rng.uniform(0.25, 0.6), ph=rng.uniform(0, 6.28),
                a=0.38 + depth * 0.4,
                star=rng.random() < 0.35 and depth > 0.45,
                rot=rng.uniform(0, 6.28), vr=rng.uniform(-0.6, 0.6),
                centre=0.24 <= x <= 0.76,
            ))
        self.sprites = {}
        self.halos = {}

    def sprite(self, r, star):
        key = (round(r * 2) / 2, star)
        if key in self.sprites:
            return self.sprites[key]
        size = int(math.ceil(r * 4)) | 1
        c = size // 2
        a = np.zeros((size, size), np.float32)
        if star:
            for k in range(3):
                ang = k * math.pi / 3
                dx, dy = math.cos(ang) * r * 1.6, math.sin(ang) * r * 1.6
                cv2.line(a, (int(c - dx), int(c - dy)), (int(c + dx), int(c + dy)), 1.0,
                         max(1, int(r * 0.35)), cv2.LINE_AA)
            cv2.circle(a, (c, c), max(1, int(r * 0.45)), 1.0, -1, cv2.LINE_AA)
            a = cv2.GaussianBlur(a, (0, 0), max(0.5, r * 0.18))
        else:
            cv2.circle(a, (c, c), max(1, int(round(r))), 1.0, -1, cv2.LINE_AA)
            a = cv2.GaussianBlur(a, (0, 0), max(0.6, r * 0.45))
        a /= a.max() + 1e-6
        self.sprites[key] = a
        return a

    def halo(self, sp):
        key = id(sp)
        if key not in self.halos:
            self.halos[key] = (sp, np.clip(cv2.GaussianBlur(sp, (0, 0), max(1.0, sp.shape[0] / 8)) * 1.6, 0, 1))
        return self.halos[key][1]

    def draw(self, img, t, strength=1.0):
        out = img.astype(np.float32)
        for f in self.flakes:
            y = (f["y"] + f["vy"] * t) % (H * 1.2) - H * 0.1
            x = f["x"] + f["amp"] * math.sin(f["freq"] * t * 6.283 + f["ph"])
            sp = self.sprite(f["r"], f["star"])
            if f["star"]:
                ang = math.degrees(f["rot"] + f["vr"] * t)
                m = cv2.getRotationMatrix2D((sp.shape[1] / 2, sp.shape[0] / 2), ang, 1.0)
                sp = cv2.warpAffine(sp, m, sp.shape[::-1])
            alpha = f["a"] * strength * (0.55 if f["centre"] else 1.0)
            h, w = sp.shape
            x0, y0 = int(x - w / 2), int(y - h / 2)
            xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
            if xa >= xb or ya >= yb:
                continue
            a = sp[ya - y0:yb - y0, xa - x0:xb - x0, None] * alpha
            sh = self.halo(sp)[ya - y0:yb - y0, xa - x0:xb - x0, None] * alpha * 0.22
            roi = out[ya:yb, xa:xb]
            roi = roi * (1 - sh) + np.float32([120, 105, 100]) * sh  # faint cool halo: reads on white
            out[ya:yb, xa:xb] = roi * (1 - a) + 255.0 * a
        return out.clip(0, 255).astype(np.uint8)


# --------------------------------------------------------------------------- compose
def render_frame(src, snow, t):
    img = None
    for i, s in enumerate(SHOTS):
        if i > 0 and s["tin"] > 0 and abs(t - s["t"]) < s["tin"] / 2:
            p = sine_io((t - (s["t"] - s["tin"] / 2)) / s["tin"])
            a = shot_frame(src, SHOTS[i - 1], t).astype(np.float32)
            b = shot_frame(src, s, t).astype(np.float32)
            img = a * (1 - p) + b * p
            glow = s.get("glow", 0.0)
            if glow:
                k = math.sin(math.pi * p) * glow
                img = img * (1 - k) + SOFT_WHITE * k
            img = img.astype(np.uint8)
            break
    if img is None:
        s = next(s for s in reversed(SHOTS) if t >= s["t"] - 1e-9)
        img = shot_frame(src, s, t)
    img = snow.draw(img, t)
    k = 0.0
    if t < FADE_IN:
        k = 0.55 * (1 - smooth(t / FADE_IN))
    if t > DUR - FADE_OUT:
        k = smooth((t - (DUR - FADE_OUT)) / (FADE_OUT - 1 / FPS))
    if k > 0:
        img = (img.astype(np.float32) * (1 - k) + SOFT_WHITE * k).astype(np.uint8)
    return img


def main():
    src = Sources()
    snow = Snow()
    if PREVIEW:
        PREVIEW.mkdir(parents=True, exist_ok=True)
        for n in range(0, NFR, 6):
            cv2.imwrite(str(PREVIEW / f"p{n:04d}.jpg"), cv2.resize(render_frame(src, snow, n / FPS), (270, 480)))
        return
    OUT.parent.mkdir(parents=True, exist_ok=True)
    fo = DUR - 1.3
    enc = subprocess.Popen([
        "ffmpeg", "-v", "error", "-y",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-ss", f"{MUSIC_IN}", "-t", f"{DUR}", "-i", str(MUSIC),
        "-map", "0:v", "-map", "1:a",
        "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-af", f"afade=t=in:st=0:d=0.04,afade=t=out:st={fo:.2f}:d=1.3:curve=qsin",
        "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-profile:v", "high",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-t", f"{DUR}", "-movflags", "+faststart", str(OUT)],
        stdin=subprocess.PIPE)
    for n in range(NFR):
        enc.stdin.write(render_frame(src, snow, n / FPS).tobytes())
        if n % 90 == 0:
            print(f"frame {n}/{NFR}", flush=True)
    enc.stdin.close()
    enc.wait()
    print("wrote", OUT)


if __name__ == "__main__":
    main()
