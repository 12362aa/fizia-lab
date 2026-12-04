# خريطة المشروع وتسليم العمل

تحديث 4 ديسمبر 2026. الهدف «فيزيا لاب» مرجع لدفعة 2027، بعمق الكتاب الرسمي ومعمل يتحكم فيه الطالب. قُرئ البرومبت المرفق في شات المشروع `01a23a11-d364-7cb1-950a-e7486232334e`، وآخر تسجيلات العمل فيه. أحمد أجاز إنشاء المستودع والنشر، ويفضّل Brave. تحفظ هذه الخريطة بدل نسخ المحادثات.

## بنية المشروع

- الجذر `D:\الفيزياء الحية`. المحتوى `src/data/chapterN.js`، والحساب `src/physics/chapterN.js`، والرسم `src/simulations/chapterN.js`، والاختبارات `tests/chapterN.test.js`، ومواصفات الكتاب `specs/chapterN.md`. `src/app.js` يربط المسارات ويحمّل المحاكاة.
- `src/data/curriculum.js` يربط 8 فصول و67 درسًا و150 سؤالًا من بنك الدروس. أعداد الدروس 6/10/10/13/6/6/8/8. الحالات `draft` وتفصيلها في `VERIFICATION.md`. تقريرا الأسئلة يوثّقان فحص الأسئلة الـ150 القديمة، وتقريرا المصادر يوثّقان المضاهاة السابقة.
- تجربة أوم في `src/simulations/ohm-bench.js` و`ohm-drawings.js`. تستخدم الحسابات النقية من الفصل الأول. مراجعتا الفصلين الأول والثاني في `src/data/chapter1-revision.js` و`src/data/chapter2-revision.js`. الأوراق الثلاث في `src/data/exam-papers.js`، ورسومها في `src/exam-figures.js`، والتنفيذ في `src/exam-papers.js` ضمن المسار `#exam`.
- منضدة التوصيلات والجسر في `src/simulations/connections-bench.js`، وتجربة جهد العمود ومقاومته الداخلية في `cell-bench.js` في المجلد نفسه. الحساب في `src/physics/chapter1-circuits.js`، ومواصفات المصدر في `specs/chapter1.md`. المساران المحليان `#lesson-chapter-1-4` و`#lesson-chapter-1-5`.
- مناضد الشحنة ومقارنة الأسلاك وكيرتشوف في `src/simulations/charge-bench.js` و`wire-bench.js` و`kirchhoff-bench.js`. جميع دروس الفصل الأول الستة تمر من وحدات تجارب مطوّرة.
- الفصل الثاني يبدأ بمنضدة `straight-wire-bench.js` للبوصلة والمجال حول السلك. الملف الدائري واللولبي في `coil-bench.js` و`coil-drawing.js`. القوة على سلك والسلكان المتوازيان وعزم الملف في `magnetic-force-bench.js` و`magnetic-force-drawing.js`. المسارات من `#lesson-chapter-2-1` إلى `#lesson-chapter-2-6`.
- مناضد الجلفانومتر والأميتر والفولتميتر والأوميتر في `src/simulations/meter-bench.js` و`meter-drawing.js`، من `#lesson-chapter-2-7` إلى `#lesson-chapter-2-10`. نماذج تحميل الدائرة ومعايرة التدريج في `src/physics/chapter2.js`.
- صور كتاب الطالب في `tmp/pdfs` وOCR في `tmp/ocr/physics-book-ocr.txt`، ومواد المضاهاة في `tmp/classical-sources` و`tmp/modern-sources`. `tmp/` وPDF و`node_modules/` مستبعدة من Git والنشر. KaTeX وخط Tajawal محليان في `vendor/`.

## أدلة التنفيذ

- نتائج الفحص الجديد في أول `VERIFICATION.md`. تحقق الواجهة في `tmp/validate-foundations-ui.mjs` و`tmp/validate-straight-wire-ui.mjs`، إضافةً إلى `tmp/validate-circuits-ui.mjs` و`tmp/validate-study-ui.mjs`.
- يحدد جرد الفصل الأول في `specs/chapter1.md` ما بقي من أشكال مسائل إضافية. حالتا حمل العمود وتقريب تيارات كيرتشوف موثقتان في `OPEN_QUESTIONS.md`. تُراجع تجربة المجال في `specs/chapter2.md`.
- فُحصت مناضد الملفين والقوى والعزم والمراجعة والامتحان على Brave عند 1536 و390 بكسل، وفُحص عرض 320 بكسل لصفحات مختارة. أدلة التشغيل في `tmp/validate-coil-ui.mjs` و`tmp/validate-magnetic-force-ui.mjs` و`tmp/validate-chapter2-study-ui.mjs`. تعرض لقطة `tmp/chapter2-ohmmeter-recheck.png` العنوان والتدريج بعد تصحيح تكرار علامة الطرفين.
- مناضد أجهزة القياس فُحصت بالحساب، وشُغلت في Brave في المقاطع والدوائر الخارجية وعلى الهاتف. دليلها `tmp/validate-meter-benches-ui.mjs`، والمصادر والنتائج في `VERIFICATION.md`. [جرد تغطية الفصل الثاني](specs/chapter2-coverage.md) يوضح ما بقي من مشاهد قواعد اليد والبريمة وأشكال القياس الثانوية.

## النشر والاستكمال

- المستودع العام `origin=https://github.com/12362aa/fizia-lab.git`. تم fast-forward محليًا إلى `2ca1878` قبل التعديلات الجديدة. هذا الإصدار منشور، وعمل Pages ناجح في [Actions](https://github.com/12362aa/fizia-lab/actions/runs/47198621902)، وعنوانه [فيزيا لاب](https://12362aa.github.io/fizia-lab/). الاستيراد المؤقت انتهى وأزيل workflow الخاص به، و`pages.yml` يقوم بالنشر المستمر.
- النسخة المطوّرة متاحة في المعاينة المحلية. يستخدم النشر الحالي الدفع إلى `main` ثم سير عمل `pages.yml`. تعطل دفع التعديلات السابق عند مصادقة GitHub من الطرفية.
- الأولوية التالية استكمال رسوم قاعدة فلمنج والبريمة ولوح برادة الملفين في الفصل الثاني، ثم جرد الفصل الثالث وتطوير تجارب الحث من المصدر الرسمي. راجع أيضًا الأشكال الثانوية المذكورة في جردَي الفصلين الأول والثاني. يتبع ذلك الحصر والتجارب والمراجعة والأوراق للفصول 3–8.
- إثبات مواصفة فيزياء 2027 ووجود كتاب مستقل للترم الثاني في `OPEN_QUESTIONS.md` ما زال معلقًا. توقفت آخر جولة للشات الأصلي بسبب حد المحادثة بعد نجاح النشر الأولي. تشغيل الموقع محليًا `npm start` على `http://localhost:4173`.
