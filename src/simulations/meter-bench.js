import {
  ammeterCurrents, ammeterLoading, ammeterShunt, galvanometerDeflection, OHMMETER,
  ohmmeterReading, voltmeterCurrent, voltmeterLoading, voltmeterMultiplier,
} from '../physics/chapter2.js';
import { bindLabMotion, circuitRange, circuitToolbar, renderRangeReadings } from './circuit-controls.js';
import { conversionDiagram, galvanometerDiagram, meterFace, ohmmeterDiagram } from './meter-drawing.js';

const numbers = new Intl.NumberFormat('en', { maximumFractionDigits: 6, useGrouping: false });
const format = value => value === Infinity ? '∞' : numbers.format(Math.abs(value) < 1e-10 ? 0 : value);
const unit = (value, symbol) => `<bdi dir="ltr">${format(value)} ${symbol}</bdi>`;
const ohms = value => value === Infinity ? '<bdi>∞</bdi>' : unit(value, 'Ω');
const reading = (id, label, value) => `<div><span>${label}</span><strong data-meter-reading="${id}">${value}</strong></div>`;
const rSub = sub => `<bdi>R<sub>${sub}</sub></bdi>`;
const vSub = sub => `<bdi>V<sub>${sub}</sub></bdi>`;
const iSub = sub => `<bdi>I<sub>${sub}</sub></bdi>`;

const meterOptions = {
  galvanometer: {
    views: [['top', 'من أعلى'], ['side', 'مقطع جانبي']],
    intro: 'مرّر تيارًا في الملف وراقب حركته حول القلب مع المؤشر. اعكس التيار ثم افصل المصدر وقارن مواضع الاتزان.',
    controls: [
      ['current', 'تيار الملف', 'μA', -400, 400, 10, 200],
      ['sensitivity', 'حساسية الجلفانومتر في التجربة', '°/μA', .05, .15, .01, .15],
    ],
  },
  ammeter: {
    views: [['internal', 'داخل الجهاز'], ['external', 'توصيل القياس']],
    intro: 'أدخل مجزئ التيار وراقب قسمة التيار بين الفرعين. جرّب إدخال الجهاز في مسار الحمل وقارن التيار قبل القياس وبعده.',
    rg: 2, ig: .005, unit: 'A',
    controls: [
      ['range', 'مدى الأميتر المطلوب', 'A', .01, 10, .01, 10],
      ['input', 'التيار المضبوط كنسبة من المدى', '%', 0, 100, 1, 100],
      ['load', 'المقاومة في فرع القياس', 'Ω', .1, 10, .1, 1],
    ],
  },
  voltmeter: {
    views: [['internal', 'داخل الجهاز'], ['external', 'توصيل القياس']],
    intro: 'أوصل المقاومة المضاعفة، وقارن الجهد على الملف بالجهد الكلي. بدّل طرفي الجهاز في دائرة القياس وراقب اتجاه تيار الملف.',
    rg: .1, ig: .001, unit: 'V',
    controls: [
      ['range', 'مدى الفولتميتر المطلوب', 'V', 1, 50, 1, 50],
      ['input', 'الجهد المضبوط كنسبة من المدى', '%', 0, 100, 1, 100],
      ['load', 'قيمة كل مقاومة في دائرة القياس', 'Ω', 100, 30000, 100, 1000],
    ],
  },
  ohmmeter: {
    views: [['circuit', 'دائرة الأوميتر'], ['display', 'المؤشر والعرض الرقمي']],
    intro: 'لامس طرفَي الأوميتر واضبط المقاومة المتغيرة حتى يصل المؤشر إلى صفر الأوم. بعد الضبط قِس مقاومة أو افتح الطرفين واقرأ التدريجين.',
    controls: [
      ['adjustment', 'مقاومة تصفير الجهاز', 'Ω', 0, OHMMETER.maxAdjustOhm, 5, 1000],
      ['battery', 'جهد البطارية', 'V', 1.2, 1.5, .01, 1.5],
      ['specimen', 'المقاومة الخارجية ' + rSub('x'), 'Ω', 0, 20000, 250, 3750],
    ],
  },
};

