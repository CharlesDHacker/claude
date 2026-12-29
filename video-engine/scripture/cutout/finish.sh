# bash cutout/finish.sh <framesdir> <mix.wav> videos/<name>-tiktok.mp4 [kbit/s, 5000 for 3D pages] : encode the TikTok copy and check it (length, loudness, black or frozen parts)
ffmpeg -v error -y -framerate 30 -i $1/%05d.jpg -i $2 -c:v libx264 -preset fast -b:v ${4:-2200}k -maxrate $((${4:-2200} * 3 / 2))k -bufsize $((${4:-2200} * 2))k -vf "scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest $3
ffprobe -v error -show_entries format=duration,size -of csv=p=0 $3
ffmpeg -hide_banner -nostats -i $3 -vf "blackdetect=d=0.1,freezedetect=n=-60dB:d=0.5" -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E "black_start|freeze_start|    I:|Peak:"
