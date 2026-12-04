import { straightWireField, straightWireProbe } from '../physics/chapter2.js';
import { bindLabMotion, circuitRange, circuitToolbar, renderRangeReadings } from './circuit-controls.js';
import { arrow, board, point, readingNumber as num, svgText } from './circuit-visuals.js';

const origin = point(382, 238);
const graphicRadius = cm => 28 + cm * 2.95;
const radians = degrees => degrees * Math.PI / 180;
const polar = (angle, radius) => point(origin.x + Math.cos(radians(angle)) * radius, origin.y - Math.sin(radians(angle)) * radius);

function fieldBoard(current, cm, azimuth, result, showField) {
  const sample = polar(azimuth, graphicRadius(cm));
  const compassSize = Math.min(1, (graphicRadius(cm) - 14) / 28);
  const pole = result.direction;
  const radii = [5, 10, 17, 26, 37, 50].map(graphicRadius);
  const filings = radii.map((radius, ring) => Array.from({ length: 14 + ring * 5 }, (_, index) => {
    const theta = index * 360 / (14 + ring * 5) + ring * 9;
    const at = polar(theta, radius + ((index * 17) % 13 - 6));
    const turn = pole ? 90 - theta : index * 67 + ring * 27;
    return `<path d="M-4 0H4" transform="translate(${at.x} ${at.y}) rotate(${turn})"/>`;
  }).join('')).join('');
  const rings = showField && pole ? radii.slice(1).map((radius, i) => {
    const right = origin.x + radius, left = origin.x - radius;
    const sweep = pole > 0 ? 0 : 1;
    const d = `M${right} ${origin.y}A${radius} ${radius} 0 0 ${sweep} ${left} ${origin.y}A${radius} ${radius} 0 0 ${sweep} ${right} ${origin.y}`;
    const spot = polar(22 + i * 28, radius);
    return `<path d="${d}" class="straight-ring"/>
      <path d="${d}" class="circuit-flow straight-ring-flow" style="--circuit-period:${2 + i / 3}s"/>
      ${arrow(spot, radians(-(22 + i * 28) - 90), pole)}`;
  }).join('') : '';
  const orientation = result.tangentDegrees;
  const compassNeedle = orientation === null ? ''
    : `<g data-straight-needle transform="rotate(${-orientation})">
      <path d="M0-4L22 0L0 4Z" class="straight-needle-n"/>
      <path d="M0-4L-22 0L0 4Z" class="straight-needle-s"/>
    </g>`;
  return board('سطح عليه برادة حديد وسلك عمودي وبوصلة تتحرك حوله. رأس الإبرة الأحمر يشير إلى المماس.', `
    <circle cx="${origin.x}" cy="${origin.y}" r="190" class="straight-platform"/>
    <g data-straight-active>
      <circle cx="${origin.x}" cy="${origin.y}" r="186" fill="transparent"/>
      <g class="straight-filings">${filings}</g>${rings}
      <path d="M${origin.x} ${origin.y}L${sample.x} ${sample.y}" class="straight-distance"/>
      <g transform="translate(${sample.x} ${sample.y}) scale(${compassSize})" data-straight-compass>
        <circle r="28" class="straight-compass-base"/><circle r="23" class="straight-compass-face"/>
        ${compassNeedle}<circle r="3" fill="#253330"/>
      </g>
      <circle cx="${origin.x}" cy="${origin.y}" r="13" class="straight-wire-end"/>
      ${svgText(origin.x, origin.y + 6, pole > 0 ? '⊙' : pole < 0 ? '⊗' : '0', 'circuit-label')}
    </g>
    <rect x="22" y="188" width="127" height="115" rx="13" class="circuit-case"/>
    <rect x="33" y="221" width="105" height="40" rx="7" class="circuit-glass"/>
    ${svgText(85,210,'تيار السلك','circuit-label')}
    ${svgText(85,247,`${num(current)} A`,'circuit-digits circuit-source-digits')}
    <rect x="586" y="78" width="144" height="83" rx="12" class="circuit-case"/>
    <rect x="596" y="110" width="124" height="38" rx="6" class="circuit-glass"/>
    ${svgText(658,100,'كثافة الفيض','circuit-label')}
    ${svgText(658,135,`${num(result.fieldT * 1e6)} μT`,'circuit-digits circuit-source-digits')}
  `, false, 'straight-wire');
}

function plot(current, cm) {
  const strength = distance => Math.abs(straightWireField(current, distance / 100)) * 1e6;
  const ceiling = Math.max(1, Math.ceil(strength(1)));
  const x = distance => 51 + (distance - 1) * 260 / 49;
  const y = field => 160 - field * 130 / ceiling;
  const locus = Array.from({ length: 50 }, (_, i) => `${x(i + 1)},${y(strength(i + 1))}`).join(' ');
  return `<svg class="straight-plot" viewBox="0 0 345 207" role="img" aria-label="يتناقص مقدار المجال مع البعد عن السلك عند ثبوت التيار.">
    <path class="ohm-graph-axis" d="M51 27V160H312"/>
    <path class="ohm-graph-grid" d="M51 30H312M51 95H312"/>
    ${svgText(30,20,'B (μT)')}${svgText(285,200,'d (cm)')}
    ${[1,10,20,30,40,50].map(d => svgText(x(d),180,d)).join('')}
    ${[0,ceiling/2,ceiling].map(value => svgText(30,y(value)+4,num(value))).join('')}
    <polyline class="ohm-graph-line" points="${locus}"/>
    <circle class="ohm-graph-live" cx="${x(cm)}" cy="${y(strength(cm))}" r="6"/>
  </svg>`;
}

