set -e
D=/tmp/claude-0/s/462892313269/scratchpad/v2
for s in 0 30 60 90 120 150 180 210 240 270 300 330; do
ffmpeg -v error -y -ss $s -i $D/IMG_3687.MOV -t 32 -an -vf "scale=in_color_matrix=bt709:in_range=tv,format=rgb48le,lut3d=/home/user/remotion-video-project/brands/viktoria/assets/capcut_match.cube:interp=tetrahedral,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 14 -g 30 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart /home/user/remotion-video-project/brands/viktoria/assets/video2/p_$s.mp4
done
echo done
