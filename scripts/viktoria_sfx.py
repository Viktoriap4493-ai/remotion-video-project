"""Synthesised sound effects for the Viktoria New-Year blitz reel.

usage: python3 scripts/viktoria_sfx.py OUT_DIR
Writes whoosh.wav, pop.wav, ding.wav, scratch.wav, chime.wav, kaching.wav,
boop.wav (48 kHz mono).
"""
import os
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(3)


def save(path, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.85
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t_of(d):
    return np.arange(int(d * SR)) / SR


def lowpass(x, cutoff_series):
    """One-pole low-pass with a time-varying cutoff (Hz)."""
    y = np.zeros_like(x)
    acc = 0.0
    a_series = 1 - np.exp(-2 * np.pi * cutoff_series / SR)
    for i in range(len(x)):
        acc += a_series[i] * (x[i] - acc)
        y[i] = acc
    return y


def whoosh(d=0.45):
    t = t_of(d)
    n = rng.standard_normal(len(t))
    cut = 300 + 5000 * np.sin(np.pi * t / d) ** 2
    y = lowpass(n, cut) - lowpass(n, cut * 0.25)
    return y * np.sin(np.pi * t / d) ** 1.5


def pop():
    t = t_of(0.12)
    f = 900 * np.exp(-t * 18) + 380
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 32)


def bellnote(f, d, decay=3.0, idx0=2.5):
    t = t_of(d)
    mod = np.sin(2 * np.pi * f * 3.5 * t) * idx0 * np.exp(-t * 7)
    return np.sin(2 * np.pi * f * t + mod) * np.exp(-t * decay)


def ding():
    return bellnote(1568, 1.2) + 0.5 * bellnote(2093, 1.2, 4)


def scratch():
    # rewind/record-scratch feel: fast pitch swoop of a buzzy tone + noise
    t = t_of(0.38)
    f = 220 + 900 * np.abs(np.sin(2 * np.pi * 2.6 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    buzz = np.sign(np.sin(ph)) * 0.4 + np.sin(ph)
    noise = rng.standard_normal(len(t)) * 0.4
    return (buzz + noise) * np.exp(-t * 4) * (1 - np.exp(-t * 200))


def chime():
    out = np.zeros(int(2.4 * SR))
    for i, n in enumerate([76, 79, 83, 88, 91]):
        f = 440 * 2 ** ((n - 69) / 12)
        s = bellnote(f, 2.0, 2.2)
        i0 = int(i * 0.07 * SR)
        out[i0 : i0 + len(s)] += s * (0.8 - i * 0.08)
    return out


def kaching():
    out = np.zeros(int(1.4 * SR))
    t = t_of(0.08)
    clk = rng.standard_normal(len(t)) * np.exp(-t * 60)
    out[: len(clk)] += clk * 0.6
    for f, at in ((2637, 0.06), (3136, 0.06), (3951, 0.1)):
        s = bellnote(f, 1.2, 3.5, 1.5)
        i0 = int(at * SR)
        out[i0 : i0 + len(s)] += s * 0.6
    return out


def boop():
    t = t_of(0.25)
    f = 600 - 350 * t / 0.25
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.25)


if __name__ == "__main__":
    d = sys.argv[1]
    os.makedirs(d, exist_ok=True)
    for name, fn in [("whoosh", whoosh), ("pop", pop), ("ding", ding), ("scratch", scratch),
                     ("chime", chime), ("kaching", kaching), ("boop", boop)]:
        save(os.path.join(d, name + ".wav"), fn())
