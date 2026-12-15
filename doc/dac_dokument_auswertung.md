# Auswertung „DIY-DAC RD160 Projektdokumentation“ (12/2026)

Externes Word-Dokument, ausgearbeitete Fassung des Recherche-PDFs (Lösung A–D). Hier steht nur die Bewertung gegen das Repo.

## Architektur weicht vom Repo ab

| Dokument | Repo |
|---|---|
| Pi 5 als separater Streamer, per USB angebunden | Pi 5 im Gehäuse, nur für die Displays |
| Amanero Combo384 / XMOS XU316 als Taktgeber | FifoPi Q7 III als Taktgeber (ReceiverPi DDC II, PurePi II). Ein Amanero würde damit konkurrieren. |
| Ein Waveshare 7,9" | 2× Waveshare 5,5" AMOLED |
| Zusatzreceiver 80 €, Takt 100 €, USB-I²S 100 € | Mit der Ian-Canada-Kette schon vorhanden |
| Gehäuse 250–500 € | Eigene CNC-Teile, CAD fertig |
| GeeDiy-Display bleibt dran, K1–K3 | RP2040 als Master, bei GeeDiy nur Taster-Nachbildung |

Die Kostenrechnung über 1.065 € Elektronik gilt nicht. Neu kommen für uns nur der DAC und seine Netzteile hinzu.

## Lösungen

| Lösung | Bewertung |
|---|---|
| GeeDiy Dual AK4499EX | Favorit des Dokuments, siehe `doc/geediy_klaerung.md` |
| Audiophonics EVO-SABRE (2× ES9038Q2M, 209 €) | XLR 4 V + Cinch 2 V, USB/S/PDIF/I²S, 9 V DC. Anderer Chip, MCLK vom FifoPi, Steuerung und Maße unklar. Nur Test-DAC, falls Cinch sofort nötig ist. Der Ian Dual Mono III passt besser in die Kette. |
| piglet11 (diyAudio) | Keine Gerber, Stückliste oder Messungen, kein Nachbau. Höchstens Vorlage für Taktverteilung und Rückstromwege. |
| EMISUKE EM-DAC 4499ex Dt | Eingestellt, Unterlagen nur mit Passwort, Firmware ungewiss. Entfällt. |
| Eigene Dual-Mono-Platinen (KiCad) | Zu riskant (siehe `doc/entscheidungen.md`), nur langfristige Option |
| Diskrete Class-A-Ausgangsstufe | Nur bei nachgewiesenem Vorteil. Mit GeeDiy als späterer Umbau denkbar, jetzt nicht. |

## Übernommene Hinweise

- **Pegel:** Der RD160 liefert bis 9 Vrms an XLR (Hi-Fi News: 8,8 V), das Dokument zielt auf 4 Vrms. Die Differenz beträgt etwa 7 dB. Die Eingangsgrenze des Aleph P1.7 vor dem Anschluss prüfen.
- **Quellenwechsel:** Erst stummschalten, dann den Takt stabilisieren, dann freigeben (Firmware RP2040). Bei GeeDiy muss Eingang 1 aktiv sein, die Quelle wird also vorher gewählt (ReceiverPi/Relais-Mux).
- **Displaystatus:** Abtastrate, Filter und Eingang nur als bestätigt anzeigen, wenn sie zurückgelesen werden, sonst nur den gesendeten Befehl. Titel und Cover kommen vom Player (MPD).
- **CNC-Teile:** Boden und DAC-Befestigung erst nach dem DAC-Test bestellen. Front, Rückwand und Seitenteile hängen nicht vom DAC ab.
- **Sicherheit:** Erste Versuche mit geschlossenen Netzteilen. Arbeiten an der Netzspannung übernimmt eine Elektrofachkraft.
- **Vergleichsmessung:** Hi-Fi News fand am RD160 Seitenbänder bei ±3 Hz, dafür eine hochauflösende FFT einplanen.
- Prüfplan siehe `test/pruefplan_dac.md`, Zusatzfragen siehe `doc/geediy_klaerung.md`.
