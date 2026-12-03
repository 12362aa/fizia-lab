# مضاهاة المصادر العلمية للفصول 5–8

تاريخ القراءة الفعلية: 3 ديسمبر 2026. هذه مراجعة المصادر الخارجية بعد قراءة صور كتاب الوزارة كاملة كما يسجل `modern-audit.md`. ليست اعتمادًا لاختبارات الكود أو الفحص الفعلي للمحاكاة. لم يعدل هذا العمل `VERIFICATION.md` أو Git أو الملفات المشتركة.

## معنى الحالة

- **موثق بمصدرين**: قرئ الدليل المذكور فعلًا في مؤسستين أو ناشرين مستقلين. صفحتان من OpenStax لا تعدان مصدرين مستقلين، وكذلك مذكرتان من MIT.
- **مفتوح جزئيًا**: ثبت جزء من المجموعة، لكن التفصيل المحدد لم يحصل على مصدرين. لا تعمم حالة المجموعة على هذا التفصيل.
- الكتاب حاكم للرموز والتقريبات والنطاق. لا تنقل العلاقات الجامعية الزائدة إلى الموقع لمجرد استخدامها في المضاهاة.
- نسخ القراءة والنصوص المستخرجة في `tmp/modern-sources/`، وصور صفحات PDF المفحوصة في `review/`. هي أدلة محلية مستبعدة من النشر، وليست أصولًا للموقع. ترقيم PDF يبدأ من 1.

## مصفوفة الأدلة

