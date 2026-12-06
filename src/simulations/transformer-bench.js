import { transformerBenchReading, transformerEfficiencyExample } from '../physics/transformer-bench.js';
import { compareTransmission } from '../physics/transmission-bench.js';
import { transformerApparatus, transmissionApparatus, paintTransformerApparatus } from './transformer-apparatus.js';

const MODES = [['faraday','تجربة فاراداي'],['lenz','قاعدة لنز'],['mutual','الحث المتبادل'],['self','الحث الذاتي'],['eddy','التيارات الدوامية'],['rod','القضيب المتحرك'],['generator','المولد'],['rms','القيمة الفعالة'],['transformer','المحول والكفاءة'],['motor','المحرك المستمر']];
const DEFAULTS = { voltage: 240, current: 15, primary: 80, secondary: 300, source: 'ac', phase: 0, load: true, inputPower: 250, outputPercent: 80 };
const TRANSMISSION_DEFAULTS = { sendingPowerW: 10000, generatorVoltageV: 220, stepUpRatio: 10, lineResistanceOhm: 1, showFlow: true };
const transmissionFields = [
  ['sendingPowerW','القدرة المرسلة إلى الخط Psend','W',0,20000,1000],
  ['stepUpRatio','نسبة رفع الجهد Ns/Np','مرة',1,100,1],
  ['lineResistanceOhm','المقاومة الكلية لسلكَي الخط R','Ω',0,2,0.1],
];
const fields = [
  ['voltage', 'جهد الابتدائي الفعال Vp', 'V', 0, 240, 10],
  ['current', 'تيار الابتدائي عند توصيل الحمل Ip', 'A', 0, 20, 0.1],
  ['primary', 'لفات الابتدائي Np', 'لفة', 10, 2000, 10],
  ['secondary', 'لفات الثانوي Ns', 'لفة', 10, 2000, 10],
  ['phase', 'طور العرض للفيض والجهد', '°', 0, 360, 15],
];
const fmt = value => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 3 }).format(Object.is(value, -0) ? 0 : value);
const txt = (x, y, value, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${value}</text>`;
const out = (key, label, value, unit = '') => `<div class="tb-reading" data-tb-reading="${key}"><span>${label}</span><strong><bdi>${value}</bdi> <small>${unit}</small></strong></div>`;
const styles = `<style>
.transformer-bench{padding:clamp(12px,3vw,24px);color:var(--ink);background:var(--surface-soft);border:1px solid var(--line);border-radius:18px;min-width:0}.transformer-bench *{box-sizing:border-box}.tb-toolbar,.tb-actions{display:flex;flex-wrap:wrap;align-items:center;gap:9px}.tb-toolbar{justify-content:space-between;margin-bottom:14px}.tb-toolbar h3{margin:0}.tb-mode{display:grid;gap:5px;font-size:13px}.transformer-bench button,.transformer-bench select{font:inherit;min-height:44px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);cursor:pointer}.transformer-bench button:disabled{opacity:.55;cursor:not-allowed}.transformer-bench :is(button,input,select):focus-visible,.tb-stage:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.transformer-bench button[aria-pressed=true]{background:var(--accent-soft);border-color:var(--accent)}.tb-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:10px;margin-block:13px}.tb-field{display:grid;gap:6px;padding:11px;background:var(--surface);border:1px solid var(--line);border-radius:12px;font-size:13px}.tb-field output{color:var(--accent);font-weight:800}.tb-field input{width:100%;min-height:32px;accent-color:var(--accent);direction:ltr}.tb-field select{width:100%}.tb-stage{overflow-x:auto;direction:ltr;overscroll-behavior-inline:contain;border:1px solid var(--line);border-radius:14px;background:#f4f7f9;scrollbar-width:thin}.tb-diagram{width:100%;min-width:900px;max-width:none;height:auto;display:block}.tb-diagram text{font:16px Tahoma,Arial,sans-serif;fill:#233b47}.tb-wire{fill:none;stroke:#3b5360;stroke-width:4;stroke-linejoin:round;stroke-linecap:round}.tb-winding{fill:none;stroke:#bf802b;stroke-width:4}.tb-flux{fill:none;stroke:#2677a5;stroke-width:4}.tb-pan{display:none;margin-block:7px 14px}.tb-pan p{font-size:12px;color:var(--ink-soft);margin:5px 0}.tb-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:9px;margin-block:14px}.tb-reading{padding:11px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}.tb-reading span{display:block;font-size:12px;color:var(--ink-soft)}.tb-reading strong{display:block;margin-top:4px;color:var(--accent);font-size:18px;overflow-wrap:anywhere}.tb-note,.tb-limits{padding:12px 14px;border-radius:12px;background:var(--accent-soft);font-size:13px;line-height:1.8}.tb-limits{background:var(--surface);border:1px solid var(--line)}.tb-practical{margin-top:22px;border-top:1px solid var(--line);padding-top:12px}.tb-loss-list{font-size:13px;line-height:1.8}.tb-records{overflow-x:auto;border:1px solid var(--line);border-radius:12px}.tb-records table{min-width:780px;width:100%;border-collapse:collapse;font-size:12px;background:var(--surface)}.tb-records th,.tb-records td{text-align:center;padding:9px;border-bottom:1px solid var(--line)}.tb-records td bdi{white-space:nowrap}.tb-empty{font-size:13px;padding:12px;color:var(--ink-soft)}.tb-chart{direction:ltr;margin:12px 0;padding:8px;background:var(--surface);border:1px solid var(--line);border-radius:12px;overflow-x:auto}.tb-chart svg{width:100%;min-width:500px;display:block;height:auto;direction:ltr}.tb-chart text{font:15px Tahoma,Arial,sans-serif;fill:var(--ink)}.tb-chart path{stroke:var(--ink-soft);stroke-width:2;fill:none}.tb-chart circle{fill:var(--accent)}.tb-chart .guide{stroke:var(--line);stroke-dasharray:5 5}@media(max-width:950px){.tb-pan{display:block}}@media(prefers-reduced-motion:reduce){.transformer-bench *{scroll-behavior:auto!important}}
</style>`;

function winding(x) {
  return Array.from({ length: 7 }, (_, i) => `<ellipse cx="${x}" cy="${150 + i * 20}" rx="36" ry="10" class="tb-winding"/>`).join('');
}

function drawing(v, r) {
  const flux = r.normalizedFlux;
  const fluxPath = flux === null ? '' : `<path d="${flux >= 0 ? 'M350 105H550V315H350V105' : 'M550 105H350V315H550V105'}" class="tb-flux" opacity="${Math.abs(flux)}" marker-mid="url(#tb-flux-arrow)" data-tb-flux="${Math.sign(flux)}"/>`;
  const plates = Array.from({ length: 5 }, (_, i) => `<rect x="${306 + i * 2}" y="${66 + i * 2}" width="288" height="278" rx="12" fill="none" stroke="#8b9ba4" stroke-width="2"/>`).join('');
  const switchBlade = v.load ? 'M665 150H710' : 'M665 150L700 120';
  return `<svg class="tb-diagram" viewBox="0 0 900 440" role="img" aria-label="محول بقلب صفائحي وملفين؛ مصدر في الابتدائي وحمل مستقل في الثانوي"><title>دائرة المحول المثالي ومصدرها وحملها</title><defs><marker id="tb-flux-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2677a5"/></marker></defs>
    <rect x="310" y="70" width="280" height="270" rx="10" fill="none" stroke="#637b88" stroke-width="40"/>${plates}${fluxPath}
    ${winding(310)}${winding(590)}
    <path d="M274 150H130V180M130 240V270H274M626 150H665M710 150H770V185M770 245V270H626" class="tb-wire"/>
    <path d="${switchBlade}" class="tb-wire"/><circle cx="665" cy="150" r="4" fill="#435360"/><circle cx="710" cy="150" r="4" fill="#435360"/>
    <circle cx="130" cy="210" r="30" fill="#fff" stroke="#435360" stroke-width="3"/>${v.source === 'ac' ? '<path d="M109 210Q120 183 130 210T151 210" class="tb-wire"/>' : '<path d="M113 204H147M119 216H141" class="tb-wire"/>'}
    <path d="M770 185v7l-10 8 20 10-20 10 20 10-10 8v7" class="tb-wire"/>
    ${txt(130, 115, v.source === 'ac' ? 'مصدر متردد' : 'مصدر مستمر مستقر')}${txt(130, 310, `Vp = ${fmt(v.voltage)} V`)}${txt(130, 339, v.source === 'ac' ? `Ip = ${fmt(r.primaryCurrentA)} A` : 'تيار الابتدائي غير محسوب')}
    ${txt(310, 28, `ابتدائي p — Np = ${fmt(v.primary)}`)}${txt(590, 28, `ثانوي s — Ns = ${fmt(v.secondary)}`)}
    ${txt(770, 105, v.load ? 'الحمل موصل' : 'الحمل مفصول')}${txt(770, 310, `Vs = ${fmt(r.secondaryVoltageV)} V`)}${txt(770, 339, `Is = ${fmt(r.secondaryCurrentA)} A`)}
    ${txt(450, 198, v.source === 'dc' ? 'فيض ثابت مفترض' : 'فيض مشترك متناوب')}${txt(450, 227, v.source === 'dc' ? 'لا حث بعد الاستقرار' : `طور العرض ${fmt(v.phase)}°`)}
    ${txt(450, 390, 'القلب صفائح معدنية معزولة — لا اتصال كهربائي بين الملفين')}${txt(450, 419, v.source === 'ac' ? 'القراءات قيم فعالة؛ أسهم الفيض تمثيل نسبي لطور التغير' : 'لا نحسب انتقال الفتح والغلق أو تيار الابتدائي عند تغذية مستمرة')}
  </svg>`;
}

function transformerSymbol(x, y, name, ratio) {
  const coil = (side) => `<path d="M${x+side*25} ${y-50}${Array.from({length:5},()=>`q${-side*22} 10 0 20`).join('')}" class="tr-coil"/>`;
  return `<g data-transformer-symbol="${name}"><path d="M${x-5} ${y-61}v122M${x+5} ${y-61}v122" class="tr-core"/>${coil(-1)}${coil(1)}<path d="M${x-60} ${y-50}H${x-25}M${x-60} ${y+50}H${x-25}M${x+25} ${y-50}H${x+60}M${x+25} ${y+50}H${x+60}" class="tr-wire"/>${txt(x,y-105,name)}${txt(x,y+88,ratio)}</g>`;
}

function transmissionDrawing(state, result) {
  const active = state.showFlow && result.sendingPowerW > 0;
  return `<svg class="tr-diagram${active?' tr-flow-on':''}" viewBox="0 0 1100 430" role="img" aria-label="شبكة تعليمية من مولد ومحول رافع وخط مقاوم ومحول خافض وحمل؛ الفقد في الخط منفصل عن القدرة الواصلة"><defs><marker id="tr-energy-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#217e66"/></marker></defs>
  <path d="M70 165V145H180M70 225V245H180M300 145H445M505 145H780M300 245H780M900 145H1020V165M1020 225V245H900" class="tr-wire"/>
  <circle cx="70" cy="195" r="30" fill="#fff" stroke="#3b5360" stroke-width="3"/><path d="M49 195q10-26 21 0t21 0" class="tr-wire"/>${txt(70,90,'مولد متردد')}${txt(70,305,'220 V')}
  ${transformerSymbol(240,195,'محول رافع',`Ns/Np = ${fmt(result.stepUpRatio)}`)}
  <path d="M445 145h7l7-10 10 20 10-20 10 20 10-20 6 10" class="tr-wire"/>
  ${txt(545,35,'خط نقل ذو مقاومة')}${txt(545,69,`R = ${fmt(result.lineResistanceOhm)} Ω`)}
  ${txt(375,111,`إرسال ${fmt(result.sendingVoltageV)} V`)}${txt(672,111,`استقبال ${fmt(result.receivingVoltageV)} V`)}
  ${txt(545,190,`I = ${fmt(result.lineCurrentA)} A`)}${txt(545,222,`فقد I²R = ${fmt(result.lineLossW)} W`)}
  ${transformerSymbol(840,195,'محول خافض',`Np/Ns = ${fmt(result.stepDownRatio)}`)}
  <path d="M1020 165v7l-10 8 20 10-20 10 20 10-10 8v7" class="tr-wire"/>${txt(1020,90,'حمل أومي مكافئ')}${txt(1020,305,`${fmt(result.loadVoltageV)} V`)}${txt(1020,337,`${fmt(result.deliveredPowerW)} W`)}
  ${active?'<path d="M323 275H742" class="tr-energy" marker-end="url(#tr-energy-tip)"/>':''}
  ${txt(550,375,'المحولان مثاليان؛ تنقص قدرة الاستقبال بمقدار فقد الخط')}${txt(550,409,'أسهم المسار تمثل انتقال الطاقة، ولا تمثل اتجاه التيار المتردد')}
  </svg>`;
}

const transmissionStyles = `<style>
.tr-network{margin-top:24px;padding-top:18px;border-top:1px solid var(--line)}.tr-network h4{margin:0}.tr-stage{overflow-x:auto;direction:ltr;overscroll-behavior-inline:contain;border:1px solid var(--line);border-radius:14px;background:#f4f7f9;scrollbar-width:thin}.tr-stage:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.tr-diagram{display:block;min-width:1100px;width:100%;max-width:none;height:auto}.tr-diagram text{fill:#233b47;font:16px Tahoma,Arial,sans-serif}.tr-wire{fill:none;stroke:#3b5360;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}.tr-coil{fill:none;stroke:#ad762d;stroke-width:3}.tr-core{fill:none;stroke:#5f7682;stroke-width:3}.tr-energy{fill:none;stroke:#217e66;stroke-width:4;stroke-dasharray:12 10}.tr-flow-on .tr-energy{animation:tr-flow 1.5s linear infinite}.tr-pan{margin:8px 0 14px}.tr-pan p{font-size:12px;color:var(--ink-soft)}.tr-compare,.tr-log{overflow-x:auto;direction:ltr;overscroll-behavior-inline:contain;border:1px solid var(--line);border-radius:12px;margin:12px 0}.tr-compare table,.tr-log table{width:100%;min-width:850px;border-collapse:collapse;background:var(--surface);font-size:13px;direction:rtl}.tr-compare th,.tr-compare td,.tr-log th,.tr-log td{text-align:center;padding:9px;border-bottom:1px solid var(--line)}.tr-comparison-note{font-size:13px;line-height:1.8}.tr-balance{padding:12px;background:var(--accent-soft);border-radius:12px}.tr-balance bdi{display:block;direction:ltr;text-align:center;overflow-wrap:anywhere}@keyframes tr-flow{to{stroke-dashoffset:-44}}@media(prefers-reduced-motion:reduce){.tr-flow-on .tr-energy{animation:none}}
</style>`;

export function mountTransformerBench(container) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  const controller = new AbortController();
  let values = { ...DEFAULTS }, records = [], frame = 0, playing = false, last = 0;
  let transmission = { ...TRANSMISSION_DEFAULTS }, transmissionRecords = [];
  let apparatusView=true, apparatusFocus='all', networkView=true, networkFocus='all', knobDrag=null;
  let lastCompact=null;
  const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const reading = () => transformerBenchReading({ primaryVoltageV: values.voltage, primaryCurrentA: values.current, primaryTurns: values.primary, secondaryTurns: values.secondary, source: values.source, loadClosed: values.load, phaseDeg: values.phase });
  const stop = () => { if (frame) cancelAnimationFrame(frame); frame = 0; playing = false; last = 0; };
  const field = ([key, label, unit, min, max, step]) => `<label class="tb-field" for="tb-${key}"><span>${label}</span><output data-tb-output="${key}"></output><input id="tb-${key}" data-tb-control="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${values[key]}"></label>`;
  function networkMarkup() {
    return `${transmissionStyles}<section class="tr-network" aria-label="شبكة نقل القدرة بالجهد العالي"><header class="tb-toolbar"><h4>من المولد إلى الحمل: لماذا نرفع جهد النقل؟</h4><div class="tb-actions"><button type="button" data-tr-action="direct">قارن دون رفع: ×1</button><button type="button" data-tr-action="hundred">اختبر رفع الجهد ×100</button><button type="button" data-tr-action="flow" aria-pressed="true">أخفِ مسار الطاقة</button></div></header><p class="tb-limits">تحافظ محطة الإرسال على القدرة المختارة عند بداية الخط. المولد هنا مصدر متردد مثالي بجهد 220 V؛ يتغير جهد الخط بالمحول الرافع، ويخفضه محول مثالي في الطرف الآخر بنسبة الرفع نفسها. نقارن خطين لهما المقاومة والقدرة المرسلة نفسيهما.</p><div class="tb-controls">${transmissionFields.map(([key,label,unit,min,max,step])=>`<label class="tb-field" for="tr-${key}"><span>${label}</span><output data-tr-output="${key}"></output><input id="tr-${key}" data-tr-control="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${transmission[key]}"></label>`).join('')}</div><div class="ta-view-actions"><button type="button" data-tr-view="apparatus" aria-pressed="true">أجهزة الشبكة</button><button type="button" data-tr-view="schematic" aria-pressed="false">مخطط التحليل</button></div><div class="tr-stage" data-tr-stage role="region" tabindex="0" aria-label="شبكة النقل؛ الجهاز كاملًا أو تكبير الأجزاء"></div><div class="tr-pan"><p>يظهر مسار النقل كاملًا على الهاتف. كبّر الجزء لفحص توصيلاته، ثم ارجع للشبكة كاملة. دائرة المولد ودائرة الخط ودائرة الحمل منفصلة كهربائيًا بالملفين.</p><div class="tb-actions"><button type="button" data-tr-pan="all">الشبكة كاملة</button><button type="button" data-tr-pan="generator">المولد والرافع</button><button type="button" data-tr-pan="line">خط النقل</button><button type="button" data-tr-pan="load">الخافض والحمل</button></div></div><div class="tb-readings" data-tr-readings aria-live="polite"></div><div class="tr-balance" data-tr-balance></div><div class="tr-compare" role="region" tabindex="0" aria-label="مقارنة النقل دون رفع وبالجهد المختار" data-tr-comparison></div><p class="tr-comparison-note" data-tr-comparison-note></p><p class="tb-limits">الشروط: قيم فعالة لمتردد جيبي وحمل أومي، مع إهمال فواقد المحولين وتيار المغنطة ومفاعلة الخط. R هي المقاومة الكلية لسلكَي الذهاب والعودة، مجمعة في رمز مقاومة واحد. يتكيف الحمل المكافئ في كل مقارنة حتى تبقى القدرة المرسلة ثابتة؛ لذلك لا ندعي أنها مقارنة لحمل ثابت المقاومة. بسبب هبوط الجهد في الخط، لا يساوي جهد الحمل 220 V تمامًا عند وجود فقد. النموذج التعليمي ليس شبكة توزيع فعلية، وحدود التحكم مختارة للعرض.</p><header class="tb-toolbar"><h4>دفتر مقارنة النقل</h4><div class="tb-actions"><button type="button" data-tr-action="record">سجّل حالة النقل</button><button type="button" data-tr-action="clear">امسح سجل النقل</button></div></header><div class="tr-log" data-tr-records role="region" tabindex="0" aria-label="دفتر القدرة المرسلة والمفقودة والواصلة"></div><p class="tb-empty">المصدر: كتاب الطالب ص73–75، رمز المحول وشبكة النقل. معادلات الرفع والخفض من نسب المحول المثالي، وفقد الخط من I²R. الأرقام هنا مثال مشتق من هذه العلاقات وليست مواصفات شبكة الكتاب.</p></section>`;
  }
  function build() {
    container.innerHTML = `${styles}<section class="transformer-bench" dir="rtl" aria-label="منضدة المحول الكهربائي"><header class="tb-toolbar"><h3>منضدة المحول والقلب الصفائحي</h3><label class="tb-mode" for="c3-mode">تجربة الفصل<select id="c3-mode">${MODES.map(([id,title])=>`<option value="${id}"${id==='transformer'?' selected':''}>${title}</option>`).join('')}</select></label><div class="tb-actions"><button type="button" data-tb-action="play" aria-pressed="false">شغّل تتابع الطور ببطء</button><button type="button" data-tb-action="step">تقدّم ربع دورة</button><button type="button" data-tb-action="reset">إعادة ضبط</button></div></header><div class="tb-controls">${fields.map(field).join('')}<label class="tb-field" for="tb-source"><span>نوع مصدر الابتدائي</span><select id="tb-source"><option value="ac">متردد جيبي — نموذج مثالي</option><option value="dc">مستمر — بعد استقرار التيار</option></select></label></div><div class="tb-actions"><button type="button" data-tb-action="load" aria-pressed="true">افصل الحمل</button></div><p class="tb-note" data-tb-note></p><div class="ta-view-actions"><button type="button" data-ta-view="apparatus" aria-pressed="true">الجهاز والتوصيلات</button><button type="button" data-ta-view="schematic" aria-pressed="false">مخطط التحليل</button></div><div class="tb-stage" tabindex="0" role="region" aria-label="أجهزة المحول؛ عرض كامل وتكبير للأجزاء" data-tb-stage></div><p class="ta-instant" data-ta-instant></p><p class="ta-direct-help">اسحب مقبض المصدر رأسيًا لضبط الجهد، أو استخدم الأسهم بعد التركيز عليه. اضغط مفتاح الحمل في الجهاز للفصل والتوصيل. تكبير القلب يكشف التفاف السلك أمامه وخلفه وصفائحه المعزولة. قراءة vs(t) والقطبية عند طرفي الحمل لحظيتان؛ المرجع طرف الحمل الأيسر بالنسبة إلى الأيمن، بينما Vp وVs وI قراءات فعالة.</p><div class="tb-pan"><p>يجمع الجهاز الكامل المصدر والملفين والحمل وقراءاتهما؛ استخدم التكبير للتفاصيل. في مخطط التحليل يمكن التمرير أفقيًا.</p><div class="tb-actions"><button type="button" data-tb-pan="all">الجهاز كاملًا</button><button type="button" data-tb-pan="source">مصدر الابتدائي</button><button type="button" data-tb-pan="core">القلب والملفان</button><button type="button" data-tb-pan="load">حمل الثانوي</button></div></div><div class="tb-readings" data-tb-readings aria-live="polite"></div><p class="tb-limits">يتبع الجهاز نسب المحول المثالي مع إهمال فواقده وتيار المغنطة. يحدد منزلق Ip الحمل الذي يسحب التيار المبين عند توصيله؛ وعند الفصل يبقى جهد الثانوي وتزول قدرة الحمل. اللفات في الرسم تمثيلية؛ عددها الفعلي هو العدد المبين في القراءة. أسهم الفيض نسبية وتتابع الطور بطيء للتوضيح، ولا يحدد الرسم قيمة الفيض أو ترددًا مقاسًا. حدود المنزلقات حدود عرض، وليست حدود تشغيل جهاز حقيقي.</p>
    <section class="tb-notebook"><header class="tb-toolbar"><h4>دفتر نسب الجهد والتيار</h4><div class="tb-actions"><button type="button" data-tb-action="record">سجّل القراءة</button><button type="button" data-tb-action="clear">امسح الدفتر</button></div></header><p class="tb-empty">بعد التسجيل، قارن النقاط بالخط الذي يحقق تساوي نسبتي الجهد واللفات. اسحب المنحنى أفقيًا على الشاشة الضيقة لقراءة المحورين.</p><div class="tb-chart" data-tb-chart tabindex="0" role="region" aria-label="منحنى نسب الجهد مقابل نسب اللفات؛ يمكن تمريره أفقيًا"></div><div class="tb-records" data-tb-records></div></section>
    <section class="tb-practical"><h4>مثال مستقل: كفاءة محول عملي</h4><p class="tb-limits">هنا تقارن قدرة دخل وخَرْج مقاستين في مثال مستقل. لا نستخدم هذه الكفاءة لتعديل نسب الجهاز المثالي أعلاه، ولا نوزع مقدار الفقد بين أسبابه بلا بيانات.</p><div class="tb-controls">${field(['inputPower','قدرة الدخل المقاسة Pp','W',10,500,10])}${field(['outputPercent','نسبة قدرة الخرج إلى الدخل','%',0,100,1])}</div><div class="tb-readings" data-tb-efficiency></div><ul class="tb-loss-list"><li>حرارة الملفات: تؤدي مقاومة أسلاك الملفين إلى فقد حراري.</li><li>التيارات الدوامية: تحد الصفائح المعزولة من مساراتها الواسعة داخل القلب.</li><li>الهسترة في القلب: فقد يصاحب تكرار تغير حالته المغناطيسية؛ الصفائح لا تلغي بقية الفواقد.</li></ul></section></section>`;
    container.querySelector('.transformer-bench').insertAdjacentHTML('beforeend', networkMarkup());
    paint();
    paintTransmission();
  }
  function paintTransmission() {
    const { direct, raised, currentReduction, lossReduction } = compareTransmission(transmission);
    const stage=container.querySelector('[data-tr-stage]');
    stage.classList.toggle('is-ta-apparatus',networkView);
    if(networkView)paintTransformerApparatus(stage,transmissionApparatus(transmission,raised,stage.clientWidth<520,networkFocus));
    else stage.innerHTML=transmissionDrawing(transmission,raised);
    container.querySelectorAll('[data-tr-view]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.trView==='apparatus')===networkView)));
    container.querySelectorAll('[data-tr-pan]').forEach(b=>b.setAttribute('aria-pressed',String(networkView&&b.dataset.trPan===networkFocus)));
    for (const [key,,unit] of transmissionFields) {
      const input=container.querySelector(`#tr-${key}`); input.value=String(transmission[key]); input.setAttribute('aria-valuetext',`${fmt(transmission[key])} ${unit}`);
      container.querySelector(`[data-tr-output="${key}"]`).textContent=`${fmt(transmission[key])} ${unit}`;
    }
    const flow=container.querySelector('[data-tr-action="flow"]');flow.setAttribute('aria-pressed',String(transmission.showFlow));flow.textContent=transmission.showFlow?'أخفِ مسار الطاقة':'أظهر مسار الطاقة';
    const nout=(key,label,value,unit)=>`<div class="tb-reading"><span>${label}</span><strong data-tr-reading="${key}"><bdi>${fmt(value)}</bdi> <small>${unit}</small></strong></div>`;
    container.querySelector('[data-tr-readings]').innerHTML=nout('current','تيار الخط الفعال',raised.lineCurrentA,'A')+nout('loss','فقد القدرة في سلكَي الخط',raised.lineLossW,'W')+nout('delivered','القدرة الواصلة إلى الحمل',raised.deliveredPowerW,'W')+nout('load-voltage','جهد الحمل بعد الخفض',raised.loadVoltageV,'V')+nout('drop','هبوط الجهد على الخط',raised.voltageDropV,'V');
    container.querySelector('[data-tr-balance]').innerHTML=`ميزانية القدرة: ما يصل إلى الحمل هو المرسل ناقص فقد الخط.<bdi>Psend = Pload + Ploss</bdi><bdi>${fmt(raised.sendingPowerW)} W = ${fmt(raised.deliveredPowerW)} W + ${fmt(raised.lineLossW)} W</bdi>`;
    const row=(title,r)=>`<tr><th>${title}</th><td><bdi>${fmt(r.sendingPowerW)}</bdi></td><td><bdi>${fmt(r.sendingVoltageV)}</bdi></td><td><bdi>${fmt(r.lineCurrentA)}</bdi></td><td><bdi>${fmt(r.lineLossW)}</bdi></td><td><bdi>${fmt(r.deliveredPowerW)}</bdi></td><td><bdi>${fmt(r.loadVoltageV)}</bdi></td></tr>`;
    container.querySelector('[data-tr-comparison]').innerHTML=`<table><caption>القدرة المرسلة والمقاومة ثابتتان في المقارنة</caption><thead><tr><th>الحالة</th><th>Psend (W)</th><th>Vsend (V)</th><th>Iline (A)</th><th>I²R (W)</th><th>Pload (W)</th><th>Vload (V)</th></tr></thead><tbody>${row('دون رفع ×1',direct)}${row('نسبة الرفع ×'+fmt(raised.stepUpRatio),raised)}</tbody></table>`;
    container.querySelector('[data-tr-comparison-note]').textContent=currentReduction===null?'القدرة المرسلة صفر: التيار والفقد والقدرة الواصلة صفر، فلا نحسب نسبة خفض من قسمة صفر على صفر.':lossReduction===null?`المقاومة صفر؛ لا فقد خط في الحالتين. رفع الجهد يخفض التيار بنسبة ${fmt(currentReduction)} دون تغير القدرة المرسلة.`:`خفض رفعُ الجهد تيارَ الخط بمعامل ${fmt(currentReduction)}، وفقد I²R بمعامل ${fmt(lossReduction)}. عند رفعه ×100 ينخفض التيار إلى 1/100 والفقد إلى 1/10000، كما يوضح الكتاب.`;
    container.querySelector('[data-tr-records]').innerHTML=transmissionRecords.length?`<table><thead><tr><th>الرفع</th><th>R (Ω)</th><th>Psend (W)</th><th>Iline (A)</th><th>Ploss (W)</th><th>Pload (W)</th><th>Vload (V)</th></tr></thead><tbody>${transmissionRecords.map(r=>`<tr>${[r.stepUpRatio,r.lineResistanceOhm,r.sendingPowerW,r.lineCurrentA,r.lineLossW,r.deliveredPowerW,r.loadVoltageV].map(v=>`<td><bdi>${fmt(v)}</bdi></td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="tb-empty">سجّل حالتين قبل رفع الجهد وبعده مع تثبيت القدرة المرسلة ومقاومة الخط.</p>';
  }
  function chart() {
    const valid = records.filter(r => r.source === 'ac' && r.voltage > 0);
    const max = Math.max(1, ...valid.map(r => r.secondary / r.primary));
    const sx = x => 64 + x / max * 410, sy = y => 215 - y / max * 165;
    return `<svg viewBox="0 0 550 280" role="img" aria-label="مقارنة نسبة جهد الثانوي إلى الابتدائي بنسبة اللفات من القراءات المسجلة"><path d="M64 32V215H505"/><path class="guide" d="M64 215L474 50"/>${valid.map(r => `<circle cx="${sx(r.secondary/r.primary)}" cy="${sy(r.result.secondaryVoltageV/r.voltage)}" r="5"><title>Ns/Np = ${fmt(r.secondary/r.primary)}؛ Vs/Vp = ${fmt(r.result.secondaryVoltageV/r.voltage)}</title></circle>`).join('')}${txt(265, 263, 'Ns / Np')}${txt(25, 30, 'Vs / Vp')}${txt(64, 239, '0')}${txt(474, 239, fmt(max))}${txt(40, 55, fmt(max))}${valid.length ? '' : txt(280, 125, 'سجّل قراءة مترددة بجهد غير صفري')}</svg>`;
  }
  function paint() {
    const r = reading(), v = values, ac = v.source === 'ac';
    const stage=container.querySelector('[data-tb-stage]');
    stage.classList.toggle('is-ta-apparatus',apparatusView);
    if(apparatusView){
      paintTransformerApparatus(stage,transformerApparatus(v,r,stage.clientWidth<520,apparatusFocus));
      for(const control of stage.querySelectorAll('[data-ta-knob],[data-ta-switch]')){
        const visible=apparatusFocus==='all'||(apparatusFocus==='source'&&control.hasAttribute('data-ta-knob'))||(apparatusFocus==='load'&&control.hasAttribute('data-ta-switch'));
        control.setAttribute('tabindex',visible?'0':'-1');
      }
    }
    else stage.innerHTML=drawing(v,r);
    container.querySelectorAll('[data-ta-view]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.taView==='apparatus')===apparatusView)));
    container.querySelectorAll('[data-tb-pan]').forEach(b=>b.setAttribute('aria-pressed',String(apparatusView&&b.dataset.tbPan===apparatusFocus)));
    container.querySelector('[data-ta-instant]').innerHTML=ac?`طور العرض: <bdi>${fmt(v.phase)}°</bdi> · جهد الثانوي اللحظي: <bdi>${fmt(r.secondaryInstantV)} V</bdi>. الفيض النسبي يتبع cosθ والجهد يتبع sinθ في هذا المرجع؛ لا قيمة فيض مقاسة من الرسم.`:'مصدر مستمر بعد الاستقرار: الفيض ثابت ولا تتولد قوة دافعة متبادلة في الثانوي. لا يمثل الرسم انتقال التوصيل أو الفصل.';
    container.querySelector('[data-tb-note]').textContent = ac ? 'غيّر نسبة اللفات، ثم قارن نسبتي الجهد والتيار. المحول الرافع يزيد الجهد ويخفض تيار الحمل في النموذج المثالي مع حفظ القدرة. جرّب فصل الحمل ثم إعادة توصيله.' : 'بعد استقرار مصدر مستمر لا يتغير الفيض، فتزول القوة الدافعة المتبادلة في الثانوي. لا نطبق نسبة الجهد المتردد على هذه الحالة ولا نحسب تيار الابتدائي؛ فهذا يحتاج مقاومة المصدر والملف ونموذج انتقال لم نحدده.';
    container.querySelector('[data-tb-readings]').innerHTML = out('ratio','نسبة اللفات Ns/Np',fmt(r.ratio)) + out('voltage','جهد الثانوي الفعال Vs',fmt(r.secondaryVoltageV),'V') + out('current','تيار الثانوي الفعال Is',fmt(r.secondaryCurrentA),'A') + out('primary-current','تيار الابتدائي Ip',r.primaryCurrentA === null ? 'غير محسوب' : fmt(r.primaryCurrentA),ac ? 'A' : '') + out('input','قدرة الدخل المثالية',r.primaryPowerW === null ? 'غير محسوبة' : fmt(r.primaryPowerW),ac ? 'W' : '') + out('output','قدرة حمل الثانوي',fmt(r.secondaryPowerW),'W') + out('instant','الجهد اللحظي في طور العرض',fmt(r.secondaryInstantV),'V') + out('load','المقاومة المكافئة للحمل',r.loadResistanceOhm === null ? (ac ? 'لا تيار حمل' : 'لا تطبق هنا') : fmt(r.loadResistanceOhm),r.loadResistanceOhm === null ? '' : 'Ω');
    container.querySelector('[data-tb-readings]').setAttribute('aria-live', playing ? 'off' : 'polite');
    for (const [key] of fields.concat([['inputPower'],['outputPercent']])) {
      const input = container.querySelector(`#tb-${key}`), output = container.querySelector(`[data-tb-output="${key}"]`);
      const spec = fields.find(s => s[0] === key), unit = spec?.[2] || (key === 'inputPower' ? 'W' : '%');
      input.value = String(v[key]); input.setAttribute('aria-valuetext', `${fmt(v[key])} ${unit}`); output.textContent = `${fmt(v[key])} ${unit}`;
      if (key === 'phase' || key === 'current') input.disabled = !ac;
    }
    container.querySelector('#tb-source').value = v.source;
    container.querySelector('label[for="tb-voltage"] span').textContent = ac ? 'جهد الابتدائي الفعال Vp' : 'جهد المصدر المستمر Vp';
    const play = container.querySelector('[data-tb-action="play"]'); play.disabled = !ac; play.setAttribute('aria-pressed', String(playing)); play.textContent = playing ? 'أوقف تتابع الطور' : 'شغّل تتابع الطور ببطء';
    container.querySelector('[data-tb-action="step"]').disabled = !ac;
    const load = container.querySelector('[data-tb-action="load"]'); load.setAttribute('aria-pressed',String(v.load)); load.textContent = v.load ? 'افصل الحمل' : 'وصل الحمل';
    const e = transformerEfficiencyExample(v.inputPower, v.outputPercent);
    container.querySelector('[data-tb-efficiency]').innerHTML = out('efficiency','الكفاءة η',fmt(e.efficiency),'%') + out('measured-output','قدرة الخرج المقاسة Ps',fmt(e.outputPowerW),'W') + out('loss','القدرة المفقودة الكلية',fmt(e.lossPowerW),'W');
    container.querySelector('[data-tb-records]').innerHTML = records.length ? `<table><thead><tr><th>المصدر</th><th>Np</th><th>Ns</th><th>Vp (V)</th><th>Vs (V)</th><th>Ip (A)</th><th>Is (A)</th><th>Vs/Vp</th><th>Ns/Np</th><th>القدرة: دخل / خرج (W)</th></tr></thead><tbody>${records.map(s => `<tr><td>${s.source === 'ac' ? 'متردد' : 'مستمر مستقر'}</td><td>${fmt(s.primary)}</td><td>${fmt(s.secondary)}</td><td>${fmt(s.voltage)}</td><td>${fmt(s.result.secondaryVoltageV)}</td><td>${s.result.primaryCurrentA === null ? 'غير محسوب' : fmt(s.result.primaryCurrentA)}</td><td>${fmt(s.result.secondaryCurrentA)}</td><td>${s.source === 'ac' && s.voltage > 0 ? fmt(s.result.secondaryVoltageV/s.voltage) : 'لا تطبق'}</td><td>${fmt(s.result.ratio)}</td><td><bdi>${s.result.primaryPowerW === null ? '—' : fmt(s.result.primaryPowerW)} / ${fmt(s.result.secondaryPowerW)}</bdi></td></tr>`).join('')}</tbody></table>` : '<p class="tb-empty">سجّل قراءتين بعد تغيير عدد اللفات للمقارنة.</p>';
    container.querySelector('[data-tb-chart]').innerHTML = chart();
  }
  function tick(now) { if (!playing || !container.isConnected) { stop(); return; } const dt = last ? Math.min((now-last)/1000,.1) : 0; last = now; values.phase = (values.phase + dt*30)%360; paint(); frame=requestAnimationFrame(tick); }
  container.addEventListener('input', event => {
    const networkKey=event.target.dataset?.trControl;
    if(networkKey){transmission[networkKey]=Number(event.target.value);paintTransmission();return;}
    const key = event.target.dataset?.tbControl; if (!key) return; stop(); values[key] = Number(event.target.value); paint();
  }, { signal: controller.signal });
  container.addEventListener('change', event => { if (event.target.id !== 'tb-source') return; stop(); values.source = event.target.value; paint(); }, { signal: controller.signal });
  container.addEventListener('click', event => {
    if(event.target.closest('[data-ta-switch]')){values.load=!values.load;paint();return;}
    const b = event.target.closest('button'); if (!b) return;
    if(b.dataset.taView){apparatusView=b.dataset.taView==='apparatus';apparatusFocus='all';paint();return;}
    if(b.dataset.trView){networkView=b.dataset.trView==='apparatus';networkFocus='all';paintTransmission();return;}
    if(b.dataset.trPan){if(networkView){networkFocus=b.dataset.trPan;paintTransmission();return;}const stage=container.querySelector('[data-tr-stage]'),center={generator:170,line:550,load:930}[b.dataset.trPan]??0;stage.scrollTo({left:Math.max(0,center-stage.clientWidth/2),behavior:'instant'});return;}
    if(b.dataset.trAction){
      if(b.dataset.trAction==='direct')transmission.stepUpRatio=1;
      else if(b.dataset.trAction==='hundred')transmission.stepUpRatio=100;
      else if(b.dataset.trAction==='flow')transmission.showFlow=!transmission.showFlow;
      else if(b.dataset.trAction==='record'){transmissionRecords.push(compareTransmission(transmission).raised);transmissionRecords=transmissionRecords.slice(-24);}
      else if(b.dataset.trAction==='clear')transmissionRecords=[];
      paintTransmission();return;
    }
    if (b.dataset.tbPan) { if(apparatusView){apparatusFocus=b.dataset.tbPan;paint();return;}const s = container.querySelector('[data-tb-stage]'), center = {source:130,core:450,load:770}[b.dataset.tbPan]??0; s.scrollTo({left:Math.max(0,center-s.clientWidth/2),behavior:'instant'}); return; }
    const action = b.dataset.tbAction;
    if (action === 'reset') { stop(); values={...DEFAULTS}; records=[];transmission={...TRANSMISSION_DEFAULTS};transmissionRecords=[];apparatusView=true;apparatusFocus='all';networkView=true;networkFocus='all'; build(); container.querySelector('[data-tb-action="reset"]').focus(); return; }
    if (action === 'clear') records=[];
    else if (action === 'record') { records.push({...values,result:reading()}); if(records.length>24)records.shift(); }
    else if (action === 'load') values.load=!values.load;
    else if (action === 'step') { stop(); values.phase=(values.phase+90)%360; }
    else if (action === 'play') { if(playing)stop(); else if(values.source==='ac') { if(reducedMotion()) values.phase=(values.phase+90)%360; else { playing=true; frame=requestAnimationFrame(tick); } } }
    paint();
  }, { signal: controller.signal });
  const adjustKnob=value=>{stop();values.voltage=Math.max(0,Math.min(240,Math.round(value/10)*10));paint();};
  // SVG graphics do not consistently enforce touch-action in Chromium.
  // Reserve only a gesture that starts on the knob; the rest remains scrollable.
  container.addEventListener('touchstart',event=>{
    if(event.target.closest('[data-ta-knob]'))event.preventDefault();
  },{passive:false,signal:controller.signal});
  container.addEventListener('pointerdown',event=>{
    if(event.button!==0||!event.target.closest('[data-ta-knob]'))return;
    event.preventDefault();knobDrag={pointer:event.pointerId,y:event.clientY,value:values.voltage};container.setPointerCapture(event.pointerId);
  },{signal:controller.signal});
  container.addEventListener('pointermove',event=>{if(knobDrag?.pointer===event.pointerId)adjustKnob(knobDrag.value+(knobDrag.y-event.clientY)*2);},{signal:controller.signal});
  const releaseKnob=event=>{if(knobDrag?.pointer!==event.pointerId)return;knobDrag=null;if(container.hasPointerCapture(event.pointerId))container.releasePointerCapture(event.pointerId);};
  container.addEventListener('pointerup',releaseKnob,{signal:controller.signal});container.addEventListener('pointercancel',releaseKnob,{signal:controller.signal});
  container.addEventListener('keydown',event=>{
    if(event.target.closest('[data-ta-switch]')&&['Enter',' '].includes(event.key)){event.preventDefault();values.load=!values.load;paint();return;}
    if(!event.target.closest('[data-ta-knob]'))return;
    const delta={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10,PageUp:50,PageDown:-50}[event.key];
    if(delta===undefined&&!['Home','End'].includes(event.key))return;
    event.preventDefault();adjustKnob(event.key==='Home'?0:event.key==='End'?240:values.voltage+delta);
  },{signal:controller.signal});
  const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');motion?.addEventListener('change',()=>{if(motion.matches){stop();paint();}},{signal:controller.signal});
  build();
  const observer=new ResizeObserver(()=>{const stage=container.querySelector('[data-tb-stage]');if(!stage)return;const compact=stage.clientWidth<520;if(compact!==lastCompact){lastCompact=compact;paint();paintTransmission();}});observer.observe(container);
  return () => { stop();observer.disconnect(); controller.abort(); container.replaceChildren(); };
}
