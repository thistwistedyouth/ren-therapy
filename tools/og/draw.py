"""The five preview pictures (leg 6, brief 06; docs/PLAN.md section 12).

When a link to the machine is posted on a social site, the site shows a picture (Open Graph). Each tarot card has
its own, drawn here in code with flat colours, so each file stays small: public/og/sun.png and the other four,
600 by 315 (the smallest size a social site shows large). The card pages in public/won/ point at them.

Run it again after a change:  python tools/og/draw.py
It needs Pillow (10.1 or newer, for its built-in font, Aileron, which is free to use: docs/SOURCES.md).
"""
import math
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'public', 'og')
W, H = 600, 315
NIGHT, CREAM, GOLD, PINK, PINK_DEEP, AMBER, DIM = '#0b0820', '#fbf3e2', '#c9a24a', '#ff6fb7', '#b0125f', '#ffc857', '#a59fc2'
CARDS = {
    'sun': ('THE SUN', 'XIX', 'A HAPPY SONG', '#e08a00', '#ffb84d'),
    'star': ('THE STAR', 'XVII', 'A TRUTH SONG', '#0b8fb0', '#7fd8ef'),
    'moon': ('THE MOON', 'XVIII', 'A DARK SONG', '#3b2a8f', '#b9c8ff'),
    'lovers': ('THE LOVERS', 'VI', 'A LOVE SONG', '#c2185b', '#ff8fbf'),
    'strength': ('STRENGTH', 'VIII', 'A FIGHT SONG', '#c0392b', '#ff8a70'),
}


def font(size):
    return ImageFont.load_default(size=size)


def symbol(d, face, cx, cy, s, ink):
    """The tarot symbols of public/index.html (a 24 by 24 drawing), at scale s around (cx, cy)."""
    lw = max(3, round(s * 1.8))

    def p(x, y):
        return (cx + (x - 12) * s, cy + (y - 12) * s)

    if face == 'sun':
        r = 4.5 * s
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=ink, width=lw)
        for i in range(8):
            a = i * math.pi / 4
            d.line([p(12 + 7 * math.cos(a), 12 + 7 * math.sin(a)), p(12 + 9.5 * math.cos(a), 12 + 9.5 * math.sin(a))], fill=ink, width=lw)
    elif face == 'star':
        pts = [(12, 2), (14.2, 8.8), (21, 9.5), (15.6, 13.8), (17.5, 21), (12, 17), (6.5, 21), (8.4, 13.8), (3, 9.5), (9.8, 8.8)]
        d.line([p(*q) for q in pts + pts[:2]], fill=ink, width=lw, joint='curve')
    elif face == 'moon':
        r1, r2 = 8.5 * s, 7.2 * s
        a, b = p(11, 12.5), p(15.5, 9)
        d.ellipse([a[0] - r1, a[1] - r1, a[0] + r1, a[1] + r1], fill=ink)
        d.ellipse([b[0] - r2, b[1] - r2, b[0] + r2, b[1] + r2], fill=CREAM)
    elif face == 'lovers':
        r = 5.5 * s
        for x in (9, 15):
            c = p(x, 12)
            d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], outline=ink, width=lw)
    elif face == 'strength':
        pts = []
        for i in range(145):
            t = i * 2 * math.pi / 144
            k = 1 + math.sin(t) ** 2
            pts.append(p(12 + 9 * math.cos(t) / k, 12 + 9 * math.sin(t) * math.cos(t) / k))
        d.line(pts, fill=ink, width=lw, joint='curve')


def draw(face):
    name, num, mood, ink, glow = CARDS[face]
    im = Image.new('RGB', (W, H), NIGHT)
    d = ImageDraw.Draw(im)
    # a double gold frame
    d.rounded_rectangle([8, 8, W - 9, H - 9], radius=14, outline=GOLD, width=2)
    d.rounded_rectangle([14, 14, W - 15, H - 15], radius=10, outline='#5a4214', width=1)
    # the tarot card
    x0, y0, x1, y1 = 40, 36, 210, 279
    d.rounded_rectangle([x0 - 6, y0 - 6, x1 + 6, y1 + 6], radius=16, fill='#1a1640', outline=GOLD, width=2)
    d.rounded_rectangle([x0, y0, x1, y1], radius=12, fill=CREAM, outline=GOLD, width=3)
    cx = (x0 + x1) / 2
    d.text((cx, y0 + 24), num, font=font(18), fill='#8a6a1f', anchor='mm')
    symbol(d, face, cx, y0 + 105, 4.2, ink)
    d.text((cx, y1 - 52), name, font=font(22), fill='#2a2140', anchor='mm')
    d.text((cx, y1 - 26), mood, font=font(14), fill='#6b5f86', anchor='mm')
    # the words
    tx = 245
    d.text((tx, 40), 'THE DEPARTMENT OF QRIOUS THREADS', font=font(13), fill=AMBER, anchor='lt')
    d.text((tx, 64), 'QRIOUS FRUITY', font=font(46), fill=PINK, anchor='lt', stroke_width=2, stroke_fill=PINK_DEEP)
    d.text((tx, 134), 'Someone won you a song:', font=font(22), fill=CREAM, anchor='lt')
    d.text((tx, 164), name + '. ' + mood.capitalize() + '.', font=font(24), fill=glow, anchor='lt')
    d.text((tx, 214), 'A fruit machine that pays out', font=font(16), fill=DIM, anchor='lt')
    d.text((tx, 236), 'in songs, never money. 18+.', font=font(16), fill=DIM, anchor='lt')
    d.text((tx, 264), 'qriousfruity.com', font=font(18), fill=AMBER, anchor='lt')
    small = im.quantize(colors=24, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    path = os.path.join(OUT, face + '.png')
    small.save(path, optimize=True)
    return path, os.path.getsize(path)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    total = 0
    for f in CARDS:
        path, size = draw(f)
        total += size
        print('%-10s %5d bytes' % (f, size))
    print('all five   %5d bytes' % total)
