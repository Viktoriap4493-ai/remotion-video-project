"""necix's Baby & Kids — Christmas Reel (9:16, 1080x1920, 30 fps).

Beat-synced edit of the product footage to the original Christmas track
from the client's second video. No text, no logos, no colour grading —
the clothes keep their real colours.

Run:  python3 brands/necixs/christmas_reel.py [out.mp4] [--preview]
"""
import math
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
RAW = HERE / "assets/video/christmas_raw.mp4"          # 720x1280, 50 s, all footage
EDIT = HERE / "assets/video/christmas_music_edit.mov"  # 1080x1920, 19.3 s, music + HQ cuts
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else \
    HERE.parent.parent / "Final Videos/NECIXS_Christmas_Reel.mp4"
PREVIEW = "--preview" in sys.argv

FPS = 30
W, H = 1080, 1920
DUR = 19.3
NFR = int(round(DUR * FPS))

# Beat grid of the track (136 BPM), detected with librosa.
BEATS = [0.03, 0.47, 0.91, 1.35, 1.79, 2.23, 2.67, 3.11, 3.53, 3.99, 4.41, 4.83, 5.27,
         5.69, 6.13, 6.57, 7.01, 7.48, 7.94, 8.41, 8.82, 9.24, 9.71, 10.15, 10.59,
         11.15, 11.61, 12.05, 12.47, 12.93, 13.37, 13.82, 14.28, 14.72, 15.16, 15.63,
         16.07, 16.49, 16.93, 17.37, 17.81, 18.25]
B = BEATS

# --------------------------------------------------------------------------- shots
# src: raw-footage time (s) at shot start; speed: [(u, speed)] keyframes in shot-local
# seconds; zoom: (z0, z1); c0/c1: normalised source point kept in the frame centre;
# tin: incoming transition (type, duration s, extra).
SHOTS = [
    # Intro — hanger trio, zoom-out reveal
    dict(t=0.0, src=0.10, speed=[(0, 1.0)], zoom=(1.22, 1.0), c0=(0.5, 0.42), c1=(0.5, 0.5),
         ease="out", tin=("cut", 0)),
    # Poinsettia detail
    dict(t=B[2], src=5.30, speed=[(0, 0.75)], zoom=(1.06, 1.16), c0=(0.55, 0.5), c1=(0.6, 0.46),
         tin=("zoom", 0.30)),
    # Hand over the fabric / candy cane
    dict(t=B[4], src=2.55, speed=[(0, 1.1)], zoom=(1.04, 1.12), c0=(0.5, 0.55), c1=(0.48, 0.6),
         tin=("whip", 0.27, (0, 1))),
    # Speed ramp: lift the red one -> reveal "Merry Christmas" print, slow-mo hold
    dict(t=B[6], src=6.30, speed=[(0, 1.7), (0.25, 1.7), (0.45, 0.33), (2, 0.33)],
         zoom=(1.0, 1.12), c0=(0.5, 0.5), c1=(0.62, 0.52), tin=("cut", 0)),
    # Flat-lay collection
    dict(t=B[10], src=11.85, speed=[(0, 1.0)], zoom=(1.0, 1.08), c0=(0.5, 0.5), c1=(0.5, 0.48),
         tin=("whip", 0.30, (-1, 0))),
    # Closer: elf belt
    dict(t=B[12], src=16.65, speed=[(0, 1.0)], zoom=(1.0, 1.06), c0=(0.5, 0.5), c1=(0.5, 0.52),
         tin=("cut", 0)),
    # Pan to the white print
    dict(t=B[14], src=18.55, speed=[(0, 1.0)], zoom=(1.04, 1.12), c0=(0.55, 0.45), c1=(0.6, 0.4),
         tin=("cut", 0)),
    # Red poinsettia on the flat-lay
    dict(t=B[16], src=25.30, speed=[(0, 0.9)], zoom=(1.08, 1.0), c0=(0.45, 0.45), c1=(0.5, 0.5),
         tin=("whip", 0.27, (1, 0))),
    # Breath: trio on the boucle sofa in the sun
    dict(t=B[18], src=34.60, speed=[(0, 0.95)], zoom=(1.18, 1.0), c0=(0.5, 0.45), c1=(0.5, 0.5),
         ease="out", tin=("flash", 0.40)),
    # Speed ramp: pull the red one away, rush across, slow into the print
    dict(t=B[22], src=37.75, speed=[(0, 1.4), (0.45, 1.4), (0.6, 5.0), (0.9, 5.0), (1.15, 0.6),
                                    (3, 0.6)],
         zoom=(1.02, 1.08), c0=(0.5, 0.5), c1=(0.5, 0.5), tin=("cut", 0)),
    # Hero detail: chimney print in the sunlight
    dict(t=B[26], src=41.55, speed=[(0, 0.9)], zoom=(1.0, 1.2), c0=(0.5, 0.5), c1=(0.42, 0.46),
         tin=("cut", 0)),
    # Pan on to the green elf
    dict(t=B[30], src=44.40, speed=[(0, 2.0)], zoom=(1.0, 1.05), c0=(0.5, 0.5), c1=(0.5, 0.5),
         tin=("zoom", 0.30)),
    # Elf belt + candy cane
    dict(t=B[32], src=46.90, speed=[(0, 0.8)], zoom=(1.1, 1.2), c0=(0.55, 0.5), c1=(0.52, 0.55),
         tin=("cut", 0)),
    # Beat montage (one shot per beat)
    dict(t=B[34], src=5.55, speed=[(0, 1.0)], zoom=(1.22, 1.3), c0=(0.6, 0.45), c1=(0.6, 0.45),
         tin=("cut", 0)),
    dict(t=B[35], src=42.30, speed=[(0, 1.0)], zoom=(1.35, 1.42), c0=(0.42, 0.45), c1=(0.42, 0.45),
         tin=("cut", 0)),
    dict(t=B[36], src=17.30, speed=[(0, 1.0)], zoom=(1.3, 1.38), c0=(0.5, 0.55), c1=(0.5, 0.55),
         tin=("cut", 0)),
    dict(t=B[37], src=35.40, speed=[(0, 1.0)], zoom=(1.18, 1.25), c0=(0.5, 0.45), c1=(0.5, 0.45),
         tin=("cut", 0)),
    # Finale — the whole collection, slow zoom-out
    dict(t=B[38], src=11.95, speed=[(0, 0.68)], zoom=(1.16, 1.0), c0=(0.5, 0.5), c1=(0.5, 0.5),
         ease="out", tin=("flash", 0.36)),
]
for i, s in enumerate(SHOTS):
    s["end"] = SHOTS[i + 1]["t"] if i + 1 < len(SHOTS) else DUR
