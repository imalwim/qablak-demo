// 8 · الشعار — the dot comes home: from beside the number into the logo, with the spring. Then stillness.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, D } from '../theme';
import { arc, enter, lerp, spring } from '../anim';
import { Logo, Paper } from '../ui';
import { RESULT_DOT } from './S7Result';

const SIZE = 230;
const LOGO_TOP = 300;
// The logo is centred; its dot sits at the logo's left end (RTL: name first, then the dot).
export const S8Logo: React.FC = () => {
  const f = useCurrentFrame();
  const dotTarget: [number, number] = [651, LOGO_TOP + SIZE * 0.15]; // measured from a still of the logo at this size
  const t = lerp(f, 0, 22, 0, 1, (x) => x * x * (3 - 2 * x));
  const p = arc(t, RESULT_DOT, dotTarget, 120);
  const r = f < 22 ? 24 - 7 * t : (SIZE * 0.15) * spring(f, 20, 0.75, 1, 15);
  return (
    <Paper>
      <div style={{ position: 'absolute', left: 0, right: 0, top: LOGO_TOP - SIZE * 0.02, display: 'flex', justifyContent: 'center', ...enter(f, 4, D.slow) }}>
        <Logo size={SIZE} dotOpacity={0} />
      </div>
      <div style={{ position: 'absolute', left: (f < 22 ? p[0] : dotTarget[0]) - r, top: (f < 22 ? p[1] : dotTarget[1]) - r, width: r * 2, height: r * 2, borderRadius: '50%', background: C.amber }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontSize: 78, fontWeight: 700, ...enter(f, 30, D.slow) }}>نعرف بالمشكلة قبلك</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', gap: 40, fontSize: 30, fontWeight: 600, color: C.ink3, ...enter(f, 40, D.normal) }}>
        <span style={{ direction: 'ltr' }}>qablak-demo.vercel.app</span><span style={{ direction: 'ltr' }}>Telethon 2026</span>
      </div>
    </Paper>
  );
};
