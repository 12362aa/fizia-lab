import { generatorPeakEmf, generatorEmf, inducedCurrent } from '../physics/chapter3.js';
import { generatorApparatus, updateGeneratorApparatus, generatorApparatusStyles } from './generator-apparatus.js';

const initial = Object.freeze({ turns: 100, field: 0.2, area: 0.01, frequency: 50, angle: 0, resistance: 20, connection: 'ac', closed: true, coilCount: 5, selectedCoil: 0 });
const chapterModes = [['faraday','تجربة فاراداي'],['lenz','قاعدة لنز'],['mutual','الحث المتبادل'],['self','الحث الذاتي'],['eddy','التيارات الدوامية'],['rod','القضيب المتحرك'],['generator','المولد'],['rms','القيمة الفعالة'],['transformer','المحول'],['motor','المحرك']];
const fields = [
  ['turns', 'إجمالي عدد اللفات N', 'لفة', 10, 300, 10],
  ['field', 'كثافة الفيض B', 'T', 0, 1, 0.01],
  ['area', 'مساحة وجه اللفة A', 'm²', 0.001, 0.1, 0.001],
  ['frequency', 'تردد الدوران f', 'Hz', 0, 100, 0.001],
  ['angle', 'زاوية الدوران θ', '°', 0, 360, 5],
  ['resistance', 'مقاومة الحمل R', 'Ω', 1, 100, 1],
];
const number = (value, digits = 3) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: digits }).format(Object.is(value, -0) ? 0 : value);
const signed = value => value > 0 ? `+${number(value)}` : number(value);
const esc = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const polar = (cx, cy, rx, ry, degrees) => { const radians = degrees * Math.PI / 180; return [cx + rx * Math.cos(radians), cy + ry * Math.sin(radians)]; };
const point = values => values.map(value => value.toFixed(2)).join(' ');
const arc = (cx, cy, rx, ry, start, end) => `M${point(polar(cx, cy, rx, ry, start))}A${rx} ${ry} 0 ${Math.abs(end - start) > 180 ? 1 : 0} 1 ${point(polar(cx, cy, rx, ry, end))}`;
const label = (x, y, value, extra = '') => `<text x="${x}" y="${y}" class="gb-label ${extra}" text-anchor="middle">${value}</text>`;
const coilColors = ['#b87829','#457c9f','#b75967','#67874c','#8c63a8','#ab673f','#398b84','#a05c8d','#6f7db4','#997522'];

