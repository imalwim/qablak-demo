// 5 · الرسالة — the phone is the hero, the map dims to 45%. One notification drops in. Then: «ما اتصل.»
import React from 'react';
import { useCurrentFrame, staticFile, Sequence } from 'remotion';
import { Audio } from '@remotion/media';
import { C, D, ar } from '../theme';
import { enter, grow, lerp, spring } from '../anim';
import { IOS_CLOCK, Note, Paper, Phone } from '../ui';
import { RiyadhMap } from '../map';
import { CAM } from './S3Data';
import { BigClock } from './S1Clock';
import { PHONE, Speed } from './S2Silence';

export const LAND = 34; // the notification touches the screen on this frame
export const CUT = 168; // hard cut to «ما اتصل.»

export const S5Message: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= CUT) {
    // Straight cut, then stillness.
    return (
      <Paper>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', paddingBottom: 60 }}>
          <div style={{ fontSize: 230, fontWeight: 700, display: 'flex', alignItems: 'baseline' }}>
            <span>ما اتصل</span>
            <span style={{ width: 46, height: 46, borderRadius: '50%', background: C.amber, marginInlineStart: 18 }} />
          </div>
        </div>
      </Paper>
    );
  }
  const drop = spring(f, LAND - 14, 120, 0, 15); // iOS: it rises into the lock screen from below
  const shake = f >= LAND && f < LAND + 10 ? Math.sin((f - LAND) * 2.2) * (1 - (f - LAND) / 10) * 1.2 : 0;
  const v = lerp(f, 64, 104, 7, 72);
  return (
    <Paper>
      <Sequence from={LAND - 2} durationInFrames={30} layout="none"><Audio src={staticFile('sfx/notification-message-in-soft.wav')} volume={0.8} /></Sequence>
      <Sequence from={LAND} durationInFrames={14} layout="none"><Audio src={staticFile('sfx/phone-vibrate-hand.wav')} volume={0.35} /></Sequence>
      <RiyadhMap cam={CAM} roads={1} towers={1} khaledRed={0} peers={1} opacity={lerp(f, 0, D.normal, 1, 0.45)} />
      <Phone time="08:09" signal={C.amber} clock={<BigClock min="٠٩" style={IOS_CLOCK} />} style={{ left: PHONE.x, top: PHONE.y, transformOrigin: '50% 50%', rotate: `${shake}deg`, ...grow(f, 2, D.normal), scale: PHONE.scale * grow(f, 2, D.normal).scale }}>
        {f >= LAND - 14 && <Note body="لاحظنا إن سرعة الإنترنت عندك نزلت. صلّحناه وأضفنا لك ٥ جيجا." style={{ translate: `0px ${drop}px`, opacity: lerp(f, LAND - 14, LAND - 6, 0, 1) }} />}
      </Phone>
      <div style={{ position: 'absolute', left: 150, top: 250, width: 820, height: 420, borderRadius: 24, background: 'rgba(243,238,228,.86)', ...enter(f, 50, D.normal) }} />
      <Speed v={v} red={v < 20 ? 1 : 0} style={{ left: 200, top: 300, ...enter(f, 50, D.normal) }} />
      <div style={{ position: 'absolute', left: 200, top: 600, fontSize: 40, fontWeight: 600, color: C.amberText, ...enter(f, 104, D.fast) }}>{ar(8)}:{ar('09')} · رجعت طبيعية</div>
    </Paper>
  );
};
