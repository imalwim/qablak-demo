import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT } from './theme';

// Paper ground: beige with a soft centre falloff, faint fibre routes drifting very slowly (the background layer).
export const Paper: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const drift = (f * 0.15) % 240;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(70% 70% at 50% 50%, ${C.paper2} 0%, ${C.paper} 100%)`, direction: 'rtl', fontFamily: FONT, color: C.ink }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 0.55 }}>
        {[[-200, 160], [300, 760], [900, 980], [1400, 90], [700, 420]].map(([x, y], i) => {
          const dx = drift * (i % 2 ? -1 : 1);
          return <path key={i} d={`M${x + dx} ${y} l240 0 l120 -208 l300 0 l120 208 l420 0`} fill="none" stroke="rgba(31,27,22,.07)" strokeWidth={1.2} />;
        })}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

// Paper grain over everything, 3.5%. Seed steps every 3 frames so it lives without flickering.
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 3) % 7;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.035, mixBlendMode: 'multiply' }}>
      <svg width={1920} height={1080}>
        <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={1920} height={1080} filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

// The logo: the name in 800 and the amber dot. dotOpacity lets the dot leave and come back.
export const Logo: React.FC<{ size: number; dotOpacity?: number; style?: React.CSSProperties; dotRef?: (el: HTMLSpanElement | null) => void }> = ({ size, dotOpacity = 1, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'flex-start', gap: size * 0.12, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: 0, ...style }}>
    <span>قبلك</span>
    <span style={{ width: size * 0.3, height: size * 0.3, borderRadius: '50%', background: C.amber, marginTop: size * 0.02, opacity: dotOpacity }} />
  </div>
);

// Signal bars + 5G, as on the site's lock screen.
const Status: React.FC<{ time: string; dot: string }> = ({ time, dot }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '26px 38px 0', direction: 'ltr', color: C.phoneInk, fontSize: 21, fontWeight: 600 }}>
    <span>{time}</span>
    <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
      <span style={{ width: 13, height: 13, borderRadius: '50%', background: dot }} />
      <span>5G</span>
      <span style={{ display: 'flex', gap: 3, alignItems: 'flex-end' }}>{[7, 10, 13, 16].map((h, i) => <i key={i} style={{ width: 4, height: h, borderRadius: 1, background: i < 1 ? C.phoneInk : 'rgba(242,242,240,.3)' }} />)}</span>
      <span style={{ width: 30, height: 14, borderRadius: 4, border: '1.5px solid rgba(242,242,240,.6)', padding: 1.5 }}><i style={{ display: 'block', width: '70%', height: '100%', borderRadius: 2, background: C.phoneInk }} /></span>
    </span>
  </div>
);

// Khaled's phone: dark object with a warm brown shadow. 430×900 at scale 1.
export const Phone: React.FC<{ clock: React.ReactNode; time: string; day?: string; signal?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ clock, time, day = 'الاثنين', signal = C.amber, children, style }) => (
  <div style={{ position: 'absolute', width: 430, height: 900, borderRadius: 64, padding: 12, background: C.bezel, boxShadow: `0 0 0 1px ${C.line2}, 0 40px 100px ${C.shadow}`, ...style }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 53, overflow: 'hidden', background: `linear-gradient(180deg, ${C.screenTop}, ${C.screenBottom})`, direction: 'rtl', fontFamily: FONT }}>
      <div style={{ position: 'absolute', top: 16, left: '50%', translate: '-50% 0', width: 120, height: 34, borderRadius: 20, background: '#000' }} />
      <Status time={time} dot={signal} />
      <div style={{ textAlign: 'center', marginTop: 34, color: C.phoneInk2, fontSize: 24 }}>{day}</div>
      <div style={{ textAlign: 'center', color: C.phoneInk, fontSize: 120, fontWeight: 300, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{clock}</div>
      <div style={{ position: 'absolute', insetInline: 18, top: 330 }}>{children}</div>
      <div style={{ position: 'absolute', bottom: 14, left: '50%', translate: '-50% 0', width: 140, height: 5, borderRadius: 4, background: 'rgba(255,255,255,.8)' }} />
    </div>
  </div>
);

// The operator's notification card, same shape as the site's .note.
export const Note: React.FC<{ body: string; style?: React.CSSProperties }> = ({ body, style }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', gap: '6px 16px', padding: '20px 22px', borderRadius: 30, background: C.note, color: '#111', ...style }}>
    <div style={{ gridRow: 'span 2', width: 58, height: 58, borderRadius: 16, background: C.paper, display: 'grid', placeItems: 'center' }}>
      <span style={{ width: 20, height: 20, borderRadius: '50%', background: C.amber }} />
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 21, color: '#555' }}><b style={{ color: '#222', fontWeight: 600 }}>سما للاتصالات</b><span>الحين</span></div>
    <div style={{ fontSize: 26, lineHeight: 1.55, fontWeight: 400 }}>{body}</div>
  </div>
);

// Word-by-word entry (Arabic is never split into letters).
export const Words: React.FC<{ text: string; at: number; gap?: number; style?: React.CSSProperties; wordStyle?: (w: string, i: number) => React.CSSProperties | undefined }> = ({ text, at, gap = 3, style, wordStyle }) => {
  const f = useCurrentFrame();
  return (
    <div style={style}>
      {text.split(' ').map((w, i) => {
        const t = at + i * gap;
        const p = Math.max(0, Math.min(1, (f - t) / 8));
        const e = 1 - Math.pow(1 - p, 3);
        return <span key={i} style={{ display: 'inline-block', opacity: e, translate: `0px ${(1 - e) * 14}px`, marginInlineEnd: '0.28em', ...(wordStyle ? wordStyle(w, i) : {}) }}>{w}</span>;
      })}
    </div>
  );
};
