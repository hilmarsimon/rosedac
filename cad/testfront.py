"""Druckbare Testfront 1:1 für Display-, Plexiglas- und Reglertest (ohne DAC).
Basis ist der echte Träger aus frontplatte.py (Z FL_Z0..T: mit Flanschen für die Displayschrauben, ohne Laschen), geteilt bei X = 0
in zwei Hälften (Druckbett ≥ 220 mm). Änderungen für den Druck: Gewinde M3 -> Aufnahme für Einschmelzmuttern,
Passstifte Ø3 an der Trennfläche. Displays mit M2,5×8 von hinten durch die Flansche in ihre Bolzen. Dazu: Sensor-/LED-Halter statt Knopfplatine, halbe
Plexiglasplatten als DXF, Knopfteile als STL.  Druck: Front aufs Bett (Stützen in der Fenstertasche) oder CNC aus POM (empfohlen)."""
import os, math
import cadquery as cq
import frontplatte as f

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", "testfront")
os.makedirs(OUT, exist_ok=True)
W, H, T = f.W, f.H, f.T

INSERT_D, INSERT_L = 4.0, 6.0          # M3-Einschmelzmutter (Ruthex M3×5,7: Bohrung Ø4,0)
DOWEL_L = 8.0                           # Passstifte je Seite 8 tief
DOWEL_PTS = [(-36.0, -2.75, 3.1), (39.0, 11.25, 2.1)]   # (Y, Z, Ø): unten im Flansch Ø3, oben im Steg über dem Fenster Ø2


def plate():
    # Testfront einteilig: Platte von vorn in Fenstergröße, 1,5 zurückgesetzt (Optik wie hinter der Lippe, Fuge sichtbar)
    body = f.make_front_onepiece().intersect(cq.Workplane("XY").box(W + 2, H + 2, T - f.FL_Z0, centered=(True, True, False))
                                             .translate((0, 0, f.FL_Z0)))
    pts = [pt for v in f.M3_HOLES.values() for pt in v]
    body = body.cut(cq.Workplane("XY").pushPoints(pts).circle(INSERT_D / 2).extrude(INSERT_L))
    return body


def half(sx):
    b = plate().intersect(cq.Workplane("XY").box(W / 2 + 1, H + 2, T - f.FL_Z0 + 2, centered=(False, True, False))
                          .translate((-(W / 2 + 1) if sx < 0 else 0, 0, f.FL_Z0 - 1)))
    for y, z, d in DOWEL_PTS:
        b = b.cut(cq.Workplane("XY").add(cq.Solid.makeCylinder(d / 2, DOWEL_L, cq.Vector(0, y, z),
                                                               cq.Vector(sx, 0, 0))))
    return b


def sensor_holder():
    """Ersatz für die Knopfplatine im Test: Umriss wie PCB_OUTLINE, 4 mm stark, Front bei Z = PCB_Z.
    Tasche für AS5600-Breakout 23,5×23,5×1,6 mittig (Chip zeigt nach vorn, 2,5 mm zum Magneten),
    12 Bohrungen Ø3,1 für 3-mm-LEDs auf dem Lichtkreis, Taster B3F-1000 an der Einschaltposition,
    4 Distanzbuchsen bis zum Träger (M3 in Einschmelzmuttern)."""
    z0, t = f.PCB_Z - 4.0, 4.0
    p = cq.Workplane("XY").workplane(offset=z0).polyline(f.PCB_OUTLINE).close().extrude(t)
    p = p.edges("|Z").fillet(1.0)
    p = p.cut(cq.Workplane("XY").workplane(offset=f.PCB_Z - 1.6).rect(23.5, 23.5).extrude(1.7))
    p = p.cut(cq.Workplane("XY").workplane(offset=z0 - 1).rect(14, 14).extrude(t))          # Lötpunkte/Kabel
    leds = [(f.WIN_PCD / 2 * math.cos(math.radians(k * 30)), f.WIN_PCD / 2 * math.sin(math.radians(k * 30)))
            for k in range(f.WIN_N)]
    p = p.cut(cq.Workplane("XY").workplane(offset=z0 - 1).pushPoints(leds).circle(1.55).extrude(t + 2))
    sx, sy = f.PWR_X - f.KNOB_X, f.PWR_Y
    p = p.cut(cq.Workplane("XY").workplane(offset=z0 - 1)
              .pushPoints([(sx + a * 3.25, sy + b * 2.25) for a in (-1, 1) for b in (-1, 1)]).circle(0.6).extrude(t + 2))
    holes = [(x - f.KNOB_X, y) for x, y in f.M3_HOLES["LED/Encoder-PCB"]]
    p = p.union(cq.Workplane("XY").workplane(offset=f.PCB_Z).pushPoints(holes).circle(3.5).extrude(-f.PCB_Z))
    p = p.cut(cq.Workplane("XY").workplane(offset=z0 - 1).pushPoints(holes).circle(1.7).extrude(t + 10))
    return p.translate((f.KNOB_X, 0, 0))


