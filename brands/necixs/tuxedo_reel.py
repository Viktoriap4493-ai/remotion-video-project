"""necix's Baby & Kids — baby tuxedo romper ("little gentleman"), dynamic kids' Reel.

Beat-synced edit to our own playful "Deck the Halls" arrangement (music/deck_the_halls_kids.py,
150 BPM): punch-in cuts on the beat, whip pans, zoom-blur and soft light-flash transitions on
section starts, slow-mo details (optical-flow interpolation, the clip is 30 fps). No snow,
no text, no logos, no colour grading.

Run:  python3 brands/necixs/tuxedo_reel.py [out.mp4] [--preview DIR]
"""
import math
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
CLIP = HERE / "assets/video/tuxedo_romper.mp4"
MUSIC = HERE / "music/deck_the_halls_kids.wav"

args = list(sys.argv[1:])
PREVIEW = None
if "--preview" in args:
    PREVIEW = Path(args[args.index("--preview") + 1])
    args = [a for a in args if a not in ("--preview", str(PREVIEW))]
OUT = Path(args[0]) if args else HERE.parent.parent / "Final Videos/NECIXS_Tuxedo_Reel.mp4"

FPS, W, H = 30, 1080, 1920
SRC_FPS = 30.0
DUR = 21.8
NFR = int(round(DUR * FPS))
BEAT = 0.4  # 150 BPM
b = lambda n: round(n * BEAT, 4)  # noqa: E731  beat n -> seconds
# sections: intro bar 0-4 beats, line 1 at beat 4, "Don we now" at 20, final line at 36, ta-da at 52

# tin: (type, seconds[, direction])
SHOTS = [
    dict(t=b(0), src=0.0, speed=1.0, zoom=(1.18, 1.0), c0=(0.45, 0.45), c1=(0.5, 0.5), ease="out"),
    dict(t=b(4), src=3.6, speed=0.6, zoom=(1.45, 1.5), c0=(0.56, 0.24), c1=(0.56, 0.24), tin=("cut", 0)),
    dict(t=b(6), src=5.0, speed=1.0, zoom=(1.08, 1.14), c0=(0.5, 0.45), c1=(0.5, 0.45), tin=("cut", 0)),
    dict(t=b(8), src=16.5, speed=0.6, zoom=(1.2, 1.28), c0=(0.5, 0.4), c1=(0.5, 0.38), tin=("zoom", 0.3)),
    dict(t=b(12), src=12.0, speed=1.0, zoom=(1.25, 1.3), c0=(0.5, 0.4), c1=(0.5, 0.42), tin=("whip", 0.27, (-1, 0))),
    dict(t=b(14), src=10.2, speed=1.0, zoom=(1.12, 1.18), c0=(0.5, 0.55), c1=(0.5, 0.55), tin=("cut", 0)),
    dict(t=b(16), src=7.9, speed=0.8, zoom=(1.1, 1.2), c0=(0.5, 0.55), c1=(0.5, 0.52), tin=("whip", 0.27, (0, 1))),
    dict(t=b(20), src=20.0, speed=1.0, zoom=(1.12, 1.0), c0=(0.5, 0.45), c1=(0.5, 0.5), tin=("flash", 0.4),
         ease="out"),
    dict(t=b(24), src=4.0, speed=0.7, zoom=(1.25, 1.32), c0=(0.55, 0.3), c1=(0.55, 0.3), tin=("zoom", 0.3)),
    dict(t=b(26), src=6.0, speed=1.0, zoom=(1.1, 1.15), c0=(0.5, 0.4), c1=(0.5, 0.4), tin=("cut", 0)),
    dict(t=b(28), src=2.0, speed=1.0, zoom=(1.05, 1.12), c0=(0.5, 0.45), c1=(0.5, 0.42), tin=("whip", 0.27, (1, 0))),
    dict(t=b(32), src=1.4, speed=1.0, zoom=(1.08, 1.14), c0=(0.5, 0.45), c1=(0.5, 0.42), tin=("cut", 0)),
    dict(t=b(34), src=18.6, speed=1.0, zoom=(1.06, 1.12), c0=(0.5, 0.45), c1=(0.5, 0.45), tin=("cut", 0)),
    dict(t=b(36), src=0.3, speed=1.0, zoom=(1.0, 1.15), c0=(0.5, 0.5), c1=(0.45, 0.45), tin=("flash", 0.4)),
    dict(t=b(40), src=3.8, speed=0.6, zoom=(1.5, 1.55), c0=(0.56, 0.22), c1=(0.56, 0.22), tin=("cut", 0)),
    dict(t=b(42), src=12.2, speed=1.0, zoom=(1.3, 1.36), c0=(0.5, 0.42), c1=(0.5, 0.42), tin=("cut", 0)),
    dict(t=b(44), src=8.6, speed=0.7, zoom=(1.12, 1.2), c0=(0.5, 0.55), c1=(0.5, 0.52), tin=("zoom", 0.3)),
    dict(t=b(48), src=10.5, speed=1.0, zoom=(1.15, 1.2), c0=(0.5, 0.55), c1=(0.5, 0.55), tin=("cut", 0)),
    dict(t=b(50), src=16.4, speed=0.4, zoom=(1.26, 1.16), c0=(0.5, 0.38), c1=(0.5, 0.4), tin=("flash", 0.35),
         ease="out"),
]
for i, s in enumerate(SHOTS):
    s.setdefault("tin", ("cut", 0))
    s["end"] = SHOTS[i + 1]["t"] if i + 1 < len(SHOTS) else DUR
