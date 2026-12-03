# مضاهاة المصادر المستقلة للفصول 1–4

تحديث: 3 ديسمبر 2026. هذا سجل للقراءات الفعلية التي سلّمها الوكيل `classical_sources_finish`، وجرى حفظه بعد مطابقة أسماء ملفات الأدلة المحلية. لا يثبت نجاح الاختبارات الآلية أو الفحص البصري للتطبيق؛ يجمع `VERIFICATION.md` هذه المراحل منفصلة. الكتاب الوزاري هو المرجع الحاكم للمنهج والرموز والاتجاهات؛ المقارنة الخارجية تحقق العلاقة الفيزيائية ولا تضيف موضوعات.

`UP2` تعني University Physics Volume 2، و`CP` تعني College Physics 2e من OpenStax. مواضع MIT وMST أرقام صفحات PDF، لا أرقام الصفحة المطبوعة. المصادر التابعة لـOpenStax تحسب جهة واحدة؛ المصدر المقابل مستقل عنها.

## مصفوفة الأدلة المقروءة

| مجموعة القوانين | المصدر الأول المقروء | المصدر المستقل المقروء | نتيجة المطابقة وحدودها |
|---|---|---|---|
| التيار `I=Q/t` ووحدة الأمبير واتجاه الإلكترونات | OpenStax UP2 §9.1 [O1] | MIT guide06، PDF2–3 [M6] | التيار معدل انتقال الشحنة؛ الاتجاه الاصطلاحي عكس حركة الإلكترونات في الفلز. |
| فرق الجهد `V=W/Q` ووحدة `J/C` | UP2 §7.2 [O2] | MIT guide03، PDF4 [M3] | التعريف والوحدة متطابقان؛ تراعي إشارة فرق الجهد اختيار النقطتين. |
| أوم، `R=ρℓ/A` و`σ=1/ρ` | UP2 §9.3–9.4 [O3,O4] | MIT guide06، PDF5–7 [M6] | متطابقة للمادة والشروط المحددة؛ تثبيت درجة الحرارة لازم للمقارنة. |
| بطارية ذات مقاومة داخلية وجهد الطرفين | UP2 §10.1 [O5] | MIT guide07، PDF4–5 [M7] | `I=ε/(R+r)` و`V=ε−Ir` في حالة تفريغ البطارية. |
| توالي وتوازي المقاومات | UP2 §10.2 [O6] | MIT guide07، PDF5–7 [M7] | الجمع وحفظ التيار والجهد متطابقة. |
| كيرتشوف وإشارات الحلقة والعقدة | UP2 §10.3 [O7] | MIT guide07، PDF7–9 [M7] | الصيغ الجبرية متطابقة عند ثبات مرجع الاتجاه. |
| الفيض `Φ=BA cosθ` ووحدة `Wb=T·m²` | UP2 §13.1 [O8] | MIT guide10، PDF3–4 [M10] | `θ` مع العمود على السطح. |
| مجال السلك المستقيم | CP §22.9 [O9] | MIT guide09، PDF6–7 و34 [M9] | `B=μ₀I/(2πr)`؛ اتجاه دائري وفق قاعدة اليد اليمنى. |
| مجال مركز الملف الدائري | CP §22.9 [O9] | MIT guide09، PDF8–10 [M9] | `B=μ₀NI/(2R)`؛ فُحصت صورة PDF10 لتثبيت المقام. |
| مجال الملف اللولبي | CP §22.9 [O9] | MIT guide09، PDF21–22 و34 [M9] | `B=μ₀NI/ℓ` داخل ملف لولبي طويل. |
| قوة المجال على سلك | CP §22.7 [O10] | MIT guide08، PDF4–5 [M8] | `F=BIℓ sinθ` والاتجاه متسق مع الضرب الاتجاهي. |
| القوة بين سلكين متوازيين | CP §22.10 [O11] | MIT guide09، PDF14 و34 [M9] | المقدار `μ₀I₁I₂ℓ/(2πr)`؛ التياران المتفقان يتجاذبان. |
| عزم الملف وعزمه المغناطيسي | CP §22.8 [O12] | MIT guide08، PDF8–10 [M8] | `τ=NIAB sinθ` و`m=NIA`؛ زاوية العزم مع العمود على مستوى الملف. |
| الجلفانومتر ذو الملف المتحرك | CP §22.8 [O12] | MST lecture13، PDF7–8 [S1] | النابض يوازن العزم؛ الانحراف يتناسب مع تيار الملف. |
| التحويل إلى أميتر وفولتميتر | CP §21.4 [O13] | UOU، PDF8 [U1]؛ MST، PDF9–19 [S1] | مجزئ التيار على التوازي ومضاعف الجهد على التوالي؛ `Rs=IgRg/(I−Ig)` و`Rm=V/Ig−Rg`. |
| الأوميتر التقليدي | UP2 §10.4 [O14] | MST lecture13، PDF20 [S1] | بطارية وجلفانومتر ومقاومة توالي؛ معادلة MST صريحة: `V=I(Rser+RG+Rx)`. CP §21.4 لا يكفي مرجعًا للأوميتر. |
| فاراداي ولنـز | UP2 §13.1–13.2 [O8,O15] | MIT guide10، PDF2–7 [M10]؛ Yale11 إضافي [Y1] | يعاكس التيار المستحث تغير الفيض المسبب له، لا المجال الخارجي دائمًا. |
| القضيب المتحرك | CP §23.3 [O16] | MIT guide10، PDF7–8 [M10] | `emf=Bℓv` للتعامد؛ قطبية الطرف الأعلى موجبة في الوضع المقارن. |
| الحث المتبادل والذاتي والهنري | CP §23.9 [O17] | MIT guide11، PDF3–7 [M11] | `−MΔI/Δt` و`−LΔI/Δt`؛ `H=V·s/A`. |
| هندسة الحث الذاتي للولبي | CP §23.9، معادلة23.40 [O17] | MIT guide11، PDF7، معادلة11.2.6 [M11] | `L=μ₀N²A/ℓ`؛ فُحصت الصورة والأس الصحيح `N²`. استخدام `μ` في الموقع يتبع معطيات الكتاب وتقريبه. |
| التيارات الدوامية | CP §23.4 [O18] | MIT guide10، PDF13–14 [M10] | تسخين ومقاومة حركة؛ الشرائح المعزولة تقللها. لا يستنتج منها الموقع نسبة خفض كمية عامة. |
| المولد الكهربي | CP §23.5 [O19] | MIT guide10، PDF12–13 [M10]؛ Yale11 [Y1] | `emf=NBAω sinωt` مع مرجع زاوية معلن؛ القدرة الميكانيكية تساوي الخرج في المثالي. |
| المبدل والمحرك | CP §22.8 و§23.5 [O12,O19] | MIT guide10، PDF12–13 مع guide08 للعزم [M10,M8] | تحويلان متعاكسان للطاقة؛ المبدل يوحد اتجاه التيار الخارجي في المولد ويعكس تيار ملف المحرك كل نصف دورة. |
| المحول المثالي | CP §23.7 [O20] | MIT guide12، PDF18–19 [M12] | نسب الجهد واللفات والتيارات وحفظ القدرة متطابقة. |
| القيمة الفعالة والتسخين | UP2 §15.4 [O21] | MIT guide12، PDF4–5 [M12] | `Ieff=Imax/√2` و`Pavg=Ieff²R`؛ فُحصت صورة PDF5. لا يثبت هذا الصف وحده آلية الأميتر الحراري الميكانيكية. |
| مبدأ الأميتر الحراري: تسخين السلك وتمدد طوله وقياس التيار به | University of Vermont، صفحة الجهاز وصورة Cenco Catalog F1929/ص206 [T1] | NIST، J. H. Dellinger، High-Frequency Ammeters، PDF2/ص92 وPDF7/ص97 [T2] | قُرئ المصدران فعليًا في3ديسمبر وفُحصت صورة الكتالوج والصفحتين. UVM يثبت التمدد مع التسخين ومعايرة المؤشر بالأمبير؛ NIST يثبت `H=RI²` للتيار الفعال واستخدام تمدد السلك في الأجهزة التجارية. لا يثبتان تحديدًا نفس ترتيب خيط الحرير والبكرة في رسم الكتاب المصري. |
| أطوار R وL وC ومفاعلتاهما | UP2 §15.3 [O22] | MIT guide12، PDF3–9 [M12] | في R فرق الطور صفر؛ تيار L يتأخر90° وتيار C يتقدم90° على جهد العنصر. |
| تجميع المكثفات | UP2 §8.2 [O23] | MIT guide05، PDF10–12 [M5] | جمع السعات بالتوازي وجمع المقلوبات بالتوالي. |
| RLC والمعاوقة والقدرة والرنين | UP2 §15.3–15.5 [O22,O21,O24] | MIT guide12، PDF10–16 [M12] | المعاوقة والطور ومعامل القدرة وشرط الرنين متطابقة. |
| الدائرة المهتزة LC والطاقة | UP2 §14.5 [O25] | MIT guide11، PDF21–23 [M11] | تبادل طاقة محفوظ في النموذج المثالي و`ω₀=1/√LC`. |

