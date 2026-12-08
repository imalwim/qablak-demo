// 4 · نفس الدقيقة، مع قبلك — the clock rolls back to 8:02, the logo's dot lands on Khaled as the agent,
// four wires draw in, the cause, then 173 others turn amber in a wave from him.
import React from 'react';
import { useCurrentFrame, staticFile, Sequence } from 'remotion';
import { Audio } from '@remotion/media';
import { C, D, ar } from '../theme';
import { arc, enter, lerp, spring } from '../anim';
import { Paper } from '../ui';
import { KH, RiyadhMap, toScreen } from '../map';
import { CAM, Corner, LOGO_DOT, SOURCES, SourceChip } from './S3Data';

export const AGENT_OFF: [number, number] = [34, -30]; // the agent sits just above-right of Khaled's ring

export const Agent: React.FC<{ x: number; y: number; r?: number; ping?: number }> = ({ x, y, r = 17, ping = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, translate: '-50% -50%' }}>
    {ping > 0 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: r * 2, height: r * 2, translate: '-50% -50%', borderRadius: '50%', border: `3px solid ${C.amberLine}`, scale: 1 + ping * 1.6, opacity: 1 - ping }} />}
    <div style={{ width: r * 2, height: r * 2, borderRadius: '50%', background: C.amber, boxShadow: `0 0 0 3px ${C.surface}` }} />
  </div>
);

export const S4WithQablak: React.FC = () => {
  const f = useCurrentFrame();
  const k = toScreen(CAM, [KH[0], KH[1]]);
  // 0–24: the minutes roll back 12 → 02 (linear steps, like a counter).
  const m = Math.round(lerp(f, 2, 26, 12, 2, (x) => x));
  // 26–56: the dot leaves the logo and flies in an arc, landing with the spring.
  const target: [number, number] = [k[0] + AGENT_OFF[0], k[1] + AGENT_OFF[1]];
  const ft = lerp(f, 26, 52, 0, 1, (x) => x * x * (3 - 2 * x));
  const pos = arc(ft, LOGO_DOT, target, 220);
  const land = spring(f, 50, 0.6, 1, 15);
  const r = f < 50 ? 10 + 7 * ft : 17 * land;
  const ping = f > 52 ? lerp(f, 52, 80, 0, 1) : 0;
  // 66–120: four wires from the sources to Khaled, one after another.
  const wires = SOURCES.map((s, i) => lerp(f, 66 + i * 12, 66 + i * 12 + D.normal, 0, 1));
  const fixed = lerp(f, 300, 330, 1, 0);
  return (
    <Paper>
      <Sequence durationInFrames={70} layout="none"><Audio src={staticFile('sfx/time-clock.wav')} volume={0.18} /></Sequence>
      <RiyadhMap cam={CAM} roads={1} towers={1} khaledRed={fixed} peers={lerp(f, 214, 284, 0, 1)} peersShow={lerp(f, 200, 214, 0, 1)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {SOURCES.map((s, i) => {
          const x1 = k[0] + s.dx, y1 = k[1] + s.dy;
          const p = wires[i];
          return <line key={s.k} x1={x1} y1={y1} x2={x1 + (k[0] - x1) * p} y2={y1 + (k[1] - y1) * p} stroke={C.amberLine} strokeWidth={4} strokeLinecap="round" opacity={p > 0 ? 1 : 0} />;
        })}
      </svg>
      {SOURCES.map((s, i) => <SourceChip key={s.k} k={s.k} x={k[0] + s.dx} y={k[1] + s.dy} on={wires[i]} />)}
      <Corner min={ar(String(m).padStart(2, '0'))} dot={f < 26 ? 1 : 0} />
      {f >= 26 && <Agent x={f < 52 ? pos[0] : target[0]} y={f < 52 ? pos[1] : target[1]} r={r} ping={ping} />}

      {/* the right column: cause, then the others, then the fix */}
      <div style={{ position: 'absolute', right: 70, top: 220, width: 720, display: 'grid', gap: 26, padding: 20, borderRadius: 24, background: `rgba(243,238,228,${lerp(f, 130, 144, 0, 0.9)})` }}>
        <div style={{ padding: '26px 30px', borderRadius: 16, background: C.surface, border: `1px solid ${C.line2}`, ...enter(f, 134, D.normal) }}>
          <div style={{ fontSize: 28, fontWeight: 600, color: C.ink3, marginBottom: 6 }}>السبب</div>
          <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>الباقة تجددت ١١:٥٠ م، وإعداد السرعة ما تحدّث</div>
        </div>
        <div style={{ fontSize: 64, fontWeight: 700, ...enter(f, 196, D.normal) }}><span style={{ color: C.amberText }}>+١٧٣</span> بنفس الخلل</div>
        <div style={{ display: 'flex', gap: 18 }}>
          {['تصلّح', '٥ جيجا'].map((w, i) => (
            <span key={w} style={{ padding: '12px 30px', borderRadius: 14, background: 'rgba(255,178,63,.22)', color: C.amberText, fontSize: 52, fontWeight: 700, ...enter(f, 296 + i * 8, D.fast) }}>{w}</span>
          ))}
        </div>
      </div>
    </Paper>
  );
};
