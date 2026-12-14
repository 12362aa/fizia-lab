# تسجيلات صوت الآليات — فيزيا لاب

جُمعت الملفات الأصلية وعولجت في12ديسمبر2026. تعمل محليًا دون تنزيل صوت من مصدر خارجي وقت الاستخدام. يربط `manifest.json` كل ملف بمصدره ورخصته وبصمةSHA256 ومدة المقتطف وقياساته. الأحجام أدناه بالبايت، وقيمPeak/RMS بوحدةdBFS مقاسة بعد فك ترميز النسخة المنشورة، وليست شدة صوت معايرة بالديسيبل الفيزيائي.

## المجموعة الأولى في ١٢ ديسمبر

| ملفات الموقع | المصدر وصاحبه | النسخة التي جرى تنزيلها وحجمها |
|---|---|---|
| `switch-on.mp3`،`switch-off.mp3` | [Dipswitch on off](https://commons.wikimedia.org/wiki/File:Dipswitch_on_off.ogg) — **stephan**،PDSounds87 | [OGG](https://upload.wikimedia.org/wikipedia/commons/0/00/Dipswitch_on_off.ogg)،65,676B؛2.847347s |
| `knob-metal.mp3` | [Metal rotary knob](https://commons.wikimedia.org/wiki/File:Metal_rotary_knob.ogg) — **stephan**،PDSounds172 | [OGG](https://upload.wikimedia.org/wikipedia/commons/2/2e/Metal_rotary_knob.ogg)،319,734B؛11.650612s |
| `metal-place.mp3` | [Putting down thin metal object](https://commons.wikimedia.org/wiki/File:Putting_down_thin_metal_object.ogg) — **stephan**،PDSounds165 | [OGG](https://upload.wikimedia.org/wikipedia/commons/7/74/Putting_down_thin_metal_object.ogg)،33,644B؛1.071020s |
| `slide-tripod.mp3` | [Metal legs guns and gizmos](https://commons.wikimedia.org/wiki/File:Metal_legs_guns_and_gizmos.ogg) — **stephan**،PDSounds529 | [OGG](https://upload.wikimedia.org/wikipedia/commons/2/23/Metal_legs_guns_and_gizmos.ogg)،1,546,745B؛50.494694s |
| `motor-dc.mp3`،`motor-dc-loop.wav` | [motor-noises-small-variable-speed.flac](https://freesound.org/people/DamonHD/sounds/680074/) — **DamonHD** | [HQ MP3 preview](https://cdn.freesound.org/previews/680/680074_12725470-hq.mp3)،1,330,272B؛58.691271s |
| `transformer.mp3`،`transformer-loop.wav` | [power transformer in basement.wav](https://freesound.org/people/itinerantmonk108/sounds/648726/) — **itinerantmonk108** | [HQ MP3 preview](https://cdn.freesound.org/previews/648/648726_2397507-hq.mp3)،253,488B؛10.928833s |

**ملفاتstephan الأربعة: ملكية عامةPublic domain،وليستCC0.** صفحاتWikimedia تتضمن تصريح صاحبها`PD-author` وتصريحPDSounds. نص [PD-pdsounds.org](https://commons.wikimedia.org/wiki/Template:PD-pdsounds.org) يقرر أن أصحاب التسجيلات طرحوها في الملكية العامة، وأن التنزيل والاستعمال التعليمي والفني والتجاري متاح بلا شروط. نقلها إلىCommons المستخدمFæ. نحتفظ بالنسب والروابط هنا للتتبع، ولا ننسب للأصوات رخصةCC لم يحددها المصدر.

**تسجيلَاDamonHD وitinerantmonk108: [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)،[النص القانوني](https://creativecommons.org/publicdomain/zero/1.0/legalcode).** صفحتاFreesound تصرحان بالسماح بالنسخ والتعديل والتوزيع والأداء حتى تجاريًا دون طلب إذن. الملفات المستخدمة مشتقة من **المعاينةHQ العامة الرسمية**، وليست الأصلFLAC/WAV الذي يتطلب تنزيله تسجيل الدخول. [FAQ Freesound](https://freesound.org/help/faq/) يوضح أن المعاينات ترميزاتMP3/OGG للصوت الأصلي؛ لا ضغط ديناميكي إضافي، وقد تظهر آثار الترميز. لا حساب أو مفتاحAPI مطلوب لتشغيل هذه النسخ المحلية.

## هوية الأصوات وحدود استخدامها

- المفتاح تسجيل فتح/غلق مصباح قراءة صغير. الاسمانon/off يميزان مقتطفَي الحدث الأول والثاني، ولا يثبتان من السماع اتجاه المفتاح المدرسي.
- المقبض من فرن معدني؛الوضع تسجيل غطاء صفيح خفيف على طاولة صلبة؛والانزلاق من رجل حامل كاميرا نحاسية تتداخل وتثبت بأجزاء. هذه أصوات آليات فعلية تُستخدم كتقريب لفعل مشابه، وليست تسجيلًا لنفس أجهزةSVG.
- المحرك موصوف من صاحبه بأنه **تسجيل ميداني لمحركDC صغير بسرعات متغيرة،مع بعض الطقطقة والضوضاء**. استخدامه للمحرك التعليمي تقريب لصوت الدوران الميكانيكي، لا تسجيل خاص بالمولد ولا إثباتًا لنوع تياره. سرعة تشغيل العينة ثابتة1؛ لا نستخرج منهاسرعةدوران أوترددًا أوقدرةمعايرة.
- المحول موصوف بأنه **طنين محول قدرة في قبو،مسجل بـiPhone12**؛ ليس نفس المحول المرسوم، ولا نموذجا صوتيا معايرا للفيض أو الحمل. لا يصوّت تسجيله الظواهر الصامتة مثل الفوتونات أو الإلكترونات.
- هذه المذكرة توثق الأصل والترخيص والفحص العددي. لم يستمع مُجهز الملفات إليها؛ قبول الجودة السمعية والتكامل يسجلان بصورة منفصلة.

## القص والمعالجة

في المجموعة الأولى، كل MP3 أحادي22050Hz و48kb/s؛لا ضغط ديناميكي أو إزالة ضوضاء أو مساواةRMS. حد رفع الكسب+3dB،مع خفض ما يلزم لحفظ هامش القمة. أضيف تلاشي خطي للدخول والخروج4ms للأفعال و25ms لمقتطفَي التشغيلMP3. المدى التالي يشير إلى الملف المنزّل المشار إليه أعلاه. قياسمدةMP3 بعد فك الترميز قد يختلف بضعة ميليثوان بسبب الترميز.

| الملف | القص من الأصل s | Gain dB | المدة المنشورة s | الحجمB | Peak / RMS dBFS |
|---|---|---:|---:|---:|---|
| `switch-on.mp3` | 0.060–0.520 | −0.452760 | 0.460 | 3360 | −8.348 / −35.908 |
| `switch-off.mp3` | 1.970–2.470 | −2.662880 | 0.500 | 3674 | −9.107 / −41.063 |
| `knob-metal.mp3` | 0.220–0.740 | −0.687319 | 0.520 | 3674 | −7.422 / −33.863 |
| `metal-place.mp3` | 0.040–0.620 | +3.000000 | 0.580 | 4144 | −8.470 / −30.293 |
| `slide-tripod.mp3` | 2.800–3.600 | +1.465448 | 0.805261 | 5398 | −6.286 / −32.381 |
| `motor-dc.mp3` | 32.000–36.000 | −0.639503 | 4.000 | 24676 | −12.445 / −24.543 |
| `transformer.mp3` | 2.000–6.000 | +3.000000 | 4.000 | 24676 | −19.502 / −29.881 |
| `motor-dc-loop.wav` | 32.000–34.080 →حلقة2s | −0.639503 | 2.000 | 88244 | −12.794 / −24.719 |
| `transformer-loop.wav` | 2.000–4.080 →حلقة2s | +3.000000 | 2.000 | 88244 | −20.106 / −29.901 |

حلقتاWAV بصيغةPCM16 mono22050Hz،مع مزج دائري خطي80ms من النهاية إلى البداية؛`loopStart=0`, `loopEnd=2`. فرق العينتين عند الالتفاف−33.432dBFS للمحرك و−53.284dBFS للمحول؛أقل من مرجع99% لفروق العينات الداخلية−27.518/−42.597dBFS. هذه قرينة عددية على عدم وجود قفزة حدودية كبيرة،وليست إثبات سماع حلقة خالية من النقر. يطبق محرك الصوت غلاف كسب عند بدء التشغيل خلال60ms؛الكتم والخروج والإيقاف `stop` يوقفان المصدر مباشرة،دون تلاشي إيقاف مؤجل. لا تلاشي للصفر كلما تكررت الحلقة.

كل الملفات التسعة فُكت بـffmpeg،والعيناتfinite و|sample|<1. حجم الصوت الإجمالي246,090B؛مجموع الأفعال الخمسة مع حلقتَيWAV المستخدمة للتشغيل196,738B. ملفاMP3المستمران مقتطفان مرجعيان قصيران ولا يلزم تحميلهما أثناء الدرس.

لا يتضمن هذا المجلد تسجيل المحطة الكهرومائية أو أي أصلCC-BY آخر؛جميع الملفات إما ملك عام أوCC0 كما سبق.

## إضافة ١٤ ديسمبر ٢٠٢٦

أُضيف 91 ملفًا من 32 تسجيلًا بترخيص [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). الحجم الإجمالي بعد الإضافة 562,823 بايت مع ملفات المرجع. يبدأ الصوت مغلقًا. يُحمّل المشغل ملفات الآلات المطلوبة فقط. توثق قائمة [manifest.json](manifest.json) صفحات المصادر، روابط معاينات Freesound، بصمات المصدر والمقطع، الكسب والمدد المقاسة.

- للمولد تسجيل مستقل لمولد يدوي. سجل المحرك الصغير للمحرك وحده. سرعة التشغيل ١×. الفرملة أو فتح المفتاح يكتمان الآلة وفق حالة التجربة، وقد يستمر دوران المولد عند فتح دائرة الحمل.
- تضم المجموعة مفاتيح ومقابض وأزرار لجهاز قياس، وأصواتًا لحركة موصل وعدسة ومغناطيس. نستخدم صوت الجسم المقارب لتوضيح فعل ميكانيكي. مثلًا يمثل انزلاق معدن على معدن حركة القضيب، وتمثل نقرة من غالق كاميرا حركة الحاجب. تنويعات الفتح والغلق لنفس الآلة تعبير عن حالة المفتاح، ولا تضمن أن اتجاه ضغطة التسجيل الأصلي يطابق اتجاه الرسم.
- لا صوت للتيار أو الضوء أو الحالات الذرية. لا تمثل شدة التسجيل قياسًا للظاهرة. فُحصت المقاطع بعد فك الترميز حسابيًا. لم يجر استماع بشري لكل مقطع.
- استُخدمت معاينات MP3 عالية الجودة. استُخرجت قناة واحدة بمعدل ٢٢٠٥٠ هرتز، مع مرشح لخفض الترددات تحت ٧٣ هرتز وتعديل مستوى كل مقتطف قبل التصدير. للمقاطع القصيرة دخول ٢ ملّي ثانية وخروج ٢٤ ملّي ثانية وترميز MP3 بمعدل ٦٤ كيلوبت لكل ثانية. حلقة المولد ثانيتان بصيغة WAV مع مزج دائري ١٠٠ ملّي ثانية ونقل نقطة الوصل داخل التسجيل.

| المقتطفات | صفحة التسجيل | صاحب التسجيل |
|---|---|---|
| brass-off, brass-on | [Brass_Switches_and_Levers_Steampunk/Dieslpunk](https://freesound.org/people/SoundsofTheMachine/sounds/797930/) | SoundsofTheMachine |
| steel-off, steel-on | [Steel Switches and Buttons Steampunk/Dieselpunk](https://freesound.org/people/SoundsofTheMachine/sounds/844544/) | SoundsofTheMachine |
| coil-off, coil-on | [Switch On and Off](https://freesound.org/people/Tribunal01/sounds/759792/) | Tribunal01 |
| selector | [Telecaster Selector Switch](https://freesound.org/people/loganzsound/sounds/878281/) | loganzsound |
| meter-off, meter-on | [multimeter button clicks.wav](https://freesound.org/people/apanmax/sounds/516323/) | apanmax |
| ac-on | [Wide Button Switch, On.wav](https://freesound.org/people/LilMati/sounds/345990/) | LilMati |
| ac-off | [Wide Button Switch, Off.wav](https://freesound.org/people/LilMati/sounds/345991/) | LilMati |
| mains-off, mains-on | [FlickingTheSwitch](https://freesound.org/people/JIM46_PLAYER.TXT/sounds/849697/) | JIM46_PLAYER.TXT |
| optic-off, optic-on | [toggle switch 1](https://freesound.org/people/TheTechTinkerer/sounds/795663/) | TheTechTinkerer |
| laser-on | [Button Switch, On.wav](https://freesound.org/people/LilMati/sounds/368745/) | LilMati |
| laser-off | [Button Switch, Off.wav](https://freesound.org/people/LilMati/sounds/368744/) | LilMati |
| bit-off, bit-on | [Small Toggle Switch](https://freesound.org/people/loganzsound/sounds/877305/) | loganzsound |
| contact | [FX-metal tool-click 02-090720.wav](https://freesound.org/people/ra_gun/sounds/81266/) | ra_gun |
| plug | [Metal radio plug](https://freesound.org/people/R2dxu/sounds/797795/) | R2dxu |
| lead | [Wall plug, electric socket](https://freesound.org/people/BigHoly/sounds/455274/) | BigHoly |
| bench-dial | [Large graduated knob rotary control](https://freesound.org/people/Groovy_Studio/sounds/717428/) | Groovy_Studio |
| field-dial, trim | [Radial knob clicks turning dial](https://freesound.org/people/el_boss/sounds/643563/) | el_boss |
| meter-dial | [switch.wav](https://freesound.org/people/samchitto/sounds/693942/) | samchitto |
| tuner | [radio knob](https://freesound.org/people/keatonblack/sounds/731859/) | keatonblack |
| focus | [lens focus.wav](https://freesound.org/people/semccab/sounds/154401/) | semccab |
| rheostat | [010-HVAC-ACSliderPassSeat.wav](https://freesound.org/people/Chippy569/sounds/156176/) | Chippy569 |
| magnet-track | [Metal object sliding on wood surface](https://freesound.org/people/dynamique/sounds/368654/) | dynamique |
| rail | [Best Sliding metal against Pipe.wav](https://freesound.org/people/Smukey9/sounds/415147/) | Smukey9 |
| rotor | [Hand-crank Generator (slow)](https://freesound.org/people/epichero/sounds/155390/) | epichero |
| shutter | [Contarex camera shutter.wav](https://freesound.org/people/Tonik1105/sounds/520684/) | Tonik1105 |
| exposure, shutter | [Camera Shutter (Minolta SRT 201)](https://freesound.org/people/lamendoz57/sounds/877266/) | lamendoz57 |
| exposure | [C220 camera shutter release.wav](https://freesound.org/people/adeluc4/sounds/125318/) | adeluc4 |
| lid-close | [Close_Plastic_Container_Lid](https://freesound.org/people/Mediasaur/sounds/788095/) | Mediasaur |
| lid-open | [Open_Plastic_Container_Lid](https://freesound.org/people/Mediasaur/sounds/788096/) | Mediasaur |
| magnet | [Metal Flap Magnet.flac](https://freesound.org/people/Slivinson/sounds/582620/) | Slivinson |
| core, sample | [metallic_clicks_taps_slides.flac](https://freesound.org/people/TreadheadRad/sounds/527799/) | TreadheadRad |
| generator-loop | [Fast Handcrank Generator.mp3](https://freesound.org/people/epichero/sounds/155391/) | epichero |
