"""Cabezas de El Saldo: quien se acuerda, quien cerró las puertas, quien debe un sombrero, quien nació a bordo y la máscara sin una sola raya."""
from heads import INK, Head
from pixel import cap, ell, poly


def elephant(h: Head):
    """Ofelia: orejas remendadas y un aro de cuerda en el colmillo que le queda."""
    skin, pink = h.look.fur, "#C8A0A4"
    h.part([ell(-9, 1, 9, 11), poly((-14, 4), (-17, 14), (-9, 13), (-4, 6))], skin, shade=3)
    h.flat(ell(-10, 2, 5.4, 7), pink)
    h.part([ell(0, -1, 9, 9.4)], skin, shade=3)
    h.part([cap(6, 2, 11, 8, 4.4, 3.6), cap(11, 8, 10, 17, 3.4, 2.6), cap(10, 17, 14, 20, 2.4, 1.8)], skin, shade=1)
    for x, y in ((10, 7), (11, 10), (10.6, 13)):
        h.dot(x - 1, y, "#6A6474", 4, 1)
    h.part(cap(5, 6, 9, 11, 1.8, .9), "#F4EAD0", shade=0)
    h.part([cap(-8, -7, 5, -9, 2.4)], h.look.hat, shade=0)
    h.part(poly((-9, -8), (-13, -13), (-6, -11)), h.look.hat, shade=0)
    h.flat([cap(1, -5, 6, -4.4, .5)], "#5A5464")
    h.eye(3.4, -1.2, "tired")


def pangolin(h: Head):
    """Nemesio: escamas hasta la frente y un monóculo de relojero."""
    skin, scale = h.look.belly, h.look.fur
    face = h.part([ell(0, 1, 7.6, 7), cap(4, 3, 13, 6, 3.8, 1.8)], skin)
    for r, (y, n) in enumerate(((-8, 3), (-5, 4), (-1, 3), (3, 2))):
        for k in range(n):
            x = -8 + k * 4.2 + (r % 2) * 1.6
            h.part(poly((x - 3, y - 2), (x + 3, y - 3), (x + 4, y + 2), (x, y + 4.6), (x - 3, y + 2)), scale, shade=1)
    h.nose(13, 5)
    h.mouth(12, 8, 4)
    h.eye(5, 0)
    h.part(ell(6, 1, 3.4), "#C89A48", shade=0)
    h.flat(ell(6, 1, 2.2), "#BCE4EC")
    h.dot(6, 1, INK, 2, 2)


def pig(h: Head):
    """Baltasar: sin sombrero. Se nota que falta."""
    skin, pink = h.look.fur, "#D88A8A"
    h.ear([(-7, -4), (-11, -12), (-2, -8)], [(-7, -5), (-9, -10), (-4, -7)])
    face = h.skull(3.4, 3, 3.4, 9, 8.4)
    h.part(ell(10, 2.4, 3, 3.8), pink, shade=1)
    h.dot(9.6, 1, "#7A3A44", 1, 2)
    h.dot(11.4, 1.4, "#7A3A44", 1, 2)
    h.ear([(1, -6), (4, -13), (8, -5)], [(2.4, -6.4), (4.6, -10.6), (6.6, -5.6)])
    # El pelo aplastado, con la forma de lo que ya no está.
    h.flat([cap(-5, -8, 5, -8.6, 1)], "#8A5A3A", face)
    h.mouth(9, 7.4, 5)
    h.eye(4, -1.6, "kind")


def penguin(h: Head):
    """La niña: cabeza redonda, un gorro de media y los ojos más grandes del barco."""
    dark, pale = h.look.fur, h.look.belly
    h.part(ell(0, 0, 9.4, 9), dark, shade=3)
    h.flat([ell(3.6, 1.6, 6.2, 6)], pale)
    h.part(poly((8, 1), (14.4, 3), (8, 5.4)), "#E8963A", shade=0)
    h.part([poly((-9, -3), (-7, -12), (3, -13), (8, -6), (-1, -5))], h.look.hat, shade=2)
    h.part([cap(-9, -3.4, 8, -6, 1.8)], "#C8A05A", shade=0)
    h.flat([cap(-7, -8.6, 6, -9.6, .8)], "#E0C47A")
    h.part(poly((-7, -11), (-12, -12), (-9, -7)), "#C8A05A", shade=0)
    h.eye(3, 1.4)


def blank_mask(h: Head):
    """La máscara sin rayas. La capucha no alcanza a tapar dos orejas."""
    hood = "#2C2638"
    for a in ([(-8, -4), (-7, -21), (0, -7)], [(0, -6), (5, -20), (8, -4)]):
        h.part(poly(*a), "#3E2E30", shade=1)
    h.part(ell(-2, 0, 9.4, 10), hood, shade=3)
    h.part(poly((-11, -1), (-6, -12), (3, -12), (8, -6), (-2, -5), (-8, 9)), hood, shade=2)
    face = h.part(poly((-3, -8), (4, -9), (9, -7), (10, 0), (9, 5), (13, 9), (6, 11), (2, 11), (-1, 7), (-4, 2)), h.look.mask, shade=2)
    h.flat([poly((-1, -3.6), (4, -2.6), (4, -1), (0, -1.6)), poly((9.4, -3.6), (6.4, -2.4), (6.4, -1), (9, -1.6))], "#0C0810", face)
    h.dot(1, -3, "#E8BC30", 2, 1)
    h.dot(8, -3, "#E8BC30", 1, 1)


HEADS = {"ofelia": elephant, "nemesio": pangolin, "baltasar": pig, "girl": penguin, "masked": blank_mask}
