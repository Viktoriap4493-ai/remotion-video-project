"""New Year girls' photoshoot backstage reel: 1080x1920, 30 fps, 25 s.

Every shot is cut on the bar grid of the music (3/4 at 144 BPM -> 1 bar = 1.25 s).
Each shot is trimmed, speed-changed (60 fps sources -> clean slow motion),
reframed with a slow push-in, colour graded and rendered to an intermediate;
then the shots are joined (hard cuts on the beat, two soft dissolves), the end
title is drawn and the music is mastered and muxed.

Usage: python3 -I build_reel.py <sources_dir> <music.wav> <work_dir> <out.mp4>
"""
import glob
import os
import subprocess
import sys

FPS = 30
W, H = 1080, 1920
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "..", "assets", "fonts", "cormorant-garamond-latin-400-italic.woff")

# Warm, soft, cohesive "backstage" look: gentle filmic curve, slightly lifted blacks,
# rolled-off highlights, warm mids, a touch less saturation in loud reds.
GRADE = (
    "eq=contrast=1.04:saturation=1.0,"
    "curves=master='0/0.022 0.25/0.235 0.5/0.505 0.8/0.81 1/0.965',"
    "colorbalance=rs=0.015:bs=-0.02:rm=0.025:bm=-0.03:rh=0.015:bh=-0.025"
)
GROUP_GRADE = {
    # white studio with green velvet: a bit cool/green in camera -> warm it up
    "studio": "colorbalance=rm=0.02:gm=-0.01:bm=-0.01,eq=saturation=1.04",
    # red bedroom set: tame the reds so it sits with the rest
    "red": "huesaturation=saturation=-0.18:colors=r,eq=saturation=0.97",
    # dark mirror / selfie: keep it warm, lift slightly
    "warm": "eq=gamma=1.04:saturation=0.97",
}

# (clip, src_start, speed, duration_on_timeline, zoom_from, zoom_to, center_x, center_y, group, note)
SHOTS = [
    # --- intro: atmosphere (bars 1-4)
    ("IMG_3060", 0.60, 1.0, 1.25, 1.08, 1.16, 0.50, 0.45, "warm", "mirror, garland lights"),
    ("IMG_2996", 6.78, 0.8, 1.25, 1.00, 1.06, 0.50, 0.45, "warm", "selfie smile hello"),
    ("IMG_3017", 0.60, 1.0, 1.25, 1.05, 1.12, 0.50, 0.45, "studio", "phone screen backstage"),
    ("IMG_3001", 9.20, 1.0, 1.25, 1.10, 1.15, 0.50, 0.45, "studio", "girls posing at the tree"),
    # --- groove (bars 5-12)
    ("IMG_3029", 0.70, 0.95, 2.50, 1.05, 1.15, 0.50, 0.47, "studio", "three of us walk to camera"),
    ("IMG_3035", 6.00, 1.0, 1.25, 1.00, 1.06, 0.50, 0.45, "studio", "velvet sofa poses"),
    ("IMG_3110", 3.00, 1.0, 1.25, 1.12, 1.18, 0.50, 0.42, "red", "garland dance"),
    ("IMG_3083", 5.00, 1.0, 1.25, 1.45, 1.55, 0.55, 0.42, "red", "kiss on the cheek"),
    ("IMG_3082", 0.00, 0.8, 1.25, 1.28, 1.34, 0.48, 0.40, "red", "hug, looking at camera"),
    ("IMG_2996", 1.50, 1.0, 0.625, 1.45, 1.50, 0.47, 0.60, "studio", "girls on the armchair"),
    ("IMG_3110", 6.30, 1.0, 0.625, 1.20, 1.24, 0.50, 0.45, "red", "garland dance 2"),
    ("IMG_3009", 1.75, 1.0, 1.25, 1.02, 1.05, 0.50, 0.46, "studio", "gifts in hands"),
    # --- climax (bars 13-16): speed ramp into slow motion on the downbeat
    ("IMG_3009", 3.00, 0.5, 2.50, 1.05, 1.12, 0.50, 0.46, "studio", "gift toss slow-mo"),
    ("IMG_3001", 11.00, 1.0, 1.25, 1.10, 1.15, 0.50, 0.45, "studio", "girls posing 2"),
    ("IMG_3035", 7.90, 0.5, 1.25, 1.03, 1.07, 0.50, 0.45, "studio", "sofa close, calm (no talking)"),
    # --- finale (bars 17-20)
    ("IMG_3029", 8.90, 0.65, 2.50, 1.70, 1.78, 0.565, 0.58, "studio", "laughing together"),
    ("IMG_3082", 7.85, 0.5, 2.50, 1.00, 1.00, 0.50, 0.50, "red", "the hug at 00:08.51, full frame with photographer"),
]
# dissolves: index of the shot that the transition goes INTO -> duration
DISSOLVES = {1: 0.30, 16: 0.50}
FLASH_SHOT = 12  # soft light flash on the climax downbeat
TITLE = ""  # no end title


def run(cmd):
    print(" ".join(cmd[:6]), "...")
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode:
        sys.exit(res.stderr[-3000:])


def find_source(src_dir, clip):
    hits = sorted(glob.glob(os.path.join(src_dir, f"*{clip}.mov")))
    assert hits, clip
    return hits[0]  # re-uploads of the same clip are identical


