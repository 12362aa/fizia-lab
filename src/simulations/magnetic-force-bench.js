import { magneticDirectionAngle, magneticMoment, coilTorqueZ, parallelWiresForce, straightWireField, wireForceZ } from '../physics/chapter2.js';
import { bindLabMotion, circuitRange, circuitToolbar, renderRangeReadings } from './circuit-controls.js';
import { svgText } from './circuit-visuals.js';
import { drawFieldComponents, drawMagneticBench, magneticPivot } from './magnetic-force-drawing.js';

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 5, useGrouping: false });
const format = value => number.format(value === 0 ? 0 : value);
const ltr = value => `<bdi dir="ltr">${value}</bdi>`;
const quantity = (value, unit) => ltr(`${format(value)} ${unit}`);
const planeDirection = value => value > 0 ? 'نحوك ⊙' : value < 0 ? 'إلى داخل الصفحة ⊗' : 'صفر';
const clockwise = value => value < 0 ? 'مع عقارب الساعة' : value > 0 ? 'عكس عقارب الساعة' : 'صفر';
const axisAngle = ['angle', 'زاوية الذراع مع اليمين', '°', 0, 180, 1];
const axisDistance = ['distance', 'البعد بين المحورين <bdi>d</bdi>', 'cm', 1, 50, 1];
const current = ['current', 'شدة التيار واتجاهه <bdi>I</bdi>', 'A', -10, 10, .1];
const wireLength = ['length', 'الطول داخل المجال <bdi>ℓ</bdi>', 'm', .05, 1, .01];
const configurations = {
  force: {
    defaults: { current: 4, field: 5, length: .3, angle: 90 },
    controls: [current, ['field', 'كثافة الفيض واتجاهه <bdi>B</bdi>', 'T', -5, 5, .1], wireLength, axisAngle],
    directions: [['current', 'اعكس التيار'], ['field', 'اعكس المجال']],
    intro: 'أدر السلك من الذراع المدرّجة أو منزلق الزاوية. سجّل القوة عند التعامد وعند زاوية أصغر، ثم اعكس التيار وراقب اتجاهها.',
    vertical: 'F (N)',
  },
  parallel: {
    defaults: { current1: 10, current2: 10, distance: 10, length: 1 },
    controls: [
      ['current1', 'تيار السلك الأول <bdi>I₁</bdi>', 'A', -20, 20, 1],
      ['current2', 'تيار السلك الثاني <bdi>I₂</bdi>', 'A', -20, 20, 1],
      axisDistance,
      ['length', 'الطول المشترك <bdi>ℓ</bdi>', 'm', .1, 2, .1],
    ],
    directions: [['current1', 'اعكس التيار الأول'], ['current2', 'اعكس التيار الثاني']],
    guide: 'أظهر مجال كل سلك عند الآخر',
    intro: 'بدّل اتجاه أحد التيارين وحده. كرّر قياس القوة عند مسافتين مع ثبات التيارين والطول، وقارن القراءتين.',
    vertical: 'F (μN)',
  },
  torque: {
    defaults: { current: 10, field: .25, turns: 500, area: .2, angle: 30 },
    controls: [
      current, ['field', 'كثافة الفيض واتجاهه <bdi>B</bdi>', 'T', -1, 1, .01],
      ['turns', 'عدد اللفات <bdi>N</bdi>', 'لفة', 1, 500, 1],
      ['area', 'مساحة وجه الملف <bdi>A</bdi>', 'm²', .01, .5, .01], axisAngle,
    ],
    directions: [['current', 'اعكس التيار'], ['field', 'اعكس المجال']],
    guide: 'أظهر خطَّي عمل القوتين',
    intro: 'أدر الملف من الذراع المدرّجة. قارن وضع انطباق خطَّي عمل القوتين بوضع أكبر عزم، وراقب زاوية العمود على المستوى.',
    vertical: 'τ (N·m)',
  },
};

