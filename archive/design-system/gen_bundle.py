import json, re
src = open('/home/claude/qablak-dem/web/src/style.css').read()
tokens = json.load(open('project/tokens.json'))
css = src.split('*/', 1)[1]
# Drop the token definitions: tokens.css declares them now.
css = re.sub(r':root \{.*?\n\}\n', '', css, count=1, flags=re.S)
css = css.replace(':root[data-theme=light], :root[data-theme=dark] { color-scheme: light; }\n', '')
css = re.sub(r'html\[lang=ar\] \{\n  --f:.*?\n\}\n', '', css, count=1, flags=re.S)
css = css.replace('#app { min-height: 100%; height: 100%; }\n', '')
css = css.replace('var(--f)', 'var(--q-text)').replace('var(--fh)', 'var(--q-head)').replace('var(--fn)', 'var(--font-num)')
# Literal colours that are now tokens point at the token instead.
literal = {x['value']: x['name'] for x in tokens['color']['tokens']}
skip = {'#ffffff'}
def swap(m):
    v = m.group(0).lower()
    if len(v) == 4: v = '#' + ''.join(ch * 2 for ch in v[1:])
    if v in skip or v not in literal: return m.group(0)
    return f'var(--{literal[v]})'
head_end = css.index('/* ---------- Buttons')
css = css[:head_end] + re.sub(r'#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b', swap, css[head_end:])
header = """/* Qablak components: the classes the demo's screens render (web/src/app.js), styled from tokens.css. */
@import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Kufi+Arabic:wght@600;700&display=swap');
/* Text and heading faces switch with the language; both come from the font tokens. */
:root { --q-text: var(--font-sans); --q-head: var(--font-display); color-scheme: light; }
:lang(ar) { --q-text: var(--font-arabic); --q-head: var(--font-arabic-display); }
/* Preview helpers */
.ds-pad { padding: 16px; }
.ds-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
.ds-col { display: flex; flex-direction: column; gap: 12px; }
"""
out = header + css.strip().replace('html[lang=ar] ', ':lang(ar) ') + '\n'
assert '</style' not in out.lower()
open('project/components/bundle.css', 'w').write(out) if False else None
import os
os.makedirs('project/components', exist_ok=True)
open('project/components/bundle.css', 'w').write(out)
print(len(out.splitlines()), 'lines;', out.count('var(--'), 'token references')