function styles() {
  return `<style>
  .generator-bench{--gb-ink:var(--ink,#20352e);--gb-muted:var(--ink-soft,#526b60);--gb-paper:var(--surface,#fff);--gb-soft:var(--surface-soft,#f4f8f5);--gb-accent:var(--accent,#16816e);--gb-tint:var(--accent-soft,#e8f5ed);--gb-line:var(--line,#cddbd3);color:var(--gb-ink);display:grid;gap:16px;min-width:0;font-family:inherit}
  .gb-toolbar,.gb-buttons{display:flex;flex-wrap:wrap;align-items:center;gap:9px}.gb-toolbar{justify-content:space-between}.gb-toolbar h3,.gb-notebook h4{margin:0}.gb-intro,.gb-caption,.gb-note,.gb-limits{margin:0;line-height:1.75}.gb-caption,.gb-limits{font-size:.86rem;color:var(--gb-muted)}
  .generator-bench button,.generator-bench select{font:inherit;border:1px solid var(--gb-line);border-radius:10px;background:var(--gb-paper);color:var(--gb-ink);min-height:44px;padding:8px 12px;cursor:pointer}.generator-bench button[aria-pressed="true"]{background:var(--gb-tint);border-color:var(--gb-accent)}.generator-bench button:disabled{opacity:.55;cursor:default}.generator-bench button:focus-visible,.generator-bench input:focus-visible,.gb-scroll:focus-visible{outline:3px solid #d69224;outline-offset:3px}
  .gb-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px;min-width:0}.gb-control{display:grid;gap:6px;background:var(--gb-paper);border:1px solid var(--gb-line);border-radius:12px;padding:11px;min-width:0}.gb-control[hidden],.gb-readings[hidden]{display:none}.gb-control-heading{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:.92rem;font-weight:700}.gb-control output{color:var(--gb-accent);white-space:nowrap}.gb-control input{width:100%;min-height:32px;direction:ltr;accent-color:var(--gb-accent)}
  .gb-scroll{overflow-x:auto;max-width:100%;min-width:0;overscroll-behavior-inline:contain;border:1px solid var(--gb-line);border-radius:14px;background:var(--gb-soft);direction:ltr}.gb-scroll>.gb-caption{display:block;direction:rtl;text-align:right;padding:8px 12px}.gb-apparatus{width:100%;min-width:520px;max-height:600px;display:block}.gb-label{font:16px Tahoma,Arial,sans-serif;fill:var(--gb-ink);direction:rtl;unicode-bidi:plaintext}.gb-small{font-size:13px;fill:var(--gb-muted)}.gb-field{stroke:#658c9b;stroke-width:2;fill:none;opacity:.7}.gb-wire{fill:none;stroke:var(--gb-ink);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.gb-coil{fill:var(--gb-tint);fill-opacity:.5;stroke:#b47d2a;stroke-width:5;stroke-linejoin:round}.gb-axle{stroke:#9aa9a1;stroke-width:7;stroke-linecap:round}.gb-lead-a{fill:none;stroke:#bb594b;stroke-width:3}.gb-lead-b{fill:none;stroke:#477a9b;stroke-width:3}.gb-ring{fill:none;stroke:#b7823b;stroke-width:10}.gb-segment-a{fill:none;stroke:#bc6447;stroke-width:12}.gb-segment-b{fill:none;stroke:#4c84a2;stroke-width:12}.gb-brush{fill:#53625c;stroke:var(--gb-paper);stroke-width:1.5}.gb-current{fill:none;stroke:var(--gb-accent);stroke-width:3}.gb-load{fill:none;stroke:var(--gb-accent);stroke-width:4}.gb-polarity{font-weight:bold;fill:var(--gb-accent)}
  .gb-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:9px}.gb-reading{padding:11px 12px;background:var(--gb-tint);border-radius:11px;min-width:0}.gb-reading span{display:block;font-size:.83rem;color:var(--gb-muted)}.gb-reading strong{display:block;color:var(--gb-accent);font-size:1.15rem;margin-top:4px;overflow-wrap:anywhere}
  .gb-note{background:var(--gb-tint);border-inline-start:4px solid var(--gb-accent);border-radius:8px;padding:12px 14px}.gb-limits{background:var(--gb-paper);border:1px solid var(--gb-line);border-radius:10px;padding:12px}.gb-connection{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;font-weight:700;min-width:0}.gb-connection select{width:100%;min-width:0}.gb-switch-row{display:flex;gap:12px;flex-wrap:wrap;align-items:end;justify-content:space-between}.gb-plot{display:block;width:100%;min-width:520px;max-height:280px}.gb-plot text{font:15px Tahoma,Arial,sans-serif;fill:var(--gb-ink)}.gb-plot-axis{stroke:var(--gb-muted);stroke-width:1.5;fill:none}.gb-plot-grid{stroke:var(--gb-line);stroke-width:1;stroke-dasharray:4 5}.gb-plot-output{fill:none;stroke:var(--gb-accent);stroke-width:3}.gb-plot-coil{fill:none;stroke:#b66f36;stroke-width:2;stroke-dasharray:6 5}.gb-plot-dot{fill:#b66f36;stroke:var(--gb-paper);stroke-width:2}
  .gb-notebook{min-width:0;display:grid;gap:10px;border:1px solid var(--gb-line);border-radius:12px;padding:12px;background:var(--gb-paper)}.gb-table-wrap{overflow-x:auto;max-width:100%;min-width:0}.gb-table{width:100%;min-width:850px;border-collapse:collapse;font-size:.86rem}.gb-table th,.gb-table td{padding:8px;border-bottom:1px solid var(--gb-line);text-align:center;white-space:nowrap}.gb-table th{background:var(--gb-tint)}.gb-empty{color:var(--gb-muted);margin:0}.gb-status{min-height:1.5em;font-size:.9rem;color:var(--gb-accent)}
  .gb-multi-controls{padding:12px;border:1px solid var(--gb-line);border-radius:12px;background:var(--gb-paper);display:grid;gap:10px;min-width:0}.gb-multi-controls[hidden]{display:none}.gb-multi-controls .gb-switch-row>*{flex:1;min-width:0}.gb-multi-details{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:9px}.gb-multi-diagram{display:block;width:100%;min-width:620px;max-height:500px}.gb-multi-legend{display:flex;gap:7px 14px;flex-wrap:wrap;padding:8px 12px;direction:rtl}.gb-multi-legend span{border-inline-start:4px solid var(--coil-color);padding-inline-start:6px;font-size:.84rem}.gb-multi-diagram .gb-label{font-size:15px}.gb-multi-diagram .gb-small{font-size:12px}.gb-multi-card{padding:10px;border:1px solid var(--gb-line);border-radius:10px;min-width:0}.gb-multi-card span{font-size:.82rem;color:var(--gb-muted);display:block}.gb-multi-card strong{display:block;margin-top:4px;color:var(--gb-accent)}.gb-partial-curve{fill:none;stroke-width:1.5;opacity:.6}.gb-multi-compare{stroke:#a36530;stroke-width:2;stroke-dasharray:7 5;fill:none}.gb-multi-bounds{stroke:var(--gb-accent);stroke-width:1;stroke-dasharray:2 4;opacity:.6}
  @media(max-width:520px){.gb-toolbar .gb-buttons{width:100%}.gb-toolbar button{flex:1}.gb-control-heading{font-size:.86rem}.gb-note,.gb-limits{font-size:.86rem}.gb-switch-row{align-items:stretch}.gb-connection{width:100%}.gb-reading strong{font-size:1.05rem}.gb-multi-controls .gb-switch-row{display:grid;grid-template-columns:minmax(0,1fr)}.gb-multi-controls .gb-switch-row>*{width:100%}}
  @media(prefers-reduced-motion:reduce){.generator-bench *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
  </style>`;
}