export function mountStraightWireBench(container, modes) {
  const controller = new AbortController(), { signal } = controller;
  container.innerHTML = `<div class="circuit-lab straight-lab">
    ${circuitToolbar(modes, 'straight', 'اختيار تجربة الفصل الثاني')}
    <p class="circuit-intro">حرّك البوصلة على لوحة البرادة. قارن اتجاه الإبرة على جانبي السلك، ثم اعكس التيار.</p>
    <div class="circuit-console">
      <div class="circuit-view-options"><label><input id="straight-lines" type="checkbox" checked> إظهار خطوط المجال</label></div>
      <div class="circuit-stage" dir="ltr"></div>
    </div>
    <div class="circuit-controls">
      ${circuitRange('straight-current','تيار السلك <bdi>I</bdi>','A',-20,20,.5,10)}
      ${circuitRange('straight-distance','البعد عن المحور <bdi>d</bdi>','cm',1,50,1,10)}
      ${circuitRange('straight-angle','موضع البوصلة حول السلك','°',0,355,5,0)}
    </div>
    <div class="circuit-readings">
      <div><span>كثافة الفيض <bdi>B</bdi></span><strong dir="ltr" data-straight="field"></strong></div>
      <div><span>اتجاه التيار</span><strong data-straight="current"></strong></div>
      <div><span>دوران خطوط المجال</span><strong data-straight="rotation"></strong></div>
      <div><span>اتجاه طرف الإبرة الشمالي</span><strong data-straight="tangent"></strong></div>
    </div>
    <figure class="cell-chart">
      <div data-straight-plot></div>
      <figcaption>تبيّن النقطة المجوّفة قراءة البوصلة على المنحنى. ضاعف البعد مع ثبات التيار، وقارن مقدار المجال.</figcaption>
    </figure>
    <p class="circuit-insight">وجّه إبهام اليد اليمنى مع التيار التقليدي. يشير التفاف الأصابع إلى اتجاه المجال حول السلك، والإبرة إلى المماس عند موضعها.</p>
    <p class="lab-footnote">تحسب اللوحة مجال السلك وحده في الهواء. تُقاس المسافة من المحور. الزوايا تبدأ من اليمين وتزداد عكس عقارب الساعة.</p>
  </div>`;
  const lab = container.firstElementChild;
  const find = selector => lab.querySelector(selector);
  const current = find('#straight-current'), distance = find('#straight-distance'), azimuth = find('#straight-angle');
  const overlay = find('#straight-lines'), stage = find('.circuit-stage');
  const resetMotion = bindLabMotion(lab, signal);
  let drag = null;

  function update() {
    const i = current.valueAsNumber, cm = distance.valueAsNumber, angle = azimuth.valueAsNumber;
    const reading = straightWireProbe(i, cm / 100, angle);
    stage.innerHTML = fieldBoard(i, cm, angle, reading, overlay.checked);
    renderRangeReadings(lab);
    const [coefficient, exponent] = reading.fieldT.toExponential(3).split('e');
    find('[data-straight="field"]').innerHTML = reading.fieldT
      ? `${num(Number(coefficient))} × 10<sup>${Number(exponent)}</sup> T` : '0 T';
    find('[data-straight="current"]').textContent = i > 0 ? 'خارج الصفحة ⊙' : i < 0 ? 'إلى داخل الصفحة ⊗' : 'التيار صفر';
    find('[data-straight="rotation"]').textContent = i > 0 ? 'عكس عقارب الساعة' : i < 0 ? 'مع عقارب الساعة' : 'مجال السلك صفر';
    find('[data-straight="tangent"]').textContent = reading.tangentDegrees === null ? 'لا اتجاه من السلك' : `${reading.tangentDegrees}°`;
    find('[data-straight-plot]').innerHTML = plot(i, cm);
  }

  function place(event) {
    const inverse = stage.querySelector('svg').getScreenCTM()?.inverse();
    if (!inverse) return;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse);
    const dx = p.x - origin.x, dy = origin.y - p.y;
    const radius = Math.hypot(dx, dy);
    const cm = Math.max(1, Math.min(50, Math.round((radius - 28) / 2.95)));
    const angle = radius > 1
      ? ((Math.round(Math.atan2(dy, dx) * 36 / Math.PI) * 5) % 360 + 360) % 360
      : azimuth.valueAsNumber;
    if (cm === distance.valueAsNumber && angle === azimuth.valueAsNumber) return;
    distance.value = String(cm);
    azimuth.value = String(angle);
    update();
  }
  lab.addEventListener('input', event => {
    if (event.target.type === 'range' || event.target === overlay) update();
  }, { signal });
  find('[data-board-action="reset"]').addEventListener('click', () => {
    for (const control of [current, distance, azimuth]) control.value = control.defaultValue;
    overlay.checked = true;
    resetMotion();
    update();
  }, { signal });
  stage.addEventListener('pointerdown', event => {
    if (!event.target.closest('[data-straight-active]') || !event.isPrimary || event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    drag = event.pointerId;
    place(event);
  }, { signal });
  stage.addEventListener('pointermove', event => { if (event.pointerId === drag) place(event); }, { signal });
  stage.addEventListener('lostpointercapture', event => { if (event.pointerId === drag) drag = null; }, { signal });
  update();
  return () => controller.abort();
}