function buttons(mode) {
  if (mode === 'ohmmeter') return [
    ['short', 'لامس الطرفين'], ['sample', 'صِل المقاومة'], ['open', 'افتح الطرفين'],
  ];
  if (mode === 'galvanometer') return [['power', 'التيار موصّل'], ['reverse', 'اعكس التيار']];
  return [['power', 'التيار موصّل'], ['insert', mode === 'ammeter' ? 'المجزئ موصّل' : 'المضاعف موصّل'],
    ...(mode === 'voltmeter' ? [['reverse', 'بدّل الطرفين']] : [])];
}

function dialLabels(face, mode, limit) {
  if (mode === 'ohmmeter') return;
  const centered = mode === 'galvanometer';
  for (const tick of face.querySelectorAll('[data-meter-tick]')) {
    const fraction = Number(tick.dataset.meterTick) / 4;
    tick.textContent = format((centered ? 2 * fraction - 1 : fraction) * limit);
  }
}

function sensitivityGraph(sensitivity, now, samples) {
  const px = uA => 237 + uA * .441;
  const py = deg => 112 - deg * 1.38;
  const dot = ({ current, angle }, cls, radius) => `<circle cx="${px(current)}" cy="${py(angle)}" r="${radius}" class="${cls}"/>`;
  const edge = 400 * sensitivity;
  return `<svg viewBox="0 0 475 230" role="img" aria-label="زاوية الانحراف مقابل تيار الملف">
    <path class="magnetic-chart-axis" d="M60 ${py(0)}H413M237 28V196"/>
    <path class="magnetic-chart-curve" d="M${px(-400)} ${py(-edge)}L${px(400)} ${py(edge)}"/>
    ${samples.map(p => dot(p, 'magnetic-chart-sample', 6)).join('')}
    ${dot(now, 'magnetic-chart-live', 4)}
    <text x="60" y="139" text-anchor="middle">−400</text>
    <text x="222" y="131" text-anchor="end">0</text><text x="413" y="139" text-anchor="middle">400</text>
    <text x="467" y="105" text-anchor="end">I (μA)</text><text x="244" y="22">θ (°)</text>
    <text x="222" y="36" text-anchor="end">60</text><text x="222" y="199" text-anchor="end">−60</text>
  </svg>`;
}