function readForce(mode, values) {
  const { current, field, length, angle } = values;
  if (mode === 'parallel') {
    const { current1, current2, distance } = values;
    const signed = parallelWiresForce(current1, current2, length, distance / 100);
    return {
      signed, x: distance, y: Math.abs(signed) * 1e6, unit: 'μN',
      direction: signed > 0 ? 'تجاذب' : signed < 0 ? 'تنافر' : 'صفر',
      rows: [
        ['مجال السلك الثاني عند الأول ' + ltr('B₂'), quantity(Math.abs(straightWireField(current2, distance / 100)) * 1e6, 'μT')],
        ['مجال السلك الأول عند الثاني ' + ltr('B₁'), quantity(Math.abs(straightWireField(current1, distance / 100)) * 1e6, 'μT')],
      ],
      graph: d => Math.abs(parallelWiresForce(current1, current2, length, d / 100)) * 1e6,
    };
  }
  const theta = magneticDirectionAngle(angle, current, field);
  const thetaRow = ['الزاوية الفعلية θ', theta === null ? 'غير معرّفة' : ltr(`${theta}°`)];
  if (mode === 'force') {
    const signed = wireForceZ(field, current, length, angle);
    return {
      signed, x: theta, y: Math.abs(signed), unit: 'N', direction: planeDirection(signed),
      rows: [thetaRow, ['مركبة المجال العمودية على السلك', theta === null ? '—'
        : quantity(Math.abs(wireForceZ(field, 1, 1, theta)), 'T')]],
      graph: alpha => Math.abs(wireForceZ(field, current, length, alpha)),
    };
  }
  const { area, turns } = values;
  const signed = coilTorqueZ(field, current, area, turns, angle);
  return {
    signed, x: theta, y: Math.abs(signed), unit: 'N·m', direction: clockwise(signed),
    rows: [thetaRow, ['عزم ثنائي القطب ' + ltr('|m<sub>d</sub>|'), quantity(Math.abs(magneticMoment(current, area, turns)), 'A·m²')]],
    graph: alpha => Math.abs(coilTorqueZ(field, current, area, turns, alpha)),
  };
}

function graphMarkup(reading, vertical, distance, samples) {
  const min = distance ? 1 : 0;
  const max = distance ? 50 : 180;
  const axis = distance ? 'd (cm)' : 'θ (°)';
  const peak = reading.graph(distance ? min : 90);
  const left = 75, right = 440, top = 26, bottom = 171;
  const x = value => left + (value - min) / (max - min) * (right - left);
  const y = value => peak === 0 ? bottom : bottom - value / peak * (bottom - top);
  const points = Array.from({ length: 91 }, (_, index) => {
    const xx = min + (max - min) * index / 90;
    return `${x(xx).toFixed(2)},${y(reading.graph(xx)).toFixed(2)}`;
  }).join(' ');
  const tickValues = distance ? [1, 10, 20, 30, 40, 50] : [0, 30, 60, 90, 120, 150, 180];
  const marker = (sample, kind, radius) => `<circle cx="${x(sample.x)}" cy="${y(sample.y)}" r="${radius}" class="${kind}"/>`;
  return `<svg viewBox="0 0 464 215" role="img" aria-label="رسم المقدار مقابل ${distance ? 'المسافة' : 'الزاوية'}. القراءات المسجلة في الجدول.">
    <path d="M${left} ${top}V${bottom}H${right}" class="magnetic-chart-axis"/>
    ${peak ? svgText(36, top + 7, format(peak)) : ''}${svgText(38, bottom + 6, '0')}
    ${svgText(37, 15, vertical)}${svgText(255, 213, axis)}
    ${tickValues.map(value => `<path d="M${x(value)} ${bottom}v5" class="magnetic-chart-axis"/>
      ${svgText(x(value), bottom + 24, value)}`).join('')}
    <polyline points="${points}" class="magnetic-chart-curve"/>
    ${samples.map(sample => marker(sample, 'magnetic-chart-sample', 5)).join('')}
    ${reading.x === null ? '' : marker(reading, 'magnetic-chart-live', 3)}
  </svg>`;
}

