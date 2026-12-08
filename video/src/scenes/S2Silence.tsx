// 2 · السكوت — the time moves into Khaled's lock screen; his speed falls from 72 to 7; three seconds of nothing.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, D, ar } from '../theme';
import { enter, grow, lerp, move } from '../anim';
import { IOS_CLOCK, Paper, Phone, PHONE_CLOCK_Y, PHONE_CLOCK_SIZE, Words } from '../ui';
import { BigClock, CLOCK_POS } from './S1Clock';

export const PHONE = { x: 1150, y: 50, scale: 0.9 }; // top-left of the phone (430×932 at scale 1)
const PHONE_CLOCK = { x: PHONE.x + 215 * PHONE.scale, y: PHONE.y + PHONE_CLOCK_Y * PHONE.scale, size: PHONE_CLOCK_SIZE * PHONE.scale };

export const Speed: React.FC<{ v: number; red: number; style?: React.CSSProperties }> = ({ v, red, style }) => (
  <div style={{ position: 'absolute', ...style }}>
    <div style={{ fontSize: 34, fontWeight: 600, color: C.ink3 }}>سرعة الإنترنت عند خالد</div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 24 }}>
      <span style={{ fontSize: 260, fontWeight: 300, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums', color: red > 0.5 ? C.red : C.ink }}>{ar(Math.round(v))}</span>
      <span style={{ fontSize: 54, fontWeight: 600, color: red > 0.5 ? C.red : C.ink2 }}>ميجا</span>
    </div>
  </div>
);

export const S2Silence: React.FC = () => {
  const f = useCurrentFrame();
  // 0–30: the big time travels into the phone (on-screen curve).
  const t = move(f, 0, 30, 0, 1);
  const cx = CLOCK_POS.x + (PHONE_CLOCK.x - CLOCK_POS.x) * t;
  const cy = CLOCK_POS.y + (PHONE_CLOCK.y - CLOCK_POS.y) * t;
  const size = CLOCK_POS.size + (PHONE_CLOCK.size - CLOCK_POS.size) * t;
  // 34–62: the speed falls fast, then settles. From 62 to 150 nothing moves at all.
  const v = lerp(f, 34, 62, 72, 7);
  const red = lerp(f, 46, 56, 0, 1);
  return (
    <Paper>
      <Phone time="08:02" signal={C.red} clock={<span style={{ opacity: lerp(f, 20, 30, 0, 1) }}><BigClock style={IOS_CLOCK} /></span>} style={{ left: PHONE.x, top: PHONE.y, transformOrigin: '0 0', ...grow(f, 4, D.slow), scale: PHONE.scale * grow(f, 4, D.slow).scale }}>
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,.55)', fontSize: 15, opacity: lerp(f, 40, 54, 0, 1) }}>ما فيه إشعارات</div>
      </Phone>
      {f < 30 && (
        <div style={{ position: 'absolute', left: cx, top: cy, translate: '-50% -50%', fontSize: size, color: t > 0.6 ? C.phoneInk : C.ink, opacity: 1 - lerp(f, 22, 30, 0, 1) }}>
          <BigClock />
        </div>
      )}
      <Speed v={v} red={red} style={{ right: 1920 - 960, left: 180, top: 250, ...enter(f, 22, D.normal, 140) }} />
      <div style={{ position: 'absolute', left: 150, width: 800, top: 300 }}>
        <Words at={150} gap={2} text="حتى ٩٩٫٦٪ من اللي يتركون شركتهم ما اشتكوا من الشبكة"
          style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.35 }}
          wordStyle={(w) => (w.includes('٪') ? { color: C.amberText } : undefined)} />
        <div style={{ marginTop: 34, fontSize: 30, fontWeight: 600, color: C.ink3, ...enter(f, 178, D.normal) }}>HKT و Lynx Analytics</div>
      </div>
    </Paper>
  );
};
