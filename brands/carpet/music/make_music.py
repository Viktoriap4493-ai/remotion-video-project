"""Original deep-house track for the carpet reel (120 BPM, A minor, 32 s).
Generated from scratch — no samples, no third-party audio, free to use.
Run: python3 brands/carpet/music/make_music.py <out_dir>
"""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
import soundfile as sf

SR = 44100
BPM = 120
BEAT = 60 / BPM
BAR = BEAT * 4
BARS = 16
TAIL = 2.0
N = int(SR * (BAR * BARS + TAIL))
rng = np.random.default_rng(7)

def t_(dur): return np.arange(int(SR * dur)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += x
def saw(f, t, ph=0.0): return 2 * ((f * t + ph) % 1) - 1

def reverb(x, secs=2.2, mix=0.25):
    ir = rng.standard_normal(int(SR * secs)) * np.exp(-np.linspace(0, 7, int(SR * secs)))
    ir = lp(ir, 6000); ir /= np.sqrt(np.sum(ir ** 2))
    return x * (1 - mix) + fftconvolve(x, ir)[: len(x)] * mix

# ---- instruments --------------------------------------------------------
def kick():
    t = t_(0.45)
    f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 7)
    click = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 300) * 0.25
    return np.tanh((body + click) * 1.6) * 0.9

def clap():
    t = t_(0.35); n = rng.standard_normal(len(t))
    env = np.zeros(len(t))
    for d in (0, 0.011, 0.022):
        i = int(d * SR); env[i:] += np.exp(-(t[: len(t) - i]) * 60)
    env += np.exp(-t * 14) * 0.4
    return bp(n, 900, 5000) * env * 0.35

def hat(open_=False):
    t = t_(0.25 if open_ else 0.06)
    return hp(rng.standard_normal(len(t)), 7500, 4) * np.exp(-t * (18 if open_ else 90)) * (0.18 if open_ else 0.12)

def shaker():
    t = t_(0.08)
    return bp(rng.standard_normal(len(t)), 5000, 11000) * np.sin(np.pi * t / 0.08) ** 2 * 0.06

def bass_note(m, dur):
    t = t_(dur); f = mtof(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * lp(saw(f, t), 400)
    env = np.minimum(1, t / 0.005) * np.exp(-t * 3.5)
    env *= np.minimum(1, (dur - t) / 0.02).clip(0)
    return np.tanh(x * env * 1.3) * 0.38

def pad_chord(notes, dur, cutoff):
    t = t_(dur); x = np.zeros(len(t))
    for m in notes:
        for d in (-0.08, 0.0, 0.08):
            x += saw(mtof(m + d), t, rng.random())
    x = lp(x / (len(notes) * 3), cutoff, 2)
    env = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.3).clip(0)
    return x * env * 0.32

def pluck(m, dur=0.5):
    t = t_(dur); f = mtof(m)
    x = 0.6 * np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * saw(f, t)
    x = lp(x, 3500)
    return x * np.minimum(1, t / 0.003) * np.exp(-t * 9) * 0.22

def riser(dur):
    t = t_(dur); n = rng.standard_normal(len(t))
    out = np.zeros(len(t)); step = int(SR * 0.05)
    for i in range(0, len(t), step):
        fc = 400 + 9000 * (i / len(t)) ** 2
        seg = n[i:i + step]
        out[i:i + len(seg)] = bp(seg, fc * 0.7, min(fc * 1.4, 19000))
    return out * (t / dur) ** 2 * 0.35

def impact():
    t = t_(2.0)
    f = 30 + 60 * np.exp(-t * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    n = lp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 5) * 0.3
    return (s + n) * 0.55

# Am9 – Fmaj7 – Cmaj7 – G6  (one bar each)
CHORDS = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 59, 64, 67], [55, 59, 62, 64, 69]]
ROOTS = [33, 29, 36, 31]
ARP = [[69, 72, 76, 79], [69, 72, 76, 77], [67, 71, 72, 76], [67, 71, 74, 76]]

drums = np.zeros(N); bass = np.zeros(N); pads = np.zeros(N); keys = np.zeros(N); fx = np.zeros(N)
side = np.ones(N)  # sidechain envelope
K, C = kick(), clap()

