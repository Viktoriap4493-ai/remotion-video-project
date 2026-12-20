#!/usr/bin/env bash
# Rebuild the heavy, git-ignored inputs of the Viktoria New-Year blitz reel
# from the original on Google Drive (IMG_8240.MOV, folder 13FFieXSPpjldljPNy_FIEh2R2eSU1RTL).
#
#   bash scripts/viktoria_blitz_prepare.sh WORKDIR
#
# Writes brands/viktoria/assets/video/src_*.mp4 and assets/audio/voice-clean.m4a,
# plus WORKDIR/audio16k.wav and WORKDIR/db10ms.npy for the EDL script.
# Captions also need WORKDIR/transcript_l.json (faster-whisper large-v3, uk,
# word timestamps) — see the README in brands/viktoria.
set -euo pipefail
W=${1:?workdir}
ROOT=$(cd "$(dirname "$0")/.." && pwd)
V=$ROOT/brands/viktoria/assets/video
A=$ROOT/brands/viktoria/assets/audio
mkdir -p "$W" "$V" "$A"
SRC=$W/IMG_8240.MOV
[ -f "$SRC" ] || curl -sSL -o "$SRC" "https://drive.usercontent.google.com/download?id=1yE9iuESUGuEsguuYFTIlMAmJ5MlXNK5P&export=download&confirm=t"

enc() { ffmpeg -v error -y -ss "$1" -i "$SRC" -t "$2" -an \
  -vf "scale=1080:1920:flags=lanczos,hqdn3d=1.5:1.5:4:4,format=yuv420p" \
  -c:v libx264 -preset medium -crf 19 -g 25 -movflags +faststart "$V/src_$1.mp4"; }
enc 29 14
enc 48 7
for s in 54 84 114 144 174 204 234 264 294 324 354; do enc "$s" 32; done

# voice: de-noise, EQ, level the two speakers, compress
ffmpeg -v error -y -i "$SRC" -vn -ac 1 -ar 48000 "$W/voice_raw.wav"
ffmpeg -v error -y -i "$W/voice_raw.wav" -af "highpass=f=85,lowpass=f=14000,afftdn=nf=-28:tn=1,equalizer=f=250:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.5:g=2.5,deesser=i=0.3,dynaudnorm=f=300:g=21:p=0.9:m=8,acompressor=threshold=-18dB:ratio=3:attack=8:release=120:makeup=2,alimiter=limit=0.89" "$W/voice_clean.wav"
ffmpeg -v error -y -i "$W/voice_clean.wav" -c:a aac -b:a 256k "$A/voice-clean.m4a"
ffmpeg -v error -y -i "$SRC" -vn -ac 1 -ar 16000 "$W/audio16k.wav"

python3 - "$W" <<'PY'
import sys, wave, numpy as np
w = wave.open(sys.argv[1] + "/voice_raw.wav")
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
hop = 480; n = len(a) // hop
r = np.sqrt((a[: n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
np.save(sys.argv[1] + "/db10ms.npy", 20 * np.log10(r))
PY
echo "prepared in $W"
