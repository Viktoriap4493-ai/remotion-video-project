"""Soft festive background bed for the Viktoria New-Year blitz reel.

Pure numpy synthesis (no samples): FM bells, warm pad, sine bass, a soft
kick and sleigh-bell shaker. Writes a 48 kHz stereo WAV.

usage: python3 scripts/viktoria_music.py OUT.wav SECONDS
"""
import sys
import wave

import numpy as np

SR = 48000
BPM = 104
BEAT = 60 / BPM
rng = np.random.default_rng(7)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def env_adsr(n, a, d, s, r, total):
    t = np.arange(n) / SR
    e = np.ones(n) * s
    e[t < a] = t[t < a] / a
    m = (t >= a) & (t < a + d)
    e[m] = 1 - (1 - s) * (t[m] - a) / d
    rel = t > total - r
    e[rel] *= np.clip((total - t[rel]) / r, 0, 1)
    return e


def bell(freq, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    idx = 3.2 * np.exp(-t * 6)
    mod = np.sin(2 * np.pi * freq * 3.5 * t) * idx
    car = np.sin(2 * np.pi * freq * t + mod)
    shimmer = 0.25 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 4)
    return (car + shimmer) * np.exp(-t * 2.6) * vel


def pad(freqs, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.13):
            ff = f * 2 ** (det / 12)
            # soft "saw" from a few harmonics
            for h, amp in ((1, 1.0), (2, 0.35), (3, 0.15), (4, 0.07)):
                out += amp * np.sin(2 * np.pi * ff * h * t + rng.uniform(0, 6.28))
    out /= len(freqs) * 3
    return out * env_adsr(n, 0.9, 0.5, 0.8, 0.9, dur)


def bass(freq, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    w = np.sin(2 * np.pi * freq * t) + 0.2 * np.sin(2 * np.pi * freq * 2 * t)
    return w * env_adsr(n, 0.01, 0.2, 0.6, 0.15, dur)


def kick():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9)


def shaker(vel):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    no = rng.standard_normal(n)
    # crude high-pass: difference
    no = np.diff(no, prepend=0)
    jingle = sum(np.sin(2 * np.pi * f * t) for f in (5200, 6900, 8300)) * 0.3
    return (no * 0.5 + jingle) * np.exp(-t * 45) * vel


def add(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


# Progression (bars of 4 beats): Cmaj7 Am7 Fmaj7 G6 / Em7 Am7 Dm7 G
PROG = [
    (48, [60, 64, 67, 71]),
    (45, [57, 60, 64, 67]),
    (41, [57, 60, 64, 65]),
    (43, [59, 62, 64, 67]),
    (40, [59, 62, 64, 67]),
    (45, [57, 60, 64, 67]),
    (38, [57, 60, 62, 65]),
    (43, [55, 59, 62, 65]),
]
# bell motifs as scale-degree offsets into the chord tones (+12 = octave)
MOTIFS = [
    [3, 2, 1, 2, 0, 1, 2, None],
    [0, 1, 2, 3, None, 2, 1, None],
    [2, None, 3, 2, 1, None, 0, 1],
    [1, 2, None, 3, 3, 2, None, 0],
]


def main(out, seconds):
    total = int(seconds * SR) + SR * 3
    L = np.zeros(total)
    R = np.zeros(total)
    bar = BEAT * 4
    nbars = int(seconds / bar) + 1
    for b in range(nbars):
        t0 = b * bar
        root, chord = PROG[b % len(PROG)]
        section = (b // 8) % 4
        p = pad([midi(n) for n in chord], bar + 0.6)
        add(L, p, t0, 0.16)
        add(R, p, t0, 0.16)
        bl = bass(midi(root), BEAT * 1.8)
        for beat in (0, 2):
            add(L, bl, t0 + beat * BEAT, 0.20)
            add(R, bl, t0 + beat * BEAT, 0.20)
        intro = b < 2
        if not intro:
            for beat in range(4):
                if beat in (0, 2):
                    k = kick()
                    add(L, k, t0 + beat * BEAT, 0.28)
                    add(R, k, t0 + beat * BEAT, 0.28)
            for e in range(8):
                v = 0.55 if e % 2 else 0.3
                sh = shaker(v)
                add(L, sh, t0 + e * BEAT / 2, 0.10)
                add(R, sh, t0 + e * BEAT / 2 + 0.004, 0.12)
        motif = MOTIFS[(b + section) % len(MOTIFS)]
        tones = sorted(chord) + [n + 12 for n in sorted(chord)]
        for e, deg in enumerate(motif):
            if deg is None:
                continue
            n = tones[deg + 2] + 12
            bsig = bell(midi(n), 1.6, 0.9 if e % 2 == 0 else 0.7)
            pan = 0.35 + 0.3 * ((e % 3) / 2)
            add(L, bsig, t0 + e * BEAT / 2, 0.11 * (1 - pan) * 2)
            add(R, bsig, t0 + e * BEAT / 2, 0.11 * pan * 2)
        # sparkle on every 4th bar
        if b % 4 == 3:
            for i, n in enumerate([84, 88, 91, 96]):
                s = bell(midi(n), 1.2, 0.5)
                add(L, s, t0 + 2 * BEAT + i * 0.09, 0.05)
                add(R, s, t0 + 2 * BEAT + i * 0.09 + 0.01, 0.06)

    # simple stereo reverb: convolve with decaying noise IR
    ir_n = int(1.8 * SR)
    t = np.arange(ir_n) / SR
    for ch_i, ch in enumerate((L, R)):
        ir = rng.standard_normal(ir_n) * np.exp(-t * 3.2)
        ir[: int(0.02 * SR)] = 0
        ir /= np.sqrt((ir**2).sum())
        nfft = 1 << (len(ch) + ir_n).bit_length()
        wet = np.fft.irfft(np.fft.rfft(ch, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(ch)]
        mixed = ch * 0.8 + wet * 0.35
        if ch_i == 0:
            L = mixed
        else:
            R = mixed
    st = np.stack([L, R], 1)[: int(seconds * SR)]
    # fades
    fi = int(1.5 * SR)
    fo = int(3.0 * SR)
    st[:fi] *= np.linspace(0, 1, fi)[:, None]
    st[-fo:] *= np.linspace(1, 0, fo)[:, None]
    st /= np.abs(st).max() / 0.8
    pcm = (st * 32767).astype(np.int16)
    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    main(sys.argv[1], float(sys.argv[2]))
