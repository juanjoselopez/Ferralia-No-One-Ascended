"""
Vestuario del acabado nuevo: colores, ropa y cola de cada personaje, iguales a los de su retrato.

Solo dice en qué cambia cada uno respecto de `people.LOOKS`, que sigue siendo el acabado clásico.
"""
import heads_lab
import heads_quarry
import heads_refinery
import heads_river
import heads_road
import heads_town
import heads_volt
import heads_hull
import heads_house
import heads_ledger
from pixel import cap, ell, poly, ramp

HEADS = {**heads_town.HEADS, **heads_road.HEADS, **heads_river.HEADS, **heads_refinery.HEADS, **heads_quarry.HEADS, **heads_lab.HEADS, **heads_volt.HEADS, **heads_hull.HEADS, **heads_ledger.HEADS, **heads_house.HEADS}

NEW = {
    # Cogsend
    "barnaby": dict(fur="#8FA565", belly="#C9CF98", coat="#6E5A44", hat="#8C6E44", eye="#A8742E", neck=1, wear=(("lapel", "#D8C49A"),)),
    "olmo": dict(fur="#D9D0BE", belly="#F4EEDF", coat="#5E5684", trim="", eye="#D8A83C", wear=(("stole", "#D9B45A"),), pants="#4A4468"),
    "lia": dict(fur="#DE8436", belly="#FFF0DA", coat="#5A90AE", eye="#3E86B0", grow=.78, wear=(("knit", "#5A90AE"),)),
    "neighbor": dict(fur="#A698A8", belly="#EDE6EA", coat="#5E4A72", eye="#7A5AA0", tail="fluffy", wear=(("shawl", "#8A5A94"),)),
    "worker": dict(fur="#7C5F4E", belly="#C08A7C", coat="#D0702E", sleeve="#5A7E90", hat="#E3AC38", eye="#B87A3A", grow=1.1, wear=(("stripes", "#F0E8C0"),)),
    "traveler": dict(fur="#8E90A6", belly="#DCDCE6", coat="#8E6A40", eye="#E0A838", tail="fluffy", scarf="", wear=(("poncho", "#8E6A40"), ("scarf", "#A8483A"))),
    "pip": dict(fur="#E9C48C", belly="#FFF4DE", coat="#4F8464", hat="#C85A38", eye="#4A78C0", scarf="", grow=.92, wear=(("scarf", "#D8703C"),)),
    # Alcantarilla
    "tula": dict(fur="#8E8890", belly="#F2ECE6", coat="#7A5A6A", eye="#6A5A88", scarf="", tail="cat", tail_color="#D8949C", wear=(("shawl", "#B8803E"), ("brooch", "#6E8E78"))),
    "moss": dict(fur="#54424E", belly="#C8949A", coat="#6A8E4E", hat="#D8963A", grow=.8, wear=(("braces", "#C8B48A"),)),
    "rattigan": dict(fur="#8E7468", belly="#D0B8A4", coat="#7A2C48", trim="", tail_color="#D8929A", wear=(("ermine", "#E8E0D4"), ("brooch", "#3EA08A"))),
    "collector": dict(fur="#75687A", belly="#A89CA4", coat="#5A4A38", tail_color="#C88A94"),
    # Los Vantorre y su gente
    "aldric": dict(fur="#D6BC92", belly="#F8ECD4", coat="#2F4168", trim="", eye="#3FA57A", wear=(("cravat", "#8A3440"), ("brooch", "#D8B052"))),
    "varro": dict(fur="#7A5E48", belly="#BFA684", coat="#2C2638", trim="", eye="#E8BC30", lid="#3E2E30", tail="fluffy", wear=(("high", "#A8323C"), ("brooch", "#C8A048"))),
    # Yermo
    "sera": dict(fur="#D8A668", belly="#FFF2DC", coat="#E8DEC8", trim="#5AA09A", eye="#4E9AA8", neck=2, wear=(("beads", "#5AA09A"),)),
    "dunia": dict(fur="#BE8E58", belly="#ECD2A4", coat="#A8402E", hat="#E8B840", eye="#8A5426", lid="#7E4E9A", scarf="", neck=4, wear=(("beads", "#4AA8A0"),)),
    "bruno": dict(fur="#6E5248", belly="#C09488", coat="#6E5248", pants="#54708C", eye="#8E5A2E", grow=1.2, bulk=2.6, wear=(("overalls", "#54708C"),)),
    "pilgrim": dict(fur="#A89A9C", belly="#F0EAE4", coat="#8674A6", hood=False, wear=(("rocket", "#C8CCD4"),)),
    "nadia": dict(fur="#9C948E", belly="#F2ECE2", coat="#7E5A38", eye="#58B088", scarf="", tail="ringed", wear=(("scarf", "#B0442E"),)),
    # Crisol
    "brakk": dict(fur="#74493A", belly="#A87E64", coat="#565046", sleeve="#74493A", hat="#C8922F", eye="#C08A3C"),
    "ossia": dict(fur="#CC8A50", belly="#FBE8CC", coat="#40284E", trim="", eye="#E8AC2C", lid="#6A2A4E", wear=(("furs", "#231A28"), ("brooch", "#E0B44C"))),
    "tallyman": dict(coat="#3E3A48", hat="#2A2432", mask="#E6DAC0", trim=""),
    # Puerto Salvia
    "fermin": dict(fur="#96704C", belly="#D8C4A8", coat="#66744A", eye="#8A5A30", scarf="", tail="none", bulk=1.8, wear=(("scarf", "#B4683A"),)),
    "amparo": dict(fur="#C88A54", belly="#F8E8D0", coat="#B05A6C", trim="", hat="#E8D49A", eye="#5A9A5A", tail="puff", wear=(("apron", "#F0E8D6"),)),
    "beto": dict(fur="#5E4638", belly="#D8B28A", coat="#A87E3E", eye="#5A8A4A", scarf="", grow=.8, wear=(("scarf", "#417E7A"),)),
    "celia": dict(fur="#C4552E", belly="#FFF0DC", coat="#4A8294", hat="#5AA0A8", eye="#C08A34", scarf="", tail="ringed", tail_color="#C4552E", wear=(("scarf", "#E8C458"),)),
    "ramona": dict(fur="#74686E", belly="#B0A09C", coat="#C85E48", trim="", hat="#D8483E", grow=1.08, bulk=2.6, wear=(("apron", "#F2EAD8"),)),
    "tobias": dict(fur="#8E7C70", belly="#EDE6D8", coat="#5C6C5C", hat="#46607A", eye="#5A8AA8"),
    # Represa
    "mateo": dict(fur="#C8A070", belly="#F6E8CC", coat="#C8A070", pants="#3E6078", eye="#6AA0B8", neck=3, goggles=False, tail="long", bulk=0, wear=(("overalls", "#3E6078"),)),
    "soldier": dict(fur="#B89878", belly="#EADCC8", coat="#38527A", hat="#4C6484", eye="#6A4A34", trim="", bulk=1.8, wear=(("buttons", "#C8D4DE"),)),
    "ines": dict(fur="#A6A2B0", belly="#EFECF2", coat="#6E7086", eye="#8EA4E0", trim="", neck=1, tail="puff", wear=(("lapel", "#E4E0D8"),)),
    "gully": dict(fur="#8E5C3C", belly="#EED2AC", coat="#2E7E84", eye="#58A070", neck=1, tail="long"),
    # Aserradero
    "tilo": dict(fur="#8E8A94", belly="#EFE8DC", coat="#6E5C40", hat="#D09A3A", eye="#6A8A5A", scarf="", tail="fluffy", wear=(("scarf", "#A23C32"),)),
    "rufina": dict(fur="#C4783E", belly="#C4783E", coat="#C4783E", pants="#EAB048", boots="#D8923A", trim="", eye="#E8A838", neck=1, bulk=3, tail="feathers", wear=(("apron", "#F4ECDA"), ("ruff", "#C89434"))),
    "yema": dict(fur="#D07A38", belly="#FFF0D4", coat="#5E9450", eye="#6EA044", scarf="", tail="squirrel", grow=.8, wear=(("scarf", "#EEC64C"),)),
    "pico": dict(fur="#33384C", belly="#F0EBE0", coat="#8E4438", hat="#DC3A34", eye="#F0C848", neck=2, tail="feathers", wear=(("scarf", "#5E8E5A"),)),
    "hackett": dict(fur="#844C30", belly="#C08E66", coat="#4E7044", hat="#A03A30", eye="#D8943A", tail="flat", tail_color="#5A3A34", wear=(("plaid", "#33502E"),)),
    "feller": dict(fur="#7A7078", belly="#EDE6E0", coat="#A83A34", hat="#D8A03C", eye="#C8A040", wear=(("braces", "#4A3A34"),)),
    "cardo": dict(fur="#A87448", belly="#F2E2C4", coat="#4C2A58", eye="#9A6AD0", trim="#E0B850", neck=2, wear=(("cravat", "#F0E8E0"), ("brooch", "#9A6AD0"))),
    # Pozo Negro
    "candida": dict(fur="#B89A72", belly="#F6EEDC", coat="#3E5470", eye="#E8B040", scarf="", tail="feathers", wear=(("shawl", "#C8843A"), ("brooch", "#F0C850"))),
    "gaspar": dict(fur="#70687C", belly="#C8C0CC", coat="#C86A34", hat="#D8B04A", eye="#8A6A4A", bulk=2.4, wear=(("stripes", "#F0E8C0"),)),
    "tita": dict(fur="#E8B4B8", belly="#FBE6E4", coat="#4E8A9A", eye="#5A4A8A", scarf="", grow=.78, tail="long", bulk=0, wear=(("knit", "#E8C050"),)),
    "mabel": dict(fur="#B09478", belly="#E4D2B8", coat="#D8882E", hat="#F0E8DC", eye="#5A8A7A", trim="", tail="long", tail_color="#8A7A68", bulk=1.6, wear=(("stripes", "#F4EEC8"), ("lapel", "#F0E8DC"))),
    "varga": dict(fur="#2E2A38", belly="#8A7E90", coat="#5A2E48", eye="#C8B040", trim="", tail="fluffy", tail_color="#F2EEE6", wear=(("cravat", "#D8B04A"), ("lapel", "#E8E0EC"))),
    # Veta Hueca
    "grit": dict(fur="#7E7880", belly="#F0ECE4", coat="#5C6248", hat="#8A4A3E", eye="#8E9CAC", trim="", tail="puff", bulk=2, wear=(("scarf", "#A89468"), ("brooch", "#D8B04A"))),
    "basalto": dict(fur="#8C8C98", belly="#B8B4BC", coat="#6E3242", hat="#E8B43A", eye="#5A6A7A", trim="", bulk=3.4, wear=(("stripes", "#F0E0A8"), ("buttons", "#D8B04A"))),
    "vera": dict(fur="#5E4640", belly="#A88468", coat="#54405A", eye="#C8783A", scarf="", tail="none", neck=1, wear=(("poncho", "#54405A"), ("shawl", "#D0A448"))),
    "timo": dict(fur="#9A949C", belly="#F4F0EC", coat="#4A7E7A", eye="#F0A030", scarf="", grow=.78, tail="ringed", tail_color="#E8E4E4", bulk=0, wear=(("knit", "#D88A4A"),)),
    "rocco": dict(fur="#8A6E58", belly="#C8AC90", coat="#7A7E54", hat="#6E6488", eye="#5A4030", grow=.96, bulk=3, tail="none", wear=(("braces", "#5A4636"), ("scarf", "#8E5A58"))),
    # Verdín
    "remedios": dict(fur="#C89C78", belly="#F2E4CC", coat="#5E8A8E", hat="#F6F4EC", eye="#6E5A3E", trim="", neck=4, tail="puff", wear=(("apron", "#F0F0E4"),)),
    "nico": dict(fur="#8A5E42", belly="#DCB68A", coat="#B8C4AC", eye="#7A4A2A", grow=.8, tail="flat", tail_color="#6E4A36", bulk=.6, wear=(("number", "#F0ECDC"),)),
    "sloth": dict(fur="#9C8466", belly="#E6D4B0", coat="#B8C4AC", eye="#7A5A3A", bulk=1.4, tail="none", wear=(("number", "#F0ECDC"),)),
    "volunteer": dict(fur="#8E7680", belly="#DCD8CC", coat="#B8C4AC", eye="#B8A870", hair="", tail="puff", bulk=1, wear=(("number", "#F0ECDC"),)),
    "fango": dict(fur="#7C9450", belly="#DCD8A0", coat="#5A6E7E", eye="#E8B83A", trim="", bulk=3, tail="none", wear=(("apron", "#F0F0E4"),)),
    # Central Jaula de Tormentas
    "nela": dict(fur="#DDB27C", belly="#F8E8CC", coat="#4A6478", hat="#B8504A", eye="#4A78C0", pants="#3A4458", wear=(("overalls", "#D8D0BC"),)),
    "casimiro": dict(fur="#98949E", belly="#E8E4E0", coat="#6A8A9A", eye="#8A6A3A", bulk=1.6, tail="none", wear=(("plaid", "#8AA8B4"),)),
    "abel": dict(fur="#6E4A5A", belly="#C8A0A0", coat="#3E4A5E", eye="#1C1826", hair="#D8A070", tail="none", wear=(("lapel", "#5A6A82"),)),
    "dominga": dict(fur="#6AA85A", belly="#D8E09A", coat="#E0A040", hat="#D87A4A", eye="#E0902A", neck=2, tail="long", bulk=1.2, wear=(("beads", "#F4ECD8"),)),
    "salas": dict(fur="#EDE8E2", belly="#EDE8E2", coat="#F4F4EE", eye="#5A7A3A", trim="", neck=3, tail="long", tail_color="#D8D2CC", wear=(("lapel", "#4E8A8E"),)),
    # Astillero Coraza
    "marga": dict(fur="#E0B064", belly="#F6E6C4", coat="#5A7A8E", eye="#6A4A2A", neck=13, tail="long", tail_color="#C8945A", wear=(("shawl", "#C8584A"), ("apron", "#F0E4CC"))),
    "nilo": dict(fur="#8A7E96", belly="#D8A8AC", coat="#D8783A", eye="#5A4A3A", tail="none", bulk=3, wear=(("stripes", "#F4EEC8"), ("overalls", "#4A6A7A"))),
    "yara": dict(fur="#CFA878", belly="#F6E8D0", coat="#4A6A9A", hat="#F0F0E8", eye="#6A5030", grow=.76, tail="long", bulk=0, wear=(("braces", "#C8443A"),)),
    # El Saldo
    "ofelia": dict(fur="#8E8898", belly="#C8C0CC", coat="#7A5A48", hat="#C8683E", eye="#6A4A3A", trim="", tail="cat", bulk=3.4, wear=(("shawl", "#4E7A7E"), ("apron", "#E8DCC4"))),
    "nemesio": dict(fur="#8A6A4A", belly="#E0C4A0", coat="#5A6474", eye="#4A3A2A", trim="", tail="flat", tail_color="#8A6A4A", neck=1, wear=(("overalls", "#4A5668"),)),
    "baltasar": dict(fur="#E8B0A4", belly="#F8D8CC", coat="#6A7A5A", eye="#5A6A8A", trim="", tail="none", bulk=2.6, wear=(("lapel", "#D8CCA8"), ("patch", "#A87A4A"))),
    "girl": dict(fur="#34405A", belly="#F6F2EA", coat="#C8783E", hat="#6E9A8E", eye="#4A7AA8", grow=.7, tail="none", bulk=1, wear=(("knit", "#E8C050"),)),
    "masked": dict(coat="#2C2638", mask="#F6F0E2", trim="", tail="none", neck=1, wear=(("high", "#A8323C"), ("brooch", "#C8A048"))),
    # Cumbres Aurelia
    "hipolito": dict(fur="#8A6448", belly="#C8A884", coat="#4E6E8E", hat="#3E5A7A", eye="#3A2A20", trim="", tail="none", bulk=1.4, grow=.86, wear=(("buttons", "#D8B052"),)),
    "eusebio": dict(fur="#6EA8A0", belly="#C8E4D0", coat="#2E3040", eye="#1C1420", trim="", tail="long", tail_color="#6EA8A0", wear=(("lapel", "#F4F0E8"),)),
    "perpetua": dict(fur="#EDE8E0", belly="#FFFFFF", coat="#4A5268", eye="#5A6A84", trim="", neck=5, tail="none", bulk=1.6, wear=(("apron", "#F4F0E8"), ("brooch", "#C8A048"))),
    "auditor": dict(coat="#1E1A2A", mask="#EFE6D0", trim="", tail="none", neck=1, wear=(("high", "#6E2A2C"),)),
}


