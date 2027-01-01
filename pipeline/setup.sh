#!/usr/bin/env bash
# Install ffmpeg (package files are cached between runs) and the npm packages.
set -euo pipefail
if ! command -v ffmpeg >/dev/null; then
  mkdir -p "$HOME/apt-cache/partial"
  for i in 1 2 3; do
    if sudo apt-get update -qq && sudo apt-get install -y -qq --no-install-recommends -o Dir::Cache::archives="$HOME/apt-cache" -o APT::Keep-Downloaded-Packages=true ffmpeg >/dev/null; then break; fi
    [ "$i" = 3 ] && exit 1
    sleep 10
  done
  sudo rm -rf "$HOME/apt-cache/partial" "$HOME/apt-cache/lock"
  sudo chown -R "$(id -u):$(id -g)" "$HOME/apt-cache"
fi
ffmpeg -hide_banner -version | head -n 1
npm ci
# the sound kit: real music and recorded effects. Without it the built-in sound is used, so a failure here never stops a reel
(pip install -q --break-system-packages numpy scipy soundfile && python3 engine/kit.py get) || echo 'no sound kit this time'
