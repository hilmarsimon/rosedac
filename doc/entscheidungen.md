# Entscheidungen und offene Punkte

## Getroffen

| Thema | Entscheidung | Grund |
|---|---|---|
| Display | 2× Waveshare 5,5" HDMI AMOLED 1080×1920 am Pi 5, quer, Stoß bei x 0,5, HDMI-/USB-Buchse unten; Deckglas 140,4 × 74,76 R4 liegt an der Platte; je 3 Bolzen mit ISO 10642 M2,5×8 von hinten durch die Flansche (Silikonscheibe 0,5 im Spalt 0,3); unterer Flansch je Display für Winkelstecker ausgespart | DFR0524 (Deckglas 138,2 × 81) bräuchte H = 88; echtes Schwarz hinter Dead-Front; Zeichnung/STEP in `doc/datenblaetter/` |
| Gehäusehöhe | H = 82 mm ohne Füße (Original laut Fotos ca. 74 + ca. 9 mm Füße; Datenblatt 88) | Deckglas Waveshare 74,76 + Tasche/Wände; Flansch 11 hoch, Innenkante y ±30 wie zuvor. H = 78 verworfen (DFR0524-Maß war die Platine, nicht das Glas) |
| Front | zweiteilig: Blende (Alu, Lippe 1,5 + Fase 0,4, Rand 4, Wände 2,5, Ecken hinter dem Band) + Träger (Alu, Displaytasche, Taster, Knopflager, Flansche, Laschen); Plexiglas 424,4 × 76,4 × 3 von hinten eingelegt, 1,2 unter der Lippe, 0,3 Dehnspalt, über Poron geklemmt, nicht geklebt | keine sichtbare Fuge Platte/Rahmen; Frontdicke T = 13,5 (Plattenfront 1,5 zurückgesetzt) |
| Blende ↔ Träger | 6× M2,5 Senkkopf von unten (Unterseite); oben hält der Ring über die Seitenwände, Deckelfeder drückt von unten an den Nutsteg der Blende | oben keine sichtbaren Schrauben möglich (Platte muss von hinten durch) |
| Bodenblech | Rechteck 424,6 × 314,6 × 1, von unten in einen umlaufenden Absatz gelegt (Front 9 = Flanschrückseite bis Blendenband, Seitenwände 2,5, Rückwand 2 breit, 1 tief), Unterseite bündig; 10× ISO 7380 M3×6 (3 Frontflansch bei z −1,5, Blechrand 3,1; 4 Wulst; 3 Querleiste); Zeichnung `RD160_Boden_Zeichnung.pdf`, Bohrbild `RD160_Bodenplatte.dxf` | Front, Seiten und Rückwand bis zur Unterkante; Blech von vorn/seitlich/hinten unsichtbar |
| Ziernut / Ecke Deckel–Front | Ziernut 0,6 × 0,15 vorn entlang dem Stoß, seitlich 0,9 breit bis hinten offen, Innenecke R0,2; Fuge 0,3; Blende-Innenecke R0,5 (Fräser Ø1) | nach Bildvergleich (je Variante 2) |
| Testfront | entfällt; Testaufbau mit den echten Teilen Blende + Träger (Alu) und ganzer Platte; gedruckt nur Sensorhalter, Knopfteile, Kappen (`cad/testteile.py`) | Testfront teurer als Blende + Träger; Rand wie am Gerät (keine sichtbare Fuge) |
| Deckelnut/Feder | nur links und rechts der Displaytasche (zwei Abschnitte mit Fräserauslauf) | Displaytasche reicht bis y 37,7, Nut läge darin |
| Front-Abdeckung | Plexiglas vollflächig, Musterplatten 9H04 SC und 7H25 GT im Test vergleichen | Dead-Front-Optik wie Original |
| Rahmen-Oberfläche | Glasperlstrahlen + Eloxal schwarz | Originaloptik |
| Deckelhalterung vorn | Nut im Band (Scheibenfräser), einseitige Feder am Deckel, Schaumstoff darunter | keine sichtbaren Schrauben |
| Seitenteile | C-Profil, Wand 5 mm, Wulst innen 9 × 10, 10 Rippen außen | Original-Detailfoto |
| Träger an der Displaytasche | Steg zwischen Tasche und Blende (0,72 mm) entfällt: Tasche oben/unten bis zur Blende offen (z 3,5..8,7), Display dort ca. 1,1 Luft zur Blende, Lage über die 3 Flanschschrauben | 0,72-mm-Steg über 281 mm nicht sinnvoll fräsbar |
| Knopfplatine | Ecke oben links 5 × 3 ausgespart (Umriss bis x −29 / y 26 rel. Knopfachse) | Kopf + Schlüssel der Displayschraube bei x 132,45 / y 31,13 |
| Schaumstoff Deckelauflage | 4,9 breit (z −5,4..−0,5) statt 8,4 | Auflage über der Displaytasche (z ≥ 0) offen, Streifen läge dort frei |
| Blende ↔ Träger Schraubenlage | M2,5 bei z 6,6 (+0,5) | Senkkopf frei von der Bodenblechkante (z 3,3) |
| Seitenteil Gleichteil | links = rechts um 180° um die Hochachse gedreht: Bearbeitung symmetrisch zur Längsmitte (Laschentaschen, Rückwandblock, Gewinde an beiden Enden, je Ende ungenutzt), vordere Bodenschraube auf 16 mm Spiegelmaß zur hinteren (z −21,5 statt −25,5); eine Datei `RD160_Seitenteil.step`, 2× bestellen | Preis JLCCNC: 2 gleiche Teile 166 € statt 2× 95 € |
| Deckel | ebene 5-mm-Platte über die Seitenteile, Ziernut 0,6 × 0,15 vorn am Stoß, seitlich nach hinten auslaufend | Originalfotos |
| Boden | Blech 1 mm, ISO 7380 M3 in die untere Wulst | |
| Steuerung | RP2040 als Master, Pi 5 nur Renderer + Displays (UART/JSON) | Bedienung unabhängig vom Pi-Boot |
| Eigenentwicklung | nur Steuerplatine, Tasterplatine, Knopfplatine | DAC-/Mixed-Signal-Layout zu riskant für Eigenbau |
| Testaufbau | Front vor der DAC-Bestellung testen | Displays/Optik/Knopf sind unabhängig vom DAC |
| Rückwand | Anordnung nach Originalfoto (Kanal R links, Digital Mitte, Kanal L rechts, Gravurrahmen wie Druck); Einbaubuchsen mit Kabeln, XLR/AES Neutrik D, E-T-A 1658 + C14 mit Sicherung | Optik Original, unabhängig von DAC-Variante |
| Rückwandbefestigung | 10× M3 Senkkopf wie Original: 4 oben/4 unten in Querleisten Alu 10×10 (oben am Deckel, unten am Boden verschraubt), 2 seitlich mittig in Block im Seitenteil | Foto; Querleisten versteifen das Gehäuse hinten |
| Abweichungen Rückwand | SFP-Platz → LAN (Pi 5), SVC → USB-C RP2040, EXT. CLOCK entfällt (`EXT_CLOCK`), eigenes Typenschild statt Logo/Zulassungszeichen | Modul-Stack; keine fremden Marken/Prüfzeichen |
| COAX 2 (BNC), AES/EBU | Relais-Umschaltung auf den Coax-Eingang der ReceiverPi DDC II, AES über Übertrager 110→75 Ω, RP2040 schaltet | DDC II hat nur einen S/PDIF-Eingang |