| المجموعة | الدليل الأول المقروء | الدليل الثاني المستقل المقروء | النتيجة والحدود |
|---|---|---|---|
| 5: الجسم الأسود، زيادة الإشعاع وتحرك القمة إلى λ أصغر عند زيادة T ، وλmax∝1/T | OS-BB: التعريف والشكل 6.2 وقانون فين 6.3 | UNL: فقرة Blackbody ومعادلة λmax=(2.89×10⁻³ K·m)/T ومنحنيات 3000/6000/12000K | **موثق بمصدرين**. لا نضيف ثابت فين أو قانون القدرة الكلية أو معادلة بلانك الطيفية إلى المنهج؛ منحنى الموقع نوعي. |
| 5: التكميم E=nhν وطاقة الكم hν=hc/λ | OS-BB: فرضية بلانك؛ OS-C:6.19–6.20 | MIT-Q: ص 1–4 ؛ UT-BB:8.110–8.112 للكم الواحد | **موثق بمصدرين**. n عدد صحيح؛ h في الحسابات تقريب الكتاب، وليس قيمة CODATA الدقيقة. |
| 5: تعجيل الإلكترون من السكون eV=½mv²، ومدفع CRT | UT-E: فقرة أنبوبة الشاشة وعلاقة حفظ الطاقة | OS-V: The Electron-Volt ، شكل 7.13 ، وتعريف 1eV=1.60×10⁻¹⁹J | **موثق بمصدرين**. النموذج غير نسبي؛ مجال عرض الفصل الخامس 0–1000V. الإلكترون يتجه من المهبط نحو المصعد والشاشة في المدفع. |
| 5: عتبة الكهروضوئية ودالة الشغل و KEmax=hν−W وجهد الإيقاف | OS-PE: Einstein’s Photoelectric Equation والتردد الحرج وقياس جهد الإيقاف | MIT-Q: ص 1–2 ، معادلة½mv²=hν−W وشرح أثر الشدة | **موثق بمصدرين**. تحت العتبة لا انبعاث مهما زادت الشدة؛ عند العتبة KEmax=0. الشدة تزيد العدد أو التيار دون طاقة الفوتون. |
| 5: زخم الفوتون p=E/c=h/λ وكتلة السكون | OS-C:6.17–6.22 ، وتعويض m0=0 | MIT-Q: ص 3–4 ، Eγ=pγc وλν=c وانعدام كتلة السكون | **موثق بمصدرين**. كمية الكتاب E/c² تعرض بوصفها كتلة مكافئة للطاقة، ولا تسمى كتلة سكون. |
| 5: قوة الضوء في الامتصاص والانعكاس العمودي الكامل | OS-P:16.34–16.36 ، ضغط I/c و 2I/c مع شرط العمود | MIT-EM: PDF22/ص 21 ، 13.7.1–13.7.5 ، Δp=ΔU/c أو 2ΔU/c | **موثق بمصدرين**. F=E/(cΔt) أو 2E/(cΔt) من تغير الزخم؛ الانعكاس يعكس اتجاهه. لا تعمم النتيجة على السقوط المائل أو الانعكاس الجزئي. |
| 5: كومبتون نوعيًا، زيادةλ ونقص طاقة الفوتون المتشتت | OS-C: فقرة Compton Shift قبل الاشتقاق | MIT-Q: ص 5 ، حفظ الطاقة والحركة واكتساب الإلكترون طاقة حركة | **موثق بمصدرين**. لا تدخل معادلة الإزاحة الزاوية غير المقررة في المحاكاة. |
| 5: موجة دي برولي λ=h/p وتغيرها مع التعجيل | OS-DB: Matter Waves والعلاقة 6.53 والإلكترون المعجل | MIT-Q: ص 6 ؛ UT-E يدعم KE=eV | **موثق بمصدرين**. للجسم البطيء p=mv ؛ لا تمد التقريب غير النسبي بلا حد. |
| 6: En=−13.6/n²eV و hν=ΔE في الامتصاص والانبعاث | OS-B:6.35 و 6.43–6.46 ، ومخطط 6.17 | UT-H: Energy levels ، E=E0/n² و E0=−13.6eV | **موثق بمصدرين**. سهم الانبعاث لأسفل والامتصاص لأعلى؛ تضيق الفواصل وتقترب الطاقات من الصفر مع ارتفاع n. |
| 6: شرط الموجة الموقوفة 2πr=nλ | OS-DB: Standing Electron Waves | HP-B: Angular Momentum Quantization ، وشرط عدد صحيح من الأطوال في المحيط | **موثق بمصدرين**. هذا نموذج بور التعليمي، لا وصف حديث لمسار إلكترون محدد. |
| 6: أسماء المتسلسلات ونهاياتها 1–5 | OS-B: الفقرة بعد 6.32 تسمي Lyman/Balmer/Paschen/Brackett/Pfund | UCD-SER: قسم Other Series يسرد الأسماء والنهايات 1–5 صراحة؛ تمرين Pfund ينتهي إلى n1=5 | **موثق بمصدرين**. قرئ النص الجامعي الثاني فعلًا بعد بحث فهرس LibreTexts ؛ ليس نسخة OpenStax. تصنيف بالمر كلها «مرئي» تقريب مدرسي؛ نهايتها تتجاوز المرئي، فلا تلون كل خطوطها بوصفها مرئية. لا تنقل قانون ريدبرج إلى الموقع من صفحة المقارنة. |
| 6: الطيف الخطي والانبعاث والامتصاص وتعيين العناصر | OS-B: Atomic Spectra ؛ UNL: تمييز خطوط الطيف | HP-H: Hydrogen Spectrum و Measured Hydrogen Spectrum ؛ MIT-H: PDF1–2 | **موثق بمصدرين** للمبدأ. لا يفترض أن كل انتقال داخل نطاق العين. |
| 6: مطياف المنشور ذي الشق والكوليميتر والتلسكوب | PASCO-SP: PDF5/ص 1 يشرح الشق في بؤرة العدسة والحزمة المتوازية والتلسكوب؛ PDF10/ص 6 يشرح استخدام المنشور | AMR-SP: خطوات Performing Real Lab في Procedure تضبط التلسكوب إلى اللانهاية والكوليميتر والشق والمنشور؛ صفحة Theory تثبت اعتماد الانحراف على اللون | **موثق بمصدرين** للمكونات الموجودة في المحتوى الحالي. فحصت صورة PASCO PDF5 بالفعل. لا نستورد أرقام الجهاز أو حساب زاوية المنشور إلى الفصل؛ ولا نسمي انكسار المنشور«حيودًا» رغم صياغة الدليل العامة. يوجد تنبيه منفصل لاتجاه ألوان الرسم أدناه. |
| 6: الأشعة السينية المتصلة من الفرملة والمميزة من ملء فجوة داخلية | OS-X: شكل 30.20 والمميز 30.21 | IAEA: الفصل 5 ، PDF116–118/ص 89–91 ؛ MIT-X: PDF1–3 يؤيد أيضًا | **موثق بمصدرين**. الخطوط تعتمد مادة الهدف، وظهورها يحتاج طاقة كافية لخلق الفجوة. لا يضاف قانون القطع أو ريدبرج أو براج كدرس جديد. |
| 6: التنجستين والحرارة والتصوير باختلاف الامتصاص | OS-X: بعد مثال 30.2 وقسم Medical and Other Diagnostic Uses | IAEA: PDF123/ص 96 ، 5.3.3.1 و PDF116/ص 89 | **موثق بمصدرين** للفكرة. فحص المصدر المنفذ أكد أن UI لا يتضمن مسار ماء تبريد أو ادعاء عنه؛ غياب توثيق المسار التفصيلي ليس فجوة للمحتوى الحالي. |
| 7: الامتصاص والتلقائي والمستحث، وتوافق فوتوني الاستحثاث | OS-L: افتتاحية 8.6 وشكل 8.27 | SFU-L: PDF4 ؛ UT-ST و UT-SP يؤيدان فرق الطاقة واتجاه الانتقال | **موثق بمصدرين**. الفوتون الوارد لا يستهلك في الاستحثاث؛ يخرج فوتونان متفقان. العشوائية في التلقائي لا تعني طاقة عشوائية لفرق مستويات واحد. |
| 7: الضخ والإسكان المعكوس والمستوى شبه المستقر | OS-L: metastable و population inversion | SFU-L: PDF6–8 ، Nupper>Nlower والحالة ذات العمر الأطول | **موثق بمصدرين** للمبدأ. لا يقدم نظام مستويين يضخ بلا قيود، ولا قدرة مطلقة مشتقة من عدد ذرات رسومي. |
| 7: التجويف والوسط الفعال ومرآة الخرج الجزئية | OS-L: شرح مكونات الليزر والمخطط | SFU-L: PDF12 ، الوسط بين مرآتين والمرآة الخلفية شديدة الانعكاس | **موثق بمصدرين** للمبدأ. نسب المرآتين العددية في الكتاب أمثلة خاصة. |
| 7: He–Ne ، إثارة He ونقل الطاقة إلى Ne بالتصادم، والضوء 632.8nm | MIT-L: PDF7/ص 299 ، 7.3.1 | HP-L: Helium-Neon Laser ؛ RP-L يؤيد أيضًا في متن المقال | **موثق بمصدرين**، ومنها جامعتان. لا تنسب الفوتونات الحمراء إلى He. لا نأخذ التاريخ من MIT-L PDF2 لتعارضه مع PDF7. |
| 7: Δφ=2πΔl/λ وفرق الطور عند 0 وλ/2 وλ | OS-W:16.2 و 16.4–16.5 ، k=2π/λ والطور kx−ωt+φ | UT-PH: C.9–C.12 تمثيل موجة جيبية وطورها؛ UT-BB يعرفλ=2π/k | **موثق بمصدرين بصيغة مكافئة**: عند نفس الزمن فرق الطور=kΔl ، فينتج القانون. لا تعرض الجيب المركب أو الجبر الجامعي كموضوع إضافي. UT-I يؤيد اختبار فرق المسار عند الصحيح ونصف الصحيح. |
| 7: الهولوجرافيا تسجل تداخل الجسم والمرجع ومعلومات الطور | OS-HO: شكل 4.28 وإعادة البناء 4.29 | GABOR: PDF3–4/ص 13–14 ، فقد الطور في التصوير العادي ومبدأ reference wave | **موثق بمصدرين**. لم تنقل صور المراجع إلى الموقع؛ الرسم أصلي. |
| 7: ثبات الشدة في تقريب الحزمة المتوازية المهمل الفقد | OS-L: خواص الحزمة وانتشارها الصغير | MIT-EM: PDF18/ص 17 ، مقارنة الموجة المستوية والكروية | **موثق بمصدرين لحدود النموذج**. لا ادعاء أن كل ليزر لا يتباعد أبدًا أو لا يفقد طاقة. |
| 8: الإلكترون والفجوة وتولد الزوج وحركة الفجوة والتطعيم | MIT-SC: PDF11–17 ، الأيونات الثابتة والحوامل | OS-SC: أشكال 9.18–9.21 ؛ HP-SC يؤيد أسماء الشوائب والأغلبية | **موثق بمصدرين**. الفجوة موضع إلكترون غائب، والأيون ثابت. استبعدت جملة خاطئة متأخرة في OS-SC كما يوضح التنبيه أدناه. |
| 8: np=ni² عند نفس T وفي الاتزان؛ تقريب أغلبية الحوامل | MIT-SC: PDF10–11 و 14 و 17–18 | IL-SC: نص قانون فعل الكتلة؛ IL-SOL: PDF4 ، حل التمرين 4 بتطعيم 10¹⁸cm⁻³ و p=21cm⁻³ | **موثق بمصدرين** للقانون والتقريب واتجاه التغير. لا يستعمل تقريب ND≫ni قرب ND=0 أو كتعادل دقيق. فحص حل Illinois المصور جرى فعلًا. |
| 8: n=p+ND⁺ أو p=n+NA⁻ والتعويض بالمانح والمستقبل | الكتاب ص 159 ؛ MIT-SC: PDF13 و 16 يدعمان الحامل والأيون المقابل | لا صيغة تعادل دقيقة ثانية مقروءة حتى الآن | **خارج المحتوى المنفذ حاليًا**: أكد الوكيل الرئيسي إزالة التعويض من الواجهة والأسئلة؛ لا يعد نقصًا في تحقق الموقع. تبقى هذه الملاحظة للمواصفة إن أعيدت الميزة لاحقًا. |
| 8: المنطقة المستنزفة والأيونات والمجال والأمامي والعكسي | OS-D: أشكال 9.23–9.25 ، وصفر التيار الكلي عند الاتزان | MIT-D: PDF1–3 ، الأقطاب واتجاه المرور ونموذج الوصلة | **موثق بمصدرين**. أمامي p+/n− وعكسي p−/n+؛ المجال من أيونات n الموجبة إلى p السالبة. صفر التيار الكلي لا يعني انعدام الحركة المجهرية. |
| 8: الدايود المثالي والتقويم بنصف موجة | MIT-D: PDF2 و 8–9 ، شكل 12 | OS-D: one-way valve والتوصيل في قطبية واحدة | **موثق بمصدرين** لمرور قطبية واحدة؛ تفاصيل الموجة المثالية مباشرة في MIT. لا تستورد حاجز 0.7V أو معادلة شوكلي غير المقررة. |
| 8: IE=IC+IB وα=IC/IE وβ=IC/IB والتحويل بينهما | MIT-BJT: PDF20 و 24 ، روجعت صور المعادلات | OS-D:9.37 ؛ HP-TR: التيار المتناسب؛ ROHM: انقسام تيار الباعث | **موثق بمصدرين** بعد استعمال مقادير التيار كما في الكتاب. MIT يعرف كل التيارات الداخلة بإشارة، لذا−iE=iC+iB. ينتج جبريًاβ=α/(1−α) وα=β/(1+β). |
| 8: الباعث المشترك والتكبير والقطع والتشبع وانخفاض VCE في ON | MIT-BJT: PDF9 ومناطق التشغيل؛ MIT-DIG: PDF9–11 للعاكس | ROHM: Active mode/saturation/cutoff و Common Emitter ؛ HP-TR يؤيد القيود | **موثق بمصدرين**. لا تمد IC=βIB بعد حد الدائرة.0.2V تقريب الكتاب وليست ثابتًا لكل ترانزستور. لا تنسخ وسم IC=0 داخل شكل ON. |
| 8: تركيب npn/pnp ورمز السهم واتجاه التيار | ROHM: النص وصورتا Circuit Symbols و Comparing Structures | HP-TR: صورتا NPN و PNP اللتان فحصتا فعليًا | **موثق بمصدرين**. سهم باعث npn للخارج و pnp للداخل؛ اتجاهات التيار الاصطلاحي عكس حركة الإلكترونات. |
| 8: التناظري والرقمي والتحويل والثنائي | MIT-DIG: PDF1–5 و 17–18 | OS-D: شكل 9.28 والنص الأخير | **موثق بمصدرين** للمبدأ. جهد كل حالة يعتمد التقنية؛ لا يفرض الفصل قيمة جهد محددة 0/1. |
| 8: NOT و AND و OR وجداول الحقيقة وتركيب بوابة ثم NOT | MIT-DIG: PDF19–20 ، فحصت الجداول والرموز بصريًا | PR-LOGIC: تعريف الدوال وشروط 0/1 و Truth Tables | **موثق بمصدرين** لكل صف. لا تدخل XOR أو أسماء بوابات إضافية لمجرد وجودها في المرجع. |

