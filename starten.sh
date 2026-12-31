#!/bin/sh
# Zeigt die Seite lokal an: ./starten.sh [Port]
cd "$(dirname "$0")" || exit 1; P=${1:-8000}
echo "TASTATOUR läuft auf http://localhost:$P (Beenden mit Strg+C)"
exec python3 -m http.server "$P" --bind 127.0.0.1