## اشتقاقات وحدود مهمة

- من علاقة الأوميتر الموثقة يستنتج جبريًا `I=E/(R₀+Rx)`: عند `Rx=0` يبلغ التيار أقصاه؛ وعند فتح الأطراف يميل إلى الصفر؛ وعند `Rx=R₀` يصبح نصف تيار الصفر. التدريج غير خطي ومعاكس لتدريج التيار. هذه نتائج من العلاقة، وليست اقتباسًا من MST لخطوات المعايرة أو جدول الكتاب المصري.
- MIT guide09، PDF32 يبين أن نفاذية الحديد لا تبقى ثابتة عمومًا. `μ` المعطاة في مسألة وزارية تستخدم في شروط المثال أو التقريب المحدد، ولا تعمم كخاصية ثابتة لكل مجال.
- تجميع مفاعلات الملفات في الموقع مشروط بإهمال الحث المتبادل، كما يصرح الرسم؛ لا يعمم على ملفات مقترنة.
- أغلقت قراءة UVM وNIST المستقلتين مبدأ **الأميتر الحراري بالسلك الساخن**: تيار يسخن سلكًا فيتمدد، وتحول الآلية الميكانيكية التمدد إلى انحراف مؤشر معاير. ما زال التفصيل الخاص **بخيط الحرير الملتف حول بكرة** في الرسم الوزاري يحتاج مضاهاة صريحة إضافية؛ لا تنسب هذا التفصيل إلى المصدرين. تعذر قراءة IOP وHarvard عبرHTTP بسبب الحجب، فلا تُحسب مقتطفات البحث منهما قراءات.