export function mountMagneticForceBench(container, modes, mode) {
  const config = configurations[mode];
  const controller = new AbortController();
  const { signal } = controller;
  const parallel = mode === 'parallel';
  const viewpoints = parallel ? [['cross', 'منظر المقطع'], ['side', 'امتداد السلكين']]
    : mode === 'torque' ? [['cross', 'من محور الدوران'], ['oblique', 'منظر مائل للملف']]
    : [['cross', 'المنضدة'], ['fleming', 'فلمنج عند التعامد']];
  const sweep = parallel ? 'distance' : 'angle';
  const axis = parallel ? 'd (cm)' : 'θ (°)';
  let view = 'cross', drag = null, reading;
  let formerAngle;
  const samples = [];
  container.innerHTML = `<div class="circuit-lab magnetic-force-lab">
    ${circuitToolbar(modes, mode, 'اختيار تجربة الفصل الثاني')}
    <p class="circuit-intro">${config.intro}</p>
    <div class="circuit-console">
      ${viewpoints.length ? `<div class="circuit-view-options" role="group" aria-label="زاوية المشاهدة">
        ${viewpoints.map(([value, label]) => `<button type="button" class="small-button"
          data-magnetic-view="${value}" aria-pressed="${value === view}">${label}</button>`).join('')}
      </div>` : ''}
      <div class="circuit-stage" dir="ltr"></div>
      ${mode === 'force' ? `<p class="fleming-key" hidden>
        <span>السبابة مع المجال <bdi>B</bdi></span><span>الأصابع الثلاثة مع التيار <bdi>I</bdi></span>
        <span>الإبهام مع القوة <bdi>F</bdi></span>
      </p>` : ''}
      <div class="circuit-view-options magnetic-options">
        ${config.directions.map(([key, label]) => `<button type="button" class="small-button" data-magnetic-reverse="${key}">${label}</button>`).join('')}
        ${config.guide ? `<label><input id="magnetic-guides" type="checkbox" checked> ${config.guide}</label>` : ''}
      </div>
    </div>
    <div class="circuit-controls">${config.controls.map(([key,label,unit,min,max,step]) =>
      circuitRange(`magnetic-${key}`, label, unit, min, max, step, config.defaults[key])).join('')}</div>
    <div class="circuit-readings" data-magnetic-readings></div>
    ${mode === 'force' ? `<details class="magnetic-components">
      <summary>حلّل المجال بالنسبة للسلك</summary>
      <div class="magnetic-component-plot" dir="ltr"></div>
      <ul class="magnetic-component-key">
        <li class="magnetic-field">المجال ${ltr('B')}</li>
        <li class="magnetic-normal">المركبة الموازية ${ltr('B cos θ')}</li>
        <li class="magnetic-force-vector">المركبة العمودية ${ltr('B sin θ')}</li>
      </ul>
    </details>` : ''}
    <p class="circuit-insight" data-magnetic-note></p>
    <section class="magnetic-notebook" aria-labelledby="magnetic-notebook-title">
      <h3 id="magnetic-notebook-title">دفتر قياسات ${mode === 'torque' ? 'العزم' : 'القوة'}</h3>
      <p>غيّر ${parallel ? 'المسافة' : 'الزاوية'} وثبّت القراءات. يرسم المنحنى أثرها عند الإعداد الحالي، ويظهر عليه ما سجلته عند ثبات بقية العوامل.</p>
      <div class="cell-actions">
        <button type="button" class="primary-button" data-magnetic-action="record">سجّل القراءة</button>
        <button type="button" class="small-button" data-magnetic-action="clear">امسح القراءات</button>
      </div>
      <p role="status" class="magnetic-record-status"></p>
      <div class="magnetic-chart" dir="ltr"></div>
      <p class="magnetic-chart-key"><span>● القراءة الحالية</span><span>○ قراءة مسجلة</span></p>
      <table class="circuit-table"><caption>قراءات الإعداد الحالي</caption><thead><tr>
        <th scope="col">${ltr(axis)}</th><th scope="col">${ltr(config.vertical)}</th><th scope="col">${mode === 'force' ? 'الاتجاه في المنضدة' : 'الاتجاه'}</th>
      </tr></thead><tbody></tbody></table>
    </section>
  </div>`;
  const lab = container.firstElementChild;
  const find = selector => lab.querySelector(selector);
  const stage = find('.circuit-stage');
  const status = find('.magnetic-record-status');
  const guides = find('#magnetic-guides');
  const components = find('.magnetic-component-plot');
  const resetMotion = bindLabMotion(lab, signal);
  const fields = Object.fromEntries(config.controls.map(([key]) => [key, find(`#magnetic-${key}`)]));
  let setupKey;

  function renderNotebook() {
    const currentSamples = samples.filter(sample => sample.setup === setupKey);
    find('.magnetic-chart').innerHTML = graphMarkup(reading, config.vertical, parallel, currentSamples);
    find('tbody').innerHTML = currentSamples.length
      ? currentSamples.map(sample => `<tr><td>${ltr(sample.x)}</td><td>${ltr(format(sample.y))}</td><td>${sample.direction}</td></tr>`).join('')
      : '<tr><td colspan="3">لم تُسجَّل قراءة لهذا الإعداد بعد.</td></tr>';
  }

  function update() {
    const values = Object.fromEntries(Object.entries(fields).map(([key,input]) => [key, input.valueAsNumber]));
    setupKey = config.controls.filter(([key]) => key !== sweep).map(([key]) => values[key]).join('/');
    reading = readForce(mode, values);
    for (const option of lab.querySelectorAll('[data-magnetic-view]')) {
      option.setAttribute('aria-pressed', String(option.dataset.magneticView === view));
    }
    if (parallel) guides.closest('label').hidden = view !== 'cross';
    if (mode === 'force') {
      find('.fleming-key').hidden = view !== 'fleming';
      fields.angle.disabled = view === 'fleming';
    }
    stage.innerHTML = drawMagneticBench(mode, values, reading, view, guides?.checked ?? false);
    if (components) components.innerHTML = reading.x === null
      ? '<p dir="rtl">مرّر تيارًا واختر مجالًا لتحديد الزاوية بينهما.</p>' : drawFieldComponents(values);
    renderRangeReadings(lab, format);
    const heading = mode === 'torque' ? 'عزم الازدواج τ' : parallel ? 'القوة على كل سلك F' : 'مقدار القوة F';
    const directionLabel = view !== 'fleming' ? reading.direction
      : reading.signed < 0 ? 'نحو اليسار ←' : reading.signed > 0 ? 'نحو اليمين →' : 'صفر';
    find('[data-magnetic-readings]').innerHTML = [
      [heading, quantity(reading.y, reading.unit)], ['الاتجاه', directionLabel], ...reading.rows,
    ].map(([label,value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join('');
    find('[data-magnetic-note]').textContent = parallel
      ? 'في منظر المقطع، ⊙ نحوك، و⊗ إلى داخل الصفحة. عند قطع أحد التيارين قد يبقى مجال السلك الموصل، بينما تنعدم القوة المتبادلة.'
      : view === 'fleming'
        ? 'رسم اليد مرجع لمواضع الأصابع. في تجربة السلك نرى المجال عموديًا على الصفحة. اعكس المجال أو التيار وراقب القوة.'
        : 'زاوية الذراع تقاس من يمين المنضدة. اقرأ θ بين المتجهين الفعليين بعد عكس أحدهما. الأبعاد المرسومة وأطوال الأسهم للتوضيح.';
    renderNotebook();
  }

  lab.addEventListener('input', event => {
    if (event.target === guides || event.target.matches('input[type=range]')) {
      status.textContent = '';
      update();
    }
  }, { signal });
  lab.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const reverse = button.dataset.magneticReverse;
    const viewKey = button.dataset.magneticView;
    if (reverse) {
      fields[reverse].value = String(-fields[reverse].valueAsNumber);
      status.textContent = '';
      update();
    } else if (viewKey) {
      if (viewKey !== view) {
        if (viewKey === 'fleming') {
          formerAngle = fields.angle.value;
          fields.angle.value = 90;
        } else if (view === 'fleming') fields.angle.value = formerAngle;
      }
      view = viewKey;
      update();
    } else if (button.dataset.boardAction === 'reset') {
      for (const [key, field] of Object.entries(fields)) field.value = config.defaults[key];
      if (guides) guides.checked = true;
      view = 'cross';
      samples.length = 0;
      status.textContent = '';
      resetMotion();
      update();
    } else if (button.dataset.magneticAction === 'record') {
      if (reading.x === null) {
        status.textContent = 'يلزم تيار ومجال لتحديد الزاوية في هذا القياس.';
        return;
      }
      if (samples.some(sample => sample.setup === setupKey && sample.x === reading.x)) {
        status.textContent = 'سُجّلت هذه القراءة بالفعل.';
        return;
      }
      samples.push({ setup: setupKey, x: reading.x, y: reading.y, direction: reading.direction });
      status.textContent = 'سُجّلت القراءة.';
      renderNotebook();
    } else if (button.dataset.magneticAction === 'clear') {
      samples.length = 0;
      status.textContent = 'مُسحت القراءات.';
      renderNotebook();
    }
  }, { signal });

  function moveAngle(event) {
    const matrix = stage.querySelector('svg').getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const angle = Math.round(Math.atan2(Math.max(0, magneticPivot.y - y), x - magneticPivot.x) * 180 / Math.PI);
    if (angle === fields.angle.valueAsNumber) return;
    fields.angle.value = angle;
    status.textContent = '';
    update();
  }
  if (!parallel) {
    stage.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !event.target.closest('[data-magnetic-grip]')) return;
      stage.setPointerCapture(event.pointerId);
      drag = event.pointerId;
      moveAngle(event);
    }, { signal });
    stage.addEventListener('pointermove', event => { if (event.pointerId === drag) moveAngle(event); }, { signal });
    stage.addEventListener('lostpointercapture', event => { if (event.pointerId === drag) drag = null; }, { signal });
  }
  update();
  return () => controller.abort();
}
