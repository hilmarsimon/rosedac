# GeeDiy Dual AK4499EX – Klärung (Stand 12/2026)

Quelle: externe Recherche (PDF „Recherche_DAC“, Lösung A) und die Produktseite
[thanksbuyer](https://www.thanksbuyer.com/products/geediy-parallel-version-ak4499exeq-2-i-s-dsd-dac-decoder-board-ak4499ex-dual-finished-dual-inputs).
Die Seite wurde per Zusammenfassung gelesen, nicht wörtlich. Alle Zahlen vor dem Kauf prüfen.

## Händlerangaben

| Punkt | Angabe |
|---|---|
| Bestückung | 2× AK4499EXEQ, 2× AK4191EQ, 4× OPA1612, 4× LT3042 (Referenz) |
| Preis | USD 342,53 zzgl. Versand, SKU 97969 |
| Eingänge | 2× I²S/DSD (Eingang 1 muss aktiv sein), PCM bis 768 kHz, DSD bis DSD1024 |
| I²S-Pins | 1 DSDON/NC, 2 GND, 3 DATA/DSDL, 4 BCK, 5 MCLK, 6 LRCK/DSDR, 7 NC, 8 MUTE |
| Takt | MCLK im Menü wählbar, SYNC-Taste (empfohlen: SYNC ON) |
| Steuerung | MCU und Touchdisplay (Lautstärke, 6 Filter, Gain 50–80 %, MCLK, Mono …); K-Port: K1/K2 Lautstärke, K3 Filter (Taster gegen GND) |
| Ausgang | nur symmetrisch, kein Cinch, Pegel nicht angegeben |
| Versorgung | ±15 V DC (Analog) + 3× 9 V AC / 12 V DC |
| Maße | 175 × 164 mm, 0,45 kg |
| Messwerte | SNR 126–129 dB, THD −123…−126 dB (Händler, ohne Bedingungen) |

## Bewertung gegen das Repo

- **Pro:** gleiche Chips und Topologie wie der RD160 (ein AK4499EX je Kanal), etwa ein Drittel des Acko-Preises, lieferbar. Der MCLK-Pin am I²S-Eingang lässt den FifoPi als Taktgeber erwarten, das ist aber unbestätigt.
- **Steuerung:** keine UART/I²C bekannt. Der RP2040 könnte nur K1–K3 nachbilden (relativ, ohne Rückmeldung). Mono, Gain und MCLK lassen sich nur am Touchdisplay einstellen, das Display müsste also verdeckt verbaut werden.
- **Platz:** 175 × 164 statt Platzhalter 175 × 102, also etwa 62 mm mehr Tiefe. Platzplan ist noch nicht geprüft.
- **Versorgung:** vier Eingänge statt ±15 V + 5 V (Acko).
- **Offen:** Ausgangspegel, Stromaufnahme, Befestigungslöcher, Bauhöhe, Schaltplan, kein Cinch.
- **PDF-Korrekturen:** Die Kosten im PDF enthalten Digitalteil und Takt doppelt (Ian Canada ist vorhanden). Ein Amanero/XMOS-Wandler würde mit dem FifoPi als Taktgeber konkurrieren. Lösung B (diyAudio) und C (EMISUKE) sind ohne offene Unterlagen und entfallen. Lösung D (EVO-SABRE) bleibt nur Plan B.

## Rückfragen an GeeDiy (Entwurf 15.12.2026, englisch)

> **Subject:** Questions before purchase – Parallel Version AK4499EXEQ ×2 DAC board (SKU 97969)
>
> Hello,
>
> I am building a DIY DAC in a custom aluminium case and am considering your "GeeDiy Parallel Version AK4499EXEQ ×2 I²S/DSD DAC Decoder Board (Finished Dual Inputs)". Before I decide, I would be grateful for answers to a few technical questions:
>
> 1. **External master clock:** My source is a Raspberry Pi–based chain with a FIFO reclocker (Ian Canada FifoPi), which supplies its own low-noise master clock (22.5792 / 24.576 MHz, 3.3 V HCMOS). Can the board run as a slave on this external MCLK via pin 5 of the I²S input (SYNC ON)? Or does it always use on-board oscillators?
> 2. **I²S input:** What connector type is used on input 1? What logic level does it expect (3.3 V or 5 V)?
> 3. **External control:** Apart from the K-port buttons, is there a serial interface (UART or I²C) to set volume, filter, mute and input from an external microcontroller? If so, is the protocol documented?
> 4. **Settings memory:** Are the touchscreen settings (gain, MCLK, filter, mono mode, volume) kept after a power cycle?
> 5. **Without display:** Does the board work with the touchscreen disconnected once it has been configured?
> 6. **Output level:** What is the balanced output voltage at 0 dBFS (at 50 % and 75 % gain)?
> 7. **Power supply:** What current does each supply input draw (±15 V and the three 9 V AC / 12 V DC inputs)? Can the three auxiliary inputs share one transformer winding?
> 8. **Mechanics:** Can you send a dimensioned drawing with the mounting hole positions and the maximum component height?
> 9. **Channel layout:** Is one AK4499EXEQ used per channel in normal stereo operation? And what exactly does the "Mono" setting change? Could you send a connection drawing for stereo and for mono operation?
> 10. **Output load:** What is the minimum load impedance for the balanced outputs?
> 11. **Start-up volume:** Which volume does the board use after power-on or a power failure? Can a fixed start-up volume be set?
> 12. **±15 V input:** You state ±15 V as the maximum. What tolerance is allowed, and is a soft start or inrush limit needed?
>
> Thank you very much in advance.
>
> Best regards,
> Hilmar Simon

Fragen 10–12 und die Zeichnung in Frage 9 stammen aus `doc/dac_dokument_auswertung.md`.

## Antwort GeeDiy (Jonna, 16.12.2026)

| Frage | Antwort | Folge |
|---|---|---|
| Externer MCLK | möglich, Einstellung auf der Platine ändern | FifoPi bleibt Taktgeber. Art der Umstellung und Frequenzen offen |
| I²S Pin 1 | Low = PCM, High = DSD | Bei reinem PCM fest auf Low, sonst vom RP2040/FifoPi gesetzt |
| UART/I²C | nicht vorhanden | RP2040 steuert nur über die Taster K1–K3 (relativ, ohne Rückmeldung) |
| Speicher beim Ausschalten | ja | Einmal am Display einstellen (Gain, Filter, Lautstärke) |
| Betrieb ohne Display | möglich | Display nur zur Einrichtung, kein Ausschnitt im Gehäuse |
| Ausgangspegel | 5 V × Gain-Einstellung | 50 % = 2,5 V, 75 % = 3,75 V, 80 % = 4 V (RD160: 9 V). Händlermesswerte nur für 50–75 % |
| Versorgung | ≤ 200 mA je Eingang, ±15 V nur DC, die drei Einzeleingänge dürfen ein Netzteil teilen, 12 V DC empfohlen | Zwei Netzteile: ±15 V DC und 12 V DC |
| Last, Startlautstärke, ±15-V-Toleranz, Mechanik, Kanalbelegung | nicht beantwortet | Nachfrage |

Bewertung: Die Platine lässt sich mit dem FifoPi als Taktgeber einbinden. Schwächen bleiben die fehlende serielle Steuerung und der Pegel von höchstens etwa 4 V. Da der Aleph P1.7 die Lautstärke regelt, kann die GeeDiy auf festem Pegel laufen. Soll der Frontknopf trotzdem die Lautstärke steuern, zählt der RP2040 die K1/K2-Impulse mit, und die Anzeige kann vom echten Wert abweichen. Vor einer Bestellung braucht es die Maßzeichnung (175 × 164 statt Platzhalter 175 × 102) und die Details zum MCLK.

## Nachfrage an GeeDiy (Entwurf 16.12.2026, englisch)

> **Subject:** Re: Questions before purchase – AK4499EXEQ ×2 DAC board (SKU 97969)
>
> Dear Jonna,
>
> Thank you very much for your quick and helpful answer. A few points are still open before I can decide:
>
> 1. **External MCLK:** How is the board changed for an external MCLK: in the menu, by jumper or by a solder bridge? Which MCLK frequencies are supported (22.5792 MHz and 24.576 MHz, or 45.1584 / 49.152 MHz)? Is MCLK pin 5 then an input?
> 2. **I²S input:** What connector type is used for input 1 (for example 2.54 mm pin header or IDC)? Is the logic level 3.3 V?
> 3. **Output level:** Is "5 V × percentage" the balanced output voltage (between hot and cold) at 0 dBFS? What is the minimum load impedance?
> 4. **Channel layout:** In normal stereo mode, does one board output both channels, with one AK4499EXEQ per channel?
> 5. **Mechanics:** Could you send a dimensioned drawing (or photo with dimensions) showing the mounting holes, the connector positions and the maximum component height?
> 6. **±15 V supply:** What tolerance is allowed below the maximum of ±15 V? Is there any required power-up order between the ±15 V and the 12 V supply?
>
> Thank you again for your support.
>
> Best regards,
> Hilmar Simon

## Antwort auf die Nachfrage

offen
