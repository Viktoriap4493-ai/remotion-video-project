"""Taxi Reels soundtrack: original playful lo-fi music + synthesized SFX + cleaned voice.

Usage: python3 -I scripts/taxi_audio.py <voice.wav> <out.wav>
<voice.wav>: cleaned 48 kHz mono voice (-16 LUFS), cut to the edit. Event times match src/taxi/scenes.tsx.
"""
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(23)


def t_axis(s):
    return np.arange(int(s * SR)) / SR


def band(x, lo, hi):
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, len(x))


def env(n, a, r):
    e = np.ones(n)
    ai = min(n, int(a * SR))
    ri = min(n - ai, int(r * SR))
    if ai:
        e[:ai] = np.linspace(0, 1, ai)
    if ri:
        e[n - ri:] = np.linspace(1, 0, ri) ** 2
    return e


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------------- SFX ----------------
def whoosh(s=0.45, lo=300, hi=5000, g=0.22):
    t = t_axis(s)
    noise = rng.standard_normal(len(t))
    out = np.zeros_like(t)
    chunks = 16
    step = len(t) // chunks
    for c in range(chunks):
        f = lo * (hi / lo) ** np.sin(np.pi * c / (chunks - 1) / 2)
        seg = slice(c * step, (c + 1) * step + 200)
        out[seg] += band(noise[seg], f * 0.6, f * 1.6)[: len(out[seg])]
    return out * np.sin(np.pi * np.clip(t / s, 0, 1)) ** 2 * g


def pop(g=0.3):
    t = t_axis(0.14)
    f = 500 + 900 * np.exp(-t * 45)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * g


def click(g=0.35):
    t = t_axis(0.05)
    return (band(rng.standard_normal(len(t)), 1500, 7000) * np.exp(-t * 160) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 120) * 0.5) * g


def typing(n=6, gap=0.08, g=0.18):
    out = np.zeros(int((n * gap + 0.1) * SR))
    for k in range(n):
        c = click(g * (0.7 + 0.3 * rng.random()))
        i = int(k * gap * SR)
        out[i : i + len(c)] += c
    return out


def notify(g=0.22):
    out = np.zeros(int(0.6 * SR))
    for k, (m, d) in enumerate(((88, 0.0), (93, 0.11))):
        t = t_axis(0.45)
        tone = (np.sin(2 * np.pi * midi(m) * t) + 0.3 * np.sin(4 * np.pi * midi(m) * t)) * np.exp(-t * 9)
        i = int(d * SR)
        out[i : i + len(t)] += tone
    return out * g


def cash(g=0.3):
    out = np.zeros(int(1.0 * SR))
    t = t_axis(0.8)
    bell = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((2093, 1.0), (2637, 0.6), (3520, 0.35))) * np.exp(-t * 5)
    out[int(0.12 * SR) : int(0.12 * SR) + len(t)] += bell * 0.5
    for k in range(9):
        c = band(rng.standard_normal(int(0.04 * SR)), 3000, 9000) * np.exp(-t_axis(0.04) * 90)
        i = int((0.02 + k * 0.035 + rng.random() * 0.02) * SR)
        out[i : i + len(c)] += c * 0.6
    return out * g


def marker(s=0.4, g=0.09):
    t = t_axis(s)
    n = band(rng.standard_normal(len(t)), 1800, 6500)
    wob = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * (5 + 3 * rng.random()) * t))
    return n * wob * env(len(t), 0.02, 0.06) * g


def impact(g=0.55):
    t = t_axis(1.2)
    f = 42 + 90 * np.exp(-t * 14)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.5)
    crack = band(rng.standard_normal(len(t)), 200, 3000) * np.exp(-t * 18) * 0.35
    return (body + crack) * g


def scratch(g=0.32):
    t = t_axis(0.55)
    f = 300 + 900 * np.sin(np.pi * t / 0.55 * 2) ** 2
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    noise = band(rng.standard_normal(len(t)), 800, 5000) * 0.4
    return (saw * 0.6 + noise) * env(len(t), 0.01, 0.12) * g


def magic(g=0.2):
    t = t_axis(1.4)
    out = np.zeros_like(t)
    for k, m in enumerate((84, 88, 91, 96, 100)):
        i = int(k * 0.07 * SR)
        tt = np.arange(len(out) - i) / SR
        out[i:] += np.sin(2 * np.pi * midi(m) * tt) * np.exp(-tt * 3.5) * (0.8 - k * 0.1)
    air = band(rng.standard_normal(len(t)), 5000, 12000) * np.exp(-t * 3) * 0.15
    return (out + air) * env(len(t), 0.01, 0.4) * g