## Offen

| Thema | Optionen | Empfehlung / nächster Schritt |
|---|---|---|
| DAC | AckoDAC AKD49S (AK4191 + AK4499EX, I-V onboard) **favorisiert, Bestellung offen** (USD 835 + 47 Versand, Optionen TBA) + Ian Canada ReceiverPi DDC II + FifoPi Q7 III (Reclocking, MCLK) + PurePi II; Eigenbau: Steuer-, Taster-, Knopfplatine, kleine Eingangsplatine (Relais-Mux Coax 1/2 + AES-Übertrager). Alternativen geprüft 12/2026: AKD39S passt nicht (35 × 22 cm), AKD432 in Entwicklung, Ustars BD93 Rückfalloption | komplette Eigenentwicklung zu riskant; Details `doc/acko_klaerung.md` |
| Acko-Klärung | Antwort 12/2026: ±15 V + 5 V je ~200 mA; I²S nur ohne USB-Einheit + Adapterplatine (U.FL); MCLK 22,5792/24,576 MHz HCMOS 3,3 V; XLR auf der Platine, SE laut Mail nicht verfügbar (Website: 2 Vrms RCA – Widerspruch); Steuerung UART 3,3 V an Acko-Controller. Folgen: USB → I²S separat in den FifoPi-Weg, RP2040 UART1 statt I²C, 5-V-Zweig, Cinch offen | Rückfragen (SE, Adapterplatine, 5 V, API, Mechanik, Masse) – Entwurf in `doc/acko_klaerung.md`; Platzhalter 175 × 102 bleibt |
| GeeDiy-Klärung | GeeDiy Dual AK4499EX (USD 342,53, gleiche Chips wie RD160). Antwort 16.12.2026: externer MCLK möglich (Umstellung auf der Platine), kein UART/I²C (nur K-Port-Taster), Einstellungen bleiben gespeichert, läuft ohne Display, Ausgang 5 V × Gain (max. ~4 V), ±15 V DC + 12 V DC (je ≤ 200 mA). Offen: MCLK-Details, I²S-Stecker/Pegel, Last, Mechanik (175 × 164, Platzhalter 175 × 102), Kanalbelegung, kein Cinch | Nachfrage in `doc/geediy_klaerung.md`; keine Entscheidung vor Antwort |
| DAC-Dokument 12/2026 | Externes Dokument ausgewertet: EVO-SABRE nur Test-DAC (Ian Dual Mono III passt besser), piglet11/EMISUKE entfallen, KiCad-Eigenbau und Class-A-Stufe nur langfristig. Boden und DAC-Befestigung erst nach dem DAC-Test fertigen | `doc/dac_dokument_auswertung.md`, Prüfplan `test/pruefplan_dac.md` |
| Soekris dam1021-12 | Angebot 315 € + 20 € Versand, lieferbar. R-2R (kein AKM), seriell steuerbar (Rev7 TTL, kein Rücklesen), kein MCLK nötig (FifoPi entfällt), symmetrisch 4 Vrms + Cinch, ±9–12 V DC 2,4 W, 81,3 × 147,3 mm, Löcher 71,1 × 137,2 → passt in den DAC-Platz (Platzplan-Variante `_dam1021`). Offen: Befehlssatz, ISO-UART an J3, DSD-Pins, Lochdurchmesser, Lieferung ohne XLR | `doc/soekris_klaerung.md`; Entscheidung AKM-Klang (GeeDiy/Acko) vs. einfache Integration (dam1021) offen |
| Eingänge/Takt | Ian Canada ReceiverPi DDC II + FifoPi Q7 III | in beiden Varianten gesetzt |
| Display-Anschluss | Gegen Hersteller-STEP geprüft (`Waveshare_5.5inch_HDMI_AMOLED.stp`, wird in `frontplatte.py` gegen Blende/Träger/Platte/Boden/Knopfplatine gerechnet: kollisionsfrei). Unterkante, Öffnung nach unten: HDMI A (x' 4,3..19,3), Micro-USB (x' 28..36, Versorgung/Touch), Klinke (frei). 2. Micro-USB (x' −46..−41) zeigt seitlich in die Fläche – nicht nutzbar. Freischnitt unterer Flansch x' −1..40 je Display (Bodenschrauben auf x ±125, Chassis-M3 auf x −20/45 verlegt). Steckerreihenfolge in Zeichnung und STEP weicht ab → am Modul prüfen. Im Gerät nur Winkelstecker (90°, nach hinten), Freiraum ca. 9–11 mm unter der Buchse | passende Winkelstecker/FPC-Kabel auswählen und gegen den Freischnitt prüfen; Helligkeit nur per Taster am Modul (5 Stufen) – Dimmen in der UI per Software |
| Displaymodul-Dicke | aus STEP: Glas–Bolzenende 8,7, Buchse 11,0 | am Modul nachmessen (Spalt Bolzen/Flansch 0,3) |
| Knopfposition X | 166 mm; Foto deutet 157–160 an | nach Testaufbau entscheiden |
| Wand Displaytasche/Nut | 2,7 mm | bei Fertigung prüfen |
| Innenraum | Platzplan `cad/platzplan.py`: Netz/Trafos rechts, AKD49S mittig hinten zwischen den Ausgängen L/R, IC-Stapel rechts hinten, Pi 5 + Steuerung vorn links; Platinen ≥ 49 mm vor der Rückwand-Innenseite | keine Kollisionen (Gehäuse, Buchsen, Platzhalter untereinander) |
| Rückwand-Ausschnitte | Cinch/BNC/Klinke/Toslink/HDMI/USB/RJ45/IEC nach typischen Maßen | gegen Datenblatt der bestellten Teile prüfen |

## Bezug Kernbauteile (Stand 11/2026, Variante AK-Eigenbau – nur falls doch eigene DAC-Platine)

AK4499EXEQ (Mouser.de ~51 €, DigiKey ~69 $), AK4191EQ (Mouser ~11,5 $), MUSES72320V (DigiKey ~21 $), FifoPi Q7 III (Audiophonics 265 €).