def shot_frames(i):
    """Frame-exact length of shot i on the timeline (cuts stay on the beat grid)."""
    t0 = sum(s[3] for s in SHOTS[:i])
    return int(round((t0 + SHOTS[i][3]) * FPS)) - int(round(t0 * FPS))


def render_shot(i, shot, src_dir, work):
    clip, s0, speed, dur, z0, z1, cx, cy, group, _ = shot
    head_f = int(round(DISSOLVES.get(i, 0) / 2 * FPS))
    tail_f = int(round(DISSOLVES.get(i + 1, 0) / 2 * FPS))
    frames = shot_frames(i) + head_f + tail_f
    total = frames / FPS
    src_start = s0 - head_f / FPS * speed
    src_len = total * speed + 0.1
    zoom = f"{z0}+({z1}-{z0})*on/{max(frames - 1, 1)}"
    vf = [
        f"setpts=(PTS-STARTPTS)/{speed}",
        f"fps={FPS}",
        # 2x canvas so the push-in moves in half-pixel steps (no jitter)
        f"scale={2 * W}:{2 * H}:flags=lanczos",
        f"zoompan=z='{zoom}':d=1:s={W}x{H}:fps={FPS}"
        f":x='max(0,min(iw-iw/zoom,{cx}*iw-iw/zoom/2))'"
        f":y='max(0,min(ih-ih/zoom,{cy}*ih-ih/zoom/2))'",
        GRADE,
        GROUP_GRADE[group],
        "vignette=angle=0.32",
    ]
    if i == FLASH_SHOT:
        vf.append("eq=eval=frame:brightness='0.16*max(0,1-t/0.22)'")
    vf.append(f"trim=end_frame={frames},format=yuv420p")
    out = os.path.join(work, f"shot_{i:02d}.mp4")
    key = repr((shot, vf, src_start, src_len))
    key_path = out + ".key"
    if os.path.exists(out) and os.path.exists(key_path) and open(key_path).read() == key:
        return out, total
    run([
        "ffmpeg", "-v", "error", "-y", "-ss", f"{max(src_start, 0):.4f}", "-t", f"{src_len:.4f}",
        "-i", find_source(src_dir, clip), "-an", "-vf", ",".join(vf),
        "-c:v", "libx264", "-crf", "11", "-preset", "medium", "-r", str(FPS), out,
    ])
    with open(key_path, "w") as f:
        f.write(key)
    return out, total


def main(src_dir, music, work, out_path):
    os.makedirs(work, exist_ok=True)
    rendered = [render_shot(i, s, src_dir, work) for i, s in enumerate(SHOTS)]
    timeline = sum(s[3] for s in SHOTS)

    inputs, parts = [], []
    for k, (path, _) in enumerate(rendered):
        inputs += ["-i", path]
    # join: hard cuts by concat, dissolves by xfade
    for k in range(len(rendered)):
        parts.append(f"[{k}:v]settb=1/{FPS * 1000},setpts=PTS-STARTPTS[s{k}]")
    cur, cur_len = "[s0]", rendered[0][1]
    for k in range(1, len(rendered)):
        nxt = f"[s{k}]"
        lbl = f"[j{k}]"
        if k in DISSOLVES:
            d = int(round(DISSOLVES[k] * FPS)) / FPS
            parts.append(f"{cur}{nxt}xfade=transition=fade:duration={d}:offset={cur_len - d:.4f}{lbl}")
            cur_len += rendered[k][1] - d
        else:
            parts.append(f"{cur}{nxt}concat=n=2:v=1:a=0,settb=1/{FPS * 1000}{lbl}")
            cur_len += rendered[k][1]
        cur = lbl
    t_in, t_full = timeline - 2.1, timeline - 1.5
    alpha = f"if(lt(t,{t_in}),0,if(lt(t,{t_full}),(t-{t_in})/({t_full}-{t_in}),1))"
    title = (
        f"drawtext=fontfile='{FONT}':text='{TITLE}':fontsize=104:fontcolor=white"
        f":alpha='{alpha}':x=(w-text_w)/2:y=1360"
        f":shadowcolor=black@0.35:shadowx=0:shadowy=3"
    )
    parts.append(
        f"{cur}{title + ',' if TITLE else ''}fade=t=in:st=0:d=0.35,fade=t=out:st={timeline - 0.75}:d=0.75,"
        f"trim=duration={timeline},setsar=1,format=yuv420p[v]"
    )
    music_idx = len(rendered)
    inputs += ["-i", music]
    parts.append(
        f"[{music_idx}:a]atrim=0:{timeline},asetpts=PTS-STARTPTS,highpass=f=28,"
        "acompressor=threshold=-20dB:ratio=2.2:attack=15:release=180:makeup=2,"
        "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,"
        f"afade=t=in:st=0:d=0.05,afade=t=out:st={timeline - 1.0}:d=1.0[a]"
    )
    run([
        "ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(parts),
        "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "16", "-preset", "slow",
        "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS),
        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart",
        "-t", f"{timeline}", out_path,
    ])
    print("done", out_path, "timeline", timeline)


if __name__ == "__main__":
    main(*sys.argv[1:5])
