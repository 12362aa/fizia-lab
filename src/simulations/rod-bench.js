import { rodCircuitReading } from '../physics/rod-bench.js';
import { flemingRightHand, rodDerivation } from './rod-explainer.js';
import { createRodApparatus } from './rod-apparatus.js';

const initial = Object.freeze({
  fieldT: 0.2, lengthM: 0.1, speedMps: 7, angleDeg: 90, resistanceOhm: 10,
  velocitySign: 1, fieldIntoPageSign: 1, closed: true, positionM: 0.18,
});
const cloneInitial = () => ({ ...initial });

function number(value, digits = 3) {
  return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: digits }).format(value);
}

function range(id, label, unit, min, max, step, value, help = '') {
  return `<label class="rod-control" for="${id}">
    <span class="rod-control-heading"><span>${label}</span><output for="${id}" data-output="${id}" dir="ltr"></output></span>
    <input id="${id}" type="range" ${id==='rod-position'?'dir="ltr"':''} min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}" aria-valuetext="${number(value)} ${unit}">
    ${help ? `<small>${help}</small>` : ''}
  </label>`;
}

function css() {
  return `<style>
  .rod-lab{--rod-ink:var(--ink,#20312f);--rod-soft:var(--ink-soft,#586764);--rod-line:var(--line,#c5d2ce);--rod-paper:var(--surface,#fff);--rod-accent:var(--accent,#148276);--rod-strong:var(--accent-strong,#075b55);--rod-fill:var(--accent-soft,#edf6f3);color:var(--rod-ink);display:grid;gap:1rem;font-family:inherit;min-width:0}
  .rod-toolbar,.rod-actions,.rod-switches,.rod-views{display:flex;align-items:center;justify-content:space-between;gap:.65rem;flex-wrap:wrap}
  .rod-toolbar{border-bottom:1px solid var(--rod-line);padding-bottom:.8rem}
  .rod-tag{font-weight:700;color:var(--rod-strong)}
  .rod-lab button{font:inherit;color:var(--rod-ink);background:var(--rod-paper);border:1px solid var(--rod-line);border-radius:.65rem;padding:.52rem .75rem;cursor:pointer;touch-action:manipulation;min-height:44px}
  .rod-lab button:hover{border-color:var(--rod-accent)}
  .rod-lab button[aria-pressed="true"]{background:var(--rod-fill);border-color:var(--rod-accent);color:var(--rod-strong)}
  .rod-lab button:focus-visible,.rod-lab input:focus-visible{outline:3px solid #e4a93a;outline-offset:2px}
  .rod-intro,.rod-note,.rod-footnote{margin:0;line-height:1.65}
  .rod-note{background:var(--rod-fill);border-inline-start:4px solid var(--rod-accent);padding:.75rem 1rem;border-radius:.5rem}
  .rod-footnote,.rod-control small,.rod-caption{font-size:.88rem;color:var(--rod-soft);line-height:1.55}
  .rod-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,225px),1fr));gap:.85rem}
  .rod-control{display:grid;gap:.45rem;padding:.7rem .8rem;border:1px solid var(--rod-line);border-radius:.75rem;background:var(--rod-paper);min-width:0}
  .rod-control-heading{display:flex;justify-content:space-between;gap:.5rem;align-items:baseline;font-weight:650}
  .rod-control output{color:var(--rod-strong);white-space:nowrap;font-variant-numeric:tabular-nums}
  .rod-control input{width:100%;min-height:30px;accent-color:var(--rod-accent);touch-action:pan-y}
  .rod-console{display:grid;grid-template-columns:minmax(0,1fr);gap:.7rem;min-width:0}
  .rod-stage{overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;border:1px solid var(--rod-line);border-radius:1rem;background:var(--rod-paper);min-width:0;max-width:100%;touch-action:pan-x pan-y;scrollbar-color:var(--rod-accent) var(--rod-fill);scrollbar-width:auto}
  .rod-stage svg{display:block;width:100%;height:auto;max-height:470px}
  .rod-stage:focus-visible,.rod-table-wrap:focus-visible{outline:3px solid #e4a93a;outline-offset:3px}
  .rod-diagram-help,.rod-diagram-nav,.rod-table-help{display:none}
  .rod-svg-text{fill:var(--rod-ink);font-size:15px;font-weight:650;text-anchor:middle;dominant-baseline:middle;font-family:inherit}
  .rod-svg-small{fill:var(--rod-soft);font-size:12px;font-weight:600;text-anchor:middle;dominant-baseline:middle;font-family:inherit}
  .rod-metal{stroke:#647c78;stroke-width:10;stroke-linecap:round}.rod-metal-highlight{stroke:#d5e2de;stroke-width:3}
  .rod-wire{fill:none;stroke:var(--rod-accent);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
  .rod-bar{stroke:#bd8740;stroke-width:11;stroke-linecap:round}.rod-bar-core{stroke:#f5cd82;stroke-width:3;stroke-linecap:round}
  .rod-field{fill:var(--rod-soft);font-size:18px;font-weight:700;text-anchor:middle;dominant-baseline:middle}
  .rod-switch{stroke:var(--rod-ink);stroke-width:3;stroke-linecap:round;fill:none}
  .rod-meter-case{fill:var(--rod-paper);stroke:var(--rod-line);stroke-width:2}.rod-meter-needle{stroke:#bd5147;stroke-width:4;stroke-linecap:round}
  .rod-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:.55rem}
  .rod-reading{display:grid;gap:.25rem;padding:.65rem .75rem;background:var(--rod-fill);border-radius:.65rem;min-width:0}
  .rod-reading span{font-size:.84rem;color:var(--rod-soft)}.rod-reading strong{font-size:1.08rem;color:var(--rod-strong);overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
  .rod-bottom{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:1rem}
  .rod-card{border:1px solid var(--rod-line);border-radius:.8rem;padding:.8rem;min-width:0;background:var(--rod-paper)}
  .rod-card h4{margin:0 0 .45rem;font-size:1rem}.rod-caption{margin:.35rem 0 0}
  .rod-vector{display:block;width:min(100%,310px);height:auto;margin:auto}
  .rod-hand{display:block;width:min(100%,380px);height:auto;margin:auto}.rod-finger-buttons{display:flex;gap:.35rem;flex-wrap:wrap}.rod-finger-buttons button{flex:1}.rod-sweep{display:grid;gap:.65rem}
  .rod-vector text{fill:var(--rod-ink);font-family:inherit;font-size:13px;font-weight:600;text-anchor:middle;dominant-baseline:middle}
  .rod-plot{display:block;width:100%;height:auto;max-height:235px}.rod-plot text{fill:var(--rod-soft);font-family:inherit;font-size:12px;text-anchor:middle}
  .rod-plot-axis,.rod-plot-grid,.rod-plot-line{fill:none}.rod-plot-axis{stroke:var(--rod-ink);stroke-width:1.5}.rod-plot-grid{stroke:var(--rod-line);stroke-width:1;stroke-dasharray:3 4}
  .rod-plot-line{fill:none;stroke:var(--rod-accent);stroke-width:3}.rod-plot-point{fill:var(--rod-paper);stroke:#bb7042;stroke-width:2}
  .rod-table-wrap{overflow-x:auto;max-width:100%;border-radius:.5rem}.rod-table{border-collapse:collapse;width:100%;min-width:680px;font-size:.9rem}
  .rod-table th,.rod-table td{padding:.48rem .55rem;border-bottom:1px solid var(--rod-line);text-align:center;white-space:nowrap}.rod-table th{background:var(--rod-fill);color:var(--rod-strong)}
  .rod-empty{color:var(--rod-soft);margin:.35rem 0}.rod-status{min-height:1.5em;color:var(--rod-strong)}
  @media(max-width:760px){.rod-stage svg{width:760px;min-width:760px;max-height:none}.rod-svg-small{font-size:15px}.rod-svg-text{font-size:17px}.rod-diagram-help{display:block;margin:0;padding:.6rem .75rem;background:var(--rod-fill);border-radius:.6rem;color:var(--rod-strong);font-size:.9rem;line-height:1.6}.rod-diagram-nav{display:flex;gap:.5rem;flex-wrap:wrap}.rod-diagram-nav button{flex:1}.rod-table-help{display:block}}
  @media(max-width:520px){.rod-toolbar{align-items:flex-start}.rod-actions{width:100%}.rod-actions button{flex:1}.rod-reading strong{font-size:1rem}.rod-control{padding:.6rem}.rod-plot text{font-size:16px}}
  @media(prefers-reduced-motion:reduce){.rod-lab *{scroll-behavior:auto!important;transition-duration:.001ms!important;animation-duration:.001ms!important}}
  </style>`;
}