for bar in range(BARS):
    b0 = bar * BAR; ci = bar % 4
    intro = bar < 2; build = 2 <= bar < 6; drop = 6 <= bar < 14; outro = bar >= 14
    # pads: closed filter in the intro, opening through the build
    cutoff = 700 if intro else (900 + 400 * (bar - 2) if build else (3200 if drop else 1500))
    pads[int(b0 * SR):] [: int(BAR * SR)] += pad_chord(CHORDS[ci], BAR, cutoff)[: int(BAR * SR)]
    for beat in range(4):
        tb = b0 + beat * BEAT
        if build or drop:
            if not (bar == 5 and beat >= 2):  # drum gap right before the drop
                add(drums, K * (0.75 if build else 1.0), tb)
                d = np.exp(-np.arange(int(SR * 0.3)) / SR * 9)
                i = int(tb * SR); seg = side[i:i + len(d)]
                side[i:i + len(seg)] = np.minimum(seg, 1 - 0.6 * d[: len(seg)])
        if (bar >= 4 and bar < 14) and beat in (1, 3) and not (bar == 5 and beat == 3):
            add(drums, C, tb)
        if drop or bar >= 3 and bar < 6:
            add(drums, hat(open_=True) * (1 if drop else 0.6), tb + BEAT / 2)
        if drop or intro or outro:
            for s in range(4):
                add(drums, shaker() * (0.6 if not drop else 1) * (1.3 if s % 2 else 0.8), tb + s * BEAT / 4)
        if drop:
            add(drums, hat(), tb + BEAT * 0.75)
        # bass: off-beat deep-house pattern
        if (build and bar >= 4) or drop:
            add(bass, bass_note(ROOTS[ci], BEAT * 0.45), tb + BEAT / 2)
            if beat == 3: add(bass, bass_note(ROOTS[ci] + 12, BEAT * 0.2), tb + BEAT * 0.75)
        # pluck arpeggio, 8ths
        if not intro or bar == 1:
            for e in range(2):
                n = ARP[ci][(beat * 2 + e) % 4] + (12 if drop and (beat * 2 + e) % 8 == 7 else 0)
                add(keys, pluck(n) * (0.6 if build else 1), tb + e * BEAT / 2)
    if outro:
        add(keys, pluck(ARP[ci][0] + 12, 1.5) * 0.7, b0)

add(fx, riser(BAR * 2), 4 * BAR)          # bars 5–6 riser into drop
add(fx, impact(), 6 * BAR)                 # drop at 12 s
add(fx, impact() * 0.6, 14 * BAR)          # outro hit at 28 s

# delay on keys
dl = int(SR * BEAT * 0.75); kd = keys.copy()
for r in range(1, 4): kd[dl * r:] += keys[: -dl * r] * (0.35 ** r)
keys = hp(kd, 300)

mix = (drums * 0.9 + bass * side + reverb(pads, 3.0, 0.4) * side * 0.9 + reverb(keys, 2.0, 0.3) * 0.8 + fx)
mix = hp(mix, 28)
# fade the very end
end = int(BAR * BARS * SR); fade = np.linspace(1, 0, N - end) ** 2
mix[end:] *= fade
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
mix /= np.max(np.abs(mix)) / 0.89
stereo = np.stack([mix, np.roll(reverb(mix, 0.05, 0.0), 0)], 1)
# light stereo width from the pads
w = reverb(pads, 3.0, 0.6) * 0.08
stereo[:, 0] += w; stereo[:, 1] -= w
stereo /= np.max(np.abs(stereo)) / 0.89
out = sys.argv[1] if len(sys.argv) > 1 else "."
sf.write(f"{out}/music.wav", stereo, SR)

# transition whoosh SFX
t = t_(0.6); n = rng.standard_normal(len(t)); w = np.zeros(len(t)); step = int(SR * 0.02)
for i in range(0, len(t), step):
    fc = 600 + 5000 * np.sin(np.pi * i / len(t))
    seg = n[i:i + step]; w[i:i + len(seg)] = bp(seg, fc * 0.6, fc * 1.6)
w *= np.sin(np.pi * t / 0.6) ** 2
sf.write(f"{out}/whoosh.wav", np.stack([w, w], 1) / np.max(np.abs(w)) * 0.7, SR)
print("ok")