FADE_OUT = 0.45
WHITE = np.float32([247, 248, 250])


def ease_io(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def ease_in(x):
    x = min(max(x, 0.0), 1.0)
    return x ** 3


# --------------------------------------------------------------------------- footage
class Footage:
    def __init__(self):
        cmd = ["ffmpeg", "-v", "error", "-i", str(CLIP), "-vf",
               "scale=in_color_matrix=bt709:in_range=tv:out_range=full,format=bgr24", "-f", "rawvideo", "-"]
        raw = subprocess.run(cmd, capture_output=True, check=True).stdout
        self.src = np.frombuffer(raw, np.uint8).reshape(-1, 1280, 720, 3)
        self.n = len(self.src)
        self.cache = {}
        self.flow = {}
        self.dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)

    def get(self, i):
        i = min(max(i, 0), self.n - 1)
        if i not in self.cache:
            if len(self.cache) > 60:
                self.cache.clear()
            up = cv2.resize(self.src[i], (W, H), interpolation=cv2.INTER_LANCZOS4)
            blur = cv2.GaussianBlur(up, (0, 0), 1.2)
            self.cache[i] = cv2.addWeighted(up, 1.35, blur, -0.35, 0)
        return self.cache[i]

    def interp(self, f):
        i0 = int(math.floor(f))
        a = f - i0
        if a < 0.08:
            return self.get(i0)
        if a > 0.92:
            return self.get(i0 + 1)
        if i0 not in self.flow:
            g0 = cv2.cvtColor(cv2.resize(self.get(i0), (W // 2, H // 2)), cv2.COLOR_BGR2GRAY)
            g1 = cv2.cvtColor(cv2.resize(self.get(i0 + 1), (W // 2, H // 2)), cv2.COLOR_BGR2GRAY)
            self.flow = {i0: (cv2.resize(self.dis.calc(g0, g1, None), (W, H)) * 2,
                              cv2.resize(self.dis.calc(g1, g0, None), (W, H)) * 2)}
        f01, f10 = self.flow[i0]
        gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
        w0 = cv2.remap(self.get(i0), gx - f01[..., 0] * a, gy - f01[..., 1] * a, cv2.INTER_LINEAR,
                       borderMode=cv2.BORDER_REFLECT)
        w1 = cv2.remap(self.get(i0 + 1), gx - f10[..., 0] * (1 - a), gy - f10[..., 1] * (1 - a),
                       cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        return cv2.addWeighted(w0, 1 - a, w1, a, 0)


# --------------------------------------------------------------------------- render
def place(img, z, c):
    cx = min(max(c[0], 0.5 / z), 1 - 0.5 / z) * W
    cy = min(max(c[1], 0.5 / z), 1 - 0.5 / z) * H
    m = np.float32([[z, 0, W / 2 - z * cx], [0, z, H / 2 - z * cy]])
    return cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def shot_frame(ft, s, t, extra=1.0):
    u = t - s["t"]
    f = (s["src"] + u * s["speed"]) * SRC_FPS
    img = ft.interp(f) if s["speed"] < 0.95 else ft.get(int(round(f)))
    x = u / (s["end"] - s["t"])
    e = ease_out(x) if s.get("ease") == "out" else ease_io(x)
    z = s["zoom"][0] + (s["zoom"][1] - s["zoom"][0]) * e
    c = (s["c0"][0] + (s["c1"][0] - s["c0"][0]) * e, s["c0"][1] + (s["c1"][1] - s["c0"][1]) * e)
    if s["tin"][0] == "cut" and s["t"] > 0:
        z *= 1 + 0.07 * (1 - ease_out(u / 0.25))  # soft punch-in on the beat
    return place(img, z * extra, c)


def radial_blur(img, amount, n=7):
    if amount < 0.005:
        return img
    acc = img.astype(np.float32)
    for k in range(1, n):
        acc += place(img, 1 + amount * k / (n - 1), (0.5, 0.5)).astype(np.float32)
    return (acc / n).astype(np.uint8)


def shift(img, dx, dy):
    m = np.float32([[1, 0, dx], [0, 1, dy]])
    return cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


_gx, _gy = np.meshgrid(np.linspace(0, 1, W, dtype=np.float32), np.linspace(0, 1, H, dtype=np.float32))
LEAK = np.clip(1.25 - np.sqrt((_gx - 0.15) ** 2 + ((_gy - 0.2) * 0.8) ** 2) * 1.1, 0, 1)[..., None]
LIGHT = np.float32([235, 244, 255])  # soft warm-white


def transition(ft, a, bsh, t):
    typ, dur = bsh["tin"][0], bsh["tin"][1]
    p = (t - (bsh["t"] - dur / 2)) / dur
    if typ == "zoom":
        if p < 0.5:
            q = ease_in(p * 2)
            return radial_blur(shot_frame(ft, a, t, 1 + 0.6 * q), 0.16 * q)
        q = 1 - ease_out((p - 0.5) * 2)
        return radial_blur(shot_frame(ft, bsh, t, 1 + 0.5 * q), 0.13 * q)
    if typ == "whip":
        d = bsh["tin"][2]
        span = W if d[0] else H
        off = ease_io(p) * span
        A = shift(shot_frame(ft, a, t), -d[0] * off, -d[1] * off)
        Bf = shift(shot_frame(ft, bsh, t), d[0] * (span - off), d[1] * (span - off))
        img = A.copy()
        if d[0] > 0:
            img[:, int(round(W - off)):] = Bf[:, int(round(W - off)):]
        elif d[0] < 0:
            img[:, :int(round(off))] = Bf[:, :int(round(off))]
        elif d[1] > 0:
            img[int(round(H - off)):] = Bf[int(round(H - off)):]
        else:
            img[:int(round(off))] = Bf[:int(round(off))]
        L = int(4 + 200 * math.sin(math.pi * p) ** 1.3)
        return cv2.blur(img, (L, 1) if d[0] else (1, L)) if L >= 3 else img
    if typ == "flash":
        A = shot_frame(ft, a, t).astype(np.float32)
        Bf = shot_frame(ft, bsh, t).astype(np.float32)
        m = ease_io((p - 0.3) / 0.4)
        img = A * (1 - m) + Bf * m
        amt = math.sin(math.pi * min(max(p, 0), 1)) ** 1.5 * 0.8
        img = 255 - (255 - img) * (255 - LEAK * LIGHT * amt) / 255
        return np.clip(img, 0, 255).astype(np.uint8)
    raise ValueError(typ)


def render_frame(ft, t):
    for i, s in enumerate(SHOTS):
        if i and s["tin"][1] > 0 and abs(t - s["t"]) < s["tin"][1] / 2:
            img = transition(ft, SHOTS[i - 1], s, t)
            break
    else:
        img = shot_frame(ft, next(s for s in reversed(SHOTS) if t >= s["t"] - 1e-9), t)
    if t > DUR - FADE_OUT:
        k = ease_io((t - (DUR - FADE_OUT)) / (FADE_OUT - 1 / FPS))
        img = (img.astype(np.float32) * (1 - k) + WHITE * k).astype(np.uint8)
    return img


def main():
    ft = Footage()
    if PREVIEW:
        PREVIEW.mkdir(parents=True, exist_ok=True)
        for n in range(0, NFR, 6):
            cv2.imwrite(str(PREVIEW / f"p{n:04d}.jpg"), cv2.resize(render_frame(ft, n / FPS), (270, 480)))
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
        enc.stdin.write(render_frame(ft, n / FPS).tobytes())
    enc.stdin.close()
    enc.wait()
    print("wrote", OUT)


if __name__ == "__main__":
    main()
