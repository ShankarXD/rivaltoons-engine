#!/bin/zsh
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
cd "$(dirname "$0")" && python3 connect.py
