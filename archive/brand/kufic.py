# Square-Kufic "قبلك" on a port grid. Rows top->bottom, cols left->right (the word reads right to left).
WORD = [
  "....#......",
  "....#......",
  "###.#...#.#",
  "#...#......",
  "#...#.#.###",
  "#...#.#.#.#",
  "###########",
  "...........",
  "......*....",
]
def cells():
    for r, row in enumerate(WORD):
        for c, ch in enumerate(row):
            if ch != '.': yield r, c, ch
def svg(cell=10, gap=2, ink='#101C3D', light='#FFC233', glow=True, bg=None, pad=0, tiles=False):
    W = len(WORD[0]); H = len(WORD)
    w = W * cell + 2 * pad; h = H * cell + 2 * pad
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">']
    if bg: out.append(f'<rect width="{w}" height="{h}" rx="{cell*1.6}" fill="{bg}"/>')
    if glow:
        out.append(f'<defs><radialGradient id="g"><stop offset="0" stop-color="{light}" stop-opacity=".55"/><stop offset="1" stop-color="{light}" stop-opacity="0"/></radialGradient></defs>')
    rr = cell * 0.22
    for r, c, ch in cells():
        x = pad + c * cell + gap / 2; y = pad + r * cell + gap / 2; s = cell - gap
        if ch == '*':
            if glow: out.append(f'<circle cx="{x+s/2}" cy="{y+s/2}" r="{cell*1.6}" fill="url(#g)"/>')
            out.append(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="{s/2 if tiles else rr}" fill="{light}"/>')
        else:
            out.append(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="{rr}" fill="{ink}"/>')
    out.append('</svg>')
    return '\n'.join(out)
if __name__ == '__main__':
    open('word-tiles.svg', 'w').write(svg(cell=40, gap=6, pad=40, bg='#F3F5F8'))
    open('word-night.svg', 'w').write(svg(cell=40, gap=6, pad=40, ink='#F3F5F8', bg='#101C3D'))
    open('word-solid.svg', 'w').write(svg(cell=40, gap=0, pad=40, bg='#F3F5F8', glow=False))
