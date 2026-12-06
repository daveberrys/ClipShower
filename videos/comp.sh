#!/bin/bash

DURATION=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")

VIDEO_BITRATE=$(awk -v d="$DURATION" 'BEGIN {
  printf "%.0f", (19.5 * 0.92 * 8192 / d) - 128
}')

ffmpeg -y -i "$1" \
  -c:v libx264 -preset veryfast -b:v "${VIDEO_BITRATE}k" \
  -c:a aac -b:a 128k \
  "${1%.*}-compressed.mp4"

rm "$1"
mv "${1%.*}-compressed.mp4" "${1%.*}.mp4"