export function mountMeterBench(container, modes, mode) {
  const config = meterOptions[mode];
  const gal = mode === 'galvanometer', ohm = mode === 'ohmmeter', ammeter = mode === 'ammeter';
  const controls = config.controls;
  const signalOwner = new AbortController();
  const { signal } = signalOwner;
  let view = config.views[0][0], power = true, inserted = true, reversed = false, probe = 'open';
  let drawnView;
  let sample, sensitivityLive;
  const samples = [];
  container.innerHTML = `<div class="circuit-lab meter-lab">
    ${circuitToolbar(modes, mode, 'اختيار تجربة الفصل الثاني')}
    <p class="circuit-intro">${config.intro}</p>
    <div class="circuit-console">
      <div class="circuit-view-options" role="group" aria-label="منظر جهاز القياس">
        ${config.views.map(([name,label]) => `<button type="button" class="small-button" data-meter-view="${name}">${label}</button>`).join('')}
      </div>
      <div class="meter-workspace">
        <div class="meter-instrument">
          <div class="meter-face-frame">${meterFace(mode)}</div>
          <div class="meter-face-readout"><strong data-meter-live-value></strong><span data-meter-live-status></span></div>
        </div>
        <div class="circuit-stage" dir="ltr"></div>
      </div>
      <div class="circuit-view-options meter-operations" role="group" aria-label="توصيل جهاز القياس">
        ${buttons(mode).map(([name,label]) => `<button type="button" class="small-button" data-meter-action="${name}">${label}</button>`).join('')}
      </div>
    </div>
    <div class="circuit-controls">${controls.map(([name,...args]) => circuitRange('meter-' + name, ...args)).join('')}</div>
    ${ohm ? `<div class="meter-fine-adjust cell-actions" role="group" aria-label="ضبط دقيق لمقاومة التصفير">
      <button type="button" class="small-button" data-meter-action="more">زِد الضبط <bdi>5 Ω</bdi></button>
      <button type="button" class="small-button" data-meter-action="less">خفّض الضبط <bdi>5 Ω</bdi></button>
    </div>` : ''}
    <div class="circuit-readings" data-meter-readings></div>
    <p class="circuit-insight" data-meter-note></p>
    ${gal || ohm ? `<section class="magnetic-notebook meter-notebook" aria-labelledby="meter-notebook-title">
      <h3 id="meter-notebook-title">${gal ? 'قِس الحساسية من القراءات' : 'دفتر قياس المقاومة'}</h3>
      <p>${gal ? 'سجّل قراءتين عند نفس الحساسية وقارن تغير الانحراف بتغير التيار.' : 'قارن قيمة المقاومة الموصولة بما يشير إليه التدريج عند تغيير جهد البطارية أو ضبط الصفر.'}</p>
      <div class="cell-actions">
        <button type="button" class="primary-button" data-meter-action="record">سجّل القراءة</button>
        <button type="button" class="small-button" data-meter-action="clear">امسح القراءات</button>
      </div>
      <p role="status" class="meter-record-status"></p>
      ${gal ? '<div class="magnetic-chart" dir="ltr"></div><p data-meter-slope></p>' : ''}
      <table class="circuit-table"><caption>القراءات المسجلة</caption>
        <thead><tr>${(gal ? ['التيار (μA)', 'الانحراف (°)', 'الحساسية (°/μA)']
          : ['البطارية (V)', 'الطرفان أو المقاومة', 'التيار (μA)', 'ما يشير إليه التدريج']).map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
        <tbody></tbody>
      </table>
    </section>` : ''}
  </div>`;
  const lab = container.firstElementChild;
  const q = selector => lab.querySelector(selector);
  const face = q('.meter-face-frame');
  const stage = q('.circuit-stage');
  const resetMotion = bindLabMotion(lab, signal);
  const fields = Object.fromEntries(controls.map(([name]) => [name, q('#meter-' + name)]));

  function paintDial(fraction, limit, value, status) {
    face.style.setProperty('--meter-angle', `${(Math.min(1, Math.max(0, fraction)) * 2 - 1) * 60}deg`);
    dialLabels(face, mode, limit);
    q('[data-meter-live-value]').innerHTML = value;
    q('[data-meter-live-status]').textContent = status;
  }

  function paintGalvanometer(v) {
    const current = power ? v.current : 0;
    const angle = galvanometerDeflection(current * 1e-6, v.sensitivity * 1e6);
    sensitivityLive = { current, angle, sensitivity: v.sensitivity };
    sample = sensitivityLive;
    paintDial((angle + 60) / 120, 60, unit(angle, '°'),
      current === 0 ? 'صفر المنتصف' : current > 0 ? 'انحراف يمينًا' : 'انحراف يسارًا');
    if (drawnView !== view) stage.innerHTML = galvanometerDiagram(view);
    stage.style.setProperty('--meter-rotation', `${angle}deg`);
    stage.style.setProperty('--meter-side-width', String(Math.cos(angle * Math.PI / 180)));
    for (const mark of stage.querySelectorAll('[data-meter-current-mark]')) {
      mark.textContent = current === 0 ? '0' : (current > 0) === (mark.dataset.meterCurrentMark === 'left') ? '⊙' : '⊗';
    }
    q('[data-meter-readings]').innerHTML = reading('current', 'التيار في الملف', unit(current, 'μA'))
      + reading('angle', 'زاوية الانحراف θ', unit(angle, '°'))
      + reading('sensitivity', 'الحساسية θ/I', unit(v.sensitivity, '°/μA'));
    q('[data-meter-note]').textContent = current === 0
      ? 'انعدم عزم المجال على الملف، فأعاده الزنبركان إلى الصفر. المجال الشعاعي باقٍ بين القطبين والقلب.'
      : 'يدور الملف والمؤشر معًا حتى يتزن عزم المجال مع عزم الزنبركين. حجم حركة الأجزاء في الرسم للتوضيح.';
  }

  function paintConversion(v) {
    const external = view === 'external';
    const { ig, rg } = config;
    const reference = power ? v.range * v.input / 100 : 0;
    const added = !inserted ? 0 : ammeter ? ammeterShunt(rg, ig, v.range) : voltmeterMultiplier(rg, ig, v.range);
    const equivalent = ammeter ? inserted ? ammeterCurrents(0, rg, added).equivalentOhm : rg : rg + added;
    const loaded = external
      ? ammeter ? ammeterLoading(reference, v.load, equivalent) : voltmeterLoading(reference, v.load, equivalent) : null;
    const measured = ammeter ? loaded?.currentA ?? reference : loaded?.voltageV ?? reference;
    const branches = ammeter && inserted ? ammeterCurrents(measured, rg, added) : null;
    const coilA = ammeter ? branches?.galvanometerA ?? measured : voltmeterCurrent(reversed ? -measured : measured, rg, added);
    const shuntA = branches?.shuntA ?? 0;
    const fraction = coilA / ig;
    const original = !inserted;
    const limit = original ? (ammeter ? ig * 1000 : ig * rg * 1000) : v.range;
    const dialModeUnit = original ? (ammeter ? 'mA' : 'mV') : config.unit;
    face.querySelector('.meter-dial-unit').textContent = dialModeUnit;
    const overload = Math.abs(fraction) > 1 + 1e-10;
    const meterValue = original ? measured * 1000 : measured;
    paintDial(fraction, limit, unit(ammeter || !reversed ? meterValue : -meterValue, dialModeUnit),
      overload ? 'تيار الملف يتجاوز حدّ المدى' : fraction < 0 ? 'قطبية معكوسة، المؤشر عند طرف الصفر'
        : original ? 'المدى الأصلي للجلفانومتر' : 'قراءة الجهاز بعد التحويل');
    stage.innerHTML = conversionDiagram(mode, {
      currentA: ammeter ? measured : loaded?.totalA ?? coilA,
      coilA, shuntA, connected: inserted, reversed, loadA: loaded?.loadA,
      volts: loaded ? `${format(loaded.supplyV)} V` : '', loadLabel: `${format(v.load)} Ω`,
    }, external);
    fields.load.closest('label').hidden = !external;
    q('[data-meter-readings]').innerHTML = reading('added', ammeter ? 'مجزئ التيار ' + rSub('s') : 'مضاعف الجهد ' + rSub('m'),
      inserted ? ohms(added) : 'مفصول')
      + reading('equivalent', 'مقاومة الجهاز الكلية', ohms(equivalent))
      + reading('coil', 'تيار الملف الآن ' + iSub('g'), unit(coilA * 1000, 'mA'))
      + (ammeter ? reading('shunt', 'تيار المجزئ ' + iSub('s'), unit(shuntA, 'A'))
        + reading('drop', 'فرق الجهد على طرفي الجهاز', unit(coilA * rg, 'V'))
        : reading('coil-voltage', 'فرق الجهد على الملف ' + vSub('g'), unit(coilA * rg, 'V'))
        + reading('multiplier-voltage', 'فرق الجهد على المضاعف ' + vSub('m'), unit(coilA * added, 'V')))
      + (external ? reading('reference', 'قبل تركيب الجهاز', unit(reference, config.unit))
        + reading('measured', 'بعد تركيب الجهاز', unit(measured, config.unit)) : '');
    q('[data-meter-note]').textContent = external ? (ammeter
      ? 'الجهاز على التوالي مع الحمل. مقاومته ترفع مقاومة المسار، فينخفض التيار عن قيمته قبل التركيب.'
      : 'الجهاز على التوازي مع إحدى المقاومتين. كلما كبرت مقاومته قل التيار المسحوب وبقي جهد الحمل أقرب إلى قيمته الأصلية.')
      : !inserted ? (ammeter ? 'المجزئ مفصول. تيار الدخل كله يمر في ملف الجلفانومتر.'
        : 'المضاعف مفصول. فرق الجهد كله يقع على ملف الجلفانومتر.')
      : ammeter ? 'تيار الدخل ينقسم بين الملف والمجزئ، والجهد على فرعيهما واحد.'
        : 'التيار نفسه يمر في الملف والمضاعف، وفرق الجهد الكلي يساوي مجموع الهبوط عليهما.';
  }

  function paintOhmmeter(v) {
    const rx = probe === 'open' ? Infinity : probe === 'short' ? 0 : v.specimen;
    const m = ohmmeterReading(v.battery, v.adjustment, rx);
    const indicated = m.indicatedOhm === null ? 'خارج التدريج' : ohms(Math.round(m.indicatedOhm));
    sample = {
      cells: [unit(v.battery, 'V'), ohms(rx), unit(m.currentA * 1e6, 'μA'), indicated],
      key: [probe, v.battery, v.adjustment, rx].join('/'),
    };
    paintDial(m.fraction, 1, indicated, m.overload ? 'تجاوز تيار الملف نهاية التدريج'
      : m.zeroCorrect ? 'صفر الأوم مضبوط' : 'صفر الأوم يحتاج ضبطًا');
    stage.innerHTML = view === 'circuit' ? ohmmeterDiagram({
      currentA: m.currentA, probe,
      battery: `${format(v.battery)} V`, adjustment: `${format(v.adjustment)} Ω`,
    }) : `<div class="meter-display-example" dir="rtl">
      <div class="meter-display-shell"><span>العرض الرقمي</span><strong>${indicated}</strong></div>
      <p>الأرقام هنا تعرض قيمة التدريج نفسه. المؤشر التناظري يبيّن القيمة بموضعه على القوس.</p>
    </div>`;
    fields.specimen.disabled = probe !== 'sample';
    q('[data-meter-readings]').innerHTML = reading('sample', 'المقاومة الموصولة ' + rSub('x'), ohms(rx))
      + reading('current', 'تيار الجهاز', unit(m.currentA * 1e6, 'μA'))
      + reading('internal', 'المقاومة الكلية داخل الجهاز', ohms(m.internalOhm))
      + reading('fraction', 'تيار الملف نسبةً إلى تيار نهاية التدريج', unit(m.fraction * 100, '%'));
    q('[data-meter-note]').textContent = !m.zeroReachable
      ? 'جهد البطارية في هذا الإعداد لا يتيح بلوغ نهاية التدريج حتى عند أقل مقاومة متغيرة.'
      : probe === 'open' ? 'الطرفان مفتوحان. التيار صفر، ويقف المؤشر عند اللانهاية.'
      : probe === 'short' ? (m.zeroCorrect ? 'المؤشر عند صفر الأوم. صِل المقاومة المجهولة لتقيسها.'
        : m.overload ? 'زِد المقاومة المتغيرة حتى يصل التيار إلى 400 μA.' : 'خفّض المقاومة المتغيرة حتى يصل التيار إلى 400 μA.')
      : v.battery !== OHMMETER.batteryV ? 'تغيّر جهد البطارية. قارن قيمة المقاومة الموصولة بالتدريج المطبوع لبطارية 1.5 V.'
      : m.zeroCorrect ? 'تزداد المقاومة كلما قل التيار. اقرأ القيمة على تدريج الأوم العلوي.'
      : 'ارجع إلى تلامس الطرفين واضبط صفر الأوم قبل اعتماد القياس.';
  }

  function updateNotebook() {
    if (!gal && !ohm) return;
    if (gal) {
      const sensitivity = sensitivityLive.sensitivity;
      const points = samples.filter(p => p.sensitivity === sensitivity);
      q('.magnetic-chart').innerHTML = sensitivityGraph(sensitivity, sensitivityLive, points);
      const [first, second] = points.slice(-2);
      q('[data-meter-slope]').innerHTML = second
        ? 'ميل آخر نقطتين عند الإعداد الحالي ' + unit((second.angle - first.angle) / (second.current - first.current), '°/μA')
        : 'سجّل قراءتين بتيارين مختلفين عند الحساسية نفسها لاستخراج الميل.';
    }
    const rows = gal ? samples.map(p => [unit(p.current, 'μA'), unit(p.angle, '°'), unit(p.sensitivity, '°/μA')])
      : samples.map(p => p.cells);
    q('tbody').innerHTML = rows.length ? rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${gal ? 3 : 4}">سجّل أول قراءة من المنضدة.</td></tr>`;
  }

  function update() {
    const v = Object.fromEntries(Object.entries(fields).map(([name,input]) => [name, input.valueAsNumber]));
    for (const b of lab.querySelectorAll('[data-meter-view]')) b.setAttribute('aria-pressed', b.dataset.meterView === view);
    if (ohm) {
      for (const b of lab.querySelectorAll('.meter-operations button')) b.setAttribute('aria-pressed', b.dataset.meterAction === probe);
      paintOhmmeter(v);
    } else {
      const powerButton = q('[data-meter-action="power"]');
      powerButton.setAttribute('aria-pressed', power);
      powerButton.textContent = power ? 'التيار موصّل' : 'التيار مفصول';
      if (gal) paintGalvanometer(v);
      else {
        const partButton = q('[data-meter-action="insert"]');
        partButton.setAttribute('aria-pressed', inserted);
        partButton.textContent = (ammeter ? 'المجزئ' : 'المضاعف') + (inserted ? ' موصّل' : ' مفصول');
        if (!ammeter) q('[data-meter-action="reverse"]').setAttribute('aria-pressed', reversed);
        paintConversion(v);
      }
    }
    drawnView = view;
    renderRangeReadings(lab, format);
    updateNotebook();
  }

  function reset() {
    for (const [name, , , , , , initial] of controls) fields[name].value = initial;
    view = config.views[0][0];
    power = inserted = true;
    reversed = false;
    probe = 'open';
    samples.length = 0;
    const status = q('.meter-record-status');
    if (status) status.textContent = '';
    resetMotion();
  }

  lab.addEventListener('input', event => {
    if (event.target.matches('input[type=range]')) update();
  }, { signal });
  lab.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const action = button.dataset.meterAction;
    const nextView = button.dataset.meterView;
    if (nextView) view = nextView;
    else if (button.dataset.boardAction === 'reset') reset();
    else if (action === 'power') power = !power;
    else if (action === 'reverse') {
      if (gal) fields.current.value = -fields.current.valueAsNumber;
      else reversed = !reversed;
    } else if (action === 'insert') inserted = !inserted;
    else if (action === 'more') fields.adjustment.stepUp();
    else if (action === 'less') fields.adjustment.stepDown();
    else if (ohm && ['open', 'short', 'sample'].includes(action)) probe = action;
    else if (action === 'record') {
      const duplicate = gal ? samples.some(p => p.current === sample.current && p.sensitivity === sample.sensitivity)
        : samples.some(p => p.key === sample.key);
      if (!duplicate) samples.push(sample);
      q('.meter-record-status').textContent = duplicate ? 'سُجّلت هذه القراءة بالفعل.' : 'سُجّلت القراءة.';
    } else if (action === 'clear') {
      samples.length = 0;
      q('.meter-record-status').textContent = 'مُسحت القراءات.';
    } else return;
    update();
  }, { signal });
  update();
  return () => signalOwner.abort();
}
