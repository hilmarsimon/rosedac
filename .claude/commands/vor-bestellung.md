---
description: Prüfung mit frischem Blick vor einer Fertigungsbestellung (Gerber/DXF/STEP/BOM gegen Datenblätter und offene Punkte)
---
Starte einen Subagenten (frischer Kontext), der OHNE Änderungen am Repo prüft. Optionaler Teil: $ARGUMENTS (z. B. Testfront, Boden, Rückwand, Knopf; leer = alles).

1. `./pruefen.sh` laufen lassen und das Ergebnis berichten (Exit 2 = Stufe übersprungen = nicht grün).
2. Prüfliste rosedac:
   - `doc/entscheidungen.md`, Abschnitt „Offen“: jeden Punkt nennen, der das bestellte Teil betrifft. Besonders: Knopfposition X (166 mm, Foto deutet 157–160), Wand Displaytasche/Nut 2,7 mm (bei Fertigung prüfen), Displaymodul-Dicke (am Modul nachmessen), Rückwand-Ausschnitte gegen Datenblatt der bestellten Teile, Steckerreihenfolge Display (Zeichnung/STEP weicht ab).
   - Maße gegen `doc/datenblaetter/` (Waveshare-STEP/Zeichnung) und `test/README.md` (Einkaufsliste, Materialien, Ausrichtung, Gewindeangaben für JLCCNC/Druckdienst, Bauraum ≥ 440 mm).
   - Maße kommen nur aus `cad/frontplatte.py`; Abweichungen in anderen Skripten melden.
   - Kollisionsausgabe `KOLLISION` in `cad/frontplatte.py`-Lauf: keine erlaubt.
3. Abgleich Fertigungsdaten ↔ Quelle: nach `./pruefen.sh` zeigt `git status --porcelain cad/out`, ob die eingecheckten Ausgaben (STEP/STL/DXF/PDF) vom frisch erzeugten Stand abweichen. Abweichung = BLOCKER.
4. Ergebnis als Liste BLOCKER / PRÜFEN / OK, je mit Datei und Beleg. Keine Freigabe aussprechen – Freigabe macht nur Hilmar.