function plot(state, peak) {
  const dc = state.connection === 'dc', width = 600, left = 110, right = 565, mid = 130, amplitude = 79;
  const y = value => mid - (peak ? value / peak : 0) * amplitude;
  const x = angle => left + angle / 360 * (right-left);
  const points = rectified => Array.from({ length: 181 }, (_, index) => { const angle=index*2; return `${x(angle).toFixed(2)},${y(generatorEmf(peak,angle,rectified)).toFixed(2)}`; }).join(' ');
  const output = generatorEmf(peak,state.angle,dc);
  return `<svg class="gb-plot" viewBox="0 0 ${width} 265" role="img" aria-label="منحنى القوة الدافعة الخارجية مقابل زاوية الدوران؛ ${dc ? 'موجة موحدة الاتجاه نابضة، مع الجهد الجيبي داخل الملف للمقارنة' : 'موجة جيبية مترددة'}">
    ${[0,90,180,270,360].map(angle=>`<path d="M${x(angle)} 43V213" class="gb-plot-grid"/>`).join('')}
    <path d="M${left} 37V218M${left} ${mid}H${right}" class="gb-plot-axis"/>
    ${dc ? `<polyline points="${points(false)}" class="gb-plot-coil"/>` : ''}<polyline data-generator-wave points="${points(dc)}" class="gb-plot-output"/>
    <path d="M${x(state.angle)} 43V213" stroke="#bd8e3f" stroke-width="1.5" stroke-dasharray="4 4"/><circle data-generator-point cx="${x(state.angle)}" cy="${y(output)}" r="5" class="gb-plot-dot"/>
    <text x="${left-7}" y="54" text-anchor="end">+${number(peak,2)}</text><text x="${left-7}" y="135" text-anchor="end">٠</text><text x="${left-7}" y="211" text-anchor="end">−${number(peak,2)}</text><text x="${left}" y="25">emf (V)</text>
    ${[0,90,180,270,360].map(angle=>`<text x="${x(angle)}" y="238" text-anchor="middle">${number(angle)}°</text>`).join('')}<text x="314" y="259" text-anchor="middle">زاوية الدوران θ — دورة واحدة</text>
  </svg><span class="gb-caption">${dc ? 'الخط المتصل: خرج المبدل. المتقطع: emf المترددة داخل الملف قبل تبديل الاتصال.' : 'الخرج المتردد يعكس الإشارة كل نصف دورة. قيمة المحور محسوبة بالفولت.'}</span>`;
}

function multiApparatus(state, uid) {
  const count=state.coilCount, step=180/count, selected=state.selectedCoil;
  const coils=Array.from({length:count},(_,index)=>{
    const a=polar(190,170,85,85,90-state.angle-index*step), b=polar(190,170,85,85,270-state.angle-index*step);
    return `<path data-multi-coil="${index}" d="M${point(a)}L${point(b)}" fill="none" stroke="${coilColors[index]}" stroke-width="${index===selected?6:2.5}" opacity="${index===selected?1:.6}"/>`;
  }).join('');
  const segments=Array.from({length:count*2},(_,index)=>`<path data-commutator-segment="${index}" d="${arc(495,170,59,59,state.angle+(index+.5)*step+Math.min(3,step/7),state.angle+(index+1.5)*step-Math.min(3,step/7))}" fill="none" stroke="#b7823b" stroke-width="14"/>`).join('');
  return `<svg class="gb-multi-diagram" viewBox="0 0 640 345" role="img" aria-label="مقارنة تركيبية نوعية: مستويات ${number(count)} ملفات، ومبدل من ${number(count*2)} أجزاء مع فرشتين ثابتتين؛ لا يرسم توصيلات اللف أو لحظات التلامس">
    <defs><marker id="${uid}-multi-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--gb-accent)"/></marker></defs>
    ${label(190,29,'منظر محوري لمستويات الملفات')}${label(495,29,'تركيب المبدل متعدد الأجزاء')}
    <rect x="15" y="88" width="44" height="166" rx="8" fill="#bf6960"/><rect x="321" y="88" width="44" height="166" rx="8" fill="#588dab"/>${label(37,176,'N')}${label(343,176,'S')}
    ${[110,170,230].map(y=>`<path d="M67 ${y}H313" class="gb-field" marker-end="url(#${uid}-multi-arrow)"/>`).join('')}
    <circle cx="190" cy="170" r="95" fill="var(--gb-paper)" fill-opacity=".25" stroke="var(--gb-line)"/>${coils}<circle cx="190" cy="170" r="7" fill="var(--gb-muted)"/>
    ${segments}<circle cx="495" cy="170" r="42" fill="var(--gb-paper)" stroke="var(--gb-line)"/>${label(495,176,`${number(count*2)} أجزاء`)}
    <rect x="411" y="162" width="24" height="16" rx="2" class="gb-brush"/><rect x="555" y="162" width="24" height="16" rx="2" class="gb-brush"/>${label(413,210,'F₁')}${label(579,210,'F₂')}
    ${label(190,284,`الخط العريض: مستوى الملف ${number(selected+1)}`,'gb-small')}${label(495,284,'الفجوات بين الأجزاء عوازل','gb-small')}
    ${label(320,324,'عرض تركيبي: لا توصيلات لف أو دائرة حمل أو قيم جهد مقيسة','gb-small')}
  </svg>`;
}

