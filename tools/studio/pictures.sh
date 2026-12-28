# Turns the studio's pictures into the small files the pages use.
P=../../src/components; W="-c:v libwebp -compression_level 6 -preset picture"
f() { ffmpeg -loglevel error -y -i "out/$1.png" -vf "$2" $W -quality $3 "$P/$4.webp"; }
f cone-milk "crop=850:1750:80:40,scale=760:-2:flags=lanczos" 84 look-test/pictures/cone & f cone-milk "crop=850:1750:80:40,scale=420:-2:flags=lanczos" 82 look-test/pictures/cone-small &
for c in milk dark white double triple; do [ -f out/cone-$c.png ] && { f cone-$c "crop=850:770:80:40,scale=760:-2:flags=lanczos" 84 look-test/pictures/top-$c; f cone-$c "crop=850:770:80:40,scale=420:-2:flags=lanczos" 82 look-test/pictures/top-$c-small; }; done
f berry "scale=1200:-2" 84 opening/pictures/berry & f berry "scale=680:-2:flags=lanczos" 82 opening/pictures/berry-small &
f wrap "scale=2048:-2" 80 opening/pictures/wrap & f wrap "scale=1024:-2:flags=lanczos" 80 opening/pictures/wrap-small &
f corner-left "scale=900:-2:flags=lanczos" 84 opening/pictures/corner-left & f corner-r "hflip,scale=900:-2:flags=lanczos" 84 opening/pictures/corner-right & f band "scale=2080:-2" 82 look-test/pictures/band & wait
ls -la $P/opening/pictures $P/look-test/pictures | awk '{print $5,$9}'
