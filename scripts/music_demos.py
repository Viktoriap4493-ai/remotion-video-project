"""Three ~30 s original music demos for the taxi Reels ("playful, provocative").

Usage: python3 -I scripts/music_demos.py <out_dir>
Writes demo-1-sassy-funk.wav, demo-2-trap-attitude.wav, demo-3-spy-swing.wav (48 kHz stereo).
"""
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(5)


def t_axis(s):
    return np.arange(int(s * SR)) / SR


def band(x, lo, hi):
    sp = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    sp[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(sp, len(x))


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


class Track:
    def __init__(self, seconds):
        self.n = int(seconds * SR)
        self.L = np.zeros(self.n)
        self.R = np.zeros(self.n)

    def add(self, sig, t, pan=0.5, g=1.0):
        i = int(t * SR)
        if i >= self.n:
            return
        seg = slice(i, min(self.n, i + len(sig)))
        p = sig[: seg.stop - seg.start] * g
        self.L[seg] += p * (1 - pan) * 2
        self.R[seg] += p * pan * 2

    def render(self, path, verb=0.18):
        mus = np.stack([self.L, self.R])
        for c in range(2):
            wet = np.zeros_like(mus[c])
            for d, g in ((0.043, verb), (0.077, verb * 0.7), (0.121, verb * 0.45)):
                k = int((d + c * 0.007) * SR)
                wet[k:] += mus[c][:-k] * g
            mus[c] += wet
        fade = np.ones(self.n)
        fade[: int(0.3 * SR)] = np.linspace(0, 1, int(0.3 * SR))
        fade[-int(1.5 * SR):] = np.linspace(1, 0, int(1.5 * SR)) ** 1.5
        mus *= fade
        mus *= 0.8 / (np.abs(mus).max() + 1e-9)
        with wave.open(path, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((mus.T * 32767).astype(np.int16).tobytes())


# ---------- shared instruments ----------
def kick(punch=1.0):
    t = t_axis(0.4)
    f = 48 + 110 * punch * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)


def snare():
    t = t_axis(0.22)
    return band(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t * 20) * 0.6 + np.sin(2 * np.pi * 200 * t) * np.exp(-t * 28) * 0.4


def clap():
    out = np.zeros(int(0.25 * SR))
    for d in (0, 0.012, 0.024):
        t = t_axis(0.2)
        s = band(rng.standard_normal(len(t)), 1000, 5000) * np.exp(-t * 30)
        i = int(d * SR)
        out[i : i + len(s)] += s
    return out * 0.6


def hat(open_=False):
    t = t_axis(0.25 if open_ else 0.05)
    return band(rng.standard_normal(len(t)), 7000, 13000) * np.exp(-t * (14 if open_ else 90))


def snap():
    t = t_axis(0.08)
    return band(rng.standard_normal(len(t)), 2000, 7000) * np.exp(-t * 70) + np.sin(2 * np.pi * 1600 * t) * np.exp(-t * 90) * 0.4


def slap_bass(m, s):
    t = t_axis(s)
    f = midi(m)
    saw = sum(np.sin(2 * np.pi * f * h * t) / h * np.exp(-t * (2 + h * 1.5)) for h in range(1, 7))
    return saw * env(len(t), 0.004, 0.05) * (1 + 0.6 * np.exp(-t * 30))


def stab(ms, s=0.18):
    t = t_axis(s)
    sig = sum(sum(np.sign(np.sin(2 * np.pi * midi(m) * d * t)) * 0.25 for d in (1.0, 1.004)) for m in ms)
    return band(sig, 200, 4000) * env(len(t), 0.005, 0.08) / len(ms)


def bass808(m, s, glide_to=None):
    t = t_axis(s)
    f0 = midi(m)
    f = f0 if glide_to is None else f0 + (midi(glide_to) - f0) * np.clip((t - s * 0.5) / (s * 0.3), 0, 1)
    sig = np.sin(2 * np.pi * np.cumsum(np.full_like(t, 1) * f) / SR)
    return np.tanh(sig * 1.8) * env(len(t), 0.005, 0.15)


def pluck(m, s=0.35):
    t = t_axis(s)
    f = midi(m)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 10)) * np.exp(-t * 9) * (1 - np.exp(-t * 600))


def trumpet(m, s):
    t = t_axis(s)
    f = midi(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t * 4, 0, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR
    sig = sum(np.sin(ph * h) / (h ** 1.1) for h in range(1, 9))
    return band(sig, 300, 3500) * env(len(t), 0.03, 0.08) * 0.5


def upright(m, s):
    t = t_axis(s)
    f = midi(m)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 4) * (1 - np.exp(-t * 300))


