# rosedac – DIY-Nachbau HiFi Rose RD160 (DAC, Alu-Gehäuse 430 × 82 × 327 mm, Dual-AMOLED-Front, Drehknopf)

## Befehle
```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt            # + Systempakete: librsvg2-bin, imagemagick
cad/build_all.sh                           # alles neu erzeugen nach cad/out/ und sortieren
./pruefen.sh                               # Neuerzeugung + Gültigkeit/Kollision + Syntaxcheck Test-Software
python3 cad/<skript>.py                    # einzelnes Skript (Reihenfolge siehe cad/build_all.sh)
```
Kein pcbnew/KiCad im Repo; `--system-site-packages` für das venv nicht nötig.

## Abnahme
- `./pruefen.sh` muss ohne Fehler laufen, bevor eine Aufgabe als fertig gemeldet wird. Fehler nie wegfiltern.
- Nach jeder Geometrieänderung: `cad/build_all.sh`, dann Gültigkeit (`isValid()`) und Kollisionen (`intersect().Volume()`) prüfen. Die Kollisionsprüfung steht am Ende von `cad/frontplatte.py`.

## Single Source of Truth
- Maße/Parameter nur in `cad/frontplatte.py` (Maße, Laschen, Deckel, Nut, Rippen, Knopf); alle anderen Skripte importieren sie. Nichts doppelt definieren.
- Erzeugt, nie von Hand ändern: alles in `cad/out/` (`cad/`, `dxf/`, `pdf/`, `bilder/`, `daten/`). Änderungen nur über die Skripte in `cad/` (CadQuery).
- Entscheidungen und offene Punkte: `doc/entscheidungen.md`. Datenblätter: `doc/datenblaetter/`.
- Protokoll RP2040 ↔ Pi: JSON-Zeilen `{"ev":"enc","d":n}`, `{"ev":"btn","id":"..."}`, `{"cmd":"led","v":0..255}`.
- Test-Software: `test/pi/rd160_ui.py` (pygame, zwei Fenster, kmsdrm), `test/pico/main.py` (MicroPython); Anleitung in `test/README.md`.

## Konventionen
- Erzeugte Dateien in `cad/out/` werden mit eingecheckt (Bestellung bei JLCCNC/JLCPCB direkt aus dem Repo).
- Commit je abgeschlossenem Schritt, Ausgaben im selben Commit wie die Skriptänderung.
- Entscheidungen und offene Punkte in `doc/entscheidungen.md` nachführen.

## Gotchas
- `cad/frontplatte.py` leert `cad/out/` → muss in `build_all.sh` zuerst laufen; `build_all.sh` löscht zudem die sortierten Ordner vorab.
- Skripte schreiben flach nach `cad/out/` (bzw. `cad/out/testfront/`); `sortiere_ausgaben.py` verteilt am Ende → neue Dateitypen dort in `ZIEL` eintragen, sonst bleiben sie lose in `cad/out/`.
- SVG-Ansichten falsch ausgerichtet → per PNG-Drehung korrigieren: Rückansicht −90°, Vorderansicht +90°, Rx(90) auf dem Compound.
- Maß in einem anderen Skript ändern → falsch; Maße nur in `cad/frontplatte.py` ändern.
- JSON-Protokoll RP2040 ↔ Pi ändern → falsch; es bleibt für die spätere C-Firmware gleich.
- Kollisionen in `frontplatte.py` werden nur als `KOLLISION ...` gedruckt, nicht als Fehler → Ausgabe prüfen (macht `pruefen.sh`).
