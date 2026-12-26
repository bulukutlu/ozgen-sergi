#!/bin/sh
# Make the smaller copies of each photograph in docs/paintings:
#   docs/thumbs/NN.webp  480 px wide, for the gallery grid
#   docs/medium/NN.webp  at most 900 px on the long edge, for phones
# The full photograph is kept for large screens, the zoom view and printing.
#
# Requires cwebp and webpinfo (brew install webp). Run from the project root
# after adding or replacing a photograph:
#   sh scripts/photo-sizes.sh 04 13     only these works
#   sh scripts/photo-sizes.sh           every work
set -eu
cd "$(dirname "$0")/../docs"
mkdir -p thumbs medium
[ $# -gt 0 ] || set -- $(ls paintings | sed 's/\.webp$//')
for id in "$@"; do
  full="paintings/$id.webp"
  [ -f "$full" ] || { echo "Missing $full" >&2; exit 1; }
  width=$(webpinfo "$full" | awk '/Width:/ { print $2; exit }')
  height=$(webpinfo "$full" | awk '/Height:/ { print $2; exit }')
  cwebp -quiet -q 82 -resize 480 0 "$full" -o "thumbs/$id.webp"
  if [ "$width" -le 900 ] && [ "$height" -le 900 ]; then
    cp "$full" "medium/$id.webp"
  elif [ "$width" -ge "$height" ]; then
    cwebp -quiet -q 78 -resize 900 0 "$full" -o "medium/$id.webp"
  else
    cwebp -quiet -q 78 -resize 0 900 "$full" -o "medium/$id.webp"
  fi
  echo "$id  ${width}x${height}  full $(($(wc -c < "$full") / 1024)) KB  medium $(($(wc -c < "medium/$id.webp") / 1024)) KB  thumb $(($(wc -c < "thumbs/$id.webp") / 1024)) KB"
done
