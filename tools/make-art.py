"""Draws the body drawings used inside guides (src/assets/art/*.svg)."""
import math, os, random
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/assets/art")
D, G, M, S, P, W, Y, O = "#0d3b30", "#17604c", "#4f9079", "#a9cdbd", "#dcebe3", "#fbfaf4", "#f0ab2c", "#d9862b"
W_, H = 1200, 900

def rect(x, y, w, h, f, r=0, x_=""): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {x_}/>'
def circ(x, y, r, f, x_=""): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {x_}/>'
def path(d, f="none", x_=""): return f'<path d="{d}" fill="{f}" {x_}/>'
def line(d, c, w, x_=""): return path(d, "none", f'stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x_}')

def hills(rows, seed=1, amp=34):
    r, s = random.Random(seed), ""
    for y, f in rows:
        pts = [(x, y + r.uniform(-amp, amp)) for x in range(-200, 1401, 320)]
        d = f"M{pts[0][0]} {pts[0][1]:.0f}"
        for (a, b), (c, e) in zip(pts, pts[1:]): d += f"C{a+150} {b:.0f} {c-150} {e:.0f} {c} {e:.0f}"
        s += path(d + f"V{H}H-200Z", f)
    return s

lungs = lambda a, b, c: (line("M600 150V360M600 360C600 420 540 430 510 470M600 360C600 420 660 430 690 470", c, 30)
    + path("M535 290C440 250 330 420 315 600C305 720 350 760 430 735C510 710 555 690 555 610V340C555 310 550 297 535 290Z", a)
    + path("M665 290C760 250 870 420 885 600C895 720 850 760 770 735C690 710 645 690 645 610V340C645 310 650 297 665 290Z", b)
    + line("M510 470C480 510 455 530 440 590M510 470C515 530 505 580 490 640M690 470C720 510 745 530 760 590M690 470C685 530 695 580 710 640", c, 13))

art = {}
r = random.Random(4)
puff = "".join(circ(round(700 + 330 * t + r.uniform(-60, 60)), round(330 + r.uniform(-170, 150) * (0.4 + t)), round(r.uniform(5, 26)), W, f'opacity="{r.uniform(.45,.95):.2f}"') for t in [r.random() for _ in range(70)])
def person(x, y, s, c, h): return f'<g transform="translate({x} {y}) scale({s})">{circ(0, -250, 42, h)}{path("M-62 -190C-62 -215 62 -215 62 -190L74 0H-74Z", c)}{rect(-44, -10, 34, 130, D, 14)}{rect(10, -10, 34, 130, D, 14)}</g>'
r = random.Random(8); fib = ""
for i in range(34):
    a, l, x, y = r.uniform(-.5, .5) + .6, r.uniform(70, 230), r.uniform(330, 870), r.uniform(200, 700)
    fib += line(f"M{x:.0f} {y:.0f}l{l*math.cos(a):.0f} {l*math.sin(a):.0f}", [W, S, Y][i % 3], round(r.uniform(3, 9)))
plates = "".join(path(f"M{x} {y}l60 -22 48 34 -14 56 -70 16 -40 -40Z", M, 'opacity=".75"') for x, y in [(400, 330), (690, 300), (560, 560), (760, 580), (380, 560), (560, 400)])
art["pleural"] = rect(0, 0, W_, H, D) + circ(600, 470, 390, G) + lungs(S, S, W) + line("M500 262C400 240 295 420 280 610C270 760 350 800 445 768", Y, 14)
art["peritoneal"] = rect(0, 0, W_, H, P) + circ(600, 480, 380, S) + path("M400 90C420 260 380 330 390 460C396 580 330 680 330 900H870C870 680 804 580 810 460C820 330 780 260 800 90Z", G) + path("M600 400C710 400 760 480 755 590C750 710 690 770 600 770S450 710 445 590C440 480 490 400 600 400Z", D) + line("M520 520C560 470 640 470 680 520S560 570 520 600S640 650 680 620S600 710 550 690", S, 30) + line("M600 372C735 372 790 470 784 592C778 730 706 798 600 798", Y, 14)
for k, v in art.items():
    open(f"{out}/{k}.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W_} {H}" width="{W_}" height="{H}">{v}</svg>\n')