def horn(g=0.18):
    out = np.zeros(int(0.7 * SR))
    for d in (0.0, 0.3):
        t = t_axis(0.22)
        tone = np.sign(np.sin(2 * np.pi * 420 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 530 * t)) * 0.5
        tone = band(tone, 200, 3000) * env(len(t), 0.01, 0.04)
        i = int(d * SR)
        out[i : i + len(t)] += tone
    return out * g


def crack(g=0.3):
    t = t_axis(0.35)
    return band(rng.standard_normal(len(t)), 1500, 9000) * np.exp(-t * 25) * g + impact(0.15)[: len(t)]


def ticks(dur=1.6, g=0.12):
    out = np.zeros(int((dur + 0.1) * SR))
    k = 0.0
    while k < dur:
        c = click(g)
        i = int(k * SR)
        out[i : i + len(c)] += c
        k += 0.09
    return out


TRANS = [1.75, 6.25, 9.0, 14.9, 26.5, 34.3, 46.7, 53.25, 59.55, 63.55, 77.5, 88.95, 92.85, 110.35, 116.85, 123.75, 127.75, 150.65, 164.05]
EVENTS = [(t, whoosh(0.4, 250, 4000, 0.13)) for t in TRANS]
EVENTS += [(t, marker()) for t in (3.2, 36.75, 39.3, 39.9, 40.6, 41.9, 51.6, 58.5, 67.4, 84.05, 93.9, 96.7, 101.5, 107.7, 108.3, 117.95, 119.3, 120.1, 121.4, 144.4, 156.8, 157.8, 159.7, 161.0, 167.2)]
EVENTS += [(t, marker(0.2, 0.12)) for t in (80.3, 132.7, 132.95, 133.2, 139.0)]
EVENTS += [(t, pop()) for t in (0.7, 5.1, 5.7, 8.35, 17.25, 18.75, 19.95, 49.0, 62.1, 62.28, 62.46, 62.64, 62.82, 94.5, 94.9, 95.6, 97.0, 97.6, 98.0, 125.6, 145.6, 152.0, 165.3)]
EVENTS += [(t, notify()) for t in (9.5, 9.85, 10.2, 13.9, 74.4, 166.2)]
EVENTS += [(12.35, cash(0.34)), (127.25, cash(0.3))]
EVENTS += [(12.3, click(0.45)), (127.0, click(0.45)), (64.4, whoosh(0.35, 600, 5000, 0.12))]
EVENTS += [(22.45, impact(0.45)), (78.7, impact(0.5)), (85.75, impact(0.45))]
EVENTS += [(33.4, scratch())]
EVENTS += [(t, magic()) for t in (26.6, 70.7, 136.0, 145.0)]
EVENTS += [(1.85, horn()), (86.4, crack()), (139.0, crack(0.22))]
EVENTS += [(33.75, typing(9, 0.04)), (78.7, typing(18, 0.04, 0.14)), (165.4, typing(6, 0.09))]
EVENTS += [(146.4, whoosh(0.6, 400, 7000, 0.2)), (105.4, whoosh(0.5, 500, 6000, 0.14)), (133.8, ticks())]
EVENTS += [(t, whoosh(0.3, 500, 6000, 0.1)) for t in (129.2, 129.7, 130.2)]
EVENTS += [(t, pop(0.22)) for t in (11.35, 63.8, 104.55)]


# ---------------- music: playful lo-fi, 96 BPM ----------------
BPM = 96
BEAT = 60 / BPM
BAR = 4 * BEAT
CHORDS = [[53, 64, 67, 69, 72], [50, 64, 65, 69, 72], [46, 62, 65, 69, 70], [48, 64, 67, 70, 72]]  # Fmaj9 Dm9 Bbmaj7 C7sus


def keys(freq, s):
    t = t_axis(s)
    sig = sum(a * np.sin(2 * np.pi * freq * h * t) * np.exp(-t * (1.6 + h)) for h, a in ((1, 1.0), (2, 0.3), (3, 0.08)))
    return sig * (1 + 0.1 * np.sin(2 * np.pi * 5 * t)) * (1 - np.exp(-t * 300))


def pluck(freq, s=0.5):
    t = t_axis(s)
    return (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 12)) * np.exp(-t * 7) * (1 - np.exp(-t * 500))


def kick():
    t = t_axis(0.35)
    f = 50 + 70 * np.exp(-t * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)


def snare():
    t = t_axis(0.2)
    return band(rng.standard_normal(len(t)), 1200, 7000) * np.exp(-t * 22) * 0.5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.3


def hat():
    t = t_axis(0.05)
    return band(rng.standard_normal(len(t)), 7000, 12000) * np.exp(-t * 90)


