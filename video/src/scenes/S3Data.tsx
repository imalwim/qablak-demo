// 3 · البيانات موجودة — out of the phone onto Riyadh. Towers come up from Khaled outward; his is red.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, D } from '../theme';
import { enter, lerp, move } from '../anim';
import { IOS_CLOCK, Logo, Paper, Phone } from '../ui';
import { Cam, KH, RiyadhMap, toScreen } from '../map';
import { BigClock } from './S1Clock';
import { PHONE } from './S2Silence';

export const CAM: Cam = { cx: 15.2, cy: 18.6, w: 33 };
export const SOURCES = [
  { k: 'جلساته', dx: -250, dy: -170 },
  { k: 'برجه', dx: 250, dy: -150 },
  { k: 'باقته', dx: 270, dy: 150 },
  { k: 'الإنذارات', dx: -260, dy: 160 },
];
export const camAt = (t: number): Cam => ({ cx: KH[0] + (CAM.cx - KH[0]) * t, cy: KH[1] + (CAM.cy - KH[1]) * t, w: 3.2 + (CAM.w - 3.2) * t });

export const SourceChip: React.FC<{ k: string; x: number; y: number; style?: React.CSSProperties; on?: number }> = ({ k, x, y, style, on = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, translate: '-50% -50%', padding: '10px 22px', borderRadius: 14, background: C.surface, border: `2px solid ${on > 0.5 ? C.amberLine : C.line2}`, fontSize: 34, fontWeight: 600, color: C.ink, whiteSpace: 'nowrap', ...style }}>{k}</div>
);

// Small clock (top left) and the small logo (top right), shared with scene 4.
export const Corner: React.FC<{ min: string; dot?: number; style?: React.CSSProperties; logoStyle?: React.CSSProperties }> = ({ min, dot = 1, style, logoStyle }) => (
  <>
    <div style={{ position: 'absolute', left: 90, top: 70, fontSize: 84, color: C.ink, ...style }}><BigClock min={min} /></div>
    <div style={{ position: 'absolute', right: 90, top: 70, ...logoStyle }}><Logo size={70} dotOpacity={dot} /></div>
  </>
);
// Where the logo's dot sits on screen (for the flight in scene 4).
export const LOGO_DOT: [number, number] = [1632, 82];

export const S3Data: React.FC = () => {
  const f = useCurrentFrame();
  const t = move(f, 0, D.camera, 0, 1);
  const cam = camAt(t);
  const k = toScreen(CAM, [KH[0], KH[1]]);
  const out = lerp(f, 0, 20, 0, 1);
  return (
    <Paper>
      <RiyadhMap cam={cam} roads={lerp(f, 2, 60, 0.02, 1)} towers={lerp(f, 8, 70, 0, 1)} khaledRed={1} peers={0} />
      {/* the phone falls away as the camera leaves it */}
      <Phone time="08:02" signal={C.red} clock={<BigClock style={IOS_CLOCK} />} style={{ left: PHONE.x, top: PHONE.y, transformOrigin: '0 0', opacity: 1 - out, scale: PHONE.scale * (1 - out * 0.25) }} />
      {SOURCES.map((s, i) => <SourceChip key={s.k} k={s.k} x={k[0] + s.dx} y={k[1] + s.dy} style={enter(f, 68 + i * 3, D.normal)} />)}
      <Corner min="١٢" style={enter(f, 90, D.normal)} logoStyle={enter(f, 96, D.normal)} />
    </Paper>
  );
};
