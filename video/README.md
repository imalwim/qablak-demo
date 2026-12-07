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

**الفويس أوفر:** إذا انضافت ملفات `public/vo/01.mp3`..`08.mp3`، أضفها بـ `<Audio>` من `@remotion/media` داخل `Series.Sequence` لكل مشهد في `src/Qablak.tsx`، واضبط `SCENES` في `theme.ts` على أطوالها (المجموع ≤ 1800).
