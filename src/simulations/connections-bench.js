import { analyzeResistorCircuit, resistorTopologies } from '../physics/chapter1-circuits.js';
import { parallelResistance } from '../physics/chapter1.js';
import { drawConnections } from './connections-drawing.js';
import { bindCircuitView, circuitRange, circuitToolbar, circuitView, renderRangeReadings } from './circuit-controls.js';
import { readingNumber } from './circuit-visuals.js';

const symbols = ['R₁', 'R₂', 'R₃', 'R₄', 'R₅'];
const topologies = { series: 'توالي', parallel: 'توازي', mixed: 'توصيل مركب', bridge: 'جسر المقاومات' };
const presets = {
  series: { label: 'توالي ٤٥ فولت · ص ٩', shape: 'series', volts: 45, resistances: [25, 70, 85, 2, 1] },
  parallel: { label: 'توازي ٤٥ فولت · ص ١٠', shape: 'parallel', volts: 45, resistances: [25, 70, 85, 2, 1] },
  mixed: { label: 'دائرة مركبة ١٨ فولت · ص ١١', shape: 'mixed', volts: 18, resistances: [3, 6, 7, 2, 1] },
  meters: { label: 'قراءة العدادين · ص ٢١', shape: 'mixed', volts: 102, resistances: [5, 10, 8, 2, 1], amp: '0', volt: '2' },
  bridge: { label: 'جسر ١٣ فولت · ص ٢٤', shape: 'bridge', volts: 13, resistances: [1, 1, 1, 2, 1], amp: '4', volt: '4' },
};
const select = (options, selection) => options.map(([key, label]) =>
  `<option value="${key}"${key === selection ? ' selected' : ''}>${label}</option>`).join('');

