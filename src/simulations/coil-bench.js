import { coilFieldReading, MU_AIR, MU_IRON_EXAMPLE } from '../physics/chapter2.js';
import { bindLabMotion, circuitRange, circuitToolbar, renderRangeReadings } from './circuit-controls.js';
import { coilGeometry, drawCoilBench } from './coil-drawing.js';

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 4, useGrouping: false });
const num = value => number.format(value);
const poleText = value => value === 'N' ? 'شمالي N' : value === 'S' ? 'جنوبي S' : 'بلا قطبية من التيار';
const setups = {
  circular: { current: 1.4, turns: 20, dimension: 11, medium: 'air' },
  solenoid: { current: .7, turns: 800, dimension: 20, medium: 'air' },
  iron: { current: .0125, turns: 800, dimension: 20, medium: 'iron' },
};
const views = [
  ['axis', 'من الجانب'], ['right', 'الوجه الأيمن'], ['left', 'الوجه الأيسر'],
  ['filings', 'لوح البرادة'], ['screw', 'قاعدة البريمة'],
];
const scientific = (value, unit) => {
  if (value === 0) return `0 ${unit}`;
  const [coefficient, exponent] = value.toExponential(3).split('e');
  return `${num(Number(coefficient))} × 10<sup>${Number(exponent)}</sup> ${unit}`;
};