def panel_half(sx):
    """Halbe Plexiglasplatte 210,0 breit (passt aus A4-Muster 210×297), Trennung bei X = 0."""
    pw = 210.0
    x0 = -0.25 - pw if sx < 0 else 0.25
    p = f.make_panel().intersect(cq.Workplane("XY").box(pw, H, 10, centered=(False, True, False)).translate((x0, 0, -1)))
    win = (cq.Workplane("XY").workplane(offset=-1)            # Testfront: Platte von vorn in die Fenstertasche (0,3 Spiel)
           .placeSketch(f.rrect(f.POCKET_W - 0.6, f.POCKET_H - 0.6, f.FRAME_R - 0.3)).extrude(10))
    return p.intersect(win)


if __name__ == "__main__":
    one = f.make_front_onepiece().intersect(cq.Workplane("XY").box(W + 2, H + 2, T - f.FL_Z0, centered=(True, True, False))
                                            .translate((0, 0, f.FL_Z0)))   # M3-Kernlöcher für Gewinde direkt (POM)
    parts = {"Testfront_einteilig_Druck": plate(), "Testfront_einteilig_CNC": one,
             "Testfront_links": half(-1), "Testfront_rechts": half(1),
             "Sensorhalter_Knopf": sensor_holder(),
             "Knopf_Becher": f.make_knob_shell(), "Knopf_Lichtleiter": f.make_light_tube(),
             "Knopf_Konus": f.make_cone_insert(), "Knopf_Haltescheibe": f.make_washer(),
             "Tasterkappe": f.make_button_cap(), "Einschaltkappe": f.make_power_cap()}
    for n, p in parts.items():
        v = p.val()
        assert v.isValid(), n
        cq.exporters.export(p, f"{OUT}/{n}.step")
        cq.exporters.export(p, f"{OUT}/{n}.stl", tolerance=0.02, angularTolerance=0.1)
        bb = v.BoundingBox()
        print(f"{n:22s} {bb.xlen:6.1f} × {bb.ylen:5.1f} × {bb.zlen:5.1f} mm")
    for sx, n in ((-1, "links"), (1, "rechts")):
        ph = panel_half(sx)
        cq.exporters.export(ph.section(f.PANEL_T / 2), f"{OUT}/Plexiglas_Testhaelfte_{n}.dxf")
    # Kollisionsprüfung Sensorhalter <-> Knopf/Scheibe/Träger
    sh = sensor_holder()
    others = {"Träger": plate(), "Becher": f.make_knob_shell().translate((f.KNOB_X, 0, 0)),
              "Haltescheibe": f.make_washer().translate((f.KNOB_X, 0, f.HUB_Z0 - f.WASHER_T))}
    for n, o in others.items():
        v = sh.intersect(o).val().Volume()
        print("Sensorhalter vs", n, "Überschneidung", round(v, 3))
    print("ok")
