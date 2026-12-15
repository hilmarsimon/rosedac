# AckoDAC AKD49S – Klärung (Stand 12/2026)

Bestellung **noch offen**. Acko-Antwort lag im Spam und wurde erst am 15.12.2026 gefunden; Rückfragen siehe unten.

## Antwort Acko (Mail, sinngemäß)

| # | Thema | Acko |
|---|---|---|
| – | Preis | Standardausführung **USD 835** + Versand DE **USD 47**, 1 Stück auf Lager; Optionen mit Aufpreis (TBA). Dazu Einfuhrumsatzsteuer 19 % → ca. USD 1.050 ohne Optionen |
| 1 | Mechanik | TBA |
| 2 | Versorgung | ±15 V und **5 V**, je ca. 200 mA |
| 3 | I²S | nur nach **Ausbau der USB-Einheit**, 3,3-V-Logik; **Adapterplatine** mit U.FL zum FifoPi nötig |
| 4 | Ext. MCLK | 22,5792 / 24,576 MHz, HCMOS 3,3 V; FifoPi entsprechend bestücken |
| 5 | Ausgänge | symmetrisch, XLR auf der Platine; für Einbaubuchsen an die XLR-Pins löten. **SE „in dieser Ausführung“ nicht verfügbar**, externer Wandler sym. → SE als Option |
| 6 | Steuerung | Controller auf der Platine (Schalter); extern über **seriell 3,3 V (UART)** an dessen COM-Port; HAL/API (Lautstärke AK4191, Filter, Mute) in der Support-Info; Controller muss bestückt bleiben |
| 7 | USB | USB-B auf der Platine; bei Ausbau läuft USB „über den FifoPi-Weg“ |

## Abgleich mit Website ([AKD49](https://sites.google.com/site/ackodac/modules-and-kits/dac-akd49-series))

| Punkt | Website | Mail | Bewertung |
|---|---|---|---|
| SE-Ausgang | „2V rms @0dBFs on RCA“ (XLR 9,2 Vrms) | nicht verfügbar | **Widerspruch** → nachfragen; mit SE bleibt die Rückwand wie geplant |
| Steuerung | Comms API, Low-Level-I²C oder High-Level-Funktionen | UART | für uns UART |
| Versorgung | „Single +/-15V (9–15 V)“ | ±15 V + 5 V | Mail genauer; 5 V ohne USB nötig? |
| I²S / ext. Takt | als Option | Adapterplatine, 22/24 MHz | stimmig |
| Maße, Ströme, Handbuch | nicht genannt | TBA | offen |

Lizenz laut Website: nur privater DIY-Gebrauch (Einzelstück unkritisch).

## Abgleich mit dem Repo

| Repo bisher | Folge |
|---|---|
| PC AUDIO IN (USB-B) → USB-Eingang AKD49S **und** I²S direkt vom FifoPi | geht nicht gleichzeitig → separates **USB → I²S** in den FifoPi-Weg; I²S-Umschaltung FifoPi/ReceiverPi (USB, HDMI-I²S, ReceiverPi) klären |
| RP2040 ↔ AKD49S über I²C | **UART** (RP2040: UART0 Pi/JSON, UART1 Acko) |
| nur ±15 V für Acko im Platzplan | **5-V-Zweig** (linear, aus T2) ergänzen, ca. 7 W gesamt → T2 30 VA reicht |
| Cinch UNBALANCED R/L in der Rückwand | hängt an der SE-Frage: Acko-SE, Acko-Wandler, eigene Stufe (z. B. OPA1632/THAT) oder Cinch entfällt |

Die Punkte USB → I²S, UART und 5 V gelten für jedes fertige Modul am FifoPi – kein Acko-Spezifikum.

## Alternativen (geprüft 12/2026)

| Option | Ergebnis |
|---|---|
| Acko AKD39S (ES9039PRO, SE + XLR) | Platine ca. 35 × 22 cm + externes Schaltnetzteil → **passt nicht** |
| Acko AKD432DM (ROHM BD34302) | in Entwicklung, nur USB → **entfällt** |
| Ustars BD93 (2× AK4493SEQ) | I²S + MCLK-Eingang, XLR 4,2 V, günstiger; Klasse unter AK4499EX, keine UART-API gefunden (Steuerung selbst) – Rückfalloption |
| Soekris dac1541/2541 (R-2R) | Komplettgeräte → nicht verfolgt; **Board dam1021-12** dagegen aussichtsreich → `doc/soekris_klaerung.md` |
| DDDAC1794 MK3 (NOS, 4× PCM1794) | nur I²S (U.FL vom FifoPi), sym. 2,4 Vrms; keine Lautstärke/Steuerung, 4 V + 9 V, 130 × 180 → **entfällt** (höchstens Test-DAC) |
| Lampucera (Röhrenbausatz) | nur Cinch, nicht steuerbar → **entfällt** |
| ES9038Q2M-HATs | zu einfach für den Anspruch |
| Komplette Eigenentwicklung | zu riskant (Entscheidung H. Simon) |

**Stand:** AKD49S favorisiert, Bestellung nach Antwort auf die Rückfragen.

Weitere Alternative: GeeDiy Dual AK4499EX, siehe `doc/geediy_klaerung.md`.

## Rückfragen an Acko (Entwurf 15.12.2026, englisch)

> **Subject:** Re: AKD49S – integration questions
>
> Hello,
>
> Please excuse my late reply. Your message ended up in my spam folder and I only found it by chance today.
>
> Thank you very much for the detailed answer and the quote. Before I decide on the order, I would like to clarify a few points for the integration:
>
> 1. **Single-ended outputs:** Your website lists 2 Vrms single-ended outputs on RCA in addition to the balanced XLR outputs. Your mail says SE outputs are not available on this implementation. Is that because of the I2S direct input option? Could the SE outputs be provided on the board, for example as a pin header, so I can wire them to panel RCA connectors?
> 2. **XLR outputs:** Can the board be supplied without the PCB-mounted XLR connectors, with solder pads or a pin header instead, so I can wire to panel connectors directly?
> 3. **I2S adapter board:** What does the adapter board for the FifoPi connection (I2S and U.FL clock) cost, and what are its connectors and dimensions? Which signals does it take: BCK, LRCK, DATA, MCLK, and DSD?
> 4. **Power supply:** Is the 5 V rail still needed when the USB unit is removed? Could you confirm the current per rail (±15 V, 5 V)? Is there a required power-up sequence between the rails?
> 5. **Control via serial:** Could you send the support information or user's manual with the HAL/API in advance, including baud rate, frame format and command set (volume AK4191, filter, mute, status)? Can the input selection and the switch settings also be set by command?
> 6. **Mechanics:** Board dimensions, mounting holes, component height (including the XLR connectors), and the positions of the power, I2S and output connectors. A drawing or STEP file would be ideal.
> 7. **Grounding:** Any recommendation for the ground connection between the DAC, the I2S/clock source (FifoPi) and the chassis?
>
> These details and the prices of the options will help me decide whether the AKD49S fits my project.
>
> Best regards,
> Hilmar Simon
