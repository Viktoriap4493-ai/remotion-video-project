"""Original calm track for the carpet runner reel: soft piano, warm pad, light lo-fi beat.
84 BPM, F major, 12 bars (34.3 s) + reverb tail. Generated from scratch — free to use.
Run: python3 brands/carpet/music/make_calm.py <out_dir>
"""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
import soundfile as sf

SR = 44100; BPM = 84; BEAT = 60 / BPM; BAR = 4 * BEAT; BARS = 12; TAIL = 2.5
N = int(SR * (BAR * BARS + TAIL)); rng = np.random.default_rng(11)

def t_(d): return np.arange(int(SR * d)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += x

def reverb(x, secs, mix, seed=0):
    r = np.random.default_rng(seed)
    n = int(SR * secs); ir = r.standard_normal(n) * np.exp(-np.linspace(0, 6.5, n))
    ir = lp(ir, 5000); ir[: int(SR * 0.012)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
    return x * (1 - mix) + fftconvolve(x, ir)[: len(x)] * mix

def piano(m, dur, vel=0.7):
    f0 = mtof(m); t = t_(dur + 1.2); x = np.zeros(len(t))
    for n in range(1, 11):
        fn = f0 * n * np.sqrt(1 + 0.0004 * n * n)
        if fn > 12000: break
        amp = (1 / n ** 1.3) * (0.6 + 0.4 * vel) ** (n * 0.5)
        x += amp * np.sin(2 * np.pi * fn * t + rng.random() * 6) * np.exp(-t * (0.9 + 0.45 * n) * (1 + (m - 60) / 60))
    x += lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 120) * 0.05
    env = np.minimum(1, t / 0.004)
    rel = np.clip((dur + 0.35 - t) / 0.35, 0, 1)
    return x * env * rel * vel * 0.16

def pad(notes, dur, bright):
    t = t_(dur + 1.0); x = np.zeros(len(t))
    for m in notes:
        for d in (-0.06, 0.06):
            f = mtof(m + d)
            x += np.sin(2 * np.pi * f * t + rng.random() * 6) + 0.25 * np.sin(4 * np.pi * f * t)
    x = lp(x / len(notes), bright)
    env = np.clip(t / 0.9, 0, 1) * np.clip((dur + 1.0 - t) / 1.0, 0, 1)
    return x * env * 0.05

def kick():
    t = t_(0.35); f = 48 + 50 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.32
def brush():
    t = t_(0.4); n = rng.standard_normal(len(t))
    return bp(n, 1500, 7000) * np.minimum(1, t / 0.008) * np.exp(-t * 11) * 0.07
def rim():
    t = t_(0.08); return bp(rng.standard_normal(len(t)), 1800, 4000) * np.exp(-t * 80) * 0.06 + np.sin(2*np.pi*1700*t)*np.exp(-t*90)*0.02
def hat(v=1.0):
    t = t_(0.05); return hp(rng.standard_normal(len(t)), 8000, 4) * np.exp(-t * 110) * 0.024 * v
def bass(m, dur):
    t = t_(dur); f = mtof(m)
    x = np.sin(2 * np.pi * f * t) + 0.15 * np.sin(4 * np.pi * f * t)
    return x * np.minimum(1, t / 0.02) * np.clip((dur - t) / 0.08, 0, 1) * np.exp(-t * 0.8) * 0.22

# F major: Fmaj9 – Am7 – Dm9 – Bbmaj9
CH = [[53, 57, 60, 64, 67], [57, 60, 64, 67], [50, 57, 60, 64, 65], [46, 53, 57, 60, 62]]
ROOT = [41, 45, 38, 46]
# melody (beat offset, midi, length in beats) for 2 bars, alternating answer phrase
MEL_A = [(0, 72, 1.5), (1.5, 74, 0.5), (2, 76, 2), (4, 79, 1), (5, 77, 1), (6, 76, 1.5), (7.5, 74, 0.5)]
MEL_B = [(0, 72, 1), (1, 69, 1), (2, 72, 1.5), (3.5, 74, 0.5), (4, 76, 2.5), (6.5, 74, 0.5), (7, 72, 1)]

keys = np.zeros(N); pads = np.zeros(N); drums = np.zeros(N); low = np.zeros(N); duck = np.ones(N)
for bar in range(BARS):
    b0 = bar * BAR; c = bar % 4
    intro = bar < 2; main = 2 <= bar < 10; lift = 6 <= bar < 10; outro = bar >= 10
    # piano chord: low voicing on 1, upper notes rolled softly
    for j, m in enumerate(CH[c]):
        add(keys, piano(m, BAR * 0.9, 0.55), b0 + j * 0.025)
    add(keys, piano(CH[c][-1] + 12, BEAT * 1.5, 0.35), b0 + BEAT * 2.5)
    add(pads, pad([n + 12 for n in CH[c][1:]], BAR, 1400 if not lift else 2400), b0)
    if main or bar == 10:
        add(low, bass(ROOT[c], BEAT * 2.6), b0)
        add(low, bass(ROOT[c] + 7, BEAT * 1.2), b0 + BEAT * 2.75)
    if main:
        for beat in range(4):
            tb = b0 + beat * BEAT
            if beat in (0,) or (beat == 2 and bar % 2 == 1):
                add(drums, kick(), tb)
                d = np.exp(-np.arange(int(SR * 0.4)) / SR * 6); i = int(tb * SR); s = duck[i:i + len(d)]
                duck[i:i + len(s)] = np.minimum(s, 1 - 0.25 * d[: len(s)])
            if beat == 2 and bar % 2 == 0: add(drums, kick() * 0.7, tb + BEAT * 0.5)
            if beat in (1, 3): add(drums, brush(), tb); add(drums, rim(), tb)
            for e, v in ((0, 0.8), (0.58, 1.0)):  # swung 8ths
                add(drums, hat(v * (1.2 if lift else 1)), tb + e * BEAT)
    if main and bar >= 4 or lift:
        mel = MEL_A if (bar // 2) % 2 == 0 else MEL_B
        if bar % 2 == 0:
            for off, m, ln in mel:
                add(keys, piano(m + (12 if lift and off >= 4 else 0), ln * BEAT, 0.75), b0 + off * BEAT)
    if outro:
        add(keys, piano(CH[c][-1] + 12, BEAT * 2, 0.45), b0 + BEAT)
        add(keys, piano(CH[c][-2] + 12, BEAT * 2, 0.4), b0 + BEAT * 2)
add(keys, piano(65, 4, 0.5), BAR * BARS); add(keys, piano(53, 4, 0.5), BAR * BARS)  # final F

crackle = np.zeros(N); idx = rng.integers(0, N, 900); crackle[idx] = rng.standard_normal(900) * 0.25
crackle = hp(lp(crackle, 6000), 1500) * 0.05 + lp(rng.standard_normal(N), 900) * 0.002

keysR = reverb(keys, 3.0, 0.32, 1); keysL = reverb(keys, 3.0, 0.32, 2)
padR = reverb(pads, 4.0, 0.5, 3); padL = reverb(pads, 4.0, 0.5, 4)
dr = reverb(drums, 1.2, 0.15, 5)
L = keysL * 1.0 + padL * duck + low * duck + dr + crackle
R = keysR * 1.0 + padR * duck + low * duck + dr + crackle
st = np.stack([L, R], 1); st = hp(st.T, 30).T
end = int(BAR * BARS * SR); st[end:] *= np.linspace(1, 0, N - end)[:, None] ** 1.5
st = np.tanh(st * 1.2); st /= np.max(np.abs(st)) / 0.9
sf.write(f"{sys.argv[1] if len(sys.argv) > 1 else '.'}/calm.wav", st, SR)
print('ok', len(st) / SR)
