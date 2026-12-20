# Viktoria — New-Year blitz reel

Composition `ViktoriaNewYearBlitz` (1080×1920, 30 fps, ≤ 3:00).

1. `bash scripts/viktoria_blitz_prepare.sh WORK` — downloads the Drive original and rebuilds the git-ignored footage chunks and the cleaned voice (both git-ignored: they are the original recording).
2. Transcribe `WORK/audio16k.wav` with faster-whisper `large-v3` (language `uk`, `word_timestamps=True`) into `WORK/transcript_l.json` (list of segments with `words: [[start, end, word], ...]`).
3. `python3 scripts/viktoria_blitz_edl.py WORK/transcript_l.json WORK/db10ms.npy brands/viktoria/reels/blitz-timeline.json` — the edit itself lives in `PLAN` in that script.
4. Music and SFX are synthesised: `scripts/viktoria_music.py`, `scripts/viktoria_sfx.py`.
5. Render, then normalise loudness to −14 LUFS for Instagram.
