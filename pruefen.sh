#!/usr/bin/env bash
# Gesamtprüfung rosedac. Exit 0 = alles gelaufen und grün, 1 = Fehler, 2 = Stufe(n) übersprungen.
set -euo pipefail
cd "$(dirname "$0")"
uebersprungen=0

echo "== 1. CAD neu erzeugen + Gültigkeit/Kollision (cad/build_all.sh)"
fehlt=""
python3 -c "import cadquery" 2>/dev/null || fehlt="$fehlt cadquery"
for w in rsvg-convert convert; do command -v "$w" >/dev/null || fehlt="$fehlt $w"; done
if [ -n "$fehlt" ]; then
  echo "ÜBERSPRUNGEN: fehlt:$fehlt"
  uebersprungen=1
else
  log="$(mktemp)"
  cad/build_all.sh 2>&1 | tee "$log"
  if grep -q "KOLLISION" "$log"; then
    echo "FEHLER: Kollision laut cad/frontplatte.py (siehe oben)"; exit 1
  fi
  grep -q "Kollisionsprüfung fertig" "$log" || { echo "FEHLER: Kollisionsprüfung nicht durchgelaufen"; exit 1; }
  rm -f "$log"
fi

echo "== 2. Test-Software: Syntaxcheck (kein Lauf)"
for f in test/pi/rd160_ui.py test/pico/main.py; do
  python3 -m py_compile "$f"; echo "OK $f"
done
find test -name __pycache__ -prune -exec rm -rf {} +

echo "== 3. Abweichung der erzeugten Dateien vom eingecheckten Stand"
git status --porcelain cad/out || true

if [ "$uebersprungen" -ne 0 ]; then
  echo "ENDE: Stufen ÜBERSPRUNGEN – nicht grün (Exit 2)"; exit 2
fi
echo "ENDE: alle Stufen grün"
