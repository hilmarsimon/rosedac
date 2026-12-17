# Soekris dam1021-12 – Klärung (Stand 12/2026)

R-2R-Wandler aus Einzelwiderständen (FPGA, Zwischenspeicher und Neutaktung, Si570-Oszillator), **kein AKM**. Unterlagen in `doc/datenblaetter/`:
- `dam1021_user_manual_20151005.pdf` (Handbuch v0.90, 2015)
- `dam1021_mech_con.pdf` (Maßzeichnung 2018)

Platzplan-Variante: `cad/platzplan.py`, Ausgabe `RD160_Platzplan_dam1021.*`.

## Antwort Soekris (Mail 12/2026, sinngemäß)

| Frage | Antwort |
|---|---|
| Preis, Lieferung | 315 € + 20 € Versand laut Website, auf Lager |
| Serielle Steuerung | Lautstärke, Eingang, Mute, Filter: ja. Kein Rücklesen, der Zustand wird extern mitgeführt. Rev7 arbeitet mit TTL-Pegel, Rest siehe Handbuch |
| Handbuch | `dam1021 user manual 20151005.pdf` |
| I²S, Eingänge | siehe Handbuch |
| Ausgang | symmetrisch DC-gekoppelt, Offset < 3 mV. Keine Puffer-Empfehlung. Der Plus-Zweig des symmetrischen Ausgangs taugt als Cinch |
| Mute, Einschalten | stummgeschaltet beim Ein-/Ausschalten und beim Wechsel, ein Relais empfiehlt er nicht. Keine Einschaltreihenfolge nötig |
| Versorgung | siehe Handbuch, empfohlen ±9–12 V (weniger Wärme) |
| Mechanik | kein STEP, Zeichnung anbei. Nur die XLR-Stecker sind hoch |
| Masse | keine Empfehlung, „kein großes Thema“ |

## Daten aus Handbuch und Zeichnung

- **Platine:** 3,2" × 5,8" = 81,3 × 147,3 mm. 4 Löcher, je 0,2" (5,1 mm) vom Rand, Raster 71,1 × 137,2 mm. Lochdurchmesser nicht angegeben.
- **Versorgung J1** (MTA156): ±7–15 V DC (besser 9–12 V) oder 2× 7–8 V AC, Gleichrichter auf der Platine, Polarität egal. Aufnahme +0,18 A / −0,06 A bei 10 V, 2,4 W.
- **Eingänge** (Stecker J3, 2 × 13, alle Eingänge 3,3 V):
  - isolierter I²S-Eingang: BCLK an Pin 18, LRCK an 20, DATA an 22, ISO +3,3 V an 13 (wird von außen versorgt), ISO GND an 15
  - S/PDIF 1 koaxial über einen symmetrischen LVDS-Empfänger (laut Handbuch auch für AES3)
  - S/PDIF 2 Toslink mit 3,3-V-Pegel
  - Auswahl automatisch, über INP SLCT0/1 oder seriell
- **Takt:** MCLK wird nicht gebraucht. Der dam1021 passt seinen Oszillator per digitaler PLL an. Der FifoPi entfällt.
- **Formate:** PCM bis 24 Bit/384 kHz (S/PDIF bis 192 kHz). Ab Firmware 1.05 auch DSD bis DoP128/DSD256 (Website).
- **Serielle Schnittstelle:**
  - J10 (2 × 5 Pins), laut Handbuch RS-232, bei Rev7 TTL; 115200 Baud, 8N1
  - zusätzlich isoliert an J3: ISO RXD IN, ISO TXD OUT (3,3 V)
  - Im Handbuch steht nur der Monitor (`+++`, `set`, `download` …), nicht die Steuerbefehle.
- **Lautstärke:** −90…+15 dB, per Poti an J3 oder seriell.
- **Ausgänge:**
  - Symmetrisch, gepuffert: 4 Vrms an 20 Ω. Rechter Kanal an J6 (CH1+, GND, GND, CH1−), linker an J8.
  - XLR P1/P2 (NC3MAAH) auf der Platine.
  - Cinch an J7 (CH1, GND, GND, CH2): gepuffert 2 Vrms an 10 Ω, direkt vom R-2R-Netz 1,4 Vrms an 625 Ω.
- **Filter:** FIR1 (bis 352/384 kHz), IIR (Deemphasis), FIR2 (bis 2,8/3,1 MHz). Eigene Filter lassen sich laden.
- **Messwerte (Website):**
  - THD bei −1 dB: 0,007 % (-12)
  - THD bei −60 dB: 0,03 %
  - S/N: 127 dB unbewertet (20 kHz)

## Bewertung gegen das Repo

| | dam1021-12 | GeeDiy | Acko AKD49S |
|---|---|---|---|
| Wandler wie RD160 | nein (R-2R) | ja | ja |
| Steuerung RP2040 | seriell, feste Werte | nur Taster | seriell |
| Takt | eigener, FifoPi entfällt | FifoPi | FifoPi + Adapter |
| Cinch | ja | nein | nein |
| Netzteile | 1 (±12 V) | 2 | 2 |
| Platzplan | passt (Variante `_dam1021`) | 175 × 164, eher nicht | offen |
| Preis | 335 € | ca. 360 € | ca. 880 USD |

- **Vorteile:** am einfachsten einzubinden, sofort lieferbar aus der EU, Cinch vorhanden, ein Netzteil, kein FifoPi nötig.
- **Nachteile:** kein AKM, also kein Nachbau des RD160-Klangs; höherer Klirr bei kleinem Pegel (R-2R); PCM nur bis 384 kHz.
- **Einbau:** J6/J8 werden zu den XLR-Einbaubuchsen verdrahtet, J7 zu Cinch, die XLR auf der Platine bleiben ungenutzt. Der RP2040 kommt bevorzugt an ISO RXD/TXD (J3), sofern Soekris bestätigt.

## Nachfrage an Soekris (Entwurf 17.12.2026, englisch)

> **Subject:** Re: dam1021-12 – a few follow-up questions
>
> Hello,
>
> Thank you very much for your quick answer and the drawing. A few follow-up questions:
>
> 1. **Serial commands:** The 2015 manual only lists the uManager commands (set, download, …). Is there a list of the run-time commands for volume, input selection, mute and filter selection for the current firmware? Which firmware version is current?
> 2. **Serial port:** On rev7, is the TTL serial port on J10 at 3.3 V? Are ISO RXD IN / ISO TXD OUT on J3 the same command interface, so that I can control the board through the isolated side?
> 3. **DSD:** How is native DSD applied on the isolated I²S input (which pins, is I2S FSEL IN used)?
> 4. **Mounting holes:** What is the diameter of the mounting holes (M3)?
> 5. **XLR connectors:** As I will wire J6/J8 to panel XLR connectors, could the board be supplied without the PCB-mounted XLR connectors?
> 6. **Single-ended output:** Is J7 the buffered single-ended output (2 V RMS, 10 ohm) or the direct R-2R output (1.4 V RMS, 625 ohm)?
>
> Best regards,
> Hilmar Simon

## Antwort auf die Nachfrage

offen
