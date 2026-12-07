// 1 · ٨:٠٢ — empty paper, one big time. The signal dot over it fades from amber to red.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Audio } from '@remotion/media';
import { staticFile } from 'remotion';
import { C, D } from '../theme';
import { enter, lerp } from '../anim';
import { Paper } from '../ui';

export const CLOCK_POS = { x: 960, y: 500, size: 380 };

export const BigClock: React.FC<{ min?: string; colon?: number; style?: React.CSSProperties }> = ({ min = '٠٢', colon = 1, style }) => (
  <div style={{ direction: 'ltr', display: 'flex', alignItems: 'baseline', fontWeight: 300, fontVariantNumeric: 'tabular-nums', lineHeight: 1, ...style }}>
    <span>٨</span><span style={{ opacity: colon, margin: '0 0.04em' }}>:</span><span>{min}</span>
  </div>
);

export const S1Clock: React.FC = () => {
  const f = useCurrentFrame();
  // The colon beats once a second (linear, the only linear motion besides the digits rolling).
  const beat = 0.35 + 0.65 * Math.abs(((f % 30) / 15) - 1);
  const dot = lerp(f, 70, 110, 0, 1);
  return (
    <Paper>
      <Audio src={staticFile('sfx/time-clock.wav')} volume={0.35} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', ...enter(f, 18, D.fast) }}>
        <span style={{ width: 34, height: 34, borderRadius: '50%', background: dot < 0.5 ? C.amber : C.red, opacity: 1, boxShadow: `0 0 0 ${10 * dot}px rgba(200,53,42,${0.12 * dot})`, filter: `saturate(${1 - Math.abs(dot - 0.5)})` }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: CLOCK_POS.y - CLOCK_POS.size / 2, display: 'flex', justifyContent: 'center', fontSize: CLOCK_POS.size, color: C.ink, ...enter(f, 6, D.slow) }}>
        <BigClock colon={f > 30 ? beat : 1} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', fontSize: 46, fontWeight: 600, color: C.ink2, ...enter(f, 22, D.normal) }}>المركز المالي، الرياض</div>
    </Paper>
  );
};
