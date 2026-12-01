import kufic
BA = ["#...#", "#...#", "#####", ".....", "..*.."]
def icon(size=120, bg='#101C3D', ink='#F3F5F8', light='#FFC233'):
    cell = size / 9.0
    ox = (size - 5 * cell) / 2; oy = (size - 5 * cell) / 2 - cell * 0.2
    gap = cell * 0.16; rr = cell * 0.24
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size:g} {size:g}" width="{size:g}" height="{size:g}">',
         f'<rect width="{size:g}" height="{size:g}" rx="{size*0.24:g}" fill="{bg}"/>',
         f'<defs><radialGradient id="gl"><stop offset="0" stop-color="{light}" stop-opacity=".6"/><stop offset="1" stop-color="{light}" stop-opacity="0"/></radialGradient></defs>']
    for r, row in enumerate(BA):
        for c, ch in enumerate(row):
            if ch == '.': continue
            x = ox + c * cell + gap / 2; y = oy + r * cell + gap / 2; s = cell - gap
            if ch == '*':
                o.append(f'<circle cx="{x+s/2:.2f}" cy="{y+s/2:.2f}" r="{cell*1.5:.2f}" fill="url(#gl)"/>')
                o.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{s:.2f}" height="{s:.2f}" rx="{rr:.2f}" fill="{light}"/>')
            else:
                o.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{s:.2f}" height="{s:.2f}" rx="{rr:.2f}" fill="{ink}"/>')
    o.append('</svg>')
    return ''.join(o)
open('icon-night.svg', 'w').write(icon())
open('icon-light.svg', 'w').write(icon(bg='#FFC233', ink='#101C3D', light='#FFFFFF'))