## سجل المصادر والروابط

هذه الروابط ملفات وصفحات قرئت فعليًا في المواضع أعلاه؛ تنزيل ملف كامل لا يعني مراجعة كل صفحاته.

| المعرف | المصدر |
|---|---|
| OS-BB | [OpenStax University Physics3 §6.1](https://openstax.org/books/university-physics-volume-3/pages/6-1-blackbody-radiation) |
| UNL | [University of Nebraska–Lincoln: Spectra/Blackbody](https://astro.unl.edu/naap/blackbody/spectra.html) |
| UT-BB | [UT Austin: Planck Radiation Law](https://farside.ph.utexas.edu/teaching/sm1/Thermalhtml/node103.html) |
| UT-E | [UT Austin: Electron in a cathode-ray tube](https://farside.ph.utexas.edu/teaching/302l/lectures/node38.html) |
| OS-V | [OpenStax University Physics2 §7.2](https://openstax.org/books/university-physics-volume-2/pages/7-2-electric-potential-and-potential-difference) |
| OS-PE | [OpenStax University Physics3 §6.2](https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect) |
| MIT-Q | [MIT8.04: B.Zwiebach ، Lecture3 ، 16Feb2016](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/f928b8dce3d6a218fddda9617c5eb4f2_MIT8_04S16_LecNotes3.pdf) |
| OS-C | [OpenStax University Physics3 §6.3](https://openstax.org/books/university-physics-volume-3/pages/6-3-the-compton-effect) |
| OS-P | [OpenStax University Physics2 §16.4](https://openstax.org/books/university-physics-volume-2/pages/16-4-momentum-and-radiation-pressure) |
| MIT-EM | [MIT8.02T: Chapter13 Electromagnetic Waves](https://ocw.mit.edu/courses/8-02t-electricity-and-magnetism-spring-2005/13e4e0069a9ffca5ae3f909083695c2b_chapte13em_waves.pdf) |
| OS-DB | [OpenStax University Physics3 §6.5](https://openstax.org/books/university-physics-volume-3/pages/6-5-de-broglies-matter-waves) |
| OS-B | [OpenStax University Physics3 §6.4](https://openstax.org/books/university-physics-volume-3/pages/6-4-bohrs-model-of-the-hydrogen-atom) |
| UT-H | [UT Austin: Hydrogen Atom](https://farside.ph.utexas.edu/teaching/qm/Quantum/node44.html) |
| HP-B | [Georgia State HyperPhysics: Bohr and standing waves](http://hyperphysics.phy-astr.gsu.edu/hbase/bohr.html) |
| HP-H | [Georgia State HyperPhysics: Hydrogen energies and spectrum](http://hyperphysics.phy-astr.gsu.edu/hbase/hyde.html) |
| MIT-H | [MIT JuniorLab: Optical Spectroscopy of Hydrogenic Atoms](https://ocw.mit.edu/courses/8-13-14-experimental-physics-i-ii-junior-lab-fall-2016-spring-2017/575d46ea8f34b9957891f5bbae4aa1fe_MIT8_13-14F16-S17exp17.pdf) |
| UCD-SER | [UCD Chem110A (Larsen)/LibreTexts: The Rydberg Formula and the Hydrogen Atomic Spectrum](https://chem.libretexts.org/Courses/University_of_California_Davis/UCD_Chem_110A%3A_Physical_Chemistry__I/UCD_Chem_110A%3A_Physical_Chemistry_I_(Larsen)/Text/01%3A_The_Dawn_of_the_Quantum_Theory/1.05%3A_The_Rydberg_Formula_and_the_Hydrogen_Atomic_Spectrum)، قسم Other Series والتمرين 1.5.1. استخدمت أسماء المجموعات فقط، لا العلاقات الإضافية. |
| OS-X | [OpenStax College Physics2e §30.4](https://openstax.org/books/college-physics-2e/pages/30-4-x-rays-atomic-origins-and-applications) |
| IAEA | [Diagnostic Radiology Physics: Chapter5 ، R.Nowotny ، Medical University of Vienna](https://www-pub.iaea.org/MTCD/Publications/PDF/Pub1564webNew-74666420.pdf) |
| MIT-X | [MIT JuniorLab: X-Ray Physics](https://ocw.mit.edu/courses/8-13-14-experimental-physics-i-ii-junior-lab-fall-2016-spring-2017/117b61a707a6de754e07b60c28b38665_MIT8_13-14F16-S17exp31.pdf) |
| OS-L | [OpenStax University Physics3 §8.6](https://openstax.org/books/university-physics-volume-3/pages/8-6-lasers) |
| SFU-L | [Simon Fraser University: G.Chapman ، Lasers](https://www.sfu.ca/~gchapman/e894/e894l6t.pdf) |
| UT-ST | [UT Austin: Absorption and Stimulated Emission](https://farside.ph.utexas.edu/teaching/qm/Quantum/node84.html) |
| UT-SP | [UT Austin: Spontaneous Emission](https://farside.ph.utexas.edu/teaching/qm/Quantum/node85.html) |
| MIT-L | [MIT6.974: Chapter7 Lasers](https://ocw.mit.edu/courses/6-974-fundamentals-of-photonics-quantum-electronics-spring-2006/18f30fad63a62ef4dd894d3752b55a60_chapter7.pdf) |
| HP-L | [Georgia State HyperPhysics: Gas Lasers](http://hyperphysics.phy-astr.gsu.edu/hbase/optmod/lasgas.html) |
| RP-L | [RP Photonics: Dr.Rüdiger Paschotta ، Helium–neon Lasers](https://www.rp-photonics.com/helium_neon_lasers.html). استخدم متن المقال، لا قسم FAQ المولد. |
| OS-W | [OpenStax University Physics1 §16.2](https://openstax.org/books/university-physics-volume-1/pages/16-2-mathematics-of-waves) |
| UT-PH | [UT Austin: Representation of Waves via Complex Numbers](https://farside.ph.utexas.edu/teaching/sm1/Thermalhtml/node140.html) |
| UT-I | [UT Austin: Young’s Double-Slit Experiment](https://farside.ph.utexas.edu/teaching/302l/lectures/node151.html) |
| OS-HO | [OpenStax University Physics3 §4.7](https://openstax.org/books/university-physics-volume-3/pages/4-7-holography) |
| GABOR | [Dennis Gabor: Nobel Lecture1971 ، Holography](https://www.nobelprize.org/uploads/2018/06/gabor-lecture.pdf) |
| MIT-SC | [MIT6.012 Fall2005: Lecture2 Semiconductor Physics(I)، 13Sep2005](https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/a3212ef06b21f92e092036c5b0bbb285_lecture2annotat.pdf). النسخة المقروءة `tmp/mit-semiconductors.pdf`؛ أكد الوكيل الرئيسي رابطها الأصلي. |
| IL-SC | [University of Illinois: PHYS460 Homework7 Fall2006](https://courses.physics.illinois.edu/phys460/fa2006/hmwk/460-hmwk7.html) |
| IL-SOL | [University of Illinois: حل Homework7](https://courses.physics.illinois.edu/phys460/fa2006/hmwk/sol-460-hmwk7.pdf)، PDF4/السؤال 4. |
| OS-SC | [OpenStax University Physics3 §9.6](https://openstax.org/books/university-physics-volume-3/pages/9-6-semiconductors-and-doping) |
| HP-SC | [Georgia State HyperPhysics: Doped Semiconductors](http://hyperphysics.phy-astr.gsu.edu/hbase/Solids/dope.html) |
| OS-D | [OpenStax University Physics3 §9.7](https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices) |
| MIT-D | [MIT6.071/22.071: Chaniotakis and Cory ، Diodes](https://ocw.mit.edu/courses/6-071j-introduction-to-electronics-signals-and-measurement-spring-2006/9b3b5a9eef65ffb51e8288887a79c2ef_17_diodes1.pdf) |
| MIT-BJT | [MIT6.012 Fall2009: Clif Fonstad ، Lecture7](https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2009/bde60d83e3f4efc09c880c343def3131_MIT6_012F09_lec07.pdf) |
| HP-TR | [Georgia State HyperPhysics: Transistors](http://hyperphysics.phy-astr.gsu.edu/hbase/Solids/trans.html) |
| ROHM | [ROHM: Transistor Fundamentals](https://www.rohm.com/electronics-basics/transistors/tr_what1). مصدر صانع متخصص للرموز والتشغيل؛ لا تستورد مجالات أو قوانين زائدة. |
| MIT-DIG | [MIT6.071/22.071: Introduction to Digital](https://ocw.mit.edu/courses/6-071j-introduction-to-electronics-signals-and-measurement-spring-2006/51c0f7cd6d79415611169e1d927d72f1_25_intro_digital.pdf) |
| PR-LOGIC | [Princeton: Sedgewick/Wayne ، Boolean Logic](https://introcs.cs.princeton.edu/java/71boolean/) |
| RP-S | [RP Photonics: Spectrometers](https://www.rp-photonics.com/spectrometers.html). يثبت التبعثر والكوليميشن عامة، لا كل تفاصيل جهاز الكتاب. |
| PASCO-SP | [PASCO: Student Spectrometer SP-9268A ، Manual012-02135G](https://cdn.pasco.com/product_document/Student-Spectrometer-Manual-SP-9268A.pdf)، PDF5/ص 1 و PDF6/ص 2 و PDF10/ص 6. الرابط مكتشف من صفحة الجهاز الرسمية، والملف قرئ وفحص بصريًا؛ المحاولات السابقة بلا حرف A أو بحرف B فشلت ولا تحسب دليلًا. |
| AMR-SP | [Amrita Vishwa Vidyapeetham: Spectrometer/Refractive Index ، Theory](https://vlab.amrita.edu/?sub=1&brch=281&sim=1513&cnt=1) و[Procedure](https://vlab.amrita.edu/?sub=1&brch=281&sim=1513&cnt=2). استخدمت قسم Performing Real Lab لضبط التلسكوب والكوليميتر والمنشور؛ لا تستخدم نص المعادلة المشوه ترميزه. |
| OS-DISP | [OpenStax University Physics3 §1.5 Dispersion](https://openstax.org/books/university-physics-volume-3/pages/1-5-dispersion)، فقرة Refraction وشكل 1.22: معامل انكسار الأقصر أكبر في الزجاج وانحرافه أكثر. مرجع لفحص الرسم فقط، وليس درسًا عدديًا إضافيًا. |

## اختلافات لا تخفى

1. قورنت الثوابت فعلًا بصفحات NIST: [h](https://physics.nist.gov/cgi-bin/cuu/Value?h)، [me](https://physics.nist.gov/cgi-bin/cuu/Value?me)، [e](https://physics.nist.gov/cgi-bin/cuu/Value?e)، [c](https://physics.nist.gov/cgi-bin/cuu/Value?c). قيمة h الدقيقة 6.62607015×10⁻³⁴J·s تختلف عن 6.625×10⁻³⁴ في الكتاب. لا يغير تقريب الكتاب صامتًا، ولا يوصف بالقيمة الدقيقة. تبقى تقريبات me=9.1×10⁻³¹ و e=1.6×10⁻¹⁹ و c=3×10⁸ متسقة في الحسابات.
2. تحمل OpenStax9.6 جملة متأخرة تسمي إلكترونات p-type حوامل أغلبية، رغم أن تعريف الصفحة السابق ورسمها و MIT يؤكدان الفجوات. لم تستخدم الجملة المخالفة دليلًا، ولم تنقل إلى المحتوى.
3. تخلط MIT-L PDF2 تاريخ أول HeNe بالأحمر 632.8 ، بينما تنص PDF7 على أن الأول كان تحت الحمراء. استخدمت PDF7 للآلية والطول، ولم يعتمد ادعاء تاريخي من ذلك السطر.
4. أرقام HeNe الخاصة بالكتاب (ضغط 0.6mmHg ، انعكاس 99.5%/98%، عمرنحو 10⁻³s ونسبة الخليط) **مفتوحة من ناحية مصدرين مطابقين**. الآلية والطول 632.8nm موثقان؛ اختلاف خواص الأجهزة لا يبرر اختراع مطابقة. لا تستخدم النسبة الملتبسة في اختبار أو نموذج عددي.
5. تبقى تعارضات أمثلة الوزارة بص 116/120 ووسم ON بص 168 واختلاف تقريب E2 كما في `modern-audit.md`. لا تصحح المصادر الخارجية المعطى المطبوع صامتًا.
6. وصلت صفحات HyperPhysics العامة عبر HTTP لأن HTTPS أعاد خطأ مطابقة اسم الشهادة. لم يعطل تحقق الشهادة ولم تدخل بيانات حساسة. محاولات 404/403 ونتائج البحث الفارغة أو المحجوبة لا تحسب مصادر مقروءة.

## ما يلزم قبل ترقية حالة درس

- تحسم الصفوف المفتوحة أو يستبعد التفصيل المعلق من المحتوى المعتمد ويسجل في OPEN_QUESTIONS.
- يثبت الوكيل الرئيسي الروابط والمواضع في VERIFICATION للدروس الفعلية، مع التمييز بين مصدر مقروء ومحاكاة مجربة.
- يطابق المحتوى والأسئلة المنفذة بهذه الحدود؛ توثيق المواصفة لا يثبت أن الواجهة خالية من قيمة أو واقعة إضافية.
- يسجل الفحص الفعلي في Brave وعلى الهاتف والقيم الحدية بناء على المشاهدة. لم أنفذ المتصفح خلال مهمة المضاهاة هذه.

## مراجعة الفجوات مقابل المحتوى المنفذ

مراجعة إضافية بطلب الوكيل الرئيسي، بعد تثبيت رابط MIT-SC. هذه اقتراحات محددة؛ لم أغير ملفات الواجهة أو المحتوى أو Git. انتهت فجوة أسماء المتسلسلات بإضافة UCD-SER ، وفجوة مكونات المطياف بإضافة PASCO-SP و AMR-SP. التعويض والتبريد التفصيلي لا يظهران في المحتوى الحالي، فلا يسجلان مانعين لاعتماد الموقع.

| الموضع وقت المراجعة | الملاحظة | الإجراء المقترح قبل الاعتماد |
|---|---|---|
| `src/data/chapter7.js:9`، تطبيق He–Ne | يذكر 99.5% و 98% وعمر 10⁻³s بوصفها بيانات مثال. لم يكتمل لها مصدران خارجيان مطابقان؛ 632.8nm وآلية الغازين موثقان. | حذف أرقام المرآتين والعمر من الفقرة المعتمدة. صياغة مقترحة: «تتبّع إثارة الهيليوم ونقل الطاقة إلى النيون، ثم خروج الضوء الأحمر 632.8nm. مستويات الرسم تخطيطية». تبقى بيانات الكتاب الأخرى بالأسئلة المفتوحة دون ادعاء اكتمال مقارنتها. |
| `src/data/chapter7.js:8`، تطبيق التجويف | يربط 98% بمثال الكتاب. الرقم صالح كمدخل لنموذج تعليمي، لكن لا ينبغي أن يوحي بمطابقة جهاز حقيقي بمصدرين. | صياغة: «في النموذج اخترنا مرآة افتراضية انعكاسها 98% مع إهمال الامتصاص، فتنفذ 2%». يظل سؤال 98%→2% صحيحًا لأنه معطى وافتراض مصرح، وليس ثابتًا فيزيائيًا. |
| `src/simulations/chapter7.js:16` و`:78` | .98 قيمة ابتدائية لمنزلق الانعكاس، والتجربة تصف المقادير بأنها تمثيلية. | لا يلزم حذف القيمة. يوضح وصف التجربة أن الانعكاسية اختيار للنموذج، وليست مواصفة مقاسة لجهاز He–Ne. |
| `src/simulations/chapter6.js:60`، رسم المطياف | وقت المراجعة: رأس المنشور عند y=70 وقاعدته عند y=155 ، والشعاع الأزرق يخرج إلى y=70 أعلى الأحمر y=115. لزجاج عادي ينحرف الشعاع نحو القاعدة، والأقصر أكثر انحرافًا. الشكل الحالي لا يطابق اتجاه القاعدة. | قلب المنشور لتصبح قاعدته إلى أعلى مع الحفاظ على ترتيب الأشعة، أو جعل الأشعة إلى أسفل مع الأزرق أكثر انحرافًا من الأحمر. التلسكوب يتبع اتجاه الشعاع المرصود. المرجع: OS-DISP وشكل 1.22 ، مع ثبوت مبادئ الانكسار في AMR-SP. أبلغ الوكيل الرئيسي بالملاحظة ليتولى الإصلاح والفحص؛ ليست علامة نجاح بصري. |
| `src/simulations/chapter6.js:66` وما يليه، أنبوبة كولدج | يوضح المصدر الفتيلة والهدف والحزمة، ولا يوجد مسار ماء تبريد أو اختبار له. | لا حذف مطلوب بخصوص التبريد؛ عدم وجود توثيق لمسار مبرد تفصيلي ليس فجوة للمحتوى المنفذ. |
| محتوى الفصل 8 الحالي | أكد الرئيسي إزالة التعويض من الواجهة والأسئلة. | لا يسجل نقص توثيق التعويض مانعًا لاعتماد الموقع. إن أعيد تنفيذه يلزم توثيقه؛ لا ننسب له مراجعة لم تنجز. |


## معالجة ملاحظات التنفيذ — 3 ديسمبر 2026

نفذ الوكيل الرئيسي حذف نسب المرآتين والعمر الخاص من تطبيق He–Ne، وصاغ انعكاس 98% كقيمة افتراضية للنموذج. قُلب المنشور لتصبح قاعدته أعلى، وصار الأزرق أكثر انحرافًا نحوها من الأحمر؛ فُحص الرسم المصحح فعليًا في Brave على سطح المكتب مع حالات الانبعاث والامتصاص والطيف المستمر. الصفوف السابقة تسجل الحالة وقت المضاهاة، وهذه الفقرة تسجل المعالجة اللاحقة؛ بقيت حدود الاعتماد لكل درس في VERIFICATION.md.