function vectorDrawing(state) {
  const angle = state.angleDeg * Math.PI / 180;
  const x = 95 + state.velocitySign * Math.cos(angle) * 54;
  const y = 62 - state.fieldIntoPageSign * Math.sin(angle) * 48;
  const velocityTip = 95 + state.velocitySign * 76;
  const arcStartX = 95 + state.velocitySign * 24;
  const arcEndX = 95 + state.velocitySign * Math.cos(angle) * 24;
  const arcEndY = 62 - state.fieldIntoPageSign * Math.sin(angle) * 24;
  const sweep = state.velocitySign * state.fieldIntoPageSign > 0 ? 0 : 1;
  return `<svg class="rod-vector" viewBox="0 0 220 132" role="img" aria-label="رسم متجهي لزاوية الحركة والمجال في قاعدة فلمنج اليمنى">
    <defs><marker id="rod-vector-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
    <path d="M95 62H${velocityTip}" stroke="var(--rod-accent)" stroke-width="3" marker-end="url(#rod-vector-arrow)"/>
    <path d="M95 62V15" stroke="var(--rod-soft)" stroke-width="2" stroke-dasharray="4 4"/>
    <path d="M95 62L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#bd8740" stroke-width="3" marker-end="url(#rod-vector-arrow)"/>
    <path d="M${arcStartX} 62A24 24 0 0 ${sweep} ${arcEndX} ${arcEndY}" fill="none" stroke="var(--rod-ink)" stroke-width="1.5"/>
    <text x="${95+state.velocitySign*56}" y="48">v ${state.velocitySign>0?'→':'←'}</text>
    <text x="${(x+(x>95?10:-10)).toFixed(1)}" y="${(y+(y<62?-7:13)).toFixed(1)}">B</text>
    <text x="125" y="83">θ=${number(state.angleDeg,0)}°</text>
    <text x="106" y="118">B⊥ = B sin θ ${state.fieldIntoPageSign>0?'إلى الداخل ×':'إلى الخارج •'}</text>
  </svg>`;
}