def draw_tail(c, look, x, y, swing):
    """Colas que el acabado clásico no tenía. Las demás las dibuja `people`."""
    color = look.tail_color or look.fur
    if look.tail == "long":
        c.part([cap(x, y, x - 9, y + 5 + swing * 2, 3.4, 2.8), cap(x - 9, y + 5 + swing * 2, x - 17, y + 2 + swing * 5, 2.8, 1)], color, light=0)
    elif look.tail == "ringed":
        mid, tip = (x - 9, y + 2 + swing * 2), (x - 15, y - 9 + swing * 5)
        body = c.part([cap(x, y, *mid, 2.4, 4), cap(*mid, *tip, 4.2, 1.6)], color)
        for t in (.0, .4, .8):
            px, py = mid[0] + (tip[0] - mid[0]) * t, mid[1] + (tip[1] - mid[1]) * t
            c.flat([cap(px - 4, py - 2, px + 4, py + 1.4, .9)], ramp(color)[0], body)
        c.flat([cap(x - 4, y - 3, x - 5.4, y + 6, .9)], ramp(color)[0], body)
    elif look.tail == "puff":
        c.part([ell(x - 3, y + 1, 3.4)], look.belly, shade=1)
    elif look.tail == "squirrel":
        s = swing * 3
        c.part([cap(x, y + 4, x - 9, y + 2, 2.6, 5), cap(x - 9, y + 2, x - 13 + s * .4, y - 14, 5.4, 6), cap(x - 13 + s * .4, y - 14, x - 7 + s, y - 24, 6, 4)], look.fur)
        c.crease([cap(x - 9, y + 1, x - 13 + s * .4, y - 12, .6), cap(x - 13 + s * .4, y - 14, x - 8 + s, y - 21, .6)], look.fur, light=.6)
    elif look.tail == "flat":
        c.part([cap(x + 1, y + 2, x - 7, y + 6 + swing, 2.6, 4.4), cap(x - 7, y + 6 + swing, x - 14, y + 7 + swing * 2, 4.6, 3.4)], color, light=1)
        c.crease([cap(x - 13, y + 4, x - 6, y + 10, .4), cap(x - 9, y + 2.6, x - 3, y + 8, .4), cap(x - 5, y + 9, x - 12, y + 10, .4)], color)
    elif look.tail == "feathers":
        for a, b in ((-13, -9), (-14, -4), (-12, 1)):
            c.part([cap(x, y - 1, x + a, y + b + swing * 2, 2.6, 1.6)], color, shade=1)