function multiPlot(state) {
  const left=100, right=565, bottom=210, x=angle=>left+angle/360*(right-left);
  // Artistic, dimensionless envelopes illustrate p72 only. No winding calculation,
  // commutation timing, voltage, current or numerical ripple is inferred from them.
  const single=Array.from({length:181},(_,index)=>`${x(index*2).toFixed(2)},${(bottom-125*Math.abs(Math.sin(index*2*Math.PI/180))).toFixed(2)}`).join(' ');
  const amplitude=state.coilCount===1?0:state.coilCount===2?18:state.coilCount===5?8:4;
  const multiple=Array.from({length:181},(_,index)=>`${x(index*2).toFixed(2)},${(101+amplitude*Math.cos(index*2*state.coilCount*Math.PI/90)).toFixed(2)}`).join(' ');
  return `<svg class="gb-plot" viewBox="0 0 600 270" role="img" aria-label="رسم نوعي بلا مقياس: ملف واحد يعطي تيارًا موحد الاتجاه نابضًا؛ ملفات أكثر تعطي تغيرًا أقل حول قيمة شبه ثابتة. لا يمثل قراءة عددية عند زاوية محددة.">
    <path d="M${left} 33V${bottom}H${right}" class="gb-plot-axis"/>
    <polyline data-multi-reference class="gb-multi-compare" points="${single}"/>
    <polyline data-multi-wave class="gb-plot-output" points="${state.coilCount===1?single:multiple}"/>
    <text x="335" y="22" text-anchor="middle" direction="rtl" unicode-bidi="plaintext">شدة التيار — رسم نوعي</text><text x="${left-10}" y="215" text-anchor="end">٠</text>
    <text x="335" y="243" text-anchor="middle" direction="rtl" unicode-bidi="plaintext">تتابع الدوران — دون تدريج عددي</text>
  </svg><div class="gb-multi-legend"><span style="--coil-color:var(--gb-accent)">${state.coilCount===1?'المتصل: ملف واحد، خرج نابض':'المتصل: توضيح لتناقص التغير مع الملفات الأكثر'}</span><span style="--coil-color:#a36530">المتقطع: شكل خرج الملف الواحد للمقارنة</span></div>`;
}

