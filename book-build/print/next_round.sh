#!/bin/sh
# Usage: book-build/print/next_round.sh N /path/to/google_export.pdf
# Saves Google's PDF of round N, analyzes it, and builds round N+1.
set -e
cd "$(dirname "$0")/../.."
cp "$2" "book-print/rounds/r$1_google.pdf"
python3 book-build/print/rounds.py analyze "$1" "book-print/rounds/r$1_google.pdf"
python3 book-build/print/rounds.py build "$(($1 + 1))"