FADE_OUT = (18.75, DUR)


# --------------------------------------------------------------------------- easing
def ease_in_out(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def ease_in(x):
    x = min(max(x, 0.0), 1.0)
    return x ** 3


# --------------------------------------------------------------------------- time maps
def speed_at(shot, u):
    k = shot["speed"]
    if u <= k[0][0]:
        return k[0][1]
    for (u0, s0), (u1, s1) in zip(k, k[1:]):
        if u <= u1:
            return s0 + (s1 - s0) * (u - u0) / (u1 - u0)
    return k[-1][1]


def src_time(shot, u):
    """Source time at shot-local time u (integral of the speed curve)."""
    n = max(1, int(abs(u) * 600))
    du = u / n
    acc = 0.0
    for i in range(n):
        acc += speed_at(shot, (i + 0.5) * du) * du
    return shot["src"] + acc


# --------------------------------------------------------------------------- footage
def thumbs(path):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vf", "scale=36:64,format=gray",
                        "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(p, np.uint8).reshape(-1, 64 * 36).astype(np.float32)
    a -= a.mean(1, keepdims=True)
    a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-6
    return a


def hq_map():
    """raw frame index -> frame index in the 1080p edit (same footage, sharper)."""
    a, b = thumbs(RAW), thumbs(EDIT)
    s = b @ a.T
    m = {}
    for ei in range(len(b)):
        ri = int(s[ei].argmax())
        if s[ei, ri] > 0.995 and (ri not in m or s[ei, ri] > s[m[ri], ri]):
            m[ri] = ei
    return m


def decode(path, w, h, wanted):
    out = {}
    cmd = ["ffmpeg", "-v", "error", "-i", str(path), "-vf",
           "scale=in_color_matrix=bt709:in_range=tv:out_range=full,format=bgr24",
           "-f", "rawvideo", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    size = w * h * 3
    i = 0
    last = max(wanted) if wanted else -1
    while i <= last:
        buf = p.stdout.read(size)
        if len(buf) < size:
            break
        if i in wanted:
            out[i] = np.frombuffer(buf, np.uint8).reshape(h, w, 3).copy()
        i += 1
    p.kill()
    return out


class Footage:
    def __init__(self):
        self.hq = hq_map()
        self.n = 1507
        self.frames = {}
        self.flow_cache = {}
        self.dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)

    def load(self, needed):
        needed = {min(max(i, 0), self.n - 1) for i in needed}
        hq_need = {self.hq[i] for i in needed if i in self.hq}
        raw_need = {i for i in needed if i not in self.hq}
        print(f"decoding {len(hq_need)} HQ + {len(raw_need)} upscaled frames", flush=True)
        inv = {v: k for k, v in self.hq.items()}
        for ei, img in decode(EDIT, 1080, 1920, hq_need).items():
            self.frames[inv[ei]] = img
        for ri, img in decode(RAW, 720, 1280, raw_need).items():
            up = cv2.resize(img, (W, H), interpolation=cv2.INTER_LANCZOS4)
            blur = cv2.GaussianBlur(up, (0, 0), 1.3)
            self.frames[ri] = cv2.addWeighted(up, 1.45, blur, -0.45, 0)

    def get(self, i):
        return self.frames[min(max(i, 0), self.n - 1)]

    def interp(self, f):
        """Optical-flow interpolated frame at fractional index f."""
        i0 = int(math.floor(f))
        a = f - i0
        if a < 0.06:
            return self.get(i0)
        if a > 0.94:
            return self.get(i0 + 1)
        key = i0
        if key not in self.flow_cache:
            g0 = cv2.cvtColor(cv2.resize(self.get(i0), (W // 2, H // 2)), cv2.COLOR_BGR2GRAY)
            g1 = cv2.cvtColor(cv2.resize(self.get(i0 + 1), (W // 2, H // 2)), cv2.COLOR_BGR2GRAY)
            f01 = cv2.resize(self.dis.calc(g0, g1, None), (W, H)) * 2
            f10 = cv2.resize(self.dis.calc(g1, g0, None), (W, H)) * 2
            self.flow_cache = {key: (f01, f10)}
        f01, f10 = self.flow_cache[key]
        gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
        # backward warp each frame towards time a
        m0x, m0y = gx - f01[..., 0] * a, gy - f01[..., 1] * a
        m1x, m1y = gx - f10[..., 0] * (1 - a), gy - f10[..., 1] * (1 - a)
        w0 = cv2.remap(self.get(i0), m0x, m0y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        w1 = cv2.remap(self.get(i0 + 1), m1x, m1y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        return cv2.addWeighted(w0, 1 - a, w1, a, 0)


def frames_for(shot, u):
    """Raw frame indices (and how to combine them) for shot-local time u."""
    s = src_time(shot, u)
    sp = speed_at(shot, u)
    f = s * FPS
    if sp > 1.8:  # motion blur: 180-degree shutter
        span = sp * 0.5
        n = min(9, max(3, int(round(span * 1.5))))
        return ("blur", [int(round(f - span / 2 + span * k / (n - 1))) for k in range(n)])
    if sp < 0.95:
        return ("interp", f)
    return ("single", int(round(f)))


# --------------------------------------------------------------------------- render
def place(img, z, c):
    """Scale img by z keeping normalised source point c in the centre (cover-safe)."""
    cx = min(max(c[0], 0.5 / z), 1 - 0.5 / z) * W
    cy = min(max(c[1], 0.5 / z), 1 - 0.5 / z) * H
    m = np.float32([[z, 0, W / 2 - z * cx], [0, z, H / 2 - z * cy]])
    if abs(z - 1) < 1e-4 and abs(m[0, 2]) < 0.01 and abs(m[1, 2]) < 0.01:
        return img
    return cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def shot_frame(ft, shot, t, extra_zoom=1.0):
    u = t - shot["t"]
    kind, v = frames_for(shot, u)
    if kind == "single":
        img = ft.get(v)
    elif kind == "interp":
        img = ft.interp(v)
    else:
        img = np.mean([ft.get(i).astype(np.float32) for i in v], axis=0).astype(np.uint8)
    d = shot["end"] - shot["t"]
    x = u / d
    e = ease_out(x) if shot.get("ease") == "out" else ease_in_out(x)
    z0, z1 = shot["zoom"]
    z = (z0 + (z1 - z0) * e)
    c = (shot["c0"][0] + (shot["c1"][0] - shot["c0"][0]) * e,
         shot["c0"][1] + (shot["c1"][1] - shot["c0"][1]) * e)
    # punch-in on hard cuts
    if shot["tin"][0] == "cut" and shot["t"] > 0:
        z *= 1 + 0.06 * (1 - ease_out(u / 0.22))
    return place(img, z * extra_zoom, c)


def radial_blur(img, amount):
    if amount < 0.005:
        return img
    acc = img.astype(np.float32)
    n = 7
    for k in range(1, n):
        acc += place(img, 1 + amount * k / (n - 1), (0.5, 0.5)).astype(np.float32)
    return (acc / n).astype(np.uint8)


def dir_blur(img, d, length):
    L = int(length)
    if L < 3:
        return img
    k = (L, 1) if d[0] else (1, L)
    return cv2.blur(img, k)


def shift(img, dx, dy):
    m = np.float32([[1, 0, dx], [0, 1, dy]])
    return cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


_gx, _gy = np.meshgrid(np.linspace(0, 1, W, dtype=np.float32), np.linspace(0, 1, H, dtype=np.float32))
LEAK = np.clip(1.25 - np.sqrt((_gx - 0.1) ** 2 + ((_gy - 0.15) * 0.8) ** 2) * 1.1, 0, 1)[..., None]
WARM = np.array([215, 238, 255], np.float32)  # BGR, soft warm light


def transition(ft, a, b, t):
    typ, dur = b["tin"][0], b["tin"][1]
    p = (t - (b["t"] - dur / 2)) / dur
    if typ == "zoom":
        if p < 0.5:
            q = ease_in(p * 2)
            img = shot_frame(ft, a, t, 1 + 0.8 * q)
            return radial_blur(img, 0.22 * q)
        q = 1 - ease_out((p - 0.5) * 2)
        img = shot_frame(ft, b, t, 1 + 0.6 * q)
        return radial_blur(img, 0.18 * q)
    if typ == "whip":
        # push-whip: outgoing and incoming shots travel together, motion-blurred
        d = b["tin"][2]
        q = ease_in_out(p)
        span = W if d[0] else H
        off = q * span
        A = shift(shot_frame(ft, a, t), -d[0] * off, -d[1] * off)
        Bf = shift(shot_frame(ft, b, t), d[0] * (span - off), d[1] * (span - off))
        if d[0]:
            edge = int(round(W - off)) if d[0] > 0 else int(round(off))
            img = A.copy()
            if d[0] > 0:
                img[:, edge:] = Bf[:, edge:]
            else:
                img[:, :edge] = Bf[:, :edge]
        else:
            edge = int(round(H - off)) if d[1] > 0 else int(round(off))
            img = A.copy()
            if d[1] > 0:
                img[edge:] = Bf[edge:]
            else:
                img[:edge] = Bf[:edge]
        return dir_blur(img, d, 4 + 220 * math.sin(math.pi * p) ** 1.3)
    if typ == "flash":
        A = shot_frame(ft, a, t).astype(np.float32)
        Bf = shot_frame(ft, b, t).astype(np.float32)
        m = ease_in_out((p - 0.3) / 0.4)
        img = A * (1 - m) + Bf * m
        amt = math.sin(math.pi * min(max(p, 0), 1)) ** 1.5 * 0.85
        light = LEAK * WARM * amt
        img = 255 - (255 - img) * (255 - light) / 255
        return np.clip(img, 0, 255).astype(np.uint8)
    raise ValueError(typ)


def render_frame(ft, t):
    for i, s in enumerate(SHOTS):
        if i > 0 and s["tin"][1] > 0 and abs(t - s["t"]) < s["tin"][1] / 2:
            img = transition(ft, SHOTS[i - 1], s, t)
            break
    else:
        s = next(s for s in reversed(SHOTS) if t >= s["t"] - 1e-9)
        img = shot_frame(ft, s, t)
    if t > FADE_OUT[0]:
        k = ease_in_out((t - FADE_OUT[0]) / (FADE_OUT[1] - FADE_OUT[0] - 1 / FPS))
        img = (img.astype(np.float32) * (1 - k) + np.float32([246, 248, 250]) * k).astype(np.uint8)
    return img


def needed_frames():
    need = set()
    for n in range(NFR):
        t = n / FPS
        for i, s in enumerate(SHOTS):
            lo = s["t"] - (s["tin"][1] / 2 if i > 0 else 0)
            nx = SHOTS[i + 1] if i + 1 < len(SHOTS) else None
            hi = s["end"] + (nx["tin"][1] / 2 if nx else 0)
            if lo - 1e-9 <= t <= hi + 1e-9:
                kind, v = frames_for(s, t - s["t"])
                if kind == "single":
                    need.add(v)
                elif kind == "interp":
                    need.update({int(math.floor(v)), int(math.floor(v)) + 1})
                else:
                    need.update(v)
    return need


def main():
    ft = Footage()
    ft.load(needed_frames())
    OUT.parent.mkdir(parents=True, exist_ok=True)
    frames = range(0, NFR, 6) if PREVIEW else range(NFR)
    if PREVIEW:
        for n in frames:
            cv2.imwrite(str(OUT.parent / f"p{n:04d}.jpg"), cv2.resize(render_frame(ft, n / FPS), (270, 480)))
        return
    enc = subprocess.Popen([
        "ffmpeg", "-v", "error", "-y",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", str(EDIT), "-map", "0:v", "-map", "1:a",
        "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-profile:v", "high",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-c:a", "aac", "-b:a", "256k", "-t", f"{DUR}", "-movflags", "+faststart", str(OUT)],
        stdin=subprocess.PIPE)
    for n in frames:
        enc.stdin.write(render_frame(ft, n / FPS).tobytes())
        if n % 60 == 0:
            print(f"frame {n}/{NFR}", flush=True)
    enc.stdin.close()
    enc.wait()
    print("wrote", OUT)


if __name__ == "__main__":
    main()
