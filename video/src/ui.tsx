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

// Khaled's iPhone, drawn to iOS's own measurements (393 × 852 pt) like the site's lock screen, and framed like
// iPhone Mirroring: only the screen, its corner radius, a hairline edge and a soft warm shadow. 430 × 932 at scale 1.
export const PT = 430 / 393;
const pt = (n: number) => n * PT;
export const IOS_FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Arabic', system-ui, sans-serif";
const WALLPAPER = 'radial-gradient(90% 50% at 88% 102%, rgba(214,120,58,.62), transparent 70%), radial-gradient(75% 45% at 8% 92%, rgba(150,62,36,.55), transparent 72%), radial-gradient(120% 60% at 50% -8%, #3a2d38 0%, transparent 70%), linear-gradient(180deg, #1c171e 0%, #251a17 52%, #3d2014 100%)';
// The lock-screen clock: SF, semibold, a little translucent.
export const IOS_CLOCK: React.CSSProperties = { fontFamily: IOS_FONT, fontWeight: 600, letterSpacing: '-0.01em', color: 'rgba(255,255,255,.94)' };
// Where the clock's centre sits inside the phone, for the clock that flies in (scene 2).
export const PHONE_CLOCK_Y = pt(140);
export const PHONE_CLOCK_SIZE = pt(96);

const Signal: React.FC<{ weak: boolean }> = ({ weak }) => (
  <svg viewBox="0 0 18 12" style={{ height: pt(12), display: 'block' }}>
    {[[0, 8, 4], [4.8, 5.5, 6.5], [9.6, 3, 9], [14.4, 0.5, 11.5]].map(([x, y, h], i) => <rect key={i} x={x} y={y} width={3.2} height={h} rx={1} fill="#fff" opacity={weak && i ? 0.3 : 1} />)}
  </svg>
);
const Battery: React.FC = () => (
  <svg viewBox="0 0 28 13" style={{ height: pt(13), display: 'block' }}>
    <rect x={0.5} y={0.5} width={24} height={12} rx={3.8} fill="none" stroke="#fff" strokeOpacity={0.38} />
    <rect x={2} y={2} width={17} height={9} rx={2.2} fill="#fff" />
    <path d="M26 4.4v4.2c.8-.3 1.4-1.1 1.4-2.1s-.6-1.8-1.4-2.1z" fill="#fff" fillOpacity={0.4} />
  </svg>
);
const Status: React.FC<{ time: string; weak: boolean }> = ({ time, weak }) => (
  <div style={{ height: pt(54), paddingTop: pt(4), display: 'grid', gridTemplateColumns: `1fr ${pt(126)}px 1fr`, alignItems: 'center', direction: 'ltr', color: '#fff', fontSize: pt(17), fontWeight: 600, letterSpacing: '-0.02em' }}>
    <span style={{ justifySelf: 'center', fontVariantNumeric: 'tabular-nums' }}>{time.replace(/^0/, '')}</span>
    <span style={{ gridColumn: 3, justifySelf: 'center', display: 'flex', alignItems: 'center', gap: pt(5) }}>
      <Signal weak={weak} /><span style={{ fontSize: pt(15), letterSpacing: 0 }}>5G</span><Battery />
    </span>
  </div>
);
const Round: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ width: pt(50), height: pt(50), borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'rgba(0,0,0,.3)', backdropFilter: 'blur(20px) saturate(160%)' }}>
    <svg viewBox="0 0 24 24" style={{ width: '44%', height: '44%', fill: 'none', stroke: '#fff', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }}>{children}</svg>
  </span>
);

export const Phone: React.FC<{ clock: React.ReactNode; time: string; day?: string; signal?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ clock, time, day = 'الاثنين', signal = C.amber, children, style }) => (
  <div style={{ position: 'absolute', width: 430, height: 932, borderRadius: '14% / 6.46%', overflow: 'hidden', background: WALLPAPER, boxShadow: `0 0 0 1.5px rgba(0,0,0,.6), 0 3px 8px rgba(60,46,26,.18), 0 40px 100px ${C.shadow}`, direction: 'rtl', fontFamily: IOS_FONT, color: '#fff', WebkitFontSmoothing: 'antialiased', ...style }}>
    <div style={{ position: 'absolute', zIndex: 2, top: pt(11), left: '50%', translate: '-50% 0', width: pt(126), height: pt(37), borderRadius: 999, background: '#000' }} />
    <Status time={time} weak={signal === C.red} />
    <div style={{ textAlign: 'center', paddingTop: pt(12) }}>
      <div style={{ fontSize: pt(21), fontWeight: 600, color: 'rgba(255,255,255,.8)' }}>{day}</div>
      <div style={{ display: 'flex', justifyContent: 'center', fontSize: pt(96), lineHeight: 1.02 }}>{clock}</div>
    </div>
    {/* notifications arrive at the bottom of the lock screen, just above the two buttons */}
    <div style={{ position: 'absolute', insetInline: pt(8), bottom: pt(98) }}>{children}</div>
    <div style={{ position: 'absolute', insetInline: pt(46), bottom: pt(34), display: 'flex', justifyContent: 'space-between', direction: 'ltr' }}>
      <Round><path d="M8 3.5h8v3.2l-2 3V20.5h-4V9.7l-2-3z" /><path d="M8 6.7h8M12 13v2" /></Round>
      <Round><path d="M4 8.5h3.2L9 6h6l1.8 2.5H20v11H4z" /><circle cx={12} cy={13.5} r={3.3} /></Round>
    </div>
    <div style={{ position: 'absolute', bottom: pt(8), left: '50%', translate: '-50% 0', width: pt(134), height: pt(5), borderRadius: 99, background: '#fff' }} />
  </div>
);

// A lock-screen notification: frosted platter, the operator's app icon, sender, «الآن», body.
export const Note: React.FC<{ body: string; style?: React.CSSProperties }> = ({ body, style }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `${pt(38)}px minmax(0,1fr)`, columnGap: pt(10), alignItems: 'start', padding: `${pt(13)}px ${pt(14)}px`, borderRadius: pt(23), background: 'rgba(255,255,255,.17)', backdropFilter: 'blur(30px) saturate(180%)', boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.12)', color: '#fff', fontSize: pt(15), lineHeight: 1.33, ...style }}>
    <div style={{ gridRow: '1 / span 2', alignSelf: 'center', width: pt(38), height: pt(38), borderRadius: pt(8.6), background: 'linear-gradient(180deg,#2b2620,#0e0c0a)', display: 'grid', placeItems: 'center', boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.16)' }}>
      <span style={{ width: pt(13), height: pt(13), borderRadius: '50%', background: C.amber }} />
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><b style={{ fontWeight: 600 }}>سما للاتصالات</b><span style={{ fontSize: pt(13), color: 'rgba(255,255,255,.6)' }}>الآن</span></div>
    <div>{body}</div>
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
