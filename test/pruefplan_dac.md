# Prüfplan DAC-Inbetriebnahme

Gilt für jede DAC-Variante (GeeDiy, Acko, Ian). Erst an einer Ersatzlast und mit getrennten Endstufen prüfen, mit geschlossenen Netzteilen. Netzspannungsseitige Arbeiten übernimmt eine Elektrofachkraft.

## Prüffolge

| Prüfung | Vorgehen | Ergebnis eintragen |
|---|---|---|
| Versorgung | Spannung und Polarität vor dem Anschluss prüfen. Nach dem Einschalten Strom und Temperatur überwachen. | Revision, Spannung und Strom je Zweig |
| Ruhezustand | Mit digitaler Stille Gleichspannung und Störspektrum messen. Display, Pi und Netzwerk ein- und ausschalten. | DC links/rechts, Brummspitzen |
| Kanalwahl | 1 kHz bei −20 dBFS erst links, dann rechts. Beide XLR-Hälften differenziell messen. | Pegel (bei 4 V Vollpegel etwa 0,4 Vrms), Phase |
| Pegel und Klirr | Pegel stufenweise erhöhen, 1 kHz und Frequenzgang, beide Kanäle an gleicher Last. | Vrms bei 0 dBFS, THD+N, Last, Bandbreite |
| Rauschen | Digitale Stille, Gewichtung dokumentieren, Eigenrauschen des Analysators separat messen. | SNR bezogen auf den gemessenen Vollpegel |
| Betriebswechsel | 44,1/48 kHz abwechseln, Quelle trennen, neu starten, Taktverlust. | Knackimpulse, Stummschaltung, Startpegel |
| Steuerung | Lautstärke, Filter und Mute per RP2040. Neustart ohne Display. | Reaktion, Zustand nach dem Neustart |
| Vergleich RD160 | Hochauflösende FFT um den 1-kHz-Ton (Seitenbänder ±3 Hz). | Spektrum |

## Zielwerte

- Ausgangspegel passend zum Eingang des Aleph P1.7 (Arbeitsziel 4 Vrms XLR; RD160: 9 Vrms). Die Eingangsgrenze des P1.7 vorher klären.
- THD+N ≤ 0,005 % bei 1 kHz.
- SNR ≥ 120 dB (A-bewertet). Bei 4 V sind das 4 µV Rauschen, deshalb die Messgrenze notieren.

## Hörvergleich

Gleiche Quelle, gleiche Last. Den Pegel am Vorverstärkerausgang auf ≤ 0,1 dB abgleichen, die Reihenfolge verdecken und dieselben Passagen wiederholen.
