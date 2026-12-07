// 6 · السوفتوير داخل المشغّل — a real recording of the war room (#room), in a plain browser frame.
// The recording (public/room.mp4) is already time-mapped to this scene: case 1, then case 2 to the approval.
import React from 'react';
import { useCurrentFrame, staticFile, Sequence } from 'remotion';
import { Video } from '@remotion/media';
import { C, D } from '../theme';
import { enter, lerp, move } from '../anim';
import { Paper } from '../ui';

const FW = 1280, FH = 720, BAR = 44; // browser frame (video area FW×FH)
const FX = (1920 - FW) / 2, FY = 176;
const K = FW / 1920; // footage px → frame px
const VIDEO_FROM = 10;
const PRESS = 285; // the approve button is pressed (room.mp4 frame 275)
const ZOOM_AT = 228;
// In the footage: the approval box and its «وافق» button (from tools/record-room.mjs meta).
const BOX = { x: 429, y: 751, w: 527, h: 206 };
const BTN = { x: 763, y: 878, w: 173, h: 61 };

export const S6Room: React.FC = () => {
  const f = useCurrentFrame();
  const ZMAX = 1.8;
  const z = move(f, ZOOM_AT, ZOOM_AT + D.camera, 1, ZMAX) * move(f, PRESS + 14, PRESS + 14 + D.camera, 1, 1.3 / ZMAX);
  // Keep the approval box's centre travelling to the frame centre as we zoom (transform-origin 0 0).
  const px = (BOX.x + BOX.w / 2) * K, py = BAR + (BOX.y + BOX.h / 2) * K;
  const u = (z - 1) / (ZMAX - 1);
  const tx0 = px + u * (FW / 2 - px) - px * z , ty0 = py + u * ((FH + BAR) / 2 - py) - py * z;
  // Never show past the edge of the recording.
  const tx = Math.min(0, Math.max(FW - FW * z, tx0)), ty = Math.min(0, Math.max(FH + BAR - (FH + BAR) * z, ty0));
  const auto = f < 170 ? 1 : 0;
  const press = f >= PRESS && f < PRESS + 6;
  const ring = lerp(f, PRESS, PRESS + 18, 0, 1);
  return (
    <Paper>
      {/* two columns over the frame: what runs on its own, and what stops at a manager */}
      <div style={{ position: 'absolute', top: 64, left: 0, right: FX, display: 'flex', justifyContent: 'flex-start', gap: 28, ...enter(f, 14, D.normal) }}>
        <div style={{ padding: '14px 30px', borderRadius: 14, fontSize: 40, fontWeight: 700, background: auto ? 'rgba(255,178,63,.25)' : C.surface, color: auto ? C.amberText : C.ink3, border: `1px solid ${auto ? C.amberLine : C.line2}` }}>ينفّذه لحاله</div>
        <div style={{ padding: '14px 30px', borderRadius: 14, fontSize: 40, fontWeight: 700, background: auto ? C.surface : 'rgba(200,53,42,.1)', color: auto ? C.ink3 : C.red, border: `1px solid ${auto ? C.line2 : 'rgba(200,53,42,.5)'}` }}>يوقف عند مدير</div>
      </div>
      <div style={{ position: 'absolute', left: FX, top: FY, width: FW, height: FH + BAR, borderRadius: 16, overflow: 'hidden', background: C.surface, border: `1px solid ${C.line2}`, opacity: lerp(f, 0, D.slow, 0, 1), translate: `0px ${lerp(f, 0, D.slow, 80, 0)}px`, scale: lerp(f, 0, D.slow, 0.96, 1) }}>
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>
          <div style={{ height: BAR, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px', borderBottom: `1px solid ${C.line}`, direction: 'ltr', background: C.paper2 }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 13, height: 13, borderRadius: '50%', background: C.line2 }} />)}
            <span style={{ marginLeft: 18, padding: '4px 16px', borderRadius: 8, background: C.surface, fontSize: 18, color: C.ink3 }}>qablak-demo.vercel.app/#room</span>
          </div>
          <Sequence from={VIDEO_FROM} layout="none">
            <Video src={staticFile('room.mp4')} muted style={{ position: 'absolute', top: BAR, left: 0, width: FW, height: FH }} />
          </Sequence>
          {f >= PRESS - 4 && f < PRESS + 20 && (
            <div style={{ position: 'absolute', left: BTN.x * K, top: BAR + BTN.y * K, width: BTN.w * K, height: BTN.h * K, borderRadius: 10, boxShadow: `0 0 0 ${3 + ring * 10}px rgba(232,150,28,${0.5 * (1 - ring)})`, background: press ? 'rgba(31,27,22,.12)' : 'transparent', scale: press ? 0.97 : 1 }} />
          )}
        </div>
      </div>
      <div style={{ position: 'absolute', left: FX, top: 84, fontSize: 28, fontWeight: 600, color: C.ink3, ...enter(f, 20, D.normal) }}>عرض على شبكة محاكاة · مشغّل افتراضي</div>
    </Paper>
  );
};