def dress(c, look, neck, hip, pose):
    """Prendas sobre el abrigo, en orden."""
    (nx, ny), (hx, hy), b, hem = neck, hip, look.bulk, hip[1] + look.coat_len
    for kind, color in look.wear:
        if kind == "scarf":
            f = pose.flare
            c.part([cap(nx - 5, ny + 2, nx - 11 - f, ny + 4 - f * .8, 2, 1.2)], color, shade=1)
            c.part([cap(nx - 5 - b * .6, ny + 1.6, nx + 4 + b * .6, ny + 2.4, 2.8)], color)
            c.crease([cap(nx - 3, ny + 2.4, nx + 3, ny + 3, .5)], color)
        elif kind == "shawl":
            c.part([poly((nx - 6, ny - .6), (nx + 5, ny - .6), (nx + 8, ny + 6), (nx + 3, ny + 12), (nx - 4, ny + 10), (nx - 11, ny + 13), (nx - 9, ny + 4))], color, shade=1)
            c.crease([cap(nx - 6, ny + 3, nx - 8, ny + 10, .5), cap(nx + 2, ny + 2, nx + 2, ny + 9, .5)], color)
        elif kind == "poncho":
            c.part([poly((nx - 5, ny), (nx + 4, ny), (nx + 10, hy + 1), (hx + 2, hy + 4), (hx - 11 - pose.flare, hy + 3))], color)
            c.crease([cap(nx + 7, hy - 3, hx - 8, hy - .6, .6)], color, light=1)
            c.crease([cap(nx + 6, hy - 6, hx - 7, hy - 4, .5)], color)
        elif kind == "apron":
            c.part([poly((nx - .6, ny + 4), (nx + 4 + b, ny + 4), (hx + 6 + b, hy - 2), (hx + 6 + b * .7, hem - 4), (hx - 1, hem - 3), (hx - 1, hy - 2))], color, shade=1)
            c.flat([cap(hx - 6 - b, hy - 2, hx + 6 + b, hy - 2, .7)], ramp(color)[1])
        elif kind == "overalls":
            c.part([poly((hx - 6.4 - b, hy - 4), (hx + 6 + b, hy - 4), (hx + 6 + b * .7, hem - 2), (hx - 7 - b, hem - 1))], color)
            c.part([poly((nx, ny + 6), (nx + 4.6 + b * .8, ny + 6), (hx + 6 + b * .8, hy - 3), (hx, hy - 3))], color, shade=1)
            c.flat([cap(nx - 3, ny + 1.4, nx + 1, ny + 6, 1)], ramp(color)[2])
            c.dot(nx + 1, ny + 6, "#E0B850", 2, 2)
        elif kind == "braces":
            for dx in (-3, 3):
                c.flat([cap(nx + dx, ny + 1.4, hx + dx, hy - 3, .8)], color)
        elif kind == "stripes":
            c.flat([cap(nx - 5 - b, ny + 7, nx + 5 + b, ny + 7, .8), cap(nx + 2, ny + 2, nx + 2.4, ny + 6, .8)], color)
        elif kind == "stole":
            c.part([poly((nx + 1, ny + 1), (nx + 5, ny + 2), (hx + 6, hem - 5), (hx + 2, hem - 4))], color, shade=1)
            c.dot(hx + 3, hem - 9, "#5E5684", 2, 3)
        elif kind == "ermine":
            c.part([cap(nx - 7 - b, ny + 3, nx + 6 + b, ny + 3.4, 3.4)], color, shade=1)
            for dx in (-7, -3, 1, 5):
                c.dot(nx + dx, ny + 3 + dx % 2, "#3A2E38", 1, 2)
        elif kind == "furs":
            c.part([cap(nx - 6, ny + 2, nx + 5, ny + 2.4, 3.4)], color)
            c.crease([cap(nx - 5, ny + 1, nx - 4, ny + 4, .5), cap(nx - 1, ny + 1, nx, ny + 4, .5)], color, light=1)
        elif kind == "high":
            c.part([poly((nx - 5, ny + 3), (nx - 8, ny - 7), (nx - 3, ny - 1), (nx + 2, ny + 3))], look.coat, shade=1)
            c.flat([cap(nx - 7.4, ny - 6, nx - 3, ny, .7), cap(nx - 3, ny, nx + 4, ny + 3, .8), cap(hx + 5, hy, hx + 5, hem - 4, .7)], color)
        elif kind == "lapel":
            c.part([poly((nx - 1, ny + .4), (nx + 5, ny + .4), (nx + 4, ny + 6), (nx + 1, ny + 3))], color, shade=1)
        elif kind == "knit":
            c.part([cap(nx - 4, ny + 1.4, nx + 4, ny + 1.8, 2)], color, shade=1)
        elif kind == "cravat":
            c.part([poly((nx, ny + 1), (nx + 5, ny + 1), (nx + 4.6, ny + 8), (nx + 2, ny + 6))], color, shade=1)
        elif kind == "ruff":
            c.part([cap(nx - 5 - b * .6, ny + 2, nx + 5 + b * .6, ny + 2.4, 2)], color, shade=1)
            c.dot(nx + 3, ny + 2, "#D83E3A", 2, 2)
        elif kind == "plaid":
            body = c.mask([poly((nx - 4.5 - b, ny + 1), (nx + 4 + b, ny + 1), (hx + 6 + b, hy - 2), (hx + 6 + b * .7, hem - 3), (hx - 8 - b, hem), (hx - 6 - b, hy - 2))])
            c.flat([cap(nx - 9, y, nx + 9, y, .7) for y in (ny + 5, ny + 9, hy + 2)] + [cap(x, ny, x - .6, hem, .7) for x in (nx - 4, nx + 3)], ramp(look.coat)[1], body)
        elif kind == "buttons":
            for dy in (4, 7, 10):
                c.dot(nx + 3, ny + dy, color)
            c.flat([cap(nx - 4, ny + 1.6, nx + 4.4, ny + 2, .8)], ramp(look.coat)[3])
        elif kind == "beads":
            for i, dx in enumerate((-3, -1, 1, 3, 5)):
                c.dot(nx + dx, ny + (2, 3, 4, 3, 2)[i], (color, "#E8B840")[i % 2], 2, 2)
        elif kind == "rocket":
            c.part([poly((nx + 3, ny + 3), (nx + 5, ny + 6), (nx + 5, ny + 9), (nx + 1, ny + 9), (nx + 1, ny + 6))], color, shade=0)
            c.dot(nx + 2.6, ny + 6, "#D85A48")
        elif kind == "number":
            c.part([poly((nx + .4, ny + 5), (nx + 5 + b * .6, ny + 5), (nx + 5 + b * .6, ny + 9), (nx + .4, ny + 9))], color, shade=0, line=.5)
            c.dot(nx + 2, ny + 6.4, "#5A6A5A", 1, 2)
            c.dot(nx + 4, ny + 6.4, "#5A6A5A", 1, 2)
        elif kind == "brooch":
            c.dot(nx + 2, ny + 3, "#E0B850", 3, 3)
            c.dot(nx + 3, ny + 4, color)
