# قبلك — مقطع الدقيقة (Remotion)

«المكالمة اللي ما صارت»: 60 ثانية، 1920×1080، 30 فريم. المواصفات في `handoff/docs/VIDEO-SPEC.md` (خارج المستودع) وهوية `DESIGN.md`.

```bash
npm i
npx remotion studio                                   # معاينة
npx remotion render Qablak60 out/qablak-60s.mp4       # تصدير
```

- `remotion.config.ts` يستخدم Chrome المثبّت على الجهاز، لأن الـheadless shell اللي ينزل مع Remotion يطيح على هالماك (Target closed).
- `src/theme.ts` كل الثوابت: الألوان، المنحنيين، النابض، المدد، أطوال المشاهد الثمانية.
- `src/scenes/S1..S8` مشهد لكل ملف، ومسجّلة كتركيبات مستقلة تحت مجلد Scenes في الستوديو.
- `src/Captions.tsx` نص الفويس أوفر كترجمة مكتوبة (ما فيه تسجيل صوت للحين).
- `src/data/map.json` الخريطة والأبراج: تنبني من `site/riyadh.js` و`site/sim.js` بـ `node ../tools/video-data.cjs`.
- `public/room.mp4` تسجيل حقيقي لغرفة العمليات: `node ../tools/record-room.mjs http://localhost:8080/#room <dir>` ثم تركيب الفريمات حسب توقيت المشهد 6 (الأرقام في `src/scenes/S6Room.tsx`).
- الأصوات من مكتبة CC0 (`public/sfx`): تكة ساعة للمشهدين 1 و4، ونغمة إشعار في المشهد 5.

**الفويس أوفر:** صوت «Firas / Saudi» من ElevenLabs (نجدي، eleven_v4)، تسجيلة وحدة `public/vo/take-a.mp3` (والاحتياط `take-b.mp3`). الجمل مقصوصة على السكتات إلى `public/vo/line01..13.m4a` بعد loudnorm، وكل جملة تبدأ على فريم ترجمتها في `src/Captions.tsx` (`LINES`، والمكوّن `Voice`).
النسخة اللي قبل الصوت والجوال الجديد محفوظة بالتاق `video-v1`.
