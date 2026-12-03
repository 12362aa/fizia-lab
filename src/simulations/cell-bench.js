import { measureLoadedCell } from '../physics/chapter1-circuits.js';
import { bindCircuitView, circuitRange, circuitToolbar, circuitView, renderRangeReadings } from './circuit-controls.js';
import { drawCell, drawCellChart } from './cell-drawing.js';
import { readingNumber } from './circuit-visuals.js';

const presets = {
  example: [2, 3.9, 0.1],
  exercise: [15, 2.7, 0.3],
  ideal: [2, 3.9, 0],
};

export function mountCellBench(container, modes) {
  const controller = new AbortController();
  const { signal } = controller;
  const laboratoryBook = new Map();
  container.innerHTML = `<div class="circuit-lab cell-lab" dir="rtl">
    ${circuitToolbar(modes, 'battery')}
    <p class="circuit-intro">قِس الجهد بين قطبَي العمود والمفتاح مفتوح، ثم أغلق المفتاح وغيّر الحمل. استخرج مقاومته الداخلية من قراءتين.</p>
    <div class="circuit-selectors">
      <label class="circuit-field">حالة العمود
        <select id="cell-preset">
          <option value="">اختر مثالًا</option><option value="example">عمود ٢ فولت · ص ١٢</option>
          <option value="exercise">عمود ١٥ فولت · ص ٢٤</option><option value="ideal">عمود مثالي</option>
        </select>
      </label>
      <label class="circuit-field">طرفا الفولتميتر
        <select id="cell-probe">
          <option value="terminals">قطبا العمود</option><option value="load">طرفا الحمل</option>
          <option value="switch">طرفا المفتاح</option><option value="off">فصل الفولتميتر</option>
        </select>
      </label>
    </div>
    ${circuitView()}
    <div class="circuit-controls">
      ${circuitRange('cell-emf', 'القوة الدافعة <bdi>V<sub>B</sub></bdi>', 'V', 0, 15, 0.1, 2)}
      ${circuitRange('cell-load', 'مقاومة الحمل <bdi>R′</bdi>', 'Ω', 0.1, 20, 0.1, 3.9)}
      ${circuitRange('cell-internal', 'المقاومة الداخلية <bdi>r</bdi>', 'Ω', 0, 2, 0.05, 0.1)}
    </div>
    <div class="circuit-readings" aria-live="polite">
      <div><span>قراءة الأميتر <bdi>I</bdi></span><strong dir="ltr" data-cell-reading="current"></strong></div>
      <div><span>قراءة الفولتميتر</span><strong dir="ltr" data-cell-reading="meter"></strong></div>
      <div><span>جهد قطبَي العمود <bdi>V</bdi></span><strong dir="ltr" data-cell-reading="terminals"></strong></div>
      <div><span>هبوط الجهد داخل العمود <bdi>Ir</bdi></span><strong dir="ltr" data-cell-reading="internal"></strong></div>
    </div>
    <p class="circuit-insight"></p>
    <section class="cell-notebook" aria-labelledby="cell-note-title">
      <h3 id="cell-note-title">دفتر قياس جهد العمود</h3>
      <div class="cell-notebook-grid">
        <div>
          <p>وصّل الفولتميتر بالقطبين. سجّل قراءة والمفتاح مفتوح، وقراءة أخرى بعد غلقه. الدفتر يحتفظ بقراءات كل إعداد للعمود أثناء التجربة.</p>
          <div class="cell-actions">
            <button class="primary-button" type="button" data-cell-action="record">سجّل القراءة</button>
            <button class="small-button" type="button" data-cell-action="clear">امسح القراءات</button>
          </div>
          <p class="cell-message" role="status"></p>
          <table class="circuit-table">
            <caption>التيار والجهد على القطبين</caption>
            <thead><tr><th scope="col"><bdi>I (A)</bdi></th><th scope="col"><bdi>V (V)</bdi></th></tr></thead>
            <tbody></tbody>
          </table>
        </div>
        <figure class="cell-chart"><div class="cell-plot"></div>
          <figcaption>النقطة المجوفة قراءة حية للقطبين. النقاط الممتلئة قراءات مسجّلة.</figcaption>
          <output class="cell-slope"></output>
        </figure>
      </div>
    </section>
  </div>`;
  const lab = container.firstElementChild;
  const find = selector => lab.querySelector(selector);
  const emf = find('#cell-emf');
  const load = find('#cell-load');
  const internal = find('#cell-internal');
  const preset = find('#cell-preset');
  const probe = find('#cell-probe');
  const message = find('.cell-message');
  const view = bindCircuitView(lab, signal, render);
  let snapshot;

  function renderNotebook() {
    const { record, samples, emfV } = snapshot;
    find('[data-cell-action="record"]').setAttribute('aria-disabled', String(!record));
    find('[data-cell-action="clear"]').setAttribute('aria-disabled', String(samples.length === 0));
    find('.cell-notebook tbody').innerHTML = samples.length
      ? samples.map(sample => `<tr><td dir="ltr">${readingNumber(sample.currentA)}</td><td dir="ltr">${readingNumber(sample.terminalV)}</td></tr>`).join('')
      : '<tr><td colspan="2">سجّل القراءة الأولى لتظهر هنا.</td></tr>';
    find('.cell-plot').innerHTML = drawCellChart(samples, record, emfV);
    const first = samples[0];
    const last = samples.at(-1);
    const slope = samples.length > 1 ? (last.terminalV - first.terminalV) / (last.currentA - first.currentA) : null;
    find('.cell-slope').innerHTML = slope === null
      ? 'سجّل قراءتين عند تيارين مختلفين.'
      : `ميل الخط <bdi>ΔV/ΔI = ${readingNumber(slope)} Ω</bdi>، والمقاومة الداخلية <bdi>r = ${readingNumber(-slope)} Ω</bdi>.`;
  }

  function render() {
    const emfV = emf.valueAsNumber;
    const loadOhm = load.valueAsNumber;
    const internalOhm = internal.valueAsNumber;
    const closed = view.state.closed;
    const result = measureLoadedCell({ emfV, loadOhm, internalOhm, closed });
    const measurements = { terminals: result.terminalV, load: result.loadV, switch: result.switchV, off: null };
    const meterVoltage = measurements[probe.value];
    find('.circuit-stage').innerHTML = drawCell({
      emfV, loadOhm, internalOhm, closed, schematic: view.state.diagram, result, probe: probe.value, meterVoltage,
    });
    renderRangeReadings(lab);
    const readings = {
      current: `${readingNumber(result.currentA)} A`, meter: meterVoltage === null ? '—' : `${readingNumber(meterVoltage)} V`,
      terminals: `${readingNumber(result.terminalV)} V`, internal: `${readingNumber(result.internalV)} V`,
    };
    for (const [key, reading] of Object.entries(readings)) find(`[data-cell-reading="${key}"]`).textContent = reading;
    find('.circuit-insight').innerHTML = closed
      ? 'يقيس الفولتميتر بين القطبين <bdi>V = V<sub>B</sub> − Ir</bdi>. قِس فرق الجهد على الحمل وقارنه.'
      : 'التيار صفر، وفرق الجهد بين القطبين يساوي <bdi>V<sub>B</sub></bdi>. قارن بين قياس الجهد على الحمل وعلى المفتاح المفتوح.';
    const key = `${emfV}/${internalOhm}`;
    snapshot = {
      key, emfV, samples: laboratoryBook.get(key) ?? [],
      record: probe.value === 'terminals' ? { currentA: result.currentA, terminalV: result.terminalV } : null,
    };
    renderNotebook();
  }

  function choose(key) {
    const [nextEmf, nextLoad, nextInternal] = presets[key];
    emf.value = String(nextEmf);
    load.value = String(nextLoad);
    internal.value = String(nextInternal);
    probe.value = 'terminals';
    message.textContent = '';
    view.state.closed = true;
  }

  lab.addEventListener('input', event => {
    if (event.target.type === 'range') {
      preset.value = '';
      message.textContent = '';
      render();
    }
  }, { signal });
  lab.addEventListener('change', event => {
    if (event.target === preset && preset.value) {
      choose(preset.value);
      view.refresh();
    }
    if (event.target === probe) { message.textContent = ''; render(); }
  }, { signal });
  lab.addEventListener('click', event => {
    if (event.target.closest('[data-board-action="reset"]')) {
      choose('example');
      preset.value = '';
      view.reset();
    }
    const point = event.target.closest('[data-cell-probe]');
    if (point) { probe.value = point.dataset.cellProbe; message.textContent = ''; render(); }
    const action = event.target.closest('[data-cell-action]')?.dataset.cellAction;
    const { key, record, samples } = snapshot;
    if (action === 'clear' && samples.length) {
      laboratoryBook.delete(key);
      message.textContent = 'مُسحت قراءات إعداد العمود الحالي.';
      render();
    }
    if (action !== 'record') return;
    if (!record) message.textContent = 'وصّل الفولتميتر بقطبَي العمود أولًا.';
    else if (samples.some(sample => Math.abs(sample.currentA - record.currentA) < 1e-10)) {
      message.textContent = 'هذه القراءة مسجّلة. غيّر الحمل أو حالة المفتاح.';
    } else if (samples.length >= 12) message.textContent = 'حفظ الدفتر ١٢ قراءة. امسحها لتبدأ سلسلة جديدة.';
    else {
      samples.push(record);
      samples.sort((a, b) => a.currentA - b.currentA);
      laboratoryBook.set(key, samples);
      message.textContent = 'أُضيفت القراءة إلى الرسم والجدول.';
      renderNotebook();
    }
  }, { signal });
  view.refresh();
  return () => controller.abort();
}
