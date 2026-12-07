// The voice-over as one written line at the bottom, all the way through (the hall's sound is not guaranteed).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from './theme';

export const LINES: [number, number, string][] = [
  [28, 142, 'الساعة ثمانية ودقيقتين الصبح. نت خالد صار بطيء.'],
  [176, 292, 'خالد ما اتصل، وما اشتكى. تضايق… وسكت.'],
  [300, 386, 'وأغلب اللي يتركون شركتهم، يسوون مثله.'],
  [396, 536, 'مع إن الشركة عندها البيانات من أول دقيقة.'],
  [548, 650, 'نرجع لثمانية ودقيقتين، بس هالمرة مع قبلك.'],
  [656, 792, 'يقرا بيانات الشبكة، يلقى السبب، ويلقى مية وثلاثة وسبعين عميل بنفس الخلل.'],
  [800, 926, 'يصلّحها، ويعوّضهم.'],
  [936, 1062, 'ثمانية وتسع دقايق، توصل خالد رسالة: لاحظنا، صلّحنا، وعوّضناك.'],
  [1070, 1166, 'هل اتصل خالد؟ لا.'],
  [1176, 1332, 'قبلك سوفتوير يشتغل داخل شركة الاتصالات، فوق أنظمتها.'],
  [1338, 1496, 'البسيط ينفّذه لحاله، والقرار الكبير يوقف عند مدير.'],
  [1506, 1646, 'والنتيجة: شكاوى ما صارت، وعملاء ما راحوا.'],
  [1666, 1796, 'قبلك. نعرف بالمشكلة… قبلك.'],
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