# ---------- 1 · sassy funk, 108 BPM ----------
def demo1(path):
    bpm = 108
    b = 60 / bpm
    T = Track(30)
    bass = [(0, 40, 0.4), (0.75, 40, 0.2), (1.5, 52, 0.2), (2, 43, 0.35), (2.75, 45, 0.2), (3.25, 47, 0.25), (3.5, 40, 0.3)]
    chords = [[64, 67, 71, 74], [62, 66, 69, 72]]
    for bar in range(14):
        t0 = bar * 4 * b
        for beat in range(4):
            T.add(kick(), t0 + beat * b, 0.5, 0.55 if beat in (0, 2) else 0.0)
            if beat in (1, 3):
                T.add(snare(), t0 + beat * b, 0.5, 0.45)
                T.add(clap(), t0 + beat * b, 0.55, 0.25)
        T.add(kick(), t0 + 2.5 * b, 0.5, 0.4)
        for i in range(16):
            T.add(hat(i % 4 == 2), t0 + i * b / 4, 0.65, 0.05 if i % 2 else 0.09)
        for at, m, ln in bass:
            T.add(slap_bass(m, ln * b * 2), t0 + at * b, 0.5, 0.3)
        if bar >= 2:
            ch = chords[(bar // 2) % 2]
            for at in (0.5, 1.75, 2.5):
                T.add(stab(ch), t0 + at * b, 0.4, 0.22)
        if bar >= 6 and bar % 2 == 1:
            for k, m in enumerate((76, 79, 81, 79, 76, 74)):
                T.add(pluck(m), t0 + (k * 0.5 + 0.5) * b, 0.62, 0.09)
    T.render(path)


# ---------- 2 · trap-pop attitude, 140 BPM half-time ----------
def demo2(path):
    bpm = 140
    b = 60 / bpm
    T = Track(30)
    prog = [45, 45, 41, 43]  # A minor-ish 808 roots
    mel = [69, 72, 76, 74, 72, 69, 67, 69]
    for bar in range(17):
        t0 = bar * 4 * b
        root = prog[bar % 4]
        T.add(kick(1.3), t0, 0.5, 0.6)
        T.add(kick(1.3), t0 + 2.75 * b, 0.5, 0.45)
        T.add(clap(), t0 + 2 * b, 0.5, 0.5)
        T.add(snare(), t0 + 2 * b, 0.5, 0.25)
        T.add(bass808(root, 2.6 * b, root + 12 if bar % 4 == 3 else None), t0, 0.5, 0.42)
        T.add(bass808(root, 1.2 * b), t0 + 2.75 * b, 0.5, 0.32)
        roll = bar % 2 == 1
        for i in range(16 if not roll else 12):
            T.add(hat(), t0 + i * b / 4, 0.62, 0.07)
        if roll:
            for i in range(8):
                T.add(hat(), t0 + 3 * b + i * b / 8, 0.62, 0.06)
        if bar >= 1:
            for k, m in enumerate(mel):
                if (k + bar) % 3 != 2:
                    T.add(pluck(m, 0.25), t0 + k * b / 2, 0.38, 0.1)
    T.render(path, 0.22)


# ---------- 3 · spy swing / cheeky cabaret, 124 BPM swing ----------
def demo3(path):
    bpm = 124
    b = 60 / bpm
    T = Track(30)
    walk = [40, 43, 45, 46, 47, 46, 45, 43]
    lick = [(0, 64, 0.5), (0.66, 67, 0.3), (1, 70, 0.4), (1.66, 69, 0.3), (2, 67, 1.2), (3.5, 64, 0.4)]
    for bar in range(15):
        t0 = bar * 4 * b
        for beat in range(4):
            m = walk[(bar * 4 + beat) % 8]
            T.add(upright(m, b * 0.95), t0 + beat * b, 0.48, 0.42)
            if beat in (1, 3):
                T.add(snap(), t0 + beat * b, 0.6, 0.3)
            T.add(hat(), t0 + beat * b, 0.7, 0.05)
            T.add(hat(), t0 + (beat + 0.66) * b, 0.7, 0.035)
        T.add(kick(0.6), t0, 0.5, 0.3)
        if bar >= 2 and bar % 2 == 0:
            for at, m, ln in lick:
                T.add(trumpet(m, ln * b), t0 + at * b, 0.4, 0.28)
        if bar >= 4 and bar % 2 == 1:
            T.add(stab([64, 67, 70, 74], 0.22), t0 + 3.66 * b, 0.55, 0.16)
    T.render(path, 0.25)


if __name__ == "__main__":
    out = sys.argv[1]
    demo1(f"{out}/demo-1-sassy-funk.wav")
    demo2(f"{out}/demo-2-trap-attitude.wav")
    demo3(f"{out}/demo-3-spy-swing.wav")
