"""Druckteile für den Testaufbau (Displays, Plexiglas, Drehknopf) mit den echten Frontteilen Blende + Träger (Alu).
Die frühere Testfront entfällt (teurer als Blende + Träger). Hier: Sensor-/LED-Halter als Ersatz für die Knopfplatine
(gleiches Bohrbild, Umriss wie PCB_OUTLINE, M3 direkt in die Gewinde des Trägers), Knopfteile und Kappen als STL/STEP."""
import os, math
import cadquery as cq
import frontplatte as f

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", "testteile")
os.makedirs(OUT, exist_ok=True)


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


if __name__ == "__main__":
    parts = {"Sensorhalter_Knopf": sensor_holder(),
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
    # Kollisionsprüfung Sensorhalter <-> echter Träger, Knopf, Displays, Displayschrauben
    sh = sensor_holder()
    others = {"Träger": f.make_carrier(), "Becher": f.make_knob_shell().translate((f.KNOB_X, 0, 0)),
              "Haltescheibe": f.make_washer().translate((f.KNOB_X, 0, f.HUB_Z0 - f.WASHER_T)),
              "Display_r": f.make_display(f.DISP_CX[1]), "Displayschrauben": f.make_display_screws()}
    for n, o in others.items():
        v = sh.intersect(o).val().Volume() if sh.intersect(o).vals() else 0.0
        print("Sensorhalter vs", n, "Überschneidung", round(v, 3))
    print("ok")
