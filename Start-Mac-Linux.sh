#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
PORT=8080
echo "===================================================="
echo "  Padmodaya Secondary School - Web App (Version 1)"
echo "===================================================="
echo "Opening http://localhost:${PORT} ..."
echo "Keep this window open while using the app (Ctrl+C to stop)."
if command -v open >/dev/null 2>&1; then
  (sleep 1 && open "http://localhost:${PORT}") &
elif command -v xdg-open >/dev/null 2>&1; then
  (sleep 1 && xdg-open "http://localhost:${PORT}") &
fi
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "${PORT}"
else
  echo "Python 3 not found — please open index.html directly in Chrome or Edge."
fi