function plot(records) {
  const fixed = records.length >= 2 && records.every(row => row.fieldT === records[0].fieldT && row.lengthM === records[0].lengthM && row.angleDeg === records[0].angleDeg);
  if (!fixed) return `<div data-rod-analysis class="rod-status">${records.length < 2 ? 'سجّل قياسين على الأقل.' : 'ثبّت B وℓ وθ، وغيّر v لتحليل العلاقة.'}</div><svg class="rod-plot" viewBox="0 0 360 220" role="img" aria-label="منحنى القوة الدافعة مقابل السرعة ينتظر قياسين مع ثبات بقية المتغيرات"><path class="rod-plot-axis" d="M48 20V174H335"/><text x="190" y="205">السرعة v (m/s)</text><text x="20" y="22">emf (V)</text></svg>`;
  const denominator = records.reduce((sum, row) => sum + row.speedMps ** 2, 0);
  const slope = denominator ? records.reduce((sum, row) => sum + row.speedMps * row.emfV, 0) / denominator : 0;
  const expected = records[0].fieldT * records[0].lengthM * Math.sin(records[0].angleDeg * Math.PI / 180);
  const maxV = Math.max(1, ...records.map(row => row.speedMps));
  const maxE = Math.max(0.01, ...records.map(row => row.emfV), expected * maxV);
  const x = value => 55 + value / maxV * 270;
  const y = value => 168 - value / maxE * 130;
  const dots = records.map(row => `<circle class="rod-plot-point" cx="${x(row.speedMps)}" cy="${y(row.emfV)}" r="5"><title>v=${number(row.speedMps)} m/s، emf=${number(row.emfV)} V</title></circle>`).join('');
  return `<div data-rod-analysis class="rod-status">الميل المقاس = ${number(slope,4)} V/(m/s)؛ المتوقع Bℓ sinθ = ${number(expected,4)} V/(m/s).</div>
    <svg class="rod-plot" viewBox="0 0 360 220" role="img" aria-label="منحنى القوة الدافعة المستحثة مقابل السرعة عند ثبات المجال وطول القضيب والزاوية">
    <path class="rod-plot-grid" d="M55 103H325M55 38H325"/><path class="rod-plot-axis" d="M55 20V168H330"/>
    <path class="rod-plot-line" d="M${x(0)} ${y(0)}L${x(maxV)} ${y(slope*maxV)}"/>${dots}
    <text x="190" y="205">السرعة v (m/s)</text><text x="35" y="22">emf (V)</text><text x="48" y="183">0</text><text x="325" y="183">${number(maxV)}</text>
    </svg>`;
}