export function mountConnectionsBench(container, modes) {
  const controller = new AbortController();
  const { signal } = controller;
  container.innerHTML = `<div class="circuit-lab" dir="rtl">
    ${circuitToolbar(modes, 'connections')}
    <p class="circuit-intro">غيّر التوصيل، وحرّك منزلق الريوستات على المنضدة، وانقل العدادين إلى أجزاء مختلفة من الدائرة.</p>
    <div class="circuit-selectors">
      <label class="circuit-field">طريقة التوصيل
        <select id="network-topology">${select(Object.entries(topologies), 'series')}</select>
      </label>
      <label class="circuit-field">تجارب من الكتاب
        <select id="network-preset"><option value="">اختر تجربة</option>
          ${select(Object.entries(presets).map(([key, preset]) => [key, preset.label]))}
        </select>
      </label>
    </div>
    ${circuitView()}
    <div class="circuit-selectors">
      <label class="circuit-field">موضع الأميتر <select id="network-ammeter"></select></label>
      <label class="circuit-field">طرفا الفولتميتر <select id="network-voltmeter"></select></label>
    </div>
    <div class="circuit-readings" aria-live="polite">
      <div><span>قراءة الأميتر</span><strong dir="ltr" data-read="ammeter"></strong></div>
      <div><span>قراءة الفولتميتر</span><strong dir="ltr" data-read="voltmeter"></strong></div>
      <div><span>مكافئة المجموعة <bdi data-network-symbol>R′</bdi></span><strong dir="ltr" data-read="equivalent"></strong></div>
      <div><span>جهد المجموعة</span><strong dir="ltr" data-read="network"></strong></div>
    </div>
    <div class="circuit-controls">
      ${circuitRange('network-voltage', 'جهد المصدر', 'V', 0, 110, 0.5, 45)}
      ${circuitRange('network-rheostat', 'الريوستات', 'Ω', 0, 30, 0.5, 0)}
      ${symbols.map((symbol, index) => circuitRange(`network-r${index + 1}`, `المقاومة <bdi>${symbol}</bdi>`,
        'Ω', 1, 100, 0.5, presets.series.resistances[index])).join('')}
    </div>
    <label class="circuit-bridge-control" hidden><input id="network-bridge-switch" type="checkbox" checked> وصّل الفرع الأوسط للجسر</label>
    <p class="circuit-insight"></p>
    <table class="circuit-table">
      <caption>قراءات المقاومات والريوستات</caption>
      <thead><tr><th scope="col">العنصر</th><th scope="col"><bdi>I (A)</bdi></th><th scope="col"><bdi>V (V)</bdi></th></tr></thead>
      <tbody></tbody>
    </table>
    <p class="lab-footnote">المصدر والأجهزة مثالية. تُقرأ إشارة التيار والجهد بالنسبة إلى طرفَي العنصر في ترتيب الرسم. سرعة العلامات توضيحية.</p>
  </div>`;
  const lab = container.firstElementChild;
  const find = selector => lab.querySelector(selector);
  const stage = find('.circuit-stage');
  const topology = find('#network-topology');
  const preset = find('#network-preset');
  const voltage = find('#network-voltage');
  const rheostat = find('#network-rheostat');
  const bridgeSwitch = find('#network-bridge-switch');
  const resistors = symbols.map((_, index) => find(`#network-r${index + 1}`));
  const ammeter = find('#network-ammeter');
  const voltmeter = find('#network-voltmeter');
  const view = bindCircuitView(lab, signal, render);
  let pointerId = null;

  function configureProbes(amp = ammeter.value, volt = voltmeter.value) {
    const count = resistorTopologies[topology.value].length;
    const branches = symbols.slice(0, count).map((symbol, index) => [String(index), `المقاومة ${symbol}`]);
    ammeter.innerHTML = select([['total', 'المسار الرئيسي'], ['off', 'فصل الأميتر'], ...branches], amp);
    const voltageBranches = branches.map(([key, label]) => [
      key, topology.value === 'bridge' && key === '4' ? 'عقدتا منتصف الجسر' : label,
    ]);
    voltmeter.innerHTML = select([
      ['network', 'طرفا المجموعة'], ['source', 'طرفا المصدر'], ['rheostat', 'طرفا الريوستات'], ['off', 'فصل الفولتميتر'], ...voltageBranches,
    ], volt);
    resistors.forEach((input, index) => { input.closest('label').hidden = index >= count; });
    bridgeSwitch.closest('label').hidden = topology.value !== 'bridge';
  }

  function render() {
    const count = resistorTopologies[topology.value].length;
    const resistances = resistors.slice(0, count).map(input => input.valueAsNumber);
    const args = {
      topology: topology.value, resistances, sourceVoltageV: voltage.valueAsNumber,
      rheostatOhm: rheostat.valueAsNumber, closed: view.state.closed, bridgeClosed: bridgeSwitch.checked,
    };
    const result = analyzeResistorCircuit(args);
    const currents = { total: result.totalA, off: null };
    const voltages = { network: result.networkVoltageV, source: args.sourceVoltageV, rheostat: result.rheostatVoltageV, off: null };
    const ammeterValue = currents[ammeter.value] ?? result.readings[Number(ammeter.value)]?.currentA;
    const voltmeterValue = voltages[voltmeter.value] ?? result.readings[Number(voltmeter.value)]?.voltageV;
    const readings = [
      ['ammeter', ammeterValue, 'A'],
      ['voltmeter', voltmeterValue, 'V'],
      ['equivalent', result.resistanceOhm, 'Ω'],
      ['network', result.networkVoltageV, 'V'],
    ];
    stage.innerHTML = drawConnections({
      ...args, voltage: args.sourceVoltageV, result, schematic: view.state.diagram,
      ammeterTarget: ammeter.value, voltmeterTarget: voltmeter.value,
    });
    renderRangeReadings(lab);
    find('[data-network-symbol]').textContent = topology.value === 'mixed' ? 'R' : 'R′';
    for (const [key, value, unit] of readings) find(`[data-read="${key}"]`).textContent = value == null ? '—' : `${readingNumber(value)} ${unit}`;
    const explanation = {
      series: 'يمر التيار نفسه في المقاومات الثلاث. اجمع فروق الجهد عليها لتعرف جهد المجموعة.',
      parallel: 'يشترك كل فرع في عقدتَي المجموعة. فرق الجهد واحد، ومجموع تيارات الفروع هو تيار المسار الرئيسي.',
      mixed: 'يتفرع التيار بين R₁ وR₂ ثم يتجمع ويمر في R₃. قِس الفرعين وقارن مجموعهما بقراءة المسار الرئيسي.',
      bridge: 'إشارة تيار الوصلة الوسطى موجبة من العقدة العليا إلى السفلى. غيّر الأذرع حتى يتساوى الجهد عند العقدتين.',
    };
    find('.circuit-insight').textContent = explanation[topology.value];
    const insight = find('.circuit-insight');
    if (topology.value === 'mixed') {
      const partial = readingNumber(parallelResistance(resistances.slice(0, 2)));
      insight.insertAdjacentHTML('beforeend', `<br>مكافئة الفرعين <bdi>R′ = ${partial} Ω</bdi>. مكافئة الثلاثة <bdi>R = R′ + R₃</bdi>.`);
    } else if (topology.value === 'bridge') {
      insight.insertAdjacentHTML('beforeend', `<br>بالنسبة إلى طرف خروج المجموعة، جهد العقدة العليا <bdi>${readingNumber(result.voltages.upper)} V</bdi>
        وجهد السفلى <bdi>${readingNumber(result.voltages.lower)} V</bdi>.`);
    }
    find('.circuit-table tbody').innerHTML = result.readings.map((item, index) =>
      `<tr><th scope="row"><bdi>${symbols[index]}</bdi>${item.connected ? '' : ' · فرع مفتوح'}</th>
        <td dir="ltr">${readingNumber(item.currentA)}</td><td dir="ltr">${readingNumber(item.voltageV)}</td></tr>`).join('')
      + `<tr><th scope="row">الريوستات</th><td dir="ltr">${readingNumber(result.totalA)}</td>
        <td dir="ltr">${readingNumber(result.rheostatVoltageV)}</td></tr>`;
  }

  function loadPreset(key) {
    const selection = presets[key];
    topology.value = selection.shape;
    voltage.value = String(selection.volts);
    rheostat.value = '0';
    resistors.forEach((input, index) => { input.value = String(selection.resistances[index]); });
    bridgeSwitch.checked = true;
    configureProbes(selection.amp ?? 'total', selection.volt ?? 'network');
    view.state.closed = true;
    view.refresh();
  }

  function moveRheostat(event) {
    const svg = stage.querySelector('svg');
    const inverse = svg.getScreenCTM()?.inverse();
    if (!inverse) return;
    const { x } = new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse);
    const value = Math.round(Math.max(0, Math.min(30, ((x - 226) / 160) * 30)) * 2) / 2;
    if (rheostat.valueAsNumber === value) return;
    rheostat.value = String(value);
    preset.value = '';
    render();
  }

  lab.addEventListener('input', event => {
    if (event.target.type === 'range') {
      preset.value = '';
      render();
    }
  }, { signal });
  lab.addEventListener('change', event => {
    if (event.target === preset && preset.value) {
      loadPreset(preset.value);
      return;
    }
    if (event.target === topology) {
      preset.value = '';
      configureProbes();
    }
    if (event.target === bridgeSwitch) preset.value = '';
    if ([topology, bridgeSwitch, ammeter, voltmeter].includes(event.target)) render();
  }, { signal });
  lab.addEventListener('click', event => {
    if (event.target.closest('[data-board-action="reset"]')) {
      preset.value = '';
      loadPreset('series');
      view.reset();
    }
    const target = event.target.closest('[data-circuit-load]');
    if (target) {
      voltmeter.value = target.dataset.circuitLoad;
      render();
    }
  }, { signal });
  stage.addEventListener('pointerdown', event => {
    if (!event.target.closest('[data-circuit-slide="rheostat"]') || !event.isPrimary || event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    pointerId = event.pointerId;
    moveRheostat(event);
  }, { signal });
  stage.addEventListener('pointermove', event => {
    if (event.pointerId === pointerId) moveRheostat(event);
  }, { signal });
  stage.addEventListener('lostpointercapture', event => {
    if (event.pointerId === pointerId) pointerId = null;
  }, { signal });
  configureProbes('total', 'network');
  view.refresh();
  return () => controller.abort();
}
