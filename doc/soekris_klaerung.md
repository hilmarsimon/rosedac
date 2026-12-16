# Soekris dam1021-12 – Klärung (Stand 12/2026)

Alternative zum AckoDAC AKD49S (`doc/acko_klaerung.md`). Anfrage **noch nicht verschickt**.

## Stand laut Website ([dam1021](https://soekris.dk/dam1021.html), 12/2026)

| Punkt | Website | Bewertung fürs Projekt |
|---|---|---|
| Preis | dam1021-12 (0,01/0,02 %) **EUR 315** zzgl. MwSt., auf Lager; dam1021-05 EUR 219, nicht auf Lager | gewerblich netto 315 € + Versand (privat inkl. 19 % ca. 375 €; Acko ca. USD 1.050 inkl. EUSt) |
| Wandler | diskreter R-2R, Sign-Magnitude, 28 Bit; FPGA-FIFO mit eigenem Takt (< 1 ps) | kein ext. MCLK nötig → FifoPi Q7 III evtl. überflüssig; Klang anders als AK4499EX |
| Eingänge | I²S PCM bis 384 kHz, DSD256 (galvanisch getrennt); S/PDIF Coax + Toslink bis 192 kHz; USB nur über separate Platine | I²S von ReceiverPi DDC II bzw. USB → I²S |
| Ausgänge | symmetrisch mit Puffer **4,0 Vrms / 20 Ω**; SE ohne Puffer 1,4 Vrms / 640 Ω | XLR direkt; Cinch braucht Puffer oder entfällt |
| Lautstärke/Filter | digital, Filter ladbar | kein eigener Analogteil für XLR |
| Steuerung | „simple serial connection“ (Firmware-Update) | Protokoll für Lautstärke/Eingang/Mute **offen** |
| Versorgung | **±8–15 V**, max. 5 W | passt zu ±15 V; kein 5-V-Zweig |
| Maße | 81 × 147 mm, Höhe nicht angegeben | passt in Platzhalter 175 × 102 |
| Handbuch | auf der Website nicht verlinkt | anfordern |
| Bestellung | Europa: „Soekris Direct“ per Mail an info@soekris.dk (Land, privat/gewerblich angeben) | **gewerblich**, USt-IdNr. bei der Bestellung → Rechnung netto (Reverse Charge), Erwerbsteuer 19 % in der UStVA, Vorsteuerabzug nur bei betrieblicher Verwendung |

## Folgen bei Wahl des dam1021

- RP2040 UART1 → dam1021 statt Acko-Controller (falls Protokoll passt).
- Kein 5-V-Zweig, keine U.FL-Adapterplatine, kein MCLK 22/24 MHz.
- FifoPi Q7 III ggf. streichen; I²S ReceiverPi DDC II → dam1021 direkt.
- Platzplan: Platzhalter 175 × 102 → 81 × 147 (Höhe nach Antwort).

## Anfrage an Soekris (Entwurf 15.12.2026, englisch)

> **To:** info@soekris.dk
> **Subject:** dam1021-12 – questions before ordering (company purchase, Germany)
>
> Hello,
>
> I am building a fully balanced DAC/preamp in a 430 mm aluminium chassis, with a Raspberry Pi 5 as renderer and an RP2040 microcontroller handling the front panel (rotary knob, buttons, displays). I am considering the dam1021-12 as the DAC module and would like to clarify a few points before ordering.
>
> 1. **Availability and price:** Is the dam1021-12 in stock for shipping to Germany? This will be a company purchase within the EU, so I would order with my VAT ID (reverse charge) and provide it with the order. Please confirm the net price, the shipping cost and the delivery time.
> 2. **Serial control:** Can volume, input selection, mute and filter selection be controlled over the serial port, and can the current status be read back? Please send the documentation of the serial protocol: logic level (3.3 V?), baud rate, frame format and command set.
> 3. **Manual:** Is there a current manual for the dam1021 (pinout of all connectors, firmware version, filter files)? The website has no link to one.
> 4. **I2S input:** Which connector and pinout does the isolated I2S input use? Which logic levels does it accept? I plan to feed it from an Ian Canada ReceiverPi DDC II (3.3 V). Is an MCLK input needed or used, or does the board always reclock from its own oscillators? How is DSD (native and DoP) applied on the I2S input?
> 5. **Inputs:** How many inputs can be selected (I2S, S/PDIF coax, Toslink), and can all of them be selected by serial command?
> 6. **Outputs:** For the balanced output: is it DC-coupled, and how much DC offset should I expect? For the single-ended output (unbuffered, 640 ohm): do you recommend a specific buffer to drive RCA outputs and a cable to a power amplifier? Alternatively, can one leg of the buffered balanced output be used as a single-ended output?
> 7. **Mute and power sequencing:** Does the board mute its outputs during power-up, power-down and input or sample-rate changes, or should I add an output relay? Is there a recommended power-up sequence for the ±15 V rails?
> 8. **Power:** Please confirm the current per rail at ±15 V and the requirements for the supply (linear regulated, noise).
> 9. **Mechanics:** Please send a drawing or STEP file with the mounting holes, the connector positions and the maximum component height. I have about 70 mm of height available inside the chassis.
> 10. **Grounding:** Do you have a recommendation for connecting the module ground, the I2S source ground and the chassis?
>
> Thank you very much in advance.
>
> Best regards,
> Hilmar Simon
