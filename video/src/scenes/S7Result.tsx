// 7 · النتيجة — one number counting to 35; nothing else moves.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, D, ar } from '../theme';
import { enter, lerp } from '../anim';
import { Paper } from '../ui';

export const RESULT_DOT: [number, number] = [1192, 400]; // where the amber dot sits beside the number (for scene 8)

export const S7Result: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(lerp(f, 8, 62, 0, 35));
  return (
    <Paper>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 140, paddingBottom: 80 }}>
        <div style={{ textAlign: 'center', ...enter(f, 0, D.normal) }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 22 }}>
            <span style={{ fontSize: 330, fontWeight: 700, lineHeight: 1, fontVariantNumeric: 'tabular-nums', minWidth: '1.25em' }}>{ar(n)}</span>
            <span style={{ width: 48, height: 48, marginTop: 40, borderRadius: '50%', background: C.amber, opacity: lerp(f, 60, 68, 0, 1) }} />
          </div>
          <div style={{ fontSize: 62, fontWeight: 700, marginTop: 10 }}>شكوى ما صارت</div>
        </div>
        <div style={{ width: 2, height: 330, background: C.line2, ...enter(f, 10, D.normal) }} />
        <div style={{ textAlign: 'center', ...enter(f, 12, D.normal) }}>
          <div style={{ fontSize: 210, fontWeight: 300, lineHeight: 1 }}>{ar(7)}</div>
          <div style={{ fontSize: 46, fontWeight: 600, color: C.ink2, marginTop: 24 }}>دقايق من الرصد للحل</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', fontSize: 32, fontWeight: 600, color: C.ink3, ...enter(f, 30, D.fast) }}>تقدير · على شبكة محاكاة</div>
    </Paper>
  );
};