## الروابط

- [O1](https://openstax.org/books/university-physics-volume-2/pages/9-1-electrical-current) — UP2 9.1 Electrical Current.
- [O2](https://openstax.org/books/university-physics-volume-2/pages/7-2-electric-potential-and-potential-difference) — UP2 7.2 Electric Potential and Potential Difference.
- [O3](https://openstax.org/books/university-physics-volume-2/pages/9-3-resistivity-and-resistance) — UP2 9.3 Resistivity and Resistance.
- [O4](https://openstax.org/books/university-physics-volume-2/pages/9-4-ohms-law) — UP2 9.4 Ohm’s Law.
- [O5](https://openstax.org/books/university-physics-volume-2/pages/10-1-electromotive-force) — UP2 10.1 Electromotive Force.
- [O6](https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel) — UP2 10.2 Resistors in Series and Parallel.
- [O7](https://openstax.org/books/university-physics-volume-2/pages/10-3-kirchhoffs-rules) — UP2 10.3 Kirchhoff’s Rules.
- [O8](https://openstax.org/books/university-physics-volume-2/pages/13-1-faradays-law) — UP2 13.1 Faraday’s Law.
- [O9](https://openstax.org/books/college-physics-2e/pages/22-9-magnetic-fields-produced-by-currents-amperes-law) — CP 22.9 Magnetic Fields Produced by Currents.
- [O10](https://openstax.org/books/college-physics-2e/pages/22-7-magnetic-force-on-a-current-carrying-conductor) — CP 22.7 Magnetic Force on a Current-Carrying Conductor.
- [O11](https://openstax.org/books/college-physics-2e/pages/22-10-force-between-parallel-conductors) — CP 22.10 Force between Parallel Conductors.
- [O12](https://openstax.org/books/college-physics-2e/pages/22-8-torque-on-a-current-loop-motors-and-meters) — CP 22.8 Torque on a Current Loop: Motors and Meters.
- [O13](https://openstax.org/books/college-physics-2e/pages/21-4-dc-voltmeters-and-ammeters) — CP 21.4 DC Voltmeters and Ammeters.
- [O14](https://openstax.org/books/university-physics-volume-2/pages/10-4-electrical-measuring-instruments) — UP2 10.4 Electrical Measuring Instruments.
- [O15](https://openstax.org/books/university-physics-volume-2/pages/13-2-lenzs-law) — UP2 13.2 Lenz’s Law.
- [O16](https://openstax.org/books/college-physics-2e/pages/23-3-motional-emf) — CP 23.3 Motional Emf.
- [O17](https://openstax.org/books/college-physics-2e/pages/23-9-inductance) — CP 23.9 Inductance.
- [O18](https://openstax.org/books/college-physics-2e/pages/23-4-eddy-currents-and-magnetic-damping) — CP 23.4 Eddy Currents and Magnetic Damping.
- [O19](https://openstax.org/books/college-physics-2e/pages/23-5-electric-generators) — CP 23.5 Electric Generators.
- [O20](https://openstax.org/books/college-physics-2e/pages/23-7-transformers) — CP 23.7 Transformers.
- [O21](https://openstax.org/books/university-physics-volume-2/pages/15-4-power-in-an-ac-circuit) — UP2 15.4 Power in an AC Circuit.
- [O22](https://openstax.org/books/university-physics-volume-2/pages/15-3-rlc-series-circuits-with-ac) — UP2 15.3 RLC Series Circuits with AC.
- [O23](https://openstax.org/books/university-physics-volume-2/pages/8-2-capacitors-in-series-and-in-parallel) — UP2 8.2 Capacitors in Series and in Parallel.
- [O24](https://openstax.org/books/university-physics-volume-2/pages/15-5-resonance-in-an-ac-circuit) — UP2 15.5 Resonance in an AC Circuit.
- [O25](https://openstax.org/books/university-physics-volume-2/pages/14-5-oscillations-in-an-lc-circuit) — UP2 14.5 Oscillations in an LC Circuit.
- [M3](https://web.mit.edu/8.02t/www/802TEAL3D/visualizations/coursenotes/modules/guide03.pdf) — MIT TEAL guide03.
- [M5](https://web.mit.edu/8.02t/www/802TEAL3D/visualizations/coursenotes/modules/guide05.pdf) — MIT TEAL guide05.
- [M6](https://web.mit.edu/8.02t/www/802TEAL3D/visualizations/coursenotes/modules/guide06.pdf) — MIT TEAL guide06.
- [M7](https://web.mit.edu/8.02t/www/802TEAL3D/visualizations/coursenotes/modules/guide07.pdf) — MIT TEAL guide07.
- [M8](https://web.mit.edu/8.02t/www/802TEAL3D/visualizations/coursenotes/modules/guide08.pdf) — MIT TEAL guide08.
- [M9](https://web.mit.edu/8.02t/www/802TEAL3D/visualizations/coursenotes/modules/guide09.pdf) — MIT TEAL guide09.
- [M10](https://web.mit.edu/8.02t/www/802TEAL3D/visualizations/coursenotes/modules/guide10.pdf) — MIT TEAL guide10.
- [M11](https://web.mit.edu/8.02t/www/802TEAL3D/visualizations/coursenotes/modules/guide11.pdf) — MIT TEAL guide11.
- [M12](https://web.mit.edu/8.02t/www/802TEAL3D/visualizations/coursenotes/modules/guide12.pdf) — MIT TEAL guide12.
- [S1](https://campus.mst.edu/physics/courses/24/lectures/lecture13/lecture13.pdf) — Missouri S&T، Physics24 lecture13.
- [U1](https://uou.ac.in/lecturenotes/science/BSC-17/Galvanometer%20Ammeter%20by%20Dr.%20Gaurav%20Karnatak.pdf) — Uttarakhand Open University، Dr. Gaurav Karnatak.
- [Y1](https://oyc.yale.edu/physics/phys-201/lecture-11) — Yale PHYS201، lecture11.
- [T1](https://www.uvm.edu/~dahammon/museum/hotwireammeter.html) — University of Vermont، Linear Expansion Apparatus / Hot Wire Ammeter؛ [صفحة صورة الكتالوج](https://www.uvm.edu/~dahammon/museum/linearexpansiondescription.html)، Cenco Catalog F1929/ص206. قُرئ النص والصورة؛ يبين الكتالوج مؤشرًا وآلية تكبير ومعايرة بالأمبير للتيارين المستمر والمتردد. لا نأخذ تعميم «كل الترددات» منه كخاصية مطلقة، إذ يبين NIST حدودًا عملية للتردد العالي.
- [T2](https://nvlpubs.nist.gov/nistpubs/bulletin/10/nbsbulletinv10n1p91_A2b.pdf) — NIST / Bulletin of the Bureau of Standards، Vol10، J. H. Dellinger، High-Frequency Ammeters، ص91–166. قُرئت المقدمة/المبدأ فيPDF2/ص92 وPDF7/ص97 وفُحصتا بصريًا؛ `I` في `H=RI²` هي القيمة الفعالة صراحة. قراءة هذه الصفحات لا تعني مراجعة البحث كله أوإضافة أثرالترددالعالي إلى المنهج.

## أدلة محلية

الصفحات النصية المقروءة ومانيفست التنزيل في `tmp/classical-sources/`، ومنها `fetch-manifest.json` و`mit-guideNN.txt` و`mst-lecture13.txt`. الصور المفحوصة المسلمة: `mst-ohmmeter.png` و`mit-circle.png` و`mit-solenoid-L.png` و`mit-rms.png`. أدلة القراءة الجديدة للأميتر الحراري: `uvm-hotwire.txt` و`uvm-hotwire-catalog.jpg`، و`nist-hotwire.pdf/.txt` وصور`nist-hotwire-p2.png` و`nist-hotwire-p7.png`. هذه ملفات بحث مؤقتة لا ترفع ضمن الموقع؛ لا توجد نسخ من المصادر داخل ملفات المحتوى التعليمي.


## نطاق المحتوى بعد المضاهاة

حذف التنفيذ وصف ترتيب خيط الحرير والبكرة من تطبيق الأميتر الحراري ورسمه، واكتفى بالمبدأ المثبت بمصدري T1 وT2: تسخين السلك وتمددُه يحركان مؤشرًا معايرًا. لا يُعرض ترتيب الآلية التفصيلي بوصفه تفصيلًا تمت مقارنته بمصدرين.