export function mountRodBench(container) {
  const controller = new AbortController();
  const { signal } = controller;
  let state = cloneInitial(), records = [], moving = false, frame = 0, lastFrame = 0;
  let referenceM = initial.positionM, handFocus = 'movement', apparatus, atBoundary = false;
  let apparatusView = 'all';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const minimumPositionM = 0.04, maximumPositionM = 0.36;
  const clampPosition = value => Math.min(maximumPositionM, Math.max(minimumPositionM, value));
  container.innerHTML = `${css()}<section class="rod-lab" aria-label="منضدة القوة الدافعة المستحثة في قضيب متحرك" dir="rtl">
    <header class="rod-toolbar"><span class="rod-tag">تجربة القضيب المنزلق · شكل الكتاب ٣‑٧، ص٦٥</span>
      <div class="rod-actions"><button type="button" data-action="move" aria-pressed="false">شغّل عرض الحركة</button><button type="button" data-action="reset">إعادة ضبط</button></div>
    </header>
    <p class="rod-intro">قضيب موصل يلامس سكتين معدنيتين عبر مشبكين منزلقين. اسحب المقبض أو شغّل العرض، ثم جرّب فتح المفتاح وعكس الحركة أو المجال؛ تتبع التيار حتى الجلفانومتر.</p>
    <div class="rod-controls">
      ${range('rod-field','كثافة الفيض B','T',0,1,0.05,state.fieldT)}
      ${range('rod-length','طول القضيب ℓ','m',0.1,0.2,0.01,state.lengthM)}
      ${range('rod-speed','مقدار السرعة v','m/s',0,10,0.5,state.speedMps)}
      ${range('rod-angle','الزاوية بين v وB: θ','°',0,180,5,state.angleDeg)}
      ${range('rod-resistance','المقاومة الكلية R','Ω',2,50,1,state.resistanceOhm,'مقاومة نموذجية للدائرة مع الجلفانومتر.')}
    </div>
    <div class="rod-switches" role="group" aria-label="اتجاهات الحركة والمجال وحالة الدائرة">
      <button type="button" data-action="reverse-motion" aria-pressed="false">اعكس الحركة: إلى اليسار</button>
      <button type="button" data-action="reverse-field" aria-pressed="false">اعكس المجال: إلى الخارج •</button>
      <button type="button" data-action="switch" aria-pressed="true" data-switch>افتح الدائرة</button>
    </div>
    <div class="rod-console">
      <p class="rod-direct-help" id="rod-drag-help">اسحب المقبض الأخضر لتحدد إزاحة القضيب واتجاهها. بالكيبورد: السهمان يغيّران الموضع، وShift لخطوة أكبر، وHome/End لطرفي السكة. الحساب يستخدم مقدار السرعة v المختار، ولا يقيس سرعة يدك.</p>
      <div class="rod-view-buttons" role="group" aria-label="تكبير تفاصيل الجهاز"><button type="button" data-action="view-all" aria-pressed="true">الجهاز كاملًا</button><button type="button" data-action="view-rod" aria-pressed="false">قرّب القضيب</button><button type="button" data-action="view-meter" aria-pressed="false">قرّب العداد</button></div>
      <div class="rod-stage rod-apparatus-stage" data-rod-stage dir="ltr"></div>
      <p class="rod-display-state" data-rod-display aria-live="polite"></p>
      <div class="rod-position-control">${range('rod-position','موضع القضيب x','m',0.04,0.36,0.001,state.positionM)}<button type="button" data-action="rest">اجعل السرعة صفرًا</button></div>${vectorDrawing(state)}
    </div>
    <div class="rod-readings" aria-live="polite" aria-atomic="true">
      <div class="rod-reading"><span>مقدار القوة الدافعة المستحثة</span><strong data-reading="emf" dir="ltr"></strong></div>
      <div class="rod-reading"><span>التيار الاصطلاحي في الدائرة</span><strong data-reading="current" dir="ltr"></strong></div>
      <div class="rod-reading"><span>اتجاه التيار في القضيب</span><strong data-reading="direction"></strong></div>
      <div class="rod-reading"><span>حالة الجلفانومتر</span><strong data-reading="meter"></strong></div>
      <div class="rod-reading"><span>موضع القضيب على السكتين</span><strong data-reading="position" dir="ltr"></strong></div>
    </div>
    <p class="rod-note" data-note></p>
    <section class="rod-card rod-sweep"><div class="rod-toolbar"><h4>من الإزاحة إلى المساحة والفيض · ص٦٥</h4><button type="button" data-action="sweep-start">حدّد البداية هنا</button></div><div data-rod-derivation></div></section>
    <section class="rod-bottom">
      <article class="rod-card"><h4>اتجاه فلمنج لليد اليمنى</h4>
        <div class="rod-finger-buttons" role="group" aria-label="تحديد إصبع اليد اليمنى"><button type="button" data-finger="movement" aria-pressed="true">الإبهام · الحركة</button><button type="button" data-finger="field" aria-pressed="false">السبابة · المجال</button><button type="button" data-finger="current" aria-pressed="false">الوسطى · التيار</button></div><div data-rod-hand></div>
        <p>الإبهام مع حركة القضيب، والسبابة مع المجال، والوسطى تعطي اتجاه التيار المستحث. في مرجع الرسم: الحركة يمينًا والمجال إلى داخل الصفحة × ⇒ التيار في القضيب إلى أعلى.</p>
        <p class="rod-caption">إذا عكست الحركة أو المجال وحده انعكس اتجاه التيار؛ وعند عكسهما معًا يعود إلى اتجاهه الأول. للمولد الحركي الحالي نستخدم اليد اليمنى، لا اليد اليسرى الخاصة بقوة المحرك.</p>
      </article>
      <article class="rod-card"><h4>دفتر القياسات وتحليل العلاقة</h4>
        <div class="rod-actions"><button type="button" data-action="record">سجّل القياس</button><button type="button" data-action="clear-records">امسح السجل</button></div>
        <p class="rod-caption">ثبّت B وℓ وθ، وغيّر v. عندها يبيّن ميل منحنى emf مقابل v حاصل Bℓ sinθ.</p>
        <div data-rod-plot></div><p class="rod-caption rod-table-help">مرّر جدول القياسات أفقيًا لرؤية بقية الأعمدة.</p><div class="rod-table-wrap" tabindex="0" role="region" aria-label="جدول القياسات القابل للتمرير أفقيًا"><table class="rod-table"><thead><tr><th>#</th><th>B (T)</th><th>ℓ (m)</th><th>v (m/s)</th><th>θ</th><th>emf (V)</th><th>I (A)</th><th>الدائرة</th></tr></thead><tbody data-rod-records></tbody></table></div>
        <p class="rod-empty" data-rod-empty>لا توجد قياسات مسجلة بعد.</p>
      </article>
    </section>
    <p class="rod-footnote">العلاقة المعروضة مقدار emf = Bℓv sinθ كما في الكتاب (PDF71/ص65). يمثل الرسم مركبة المجال العمودية على الحركة B sinθ، واتجاهها × أو •. قيمة R وحدود المنزلقات إعدادات للمنضدة. مؤشر الجلفانومتر خطيّ للعرض بمدى ±٠٫١ A؛ تبقى القراءة الحقيقية عند تجاوز المدى. علامتا + و− توضحان قطبية القضيب ولا تقيسان مقدار الشحنة، والعلامات المتحركة تحدد اتجاه التيار فقط. حركة الشاشة مبطأة: ثانية عرض تقابل ٠٫٠٣٥ ثانية من الحركة بسرعة v. إيقاف العرض يجمد لقطة بقيمها؛ السكون الفيزيائي يتطلب v=0. لا يحاكي الجهاز قصور الملف أو مقاومة الهواء أو تغير الفيض الانتقالي.</p>
  </section>`;
  const lab = container.querySelector('.rod-lab');
  const find = selector => lab.querySelector(selector);
  const valueOf = id => Number(find(`#${id}`).value);

  function result() {
    return rodCircuitReading({ ...state, resistanceOhm: state.resistanceOhm, closed: state.closed });
  }

  function updateOutputs() {
    const pairs = [
      ['rod-field', state.fieldT, 'T'], ['rod-length', state.lengthM, 'm'],
      ['rod-speed', state.speedMps, 'm/s'], ['rod-angle', state.angleDeg, '°'],
      ['rod-resistance', state.resistanceOhm, 'Ω'], ['rod-position',state.positionM,'m'],
    ];
    for (const [id, value, unit] of pairs) {
      const formatted = `${number(value)} ${unit}`;
      find(`[data-output="${id}"]`).textContent = formatted;
      find(`#${id}`).setAttribute('aria-valuetext', formatted);
    }
  }

  function renderRecords() {
    find('[data-rod-records]').innerHTML = records.map((row, index) => `<tr>
      <th scope="row">${index+1}</th><td>${number(row.fieldT)}</td><td>${number(row.lengthM)}</td><td>${number(row.speedMps)}</td><td>${number(row.angleDeg,0)}°</td><td>${number(row.emfV,5)}</td><td>${number(row.currentA,5)}</td><td>${row.closed?'مغلقة':'مفتوحة'}</td></tr>`).join('');
    find('[data-rod-empty]').hidden = records.length > 0;
    find('[data-rod-plot]').innerHTML = plot(records);
  }

  function render() {
    const reading = result();
    apparatus.update(state, reading, referenceM, moving);
    find('#rod-position').value=String(state.positionM);
    find('[data-rod-derivation]').innerHTML = rodDerivation(state, referenceM);
    find('[data-rod-hand]').innerHTML = flemingRightHand(state, reading, handFocus);
    lab.querySelectorAll('[data-finger]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.finger === handFocus)));
    find('[data-reading="emf"]').textContent = `${number(reading.emfV,5)} V`;
    find('[data-reading="current"]').textContent = `${number(reading.currentA,5)} A`;
    find('[data-reading="direction"]').textContent = !state.closed ? 'لا يمر تيار — الدائرة مفتوحة' : reading.direction === 0 ? 'لا اتجاه مستحث عند هذه القيم' : reading.direction > 0 ? 'إلى أعلى ↑' : 'إلى أسفل ↓';
    const currentNeedle = reading.currentA === 0 ? 'عند الصفر' : reading.currentA>.1?`تجاوز مدى ±٠٫١ A · القراءة ${number(reading.currentA,4)} A`:`انحراف ${reading.direction>0?'موجب':'سالب'} · ${number(Math.min(100,Math.abs(reading.currentA)/0.1*100),0)}% من التدريج`;
    find('[data-reading="meter"]').textContent = state.closed ? currentNeedle : 'الدائرة مفتوحة؛ لا يمر تيار';
    find('[data-reading="position"]').textContent = `${number(state.positionM,2)} m`;
    find('[data-switch]').textContent = state.closed ? 'افتح الدائرة' : 'أغلق الدائرة';
    find('[data-switch]').setAttribute('aria-pressed', String(state.closed));
    find('[data-action="reverse-motion"]').setAttribute('aria-pressed', String(state.velocitySign < 0));
    find('[data-action="reverse-field"]').setAttribute('aria-pressed', String(state.fieldIntoPageSign < 0));
    find('[data-action="reverse-motion"]').textContent=state.velocitySign>0?'اعكس الحركة: إلى اليسار':'اعكس الحركة: إلى اليمين';
    find('[data-action="reverse-field"]').textContent=state.fieldIntoPageSign>0?'اعكس المجال: إلى الخارج •':'اعكس المجال: إلى الداخل ×';
    find('.rod-vector').outerHTML = vectorDrawing(state);
    const angleWords = state.angleDeg === 90 ? 'متعامدان' : state.angleDeg === 0 || state.angleDeg === 180 ? 'متوازيان' : `بينهما ${number(state.angleDeg,0)}°`;
    const why = reading.emfV === 0
      ? state.speedMps === 0 ? 'القضيب ساكن، لذلك لا يقطع خطوط الفيض.' : state.fieldT === 0 ? 'المجال معدوم، لذلك لا يتغير الفيض عبر الحلقة.' : 'الحركة موازية للمجال عند هذه الزاوية، لذلك sin θ = 0.'
      : `الحركة والمجال ${angleWords}. المركبة العمودية على الحركة B sin θ = ${number(state.fieldT*Math.sin(state.angleDeg*Math.PI/180),4)} T.`;
    const currentText = state.closed ? (reading.currentA ? 'ويمر تيار يحرّك مؤشر الجلفانومتر.' : 'والدائرة مغلقة لكن لا يتولد تيار عند هذه القيم.') : 'وتظل القوة الدافعة بين طرفي القضيب، لكن فتح الدائرة يمنع مرور التيار.';
    find('[data-note]').textContent = `العلاقة: emf = Bℓv sin θ. ${why} ${currentText}`;
    find('[data-action="move"]').textContent = moving ? 'جمّد العرض' : reduced.matches ? 'اعرض خطوة حركة' : 'شغّل عرض الحركة';
    find('[data-action="move"]').setAttribute('aria-pressed', String(moving));
    const display = state.speedMps === 0 ? 'سكون فعلي · v = 0' : moving ? 'عرض مبطأ للحركة' : atBoundary ? 'تجمّد العرض عند نهاية السكة' : 'لقطة مجمّدة عند السرعة المختارة';
    find('[data-rod-display]').innerHTML=`<strong>${display}</strong><small>${state.speedMps===0?'القوة الدافعة والتيار يساويان صفرًا.':`v = ${number(state.speedMps)} m/s في القانون والزمن؛ ${moving?'العرض أبطأ ٢٨٫٦ مرة تقريبًا.':atBoundary?'اسحب القضيب للداخل أو اعكس الحركة لاستئناف العرض.':'لم تتغير v؛ اضغط «اجعل السرعة صفرًا» لتمثيل السكون.'}`}</small>`;
    updateOutputs();
  }

  function stopMovement() {
    moving = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0; lastFrame = 0;
    if (lab.isConnected) render();
  }

  function animate(time) {
    if (!moving || !lab.isConnected) { stopMovement(); return; }
    const elapsed = lastFrame ? Math.min((time-lastFrame)/1000, .06) : 0;
    lastFrame = time;
    // Visual time is slowed for observation; numerical emf uses the selected textbook speed v.
    state.positionM = clampPosition(state.positionM + state.velocitySign * state.speedMps * elapsed * .035);
    if (state.positionM === minimumPositionM || state.positionM === maximumPositionM) {moving = false;atBoundary=true;}
    render();
    if (moving) frame = requestAnimationFrame(animate);
    else { frame=0;lastFrame=0; }
  }

  lab.addEventListener('input', event => {
    const input = event.target.closest('input[type="range"]');
    if (!input) return;
    if(input.id==='rod-position'){setPosition(valueOf(input.id),false);return;}
    stopMovement();atBoundary=false;
    referenceM=state.positionM;
    switch (input.id) {
      case 'rod-field': state.fieldT=valueOf(input.id);break;
      case 'rod-length': state.lengthM=valueOf(input.id);break;
      case 'rod-speed': state.speedMps=valueOf(input.id);break;
      case 'rod-angle': state.angleDeg=valueOf(input.id);break;
      case 'rod-resistance': state.resistanceOhm=valueOf(input.id);break;
    }
    render();
  }, { signal });

  lab.addEventListener('click', event => {
    const finger=event.target.closest('button[data-finger]');
    if(finger){handFocus=finger.dataset.finger;render();return;}
    const button=event.target.closest('button[data-action]');
    if(!button)return;
    switch(button.dataset.action){
      case 'move':
        if(moving){stopMovement();break;}
        if(state.speedMps===0){find('[data-note]').textContent='اختر سرعة أكبر من صفر لتحريك القضيب.';break;}
        if((state.positionM>=maximumPositionM&&state.velocitySign>0)||(state.positionM<=minimumPositionM&&state.velocitySign<0)){atBoundary=true;render();break;}
        atBoundary=false;
        if(reduced.matches){state.positionM=clampPosition(state.positionM+state.velocitySign*.04);atBoundary=state.positionM===minimumPositionM||state.positionM===maximumPositionM;render();break;}
        moving=true;lastFrame=0;render();frame=requestAnimationFrame(animate);break;
      case 'reset':
        stopMovement();state=cloneInitial();records=[];referenceM=initial.positionM;handFocus='movement';atBoundary=false;
        for(const [id,key] of [['rod-field','fieldT'],['rod-length','lengthM'],['rod-speed','speedMps'],['rod-angle','angleDeg'],['rod-resistance','resistanceOhm']])find(`#${id}`).value=String(state[key]);
        renderRecords();render();break;
      case 'switch': toggleSwitch();break;
      case 'rest': stopMovement();referenceM=state.positionM;state.speedMps=0;find('#rod-speed').value='0';atBoundary=false;render();break;
      case 'reverse-motion': stopMovement();atBoundary=false;referenceM=state.positionM;state.velocitySign*=-1;state.angleDeg=180-state.angleDeg;find('#rod-angle').value=String(state.angleDeg);render();break;
      case 'reverse-field': stopMovement();atBoundary=false;referenceM=state.positionM;state.fieldIntoPageSign*=-1;state.angleDeg=180-state.angleDeg;find('#rod-angle').value=String(state.angleDeg);render();break;
      case 'record': {
        const reading=result();
        records.push({fieldT:state.fieldT,lengthM:state.lengthM,speedMps:state.speedMps,angleDeg:state.angleDeg,emfV:reading.emfV,currentA:reading.currentA,closed:state.closed});
        renderRecords();break;
      }
      case 'clear-records': records=[];renderRecords();break;
      case 'sweep-start': stopMovement();referenceM=state.positionM;render();break;
      case 'view-all': case 'view-rod': case 'view-meter':
        apparatusView=button.dataset.action.replace('view-','');apparatus.setView(apparatusView);
        lab.querySelectorAll('.rod-view-buttons button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));break;
    }
  }, { signal });

  function setPosition(value, begin=false) {
    stopMovement();
    if(begin)referenceM=state.positionM;
    state.positionM=clampPosition(Math.round(value*1000)/1000);
    const direction=Math.sign(state.positionM-referenceM);
    if(direction&&direction!==state.velocitySign){state.velocitySign=direction;state.angleDeg=180-state.angleDeg;find('#rod-angle').value=String(state.angleDeg);}
    atBoundary=false;render();
  }
  function toggleSwitch() {state.closed=!state.closed;render();}
  apparatus=createRodApparatus(find('[data-rod-stage]'),{onPosition:setPosition,onSwitch:toggleSwitch,signal});
  reduced.addEventListener('change', () => { if(reduced.matches&&moving)stopMovement(); }, { signal });
  renderRecords();
  render();
  return () => { stopMovement(); controller.abort(); };
}