def build_music(seconds):
    n = int(seconds * SR)
    L = np.zeros(n)
    R = np.zeros(n)

    def add(sig, s0, pan=0.5, g=1.0):
        if s0 >= n:
            return
        seg = slice(s0, min(n, s0 + len(sig)))
        p = sig[: seg.stop - seg.start] * g
        L[seg] += p * (1 - pan) * 2
        R[seg] += p * pan * 2

    for b in range(int(seconds / BAR) + 2):
        ch = CHORDS[b % 4]
        s0 = int(b * BAR * SR)
        for at, g in ((0.0, 0.08), (2.5, 0.055)):
            for k, m in enumerate(ch[1:]):
                add(keys(midi(m), 2.0), s0 + int((at * BEAT + k * 0.01) * SR), 0.35 + 0.1 * k, g)
        root = midi(ch[0] - 12 if ch[0] > 47 else ch[0])
        for at, mul, ln in ((0, 1, 1.4), (1.5, 1, 0.4), (2, 1.5, 0.9), (3.5, 2, 0.4)):
            bt = t_axis(BEAT * ln)
            add((np.sin(2 * np.pi * root * mul * bt) + 0.15 * np.sin(4 * np.pi * root * mul * bt)) * env(len(bt), 0.01, 0.12), s0 + int(at * BEAT * SR), 0.5, 0.17)
        for at in (0, 2.5):
            add(kick(), s0 + int(at * BEAT * SR), 0.5, 0.45)
        for at in (1, 3):
            add(snare(), s0 + int(at * BEAT * SR), 0.52, 0.32)
        for i in range(8):
            add(hat(), s0 + int(i * BEAT / 2 * SR), 0.65 if i % 2 else 0.35, 0.06 if i % 2 else 0.035)
        if b % 2:
            for i, m in enumerate((ch[4] + 12, ch[3] + 12, ch[2] + 12, ch[3] + 12)):
                add(pluck(midi(m)), s0 + int((i * 0.5 + 0.5) * BEAT * SR), 0.6, 0.035)
    mus = np.stack([L, R])
    for c in range(2):
        mus[c] = band(mus[c], 30, 9000)
        wet = np.zeros_like(mus[c])
        for d, g in ((0.047, 0.25), (0.089, 0.18), (0.141, 0.12)):
            k = int((d + c * 0.008) * SR)
            wet[k:] += mus[c][:-k] * g
        mus[c] += wet
    return mus


def loud(x):
    hop = SR // 10
    fr = x[: len(x) // hop * hop].reshape(-1, hop)
    r = np.sort(np.sqrt((fr ** 2).mean(1)))[len(fr) // 2 :]
    return 20 * np.log10(np.sqrt((r ** 2).mean()) + 1e-12)


def main(vp, out):
    with wave.open(vp) as w:
        voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    n = int(5098 / 30 * SR)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    music = build_music(n / SR + 1)[:, :n]
    ref = loud(voice)
    music *= 10 ** ((ref - 13 - loud(music.mean(0))) / 20)
    hop = int(0.01 * SR)
    frames = n // hop
    rms = np.sqrt((voice[: frames * hop].reshape(frames, hop) ** 2).mean(1))
    talking = np.convolve((rms > 0.015).astype(float), np.ones(30) / 30, "same") > 0.05
    tgt = np.where(talking, 10 ** (-6 / 20), 1.0)
    # «А тепер серйозно»: music drops out, comes back with the next scene
    tt = np.arange(frames) / 100
    tgt[(tt > 33.45) & (tt < 34.3)] = 0.0
    sm = np.empty_like(tgt)
    acc = tgt[0]
    for i, g in enumerate(tgt):
        acc += (g - acc) * (0.2 if g < acc else 0.03)
        sm[i] = acc
    gain = np.repeat(sm, hop)
    gain = np.pad(gain, (0, n - len(gain)), constant_values=gain[-1])
    fade = np.ones(n)
    fade[: int(0.8 * SR)] = np.linspace(0, 1, int(0.8 * SR))
    fade[-int(2.0 * SR):] = np.linspace(1, 0, int(2.0 * SR)) ** 1.5
    music *= gain * fade

    sfx = np.zeros(n)
    for at, clip in EVENTS:
        i = int(at * SR)
        seg = slice(i, min(n, i + len(clip)))
        sfx[seg] += clip[: seg.stop - seg.start]
    # keep effects under the voice: −4 dB while she talks
    sfx_gain = np.repeat(np.where(talking, 10 ** (-4 / 20), 1.0), hop)
    sfx *= np.pad(sfx_gain, (0, n - len(sfx_gain)), constant_values=1.0)

    mix = music + (voice + sfx)[None, :]
    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(mix.T, -1, 1) * 32767).astype(np.int16).tobytes())


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
