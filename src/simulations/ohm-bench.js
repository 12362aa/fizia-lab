import { measureOhmCircuit, resistanceFromOhms } from '../physics/chapter1.js';
import { ohmBenchDrawing, ohmCircuitDrawing, measurementGraph } from './ohm-drawings.js';

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 3, useGrouping: false });
const format = value => number.format(value);
const probes = {
  load: 'طرفا المقاومة',
  source: 'طرفا المصدر',
  switch: 'طرفا المفتاح',
  disconnected: 'فصل الفولتميتر',
};

export function mountOhmBench(container, modes) {
  const controller = new AbortController();
  const { signal } = controller;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const measurements = new Map();
  let closed = true;
  let paused = reducedMotion.matches;
  let view = 'bench';
  let sampleState;

  container.innerHTML = `
    <div class="ohm-lab" dir="rtl">
      <div class="lab-toolbar">
        <label>التجربة <select class="lab-mode" aria-label="اختيار تجربة الفصل الأول">
          ${Object.entries(modes).map(([mode, label]) => `<option value="${mode}"${mode === 'ohm' ? ' selected' : ''}>${label}</option>`).join('')}
        </select></label>
        <button class="small-button" type="button" data-ohm="pause">إيقاف الحركة</button>
        <button class="small-button" type="button" data-ohm="reset">إعادة ضبط التجربة</button>
      </div>
      <p class="ohm-instructions">اقفل المفتاح، وثبّت المقاومة، وغيّر جهد المصدر. سجّل قراءتين أو أكثر لتستنتج المقاومة من ميل الرسم.</p>
      <div class="ohm-console">
        <div class="ohm-view-controls" role="group" aria-label="عرض الدائرة">
          <button class="small-button" type="button" data-ohm="bench" aria-pressed="true">منضدة المعمل</button>
          <button class="small-button" type="button" data-ohm="diagram" aria-pressed="false">مخطط الدائرة</button>
        </div>
        <div class="ohm-instruments"></div>
        <div class="ohm-switch-row">
          <button class="small-button" type="button" data-ohm="switch" aria-pressed="true">مفتاح الدائرة</button>
          <span class="ohm-circuit-state" role="status"></span>
        </div>
      </div>
      <div class="ohm-controls">
        <label class="lab-field">جهد المصدر <output for="ohm-voltage" dir="ltr"></output>
          <input id="ohm-voltage" type="range" min="0" max="12" step="0.25" value="6">
        </label>
        <label class="lab-field">المقاومة <bdi>R</bdi> <output for="ohm-resistance" dir="ltr"></output>
          <input id="ohm-resistance" type="range" min="4" max="60" step="1" value="12">
        </label>
        <label class="lab-field">مكان توصيل الفولتميتر
          <select id="ohm-probe">${Object.entries(probes).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select>
        </label>
      </div>
      <div class="ohm-readings" aria-live="polite">
        <div><span>الأميتر · <bdi>I</bdi></span><strong dir="ltr" data-reading="current"></strong></div>
        <div><span>الفولتميتر</span><strong dir="ltr" data-reading="voltage"></strong></div>
        <div><span>فرق الجهد على المقاومة · <bdi>V</bdi></span><strong dir="ltr" data-reading="load"></strong></div>
      </div>
      <p class="lab-footnote">المصدر والعدادات مثالية ودرجة حرارة المقاومة ثابتة. الأسهم والعلامات تتبع اتجاه التيار الاصطلاحي. سرعة العلامات للتوضيح.</p>
      <section class="ohm-notebook" aria-labelledby="ohm-notebook-title">
        <h3 id="ohm-notebook-title">دفتر القياسات</h3>
        <div class="ohm-notebook-grid">
          <div>
            <p>تظهر قراءات المقاومة المضبوطة. سجّل قراءة والمفتاح مغلق والفولتميتر بين طرفَي المقاومة.</p>
            <div class="ohm-notebook-actions">
              <button class="primary-button" type="button" data-ohm="record">سجّل القراءة</button>
              <button class="small-button" type="button" data-ohm="clear" aria-disabled="true">امسح قراءات هذه المقاومة</button>
            </div>
            <p class="ohm-log-message" role="status"></p>
            <table class="ohm-measurements">
              <caption></caption>
              <thead><tr><th scope="col"><bdi>I (A)</bdi></th><th scope="col"><bdi>V (V)</bdi></th></tr></thead>
              <tbody></tbody>
            </table>
          </div>
          <figure class="ohm-plot">
            <div class="ohm-chart"></div>
            <figcaption>النقطة المجوّفة قراءة حية عند توصيل الفولتميتر بالمقاومة. النقاط الممتلئة قراءات سجّلتها.</figcaption>
            <output class="ohm-slope"></output>
          </figure>
        </div>
      </section>
    </div>`;
  const lab = container.firstElementChild;
  const find = selector => lab.querySelector(selector);
  const button = action => find(`[data-ohm="${action}"]`);
  const voltage = find('#ohm-voltage');
  const resistance = find('#ohm-resistance');
  const probe = find('#ohm-probe');
  const instruments = find('.ohm-instruments');
  const logMessage = find('.ohm-log-message');
  const chart = find('.ohm-chart');

  function updateMotion() {
    lab.classList.toggle('ohm-paused', paused);
    button('pause').textContent = paused ? 'شغّل الحركة' : 'أوقف الحركة';
  }

  function updateNotebook() {
    const { points, resistanceOhm, measurement } = sampleState;
    button('clear').setAttribute('aria-disabled', String(points.length === 0));
    button('record').setAttribute('aria-disabled', String(!measurement));
    find('.ohm-measurements caption').innerHTML = `قراءات المقاومة <bdi>R = ${resistanceOhm} Ω</bdi>`;
    find('.ohm-measurements tbody').innerHTML = points.length
      ? points.map(point => `<tr><td><bdi>${format(point.currentA)}</bdi></td><td><bdi>${format(point.voltageV)}</bdi></td></tr>`).join('')
      : '<tr><td colspan="2">سجّل أول قراءة لتظهر هنا.</td></tr>';
    chart.innerHTML = measurementGraph(points, measurement, format);
    const first = points[0];
    const last = points.at(-1);
    const slope = points.length >= 2
      ? format(resistanceFromOhms(last.voltageV - first.voltageV, last.currentA - first.currentA))
      : null;
    find('.ohm-slope').innerHTML = slope === null
      ? 'سجّل قراءتين عند جهدين مختلفين لحساب الميل.'
      : `ميل الخط بين القراءتين الطرفيتين <bdi>ΔV/ΔI = ${slope} Ω</bdi>`;
  }

  function update() {
    const sourceVoltageV = voltage.valueAsNumber;
    const resistanceOhm = resistance.valueAsNumber;
    const { currentA, loadVoltageV, meterVoltageV } = measureOhmCircuit({
      sourceVoltageV, resistanceOhm, closed, probe: probe.value,
    });
    const drawingState = { sourceVoltageV, resistanceOhm, currentA, meterVoltageV, closed, probe: probe.value, format };
    instruments.innerHTML = view === 'bench' ? ohmBenchDrawing(drawingState) : ohmCircuitDrawing(drawingState);
    instruments.style.setProperty('--ohm-flow-period', `${2.4 / (1 + currentA)}s`);
    instruments.querySelectorAll('.ohm-current').forEach(path => path.toggleAttribute('hidden', currentA === 0));
    for (const input of [voltage, resistance]) {
      const value = `${format(input.valueAsNumber)} ${input === voltage ? 'V' : 'Ω'}`;
      find(`output[for="${input.id}"]`).textContent = value;
      input.setAttribute('aria-valuetext', value);
    }
    find('[data-reading="current"]').textContent = `${format(currentA)} A`;
    find('[data-reading="voltage"]').textContent = meterVoltageV === null ? '—' : `${format(meterVoltageV)} V`;
    find('[data-reading="load"]').textContent = `${format(loadVoltageV)} V`;
    const circuitStatus = find('.ohm-circuit-state');
    const state = closed ? (currentA > 0 ? 'المفتاح مغلق · التيار يمر' : 'المفتاح مغلق · جهد المصدر صفر') : 'المفتاح مفتوح · التيار صفر';
    if (circuitStatus.textContent !== state) circuitStatus.textContent = state;
    button('switch').setAttribute('aria-pressed', String(closed));
    button('bench').setAttribute('aria-pressed', String(view === 'bench'));
    button('diagram').setAttribute('aria-pressed', String(view === 'diagram'));
    sampleState = {
      resistanceOhm,
      points: measurements.get(resistanceOhm) ?? [],
      measurement: closed && probe.value === 'load' ? { currentA, voltageV: loadVoltageV } : null,
    };
    updateNotebook();
  }

  function recordMeasurement() {
    const { points, resistanceOhm, measurement } = sampleState;
    if (!measurement) {
      logMessage.textContent = 'أغلق المفتاح وانقل الفولتميتر إلى طرفَي المقاومة لتسجل القراءة.';
      return;
    }
    if (points.some(point => point.voltageV === measurement.voltageV)) {
      logMessage.textContent = 'هذه القراءة مسجّلة. غيّر جهد المصدر لتضيف نقطة جديدة.';
      return;
    }
    if (points.length >= 12) {
      logMessage.textContent = 'امتلأ سجل هذه المقاومة بـ١٢ قراءة. يمكنك مسحه لبدء سلسلة جديدة.';
      return;
    }
    points.push(measurement);
    points.sort((a, b) => a.voltageV - b.voltageV);
    measurements.set(resistanceOhm, points);
    logMessage.textContent = 'أُضيفت القراءة إلى الرسم والجدول.';
    updateNotebook();
  }

  lab.addEventListener('input', event => {
    if (event.target === voltage || event.target === resistance) {
      logMessage.textContent = '';
      update();
    }
  }, { signal });
  probe.addEventListener('change', () => {
    logMessage.textContent = '';
    update();
  }, { signal });
  lab.addEventListener('click', event => {
    const action = event.target.closest('[data-ohm]')?.dataset.ohm
      ?? event.target.closest('[data-ohm-hotspot]')?.dataset.ohmHotspot;
    switch (action) {
      case 'switch':
        closed = !closed;
        logMessage.textContent = '';
        update();
        break;
      case 'bench':
      case 'diagram':
        view = action;
        update();
        break;
      case 'pause':
        paused = !paused;
        updateMotion();
        break;
      case 'reset':
        voltage.value = voltage.defaultValue;
        resistance.value = resistance.defaultValue;
        probe.value = 'load';
        closed = true;
        paused = reducedMotion.matches;
        view = 'bench';
        updateMotion();
        update();
        logMessage.textContent = 'رجعت الأجهزة لقيم البداية. القياسات المسجلة ما زالت في الدفتر.';
        break;
      case 'record':
        recordMeasurement();
        break;
      case 'clear':
        if (measurements.delete(sampleState.resistanceOhm)) {
          update();
          logMessage.textContent = 'مُسحت قراءات هذه المقاومة.';
        }
        break;
    }
  }, { signal });
  reducedMotion.addEventListener('change', event => {
    paused = event.matches;
    updateMotion();
  }, { signal });
  updateMotion();
  update();
  return () => controller.abort();
}