export function mountCoilBench(container, modes, type) {
  const controller = new AbortController();
  const { signal } = controller;
  const isSolenoid = type === 'solenoid';
  const initialView = isSolenoid ? 'axis' : 'right';
  const initial = setups[type];
  const dimensionText = isSolenoid ? 'الطول' : 'نصف القطر';
  const symbol = isSolenoid ? 'ℓ' : 'r';
  container.innerHTML = `<div class="circuit-lab coil-lab">
    ${circuitToolbar(modes, type, 'اختيار تجربة الفصل الثاني')}
    <p class="circuit-intro">${isSolenoid
      ? 'حرّك المجس على المحور داخل الملف. غيّر طول الملف وراقب عدد اللفات في المتر وكثافة الفيض.'
      : 'انظر إلى الوجهين والملف يمر فيه التيار. اعكسه، وقارن اتجاه الدوران واسم القطب وقراءة المجس عند المركز.'}</p>
    <div class="circuit-console">
      <div class="circuit-view-options coil-view-options" role="group" aria-label="زاوية مشاهدة الملف">
        ${views.map(([view, text]) => `<button type="button" class="small-button" data-coil-view="${view}" aria-pressed="${view === initialView}">${text}</button>`).join('')}
      </div>
      <div class="coil-mobile-readings" aria-hidden="true">
        <span>التيار <bdi data-coil-quick="current"></bdi></span>
        <span>كثافة الفيض <bdi data-coil-quick="field"></bdi></span>
      </div>
      <div class="circuit-stage" dir="ltr"></div>
      <div class="circuit-view-options coil-operations">
        <button type="button" class="small-button" data-coil-action="power" aria-pressed="true">التيار موصّل</button>
        <button type="button" class="small-button" data-coil-action="reverse">اعكس التيار</button>
        <label class="coil-lines-control"><input id="coil-lines" type="checkbox" checked> أظهر خطوط الفيض</label>
      </div>
    </div>
    <div class="circuit-controls">
      ${circuitRange('coil-current', 'التيار <bdi>I</bdi>', 'A', isSolenoid ? -1 : -5, isSolenoid ? 1 : 5, isSolenoid ? .0005 : .1, initial.current)}
      ${circuitRange('coil-turns', 'عدد اللفات <bdi>N</bdi>', 'لفة', isSolenoid ? 50 : 1, 1000, isSolenoid ? 50 : 1, initial.turns)}
      ${circuitRange('coil-dimension', `${dimensionText} <bdi>${symbol}</bdi>`, 'cm', isSolenoid ? 5 : 1, isSolenoid ? 100 : 50, 1, initial.dimension)}
      ${isSolenoid ? circuitRange('coil-probe', 'موضع المجس من المنتصف', '%', -30, 30, 5, 0) : ''}
    </div>
    <div class="circuit-selectors">
      <label class="circuit-field">قيم الكتاب
        <select id="coil-example">
          <option value="">اختر مثالًا</option>
          <option value="${type}">${isSolenoid ? 'ملف هوائي · ص ٣٢' : 'ملف ٢٠ لفة · ص ٣٠'}</option>
          ${isSolenoid ? '<option value="iron">قلب الحديد · ص ٣٢</option>' : ''}
        </select>
      </label>
      ${isSolenoid ? `<label class="circuit-field">وسط الملف
        <select id="coil-medium">
          <option value="air">هواء</option><option value="iron">قلب الحديد في المثال</option>
        </select>
      </label>` : ''}
    </div>
    <div class="circuit-readings">
      <div><span>كثافة الفيض <bdi>B</bdi></span><strong dir="ltr" data-coil-reading="field"></strong></div>
      <div><span>الطرف الأيمن</span><strong data-coil-reading="right"></strong></div>
      <div><span>الطرف الأيسر</span><strong data-coil-reading="left"></strong></div>
      <div><span>${isSolenoid ? 'عدد اللفات في المتر' : 'اتجاه المجال في المنظر'}</span><strong data-coil-reading="extra"></strong></div>
    </div>
    <p class="circuit-insight coil-explanation"></p>
    <section class="coil-compare" aria-labelledby="coil-compare-title">
      <h3 id="coil-compare-title">قارن قراءتين</h3>
      <p>ثبّت قراءة، وغيّر عاملًا واحدًا. قارن شدة الفيض بين الحالتين.</p>
      <div class="cell-actions">
        <button type="button" class="primary-button" data-coil-action="keep">ثبّت القراءة الحالية</button>
        <button type="button" class="small-button" data-coil-action="clear">امسح المقارنة</button>
      </div>
      <p role="status" class="coil-comparison-message"></p>
      <table class="circuit-table">
        <caption>قراءات الملف</caption>
        <thead><tr><th scope="col">الكمية</th><th scope="col">الحالية</th><th scope="col">المثبتة</th></tr></thead>
        <tbody></tbody>
      </table>
      <p data-coil-ratio></p>
    </section>
    <p class="lab-footnote">${isSolenoid
      ? 'تُحسب القراءة على المحور داخل المنطقة الوسطى في تقريب الملف الطويل. خطوط الفيض الخارجية تبيّن الاتجاه. نفاذية الحديد من معطيات المثال.'
      : 'تُحسب القراءة عند مركز الملف في الهواء. عدد اللفات في الرسم تمثيلي. تظهر خطوط الفيض حول الملف في المنظر الجانبي.'}</p>
  </div>`;
  const lab = container.firstElementChild;
  const find = selector => lab.querySelector(selector);
  const stage = find('.circuit-stage');
  const current = find('#coil-current'), turns = find('#coil-turns'), dimension = find('#coil-dimension');
  const probe = find('#coil-probe'), medium = find('#coil-medium'), lines = find('#coil-lines');
  const choices = find('#coil-example');
  const power = find('[data-coil-action="power"]');
  const message = find('.coil-comparison-message');
  const resetMotion = bindLabMotion(lab, signal);
  let view = initialView;
  let connected = true;
  let previous = null;
  let snapshot;
  let drag = null;

  function comparison() {
    const row = (label, live, held) => `<tr><th scope="row">${label}</th><td dir="ltr">${live}</td><td dir="ltr">${held ?? '—'}</td></tr>`;
    const readField = value => scientific(value.fieldT, 'T');
    find('.coil-compare tbody').innerHTML =
      row('<bdi>I (A)</bdi>', num(snapshot.current), previous && num(previous.current))
      + row('<bdi>N</bdi>', snapshot.turns, previous?.turns)
      + row(`<bdi>${symbol} (cm)</bdi>`, snapshot.dimension, previous?.dimension)
      + (isSolenoid ? row('الوسط', snapshot.medium === 'iron' ? 'حديد' : 'هواء',
        previous && (previous.medium === 'iron' ? 'حديد' : 'هواء')) : '')
      + row('<bdi>B</bdi>', readField(snapshot), previous && readField(previous));
    find('[data-coil-ratio]').innerHTML = previous
      ? previous.fieldT === 0
        ? 'القراءة المثبتة صفر. ثبّت قراءة غير صفرية لحساب النسبة.'
        : `نسبة مقدار القراءة الحالية إلى المثبتة <bdi>${num(snapshot.fieldT / previous.fieldT)}</bdi>.`
      : 'ثبّت قراءة لقياس النسبة بعد تغيير أحد العوامل.';
  }

  function update() {
    const currentA = connected ? current.valueAsNumber : 0;
    const numberOfTurns = turns.valueAsNumber;
    const cm = dimension.valueAsNumber;
    const core = medium?.value ?? 'air';
    const permeability = core === 'air' ? MU_AIR : MU_IRON_EXAMPLE;
    const result = coilFieldReading({ type, currentA, numberOfTurns, dimensionM: cm / 100, permeability });
    snapshot = { fieldT: result.fieldT, current: currentA, turns: numberOfTurns, dimension: cm, medium: core };
    const geometry = coilGeometry(type, cm);
    stage.innerHTML = drawCoilBench({
      type, geometry, view, result, current: currentA, turns: numberOfTurns, medium: core,
      showLines: lines.checked, probe: probe?.valueAsNumber ?? 0,
      period: 2.4 / (1 + Math.min(2, Math.sqrt(Math.abs(currentA)))),
    });
    for (const button of lab.querySelectorAll('[data-coil-view]')) button.setAttribute('aria-pressed', String(button.dataset.coilView === view));
    power.setAttribute('aria-pressed', String(connected));
    power.textContent = connected ? 'التيار موصّل' : 'التيار مفصول';
    lines.closest('label').hidden = view !== 'axis' && view !== 'filings';
    if (probe) probe.closest('label').hidden = view !== 'axis';
    renderRangeReadings(lab, num);
    find('[data-coil-quick="current"]').textContent = `${num(currentA)} A`;
    find('[data-coil-quick="field"]').innerHTML = scientific(result.fieldT, 'T');
    find('[data-coil-reading="field"]').innerHTML = scientific(result.fieldT, 'T');
    find('[data-coil-reading="right"]').textContent = poleText(result.rightPole);
    find('[data-coil-reading="left"]').textContent = poleText(result.leftPole);
    const sign = view === 'left' ? -result.direction : result.direction;
    const axial = result.direction > 0 ? 'نحو الطرف الأيمن' : 'نحو الطرف الأيسر';
    const faceView = view === 'right' || view === 'left';
    const reading = !result.direction ? 'صفر'
      : !faceView ? axial : sign > 0 ? 'نحوك ⊙' : 'إلى داخل الصفحة ⊗';
    find('[data-coil-reading="extra"]').innerHTML = isSolenoid
      ? `<bdi>${num(result.densityPerM)} m⁻¹</bdi>` : reading;
    let explanation = 'شدة التيار الفعلية صفر، فينعدم المجال الناتج عن الملف.';
    if (result.direction) {
      if (view === 'screw') explanation = `من الوجه الأيمن تدور البريمة ${sign > 0 ? 'عكس' : 'مع'} عقارب الساعة، وتتحرك ${axial} في اتجاه B.`;
      else if (view === 'filings') explanation = 'تنتظم البرادة على امتداد خطوط الفيض. اعكس التيار، ولاحظ أن اتجاه الأسهم يتغير بينما تحتفظ البرادة بمحاورها.';
      else if (faceView) explanation = `تراه من هذا الوجه يدور ${sign > 0 ? 'عكس' : 'مع'} عقارب الساعة. المجال ${reading}، والوجه ${poleText(view === 'left' ? result.leftPole : result.rightPole)}.`;
      else explanation = `المجال داخل الملف يتجه ${axial}. خارج الملف ترجع خطوط الفيض من الشمالي إلى الجنوبي.`;
    }
    find('.coil-explanation').textContent = explanation;
    comparison();
  }

  function useSetup(key) {
    const preset = setups[key];
    current.value = String(preset.current);
    turns.value = String(preset.turns);
    dimension.value = String(preset.dimension);
    if (medium) medium.value = preset.medium;
    if (probe) probe.value = probe.defaultValue;
    connected = true;
    update();
  }

  function moveProbe(event) {
    const inverse = stage.querySelector('svg').getScreenCTM()?.inverse();
    if (!inverse) return;
    const { x } = new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse);
    const { left, right } = coilGeometry(type, dimension.valueAsNumber);
    const offset = (x - (left + right) / 2) * 100 / (right - left);
    const target = Math.max(-30, Math.min(30, Math.round(offset / 5) * 5));
    if (probe.valueAsNumber === target) return;
    probe.value = String(target);
    update();
  }

  lab.addEventListener('input', event => {
    if (event.target.type !== 'range' && event.target !== lines) return;
    if ([current, turns, dimension].includes(event.target)) choices.value = '';
    update();
  }, { signal });
  lab.addEventListener('change', event => {
    if (event.target === choices && choices.value) useSetup(choices.value);
    if (medium && event.target === medium) { choices.value = ''; update(); }
  }, { signal });
  lab.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.coilView) { view = button.dataset.coilView; update(); return; }
    if (button.dataset.boardAction === 'reset') {
      view = initialView;
      choices.value = '';
      lines.checked = true;
      previous = null;
      message.textContent = '';
      resetMotion();
      useSetup(type);
      return;
    }
    switch (button.dataset.coilAction) {
      case 'power':
        connected = !connected;
        update();
        break;
      case 'reverse':
        current.value = String(-current.valueAsNumber);
        choices.value = '';
        update();
        break;
      case 'keep':
        previous = snapshot;
        message.textContent = previous.fieldT === 0 ? 'ثُبّتت قراءة صفر.' : 'ثُبّتت القراءة. غيّر أحد العوامل.';
        comparison();
        break;
      case 'clear':
        previous = null;
        message.textContent = 'مُسحت القراءة المثبتة.';
        comparison();
        break;
    }
  }, { signal });
  if (probe) {
    stage.addEventListener('pointerdown', event => {
      if (!event.target.closest('[data-coil-track]') || !event.isPrimary || event.button !== 0) return;
      stage.setPointerCapture(event.pointerId);
      drag = event.pointerId;
      moveProbe(event);
    }, { signal });
    stage.addEventListener('pointermove', event => { if (event.pointerId === drag) moveProbe(event); }, { signal });
    stage.addEventListener('lostpointercapture', event => { if (event.pointerId === drag) drag = null; }, { signal });
  }
  update();
  return () => controller.abort();
}
