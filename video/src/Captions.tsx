// The voice-over, spoken and written: one line at the bottom too, because the hall's sound is not guaranteed.
import React from 'react';
import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Audio } from '@remotion/media';
import { C } from './theme';

// Each line: [from, to, text, clip]. The clip is that sentence cut from one ElevenLabs take (public/vo/lineNN.m4a,
// voice «Firas / Saudi», Najdi), placed where the caption starts; «to» is where the clip ends.
export const LINES: [number, number, string][] = [
  [6, 158, 'الساعة ثمان ودقيقتين الصبح… والنت عند خالد فجأة صار بطيء.'],
  [172, 294, 'خالد ما اتصل، وما اشتكى. تضايق… وسكت.'],
  [302, 403, 'وأغلب اللي يتركون شركاتهم… يسوون مثله بالضبط.'],
  [410, 505, 'مع إن الشركة عندها البيانات… من أول دقيقة.'],
  [548, 670, 'طيب… نرجع لثمان ودقيقتين. بس هالمرة، مع قبلك.'],
  [676, 859, 'يقرا بيانات الشبكة، يلقى السبب… ويلقى ١٧٣ عميل عندهم نفس الخلل.'],
  [866, 918, 'يصلّحها… ويعوّضهم.'],
  [936, 1093, 'ثمان وتسع دقايق، توصل خالد رسالة: لاحظنا، صلّحنا، وعوّضناك.'],
  [1097, 1146, 'اتصل خالد؟ لا.'],
  [1178, 1299, 'قبلك سوفتوير يشتغل داخل شركة الاتصالات، فوق أنظمتها.'],
  [1336, 1457, 'البسيط ينفّذه لحاله… والقرار الكبير يوقف عند المدير.'],
  [1508, 1615, 'والنتيجة؟ شكاوى ما صارت… وعملاء ما راحوا.'],
  [1668, 1754, 'قبلك. نعرف بالمشكلة… قبلك.'],
];

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const l = LINES.find(([a, b]) => f >= a && f < b);
  if (!l) return null;
  const [a, b, text] = l;
  const o = Math.min(1, (f - a) / 5, (b - f) / 5);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', direction: 'rtl', opacity: o }}>
      <div style={{ padding: '10px 30px', borderRadius: 12, background: 'rgba(243,238,228,.86)', color: C.ink, fontSize: 38, fontWeight: 600, lineHeight: 1.45, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
};

// The spoken voice-over: one clip per line, at the line's frame.
export const Voice: React.FC = () => (
  <>
    {LINES.map(([a, b], i) => (
      <Sequence key={i} from={a} durationInFrames={b - a + 6} layout="none" name={`VO ${i + 1}`}>
        <Audio src={staticFile(`vo/line${String(i + 1).padStart(2, '0')}.m4a`)} volume={1} />
      </Sequence>
    ))}
  </>
);
