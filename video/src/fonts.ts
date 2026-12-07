// Alexandria from site/fonts, split by script exactly as the site loads it.
import { continueRender, delayRender, staticFile } from 'remotion';

let loaded = false;
export function loadFonts() {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const h = delayRender('Alexandria');
  const faces = [
    new FontFace('Alexandria', `url(${staticFile('fonts/Alexandria-arabic-300-800.woff2')}) format('woff2')`, { weight: '300 800', unicodeRange: 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF, U+0660-0669, U+200C-200F' }),
    new FontFace('Alexandria', `url(${staticFile('fonts/Alexandria-latin-300-800.woff2')}) format('woff2')`, { weight: '300 800', unicodeRange: 'U+0000-00FF, U+2000-206F, U+20AC' }),
  ];
  Promise.all(faces.map((f) => f.load()))
    .then((fs) => { fs.forEach((f) => document.fonts.add(f)); return document.fonts.ready; })
    .then(() => continueRender(h))
    .catch((e) => { console.error(e); continueRender(h); });
}