/** Quantitative single-coil bench plus a separate qualitative multi-coil comparison. */
export function mountGeneratorBench(container) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  const uid = `gb-${Math.random().toString(36).slice(2,9)}`;
  const controller = new AbortController(), { signal } = controller;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let state = { ...initial }, records = [], moving = false, frame = 0, previous = 0, apparatusView = 'all', drag = null;
  const reading = () => {
    if(state.connection==='multi')return { qualitative:true };
    const peak = generatorPeakEmf(state.turns,state.field,state.area,state.frequency);
    const coilEmf = generatorEmf(peak,state.angle), output = generatorEmf(peak,state.angle,state.connection==='dc');
    return { peak, coilEmf, output, current: state.closed ? inducedCurrent(output,state.resistance) : 0, atZero: Math.abs(Math.sin(state.angle*Math.PI/180)) < 1e-10 };
  };
  const readout = (key,title,value,unit='') => `<div class="gb-reading" data-reading="${key}"><span>${title}</span><strong${unit ? ' dir="ltr" style="text-align:right"' : ''}><bdi${unit ? ' dir="ltr"' : ''}>${typeof value === 'number' ? signed(value) : value}</bdi> <small>${unit}</small></strong></div>`;
  container.innerHTML = `${styles()}${generatorApparatusStyles}<section class="generator-bench" dir="rtl" aria-label="منضدة المولد المتردد والمستمر">
    <div class="gb-toolbar"><h3>منضدة المولد الكهربي</h3><label class="gb-connection">تجربة الفصل<select id="c3-mode">${chapterModes.map(([value,title])=>`<option value="${value}"${value==='generator'?' selected':''}>${title}</option>`).join('')}</select></label><div class="gb-buttons"><button type="button" data-action="play" aria-pressed="false">شغّل العرض البطيء</button><button type="button" data-action="quarter">تقدّم ربع دورة</button><button type="button" data-action="reset">إعادة ضبط</button></div></div>
    <p class="gb-intro">أدر الملف بين قطبي المغناطيس، ثم قارن حلقتي الانزلاق بالمبدل المشقوق. افتح الحمل وأغلقه، وسجّل القراءات عند أرباع الدورة.</p>
    <div class="gb-controls">${fields.map(([key,title,unit,min,max,step])=>`<label class="gb-control" for="${uid}-${key}"><span class="gb-control-heading"><span>${title}</span><output data-output="${key}" for="${uid}-${key}"></output></span><input type="range" id="${uid}-${key}" data-key="${key}" min="${min}" max="${max}" step="${step}" value="${state[key]}" aria-label="${title} (${unit})"></label>`).join('')}</div>
    <div class="gb-switch-row"><label class="gb-connection" for="${uid}-connection">اختر تجربة المولد<select id="${uid}-connection" data-key="connection"><option value="ac">حلقتا انزلاق — مولد متردد</option><option value="dc">مبدل مشقوق — خرج موحد الاتجاه نابض</option><option value="multi">مقارنة نوعية: تعدد الملفات وتقليل التموج</option></select></label><button type="button" data-action="switch" aria-pressed="true">افتح دائرة الحمل</button></div>
    <section class="gb-multi-controls" data-multi-controls hidden aria-label="مقارنة نوعية لتعدد ملفات المولد"><h4 style="margin:0">كيف يقل تموج الخرج؟ — مقارنة نوعية</h4><div class="gb-switch-row"><label class="gb-connection" for="${uid}-coil-count">عدد الملفات في الرسم<select id="${uid}-coil-count" data-key="coilCount">${[1,2,5,10].map(count=>`<option value="${count}"${count===state.coilCount?' selected':''}>${number(count)} ${count===1?'ملف':'ملفات'}</option>`).join('')}</select></label><label class="gb-connection" for="${uid}-selected-coil">أبرز مستوى ملف<select id="${uid}-selected-coil" data-key="selectedCoil"></select></label></div><p class="gb-caption">توضح هذه المقارنة فكرة الكتاب ص٧٢: زيادة عدد الملفات عند زوايا أصغر مع مبدل متعدد الأجزاء تجعل التيار الخارجي أقرب إلى الثبات. المنظر التركيبي والمنحنى نوعيان؛ لا يحسبان جهدًا أو تيارًا أو توصيلات لف جهاز فعلي.</p><div class="gb-multi-details" data-multi-details aria-live="polite"></div></section>
    <div class="gb-scroll" data-apparatus tabindex="0" role="region" aria-label="رسم أجهزة المولد؛ يمكن تمريره أفقيًا على الشاشة الضيقة"></div>
    <p class="gb-caption" data-apparatus-caption>على الهاتف، اسحب الرسم أفقيًا لرؤية المنضدة كاملة. الفرشتان الرماديتان ثابتتان؛ الملف والحلقات أو نصفي المبدل تدور مع المحور. الموجب لتيار الحمل من F₁ إلى F₂.</p>
    <div class="gb-readings" data-readings aria-live="polite" aria-atomic="true"></div>
    <p class="gb-note" data-note></p>
    <div class="gb-scroll" data-plot tabindex="0" role="region" aria-label="منحنى المولد؛ يمكن تمريره أفقيًا"></div>
    <p class="gb-limits" data-model-limits></p>
    <section class="gb-notebook" aria-label="دفتر قراءات المولد"><div class="gb-toolbar"><h4>دفتر قراءات الطالب</h4><div class="gb-buttons"><button type="button" data-action="record">سجّل الحالة</button><button type="button" data-action="clear">امسح الدفتر</button></div></div><p class="gb-caption">في تجربة الملف الواحد ثبّت N وB وA وf وقارن أرباع الدورة. في مقارنة تعدد الملفات سجّل عدد الملفات وأجزاء المبدل والاستنتاج النوعي. يحتفظ الدفتر بآخر ٣٢ حالة.</p><div class="gb-table-wrap" data-records></div><p class="gb-status" data-status role="status"></p></section>
  </section>`;

  function paint() {
    const result=reading();
    const multi=state.connection==='multi';
    for(const [key,,unit] of fields) {
      const input=container.querySelector(`input[data-key="${key}"]`), output=container.querySelector(`[data-output="${key}"]`);
      input.value=String(state[key]);input.setAttribute('aria-valuetext',`${number(state[key])} ${unit}`);
      output.innerHTML=`<bdi>${number(state[key])} ${unit}</bdi>`;
      input.closest('label').hidden=multi&&key!=='angle';
    }
    container.querySelector('select[data-key="connection"]').value=state.connection;
    container.querySelector('[data-multi-controls]').hidden=!multi;
    const selected=container.querySelector('select[data-key="selectedCoil"]');
    if(selected.options.length!==state.coilCount)selected.innerHTML=Array.from({length:state.coilCount},(_,index)=>`<option value="${index}">الملف ${number(index+1)}</option>`).join('');
    selected.value=String(state.selectedCoil);container.querySelector('select[data-key="coilCount"]').value=String(state.coilCount);
    const apparatusHost=container.querySelector('[data-apparatus]');
    if(multi)apparatusHost.innerHTML=multiApparatus(state,uid);
    else {
      const compact=matchMedia('(max-width:600px)').matches;
      if(!apparatusHost.querySelector('.gqa-console')||apparatusHost.querySelector('.gqa-apparatus').dataset.gqaCompact!==String(compact))apparatusHost.innerHTML=generatorApparatus(state,result,uid);
      updateGeneratorApparatus(apparatusHost,state,result,uid,apparatusView);
    }
    container.querySelector('[data-plot]').innerHTML=multi?multiPlot(state):plot(state,result.peak);
    container.querySelector('[data-apparatus-caption]').textContent=multi
      ? 'على الهاتف، اسحب الرسم أفقيًا. كل خط ملون يمثل مستوى ملف، وليس سلكًا قطريًا متصلًا عند المركز. الأجزاء والملفات تتحرك لتوضيح التركيب فقط؛ الفرشتان ثابتتان. لا يرسم هذا المنظر توصيلات اللف أو لحظات التلامس، والمنحنى التالي مقارنة مستقلة لشكل الخرج.'
      : 'أمسك مقبض الإدارة واسحبه أفقيًا، أو استخدم الأسهم لتغيير زاوية الفحص. الفرشتان ثابتتان، والملف وطرفاه A/B والحلقات تدور مع المحور. اختر تقريب الملف أو التلامسات لفحص التفاصيل؛ أعد «الجهاز كاملًا» لرؤية دائرة الحمل. العداد داخل الجهاز يوضح اتجاه I ونسبتها إلى Imax، والقراءة العددية أسفل المشهد لحظية.';
    const stateText = !state.closed ? 'دائرة الحمل مفتوحة؛ لا تيار' : result.current===0 ? 'التيار اللحظي صفر' : result.current>0 ? 'من F₁ إلى F₂ عبر الحمل' : 'من F₂ إلى F₁ عبر الحمل';
    container.querySelector('[data-readings]').hidden=multi;
    container.querySelector('[data-readings]').innerHTML = multi?'':readout('peak','القوة الدافعة العظمى <bdi dir="ltr">(emf)max</bdi>',number(result.peak),'V')+readout('coil','القوة الدافعة داخل الملف',result.coilEmf,'V')+readout('output','القوة الدافعة بين الفرشتين',result.output,'V')+readout('current','تيار الحمل اللحظي I',result.current,'A')+readout('direction','حالة الدائرة واتجاه التيار',stateText)+readout('omega','السرعة الزاوية ω',number(2*Math.PI*state.frequency),'rad/s');
    container.querySelector('[data-note]').innerHTML = multi
      ? state.coilCount===1?'مع الملف الواحد والمبدل المشقوق يكون التيار الخارجي موحد الاتجاه ونابض المقدار، ويعود للصفر كل نصف دورة. اختر ملفات أكثر لمقارنة الفكرة الواردة في الكتاب ص٧٢.':'يشرح الكتاب أن استخدام عدة ملفات بينها زوايا صغيرة، ومبدل عدد أجزائه ضعف عدد الملفات، يجعل التيار الخارجي موحد الاتجاه وثابتًا تقريبًا. المنحنى يوضح تناقص التغير نوعيًا؛ لا يحدد مقدار التيار أو نسبة التموج أو جهدًا عند زاوية بعينها.'
      : state.connection==='dc'
      ? 'المبدل يعكس اتصال طرفَي الملف بالفرشتين عند كل نصف دورة؛ لذلك يبقى التيار الخارجي في اتجاه واحد، بينما يظل مقداره نابضًا ويصل للصفر مرتين في الدورة. القوة الدافعة داخل الملف تظل مترددة. اختر تجربة تعدد الملفات لمقارنة تقليل التموج.'
      : 'كل فرشاة تلامس حلقة واحدة طوال الدوران؛ ينعكس تيار الحمل كل نصف دورة. عند فتح الحمل تبقى القوة الدافعة المستحثة بين الفرشتين، ويصبح التيار صفرًا. المولد يحوّل طاقة ميكانيكية إلى طاقة كهربائية.';
    if(multi) {
      container.querySelector('[data-multi-details]').innerHTML=`<div class="gb-multi-card"><span>عدد الملفات في الرسم</span><strong data-multi-reading="count">${number(state.coilCount)}</strong></div><div class="gb-multi-card"><span>أجزاء المبدل = ضعف عدد الملفات</span><strong data-multi-reading="segments">${number(state.coilCount*2)}</strong></div><div class="gb-multi-card"><span>الاستنتاج من المقارنة</span><strong>${state.coilCount===1?'تيار موحد الاتجاه نابض':'تغير أقل، وثبات تقريبي مع الملفات الأكثر'}</strong></div>`;
    }
    container.querySelector('[data-model-limits]').innerHTML=(multi
      ? 'هذه مقارنة نوعية من شرح الكتاب ص٧١–٧٢، وليست دائرة قياس متعددة الملفات. المنحنى رسم أصلي توضيحي بلا تدريج جهد أو تيار؛ سعة تموجه المرسومة ليست نسبة محسوبة. لا يشتق من أوضاع الفرشتين في المنظر التركيبي، ولا يمثل خريطة اللف أو التلامس. دوران المجموعة بطيء لتوضيح الأجزاء فقط؛ تغيير زاوية الرسم لا يعطي قراءة كهربية. اختر تجربة الملف الواحد المتردد أو المستمر للحساب والقياس.'
      : 'الحساب لمولد مثالي ذي ملف واحد يدور بانتظام: <bdi dir="ltr">emf = NBAω sinθ</bdi>، و<bdi dir="ltr">ω = 2πf</bdi>. تبدأ θ من وضع مستوى الملف العمودي على B؛ عند ٩٠° يوازي المستوى المجال. مقاومة الملف والفرش مهملة، والحمل أومي. الدوران المعروض بطيء وثابت للتوضيح، دورة كل ١٠ ثوانٍ؛ التردد f هو المستخدم في الحساب. مقبض الإدارة يختار زاوية الفحص؛ لا يقيس سرعة اليد ولا يغيّر f. إيقاف العرض يثبت زاوية الفحص؛ اختر f = 0 لاختبار السكون. وهج الحمل يوضح القدرة اللحظية نوعيًا دون درجة حرارة أو إضاءة مقيسة. لا نحسب تسارعًا أو عزمًا أو شرارة عند التلامس. قيم المنزلقات حدود تحكم وليست حدودًا عامة لأجهزة حقيقية.');
    const play=container.querySelector('[data-action="play"]');
    play.textContent=reduced.matches?'تقدّم ربع دورة دون حركة':moving?'أوقف العرض':'شغّل العرض البطيء';
    play.setAttribute('aria-pressed',String(moving));play.disabled=!multi&&state.frequency===0&&!reduced.matches;
    const toggle=container.querySelector('[data-action="switch"]');toggle.hidden=multi;toggle.textContent=state.closed?'افتح دائرة الحمل':'أغلق دائرة الحمل';toggle.setAttribute('aria-pressed',String(state.closed));
  }
  function paintRecords() {
    const measured=records.filter(record=>!record.qualitative), qualitative=records.filter(record=>record.qualitative);
    container.querySelector('[data-records]').innerHTML=records.length?(measured.length?`<table class="gb-table"><caption>قياسات المولد ذي الملف الواحد</caption><thead><tr><th>م</th><th>التوصيل</th><th>N</th><th>B (T)</th><th>A (m²)</th><th>f (Hz)</th><th>θ (°)</th><th>R (Ω)</th><th>emf الملف (V)</th><th>emf الخرج (V)</th><th>I (A)</th><th>الحمل</th></tr></thead><tbody>${measured.map((record,index)=>`<tr><th scope="row">${number(index+1)}</th><td>${record.connection==='dc'?'مبدل':'حلقتان'}</td>${['turns','field','area','frequency','angle','resistance','coilEmf','output','current'].map(key=>`<td><bdi dir="ltr">${esc(number(record[key]))}</bdi></td>`).join('')}<td>${record.closed?'مغلق':'مفتوح'}</td></tr>`).join('')}</tbody></table>`:'')+(qualitative.length?`<table class="gb-table"><caption>ملاحظات المقارنة النوعية — بلا قياس جهد أو تيار</caption><thead><tr><th>م</th><th>عدد الملفات</th><th>أجزاء المبدل</th><th>استنتاج المقارنة</th></tr></thead><tbody>${qualitative.map((record,index)=>`<tr><th scope="row">${number(index+1)}</th><td>${number(record.coilCount)}</td><td>${number(record.coilCount*2)}</td><td>${record.coilCount===1?'خرج موحد الاتجاه نابض؛ يعود للصفر كل نصف دورة':'الملفات الأكثر تجعل الخرج أقرب إلى الثبات، وفق الشرح النوعي للكتاب'}</td></tr>`).join('')}</tbody></table>`:''):'<p class="gb-empty">لا توجد قراءات أو ملاحظات بعد. اختر حالة ثم سجّلها.</p>';
  }
  function stop() { moving=false;if(frame)cancelAnimationFrame(frame);frame=0;previous=0;container.querySelector('[data-readings]')?.setAttribute('aria-live','polite'); }
  function tick(timestamp) {
    if(!moving||!container.isConnected)return stop();
    const dt=previous?Math.min((timestamp-previous)/1000,.1):0;previous=timestamp;
    state.angle=(state.angle+dt*36)%360;paint();frame=requestAnimationFrame(tick);
  }
  function quarter() { stop();state.angle=(Math.floor((state.angle+1e-8)/90)+1)*90;if(state.angle>360)state.angle=90;paint(); }
  container.addEventListener('pointerdown',event=>{
    const crank=event.target.closest('[data-gqa-crank]');if(!crank||event.button!==0)return;
    stop();drag={id:event.pointerId,startX:event.clientX,startAngle:state.angle,scale:crank.ownerSVGElement.viewBox.baseVal.width/crank.ownerSVGElement.getBoundingClientRect().width};
    crank.setPointerCapture(event.pointerId);crank.focus();event.preventDefault();paint();
  },{signal});
  container.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    state.angle=((drag.startAngle+(event.clientX-drag.startX)*drag.scale*1.5)%360+360)%360;paint();event.preventDefault();
  },{signal});
  const releaseDrag=event=>{if(drag&&event.pointerId===drag.id){drag=null;paint();}};
  container.addEventListener('pointerup',releaseDrag,{signal});container.addEventListener('pointercancel',releaseDrag,{signal});
  container.addEventListener('keydown',event=>{
    const crank=event.target.closest('[data-gqa-crank]'),sw=event.target.closest('[data-gqa-switch]');
    if(sw&&(event.key==='Enter'||event.key===' ')){event.preventDefault();stop();state.closed=!state.closed;paint();return;}
    if(!crank)return;
    const delta={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5,PageUp:45,PageDown:-45}[event.key];
    if(delta!==undefined||event.key==='Home'||event.key==='End'||event.key==='Enter'||event.key===' '){
      event.preventDefault();stop();state.angle=event.key==='Home'?0:event.key==='End'?360:((state.angle+(delta??90))%360+360)%360;paint();
    }
  },{signal});
  container.addEventListener('input',event=>{
    if(event.target.matches('input[data-key]')){stop();state[event.target.dataset.key]=Number(event.target.value);paint();}
  },{signal});
  container.addEventListener('change',event=>{
    const key=event.target.dataset.key;
    if(event.target.matches('select[data-key]')){stop();state[key]=key==='connection'?event.target.value:Number(event.target.value);if(key==='coilCount')state.selectedCoil=Math.min(state.selectedCoil,state.coilCount-1);paint();}
  },{signal});
  container.addEventListener('click',event=>{
    if(event.target.closest('[data-gqa-switch]')){stop();state.closed=!state.closed;paint();return;}
    const button=event.target.closest('button[data-action]');if(!button)return;
    if(button.dataset.action.startsWith('view-')){apparatusView=button.dataset.action.slice(5);paint();return;}
    switch(button.dataset.action){
      case 'play': if(reduced.matches){quarter();break;}if(moving)stop();else if(state.connection==='multi'||state.frequency>0){moving=true;previous=0;container.querySelector('[data-readings]').setAttribute('aria-live','off');frame=requestAnimationFrame(tick);}paint();break;
      case 'quarter':quarter();break;
      case 'switch':stop();state.closed=!state.closed;paint();break;
      case 'reset':stop();state={...initial};apparatusView='all';paint();container.querySelector('[data-status]').textContent='عادت قيم المنضدة إلى البداية؛ بقي دفتر القياسات للمقارنة.';break;
      case 'record':records.push({...state,...reading()});records=records.slice(-32);paintRecords();container.querySelector('[data-status]').textContent=state.connection==='multi'?'سُجل استنتاج المقارنة النوعية دون قياسات عددية.':`سُجلت القراءة عند زاوية ${number(state.angle,1)}°.`;break;
      case 'clear':records=[];paintRecords();container.querySelector('[data-status]').textContent='مُسح دفتر القياسات.';break;
    }
  },{signal});
  reduced.addEventListener('change',()=>{stop();paint();},{signal});
  window.addEventListener('resize',()=>paint(),{signal});
  paint();paintRecords();
  return ()=>{stop();controller.abort();};
}
