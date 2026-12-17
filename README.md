# rosedac – DIY-Nachbau HiFi Rose RD160

Nachbau des HiFi Rose RD160 (DAC mit Dual-AMOLED-Front hinter Plexiglas, beleuchteter Drehknopf, Alu-Gehäuse 430 × 82 × 327 mm ohne Füße).
Schwerpunkt bisher: Front, Drehknopf, Gehäuse, Bedienlogik, Hardware-Architektur, Testaufbau.

## Struktur

| Ordner | Inhalt |
|---|---|
| `cad/` | Parametrische CAD-Skripte (CadQuery/Python), Zeichnungen, Ansichten, Platzpläne |
| `cad/out/` | Erzeugte Dateien, nach Typ sortiert: `cad/` (STEP, STL), `dxf/`, `pdf/`, `bilder/` (PNG), `daten/` (CSV) |
| `cad/out/cad/testteile/` | Druckteile für den Testaufbau: Sensorhalter (Ersatz Knopfplatine), Knopfteile, Kappen |
| `test/` | Testaufbau Displays/Plexiglas/Drehknopf: Pi-UI (`pi/`), RP2040-Firmware (`pico/`), Anleitung + Prüfprotokoll; `pruefplan_dac.md` für die DAC-Inbetriebnahme |
| `doc/` | Entscheidungen, offene Punkte, Bezugsquellen |
| `3d/` | `RD160_3D.html`: 3D-Ansicht im Browser (Three.js, matt gebürstet Natur/Schwarz, Displays, Buchsen); Quelle + `build.sh` in `3d/src/` |

## Bauen

```bash
pip install -r requirements.txt          # + Systempakete: librsvg2-bin, imagemagick
cad/build_all.sh                          # erzeugt alles in cad/out/ und sortiert nach Typ
```
**FreeCAD:** `cad/freecad/RD160_laden.FCMacro` lädt Gehäuse, Drehknopf und Platzpläne aus `cad/out/cad/` in ein Dokument (Ansehen, Messen, TechDraw, CAM). Die Geometrie wird weiter in den CadQuery-Skripten geändert.

Zentrale Parameter (Maße, Laschen, Deckel, Nut, Rippen, Knopf) stehen in `cad/frontplatte.py`; alle anderen Skripte importieren sie.

## Stand (11/2026)

- **Front:** zweiteilig, Alu-Blende 430 × 82 mit Lippe + Träger, Plexiglas 9H04 SC/7H25 GT von hinten eingelegt, 2× Waveshare 5,5" HDMI AMOLED, 10 Taster, Einschalttaster.
- **Drehknopf:** Alu-Becher Ø50, PMMA-Lichtleiter, Lager 6805-2RS, AS5600 + Magnet, 12 weiße LEDs (PWM ≥ 25 kHz); Knopfplatine mit Schaltplan.
- **Gehäuse:** Seitenteile als C-Profil mit Rippen außen; Front ↔ Seitenteil über waagerechte Laschen + senkrechte M3-Senkschraube;
  Deckel 5 mm eben mit Feder in Nut im Band, Schaumstoff, Ziernut; hinten von unten verschraubt; Bodenblech 1 mm.
- **Architektur:** Pi 5 (Renderer + Displays), RP2040 als Master (Bedienung, UART zum DAC-Controller und zum Pi), 3 Ringkerne linear.
- **DAC:** offen zwischen AckoDAC AKD49S (`doc/acko_klaerung.md`), GeeDiy Dual AK4499EX (`doc/geediy_klaerung.md`) und Soekris dam1021-12 (`doc/soekris_klaerung.md`, Platzplan `RD160_Platzplan_dam1021`) mit Ian Canada ReceiverPi DDC II + FifoPi Q7 III; Eigenbau nur Steuer-, Taster-, Knopf- und Eingangsplatine. Siehe `doc/entscheidungen.md`, Platzplan `cad/platzplan.py`.
- **Nächster Schritt:** Testaufbau Front (Displays, Plexiglas, Knopf) vor der DAC-Bestellung – `test/README.md`.

## Links (privat)

- Blockschaltbild (Whiteboard): https://claude.ai/artifact/UPaNxN4nF1NFZ33DLWigmk
- Bedienlogik (Doc): https://claude.ai/artifact/NB5RAEfV8VzS8VQHGWQxaS
