import { nodeCurrentResidual, solveNodeCurrent, solveSharedNodeCircuit } from '../physics/chapter1.js';
import { bindLabMotion, circuitRange, circuitToolbar, renderRangeReadings } from './circuit-controls.js';
import { readingNumber as num } from './circuit-visuals.js';
import { drawKirchhoff } from './kirchhoff-drawing.js';
import { drawKirchhoffApparatus } from './kirchhoff-apparatus.js';

const styleUrl = new URL('./kirchhoff-apparatus.css', import.meta.url).href;
if (typeof document !== 'undefined' && !document.querySelector('link[data-kirchhoff-style]')) {
  const style = document.createElement('link');
  style.rel = 'stylesheet'; style.href = styleUrl; style.dataset.kirchhoffStyle = '';
  document.head.append(style);
}

function patchScene(before, after) {
  if (before.nodeType !== after.nodeType || before.nodeName !== after.nodeName) { before.replaceWith(after.cloneNode(true)); return; }
  if (before.nodeType === Node.TEXT_NODE) { if (before.textContent !== after.textContent) before.textContent = after.textContent; return; }
  if (before.nodeType !== Node.ELEMENT_NODE) return;
  for (const attr of [...before.attributes]) if (!after.hasAttribute(attr.name)) before.removeAttribute(attr.name);
  for (const attr of after.attributes) if (before.getAttribute(attr.name) !== attr.value) before.setAttribute(attr.name, attr.value);
  if (before.childNodes.length !== after.childNodes.length) { before.replaceChildren(...[...after.childNodes].map(node => node.cloneNode(true))); return; }
  [...before.childNodes].forEach((node, index) => patchScene(node, after.childNodes[index]));
}

const subs = ['₁', '₂', '₃'];
const cases = {
  dual: [[6, 2, 0, 1, 1], [2, 3, 0, 1, 1], [0, 5, 0, 1, -1]],
  three: [[15, 9.5, 1, 1, 1], [10, 0, 0.5, -1, -1], [3, 1.4, 0.1, 1, 1]],
  load: [[20, 0, 1, 1, 1], [30, 0, 2, 1, 1], [15, 5, 0, 1, -1]],
  internal: [[15, 4, 1, 1, 1], [5, 4, 1, 1, 1], [0, 10, 0, 1, -1]],
};
const option = (value, text) => `<option value="${value}">${text}</option>`;
const signedTerms = (values, labels = []) => values.map((value, index) => {
  const sign = value < 0 ? '−' : index === 0 ? '' : '+';
  const term = labels[index] ? `${num(Math.abs(value))}${labels[index]}` : num(Math.abs(value));
  return `${sign}${index ? ' ' : ''}${term}`;
}).join(' ');

export function mountKirchhoffBench(container, modes) {
  const controller = new AbortController();
  const { signal } = controller;
  container.innerHTML = `<div class="circuit-lab kirchhoff-lab">
    ${circuitToolbar(modes, 'kirchhoff')}
    <p class="circuit-intro">افترض اتجاهًا لكل فرع واختر حلقة. قارن سهمك بالتيار الحقيقي، وافحص حفظ الشحنة عند العقدة واتزان الجهد في الحلقة.</p>
    <div class="circuit-selectors">
      <label class="circuit-field">تجربة من الكتاب
        <select id="kirchhoff-case">
          ${option('dual', 'مصدران ومقاومة مشتركة · ص ١٥')}
          ${option('three', 'ثلاثة مصادر · ص ١٦–١٧')}
          ${option('load', 'مصادر متعاكسة · ص ١٧–١٨')}
          ${option('internal', 'بطاريتان بمقاومة داخلية · ص ٢٤')}
        </select>
      </label>
      <label class="circuit-field">الحلقة
        <select id="kirchhoff-loop">${option('02', 'الفرعان ١ و٣')}${option('01', 'الفرعان ١ و٢')}${option('12', 'الفرعان ٢ و٣')}</select>
      </label>
    </div>
    <div class="circuit-console">
      <div class="circuit-view-options kirchhoff-legend">
        <button class="small-button" type="button" data-ka-view="apparatus" aria-pressed="true">أجهزة المنضدة</button>
        <button class="small-button" type="button" data-ka-view="diagram" aria-pressed="false">مخطط التحليل</button>
        <span><i></i> الاتجاه المفترض</span><span><i></i> التيار الحقيقي</span>
        <button class="small-button" type="button" data-kirchhoff-action="reverse" aria-pressed="false">اعكس سير الحلقة</button>
      </div>
      <div class="circuit-stage ka-stage" dir="ltr" tabindex="0" role="region" aria-label="منضدة كيرتشوف؛ مرّر أفقيًا لرؤية الفروع أو استخدم أزرار التقريب"></div>
      <div class="ka-navigation"><button class="small-button" data-ka-pan="0">الفرع الأول</button><button class="small-button" data-ka-pan="1">الفرع الثاني</button><button class="small-button" data-ka-pan="2">الفرع الثالث</button><button class="small-button" data-ka-pan="meter">الفولتميتر</button></div>
      <p class="ka-help">اسحب مقابض المصادر والمقاومات أفقيًا أو استخدم السهمين. اضغط «عكس» على المصدر لتبديل قطبيته، والسهم المتقطع لتغيير الاتجاه المفترض. المصدر المثالي عند صفر فولت يكافئ وصلة. المؤشر يتبع القراءة مباشرة؛ حركة العلامات توضيحية.</p>
    </div>
    <div class="circuit-selectors">
      <label class="circuit-field">موضع الأميتر <select id="kirchhoff-ammeter">
        ${subs.map((sub, index) => option(index, `الفرع ${sub}`)).join('')}
      </select></label>
      <label class="circuit-field">مدى مؤشر الأميتر <select id="kirchhoff-range">${[1, 5, 10, 50, 100, 500].map(value => `<option value="${value}"${value === 5 ? ' selected' : ''}>±${value} A</option>`).join('')}</select></label>
      <label class="circuit-field">موضع الفولتميتر <select id="kirchhoff-voltmeter">
        ${option('junction', 'بين العقدتين')}${subs.map((sub, index) => option(`cell${index}`, `قطبا المصدر ${sub}`)).join('')}
        ${option('off', 'فصل الفولتميتر')}
      </select></label>
    </div>
    <div class="circuit-readings">
      <div><span>الأميتر وفق السهم المفترض</span><strong dir="ltr" data-kirchhoff="ammeter"></strong></div>
      <div><span>الفولتميتر · الأعلى بالنسبة للأسفل</span><strong dir="ltr" data-kirchhoff="voltmeter"></strong></div>
      <div><span>فرق جهد العقدة</span><strong dir="ltr" data-kirchhoff="junction"></strong></div>
    </div>
    <section class="kirchhoff-equations" aria-label="معادلة العقدة والحلقة"></section>
    <table class="circuit-table kirchhoff-table">
      <caption>القراءة بالنسبة للسهم المفترض واتجاه التيار الحقيقي</caption>
      <thead><tr><th scope="col">الفرع</th><th scope="col"><bdi>I (A)</bdi></th><th scope="col">الاتجاه الحقيقي</th></tr></thead>
      <tbody></tbody>
    </table>
    <h3>اضبط الفروع</h3>
    <div class="kirchhoff-fields">${subs.map((sub, index) => `<details>
      <summary>الفرع <bdi>I${sub}</bdi></summary>
      <div class="circuit-controls">
        ${circuitRange(`k-emf-${index}`, `القوة الدافعة <bdi>V<sub>B${index+1}</sub></bdi>`, 'V', 0, 30, 0.5, 0)}
        ${circuitRange(`k-load-${index}`, `المقاومة الخارجية <bdi>R${sub}</bdi>`, 'Ω', 0, 20, 0.1, 1)}
        ${circuitRange(`k-internal-${index}`, `المقاومة الداخلية <bdi>r${sub}</bdi>`, 'Ω', 0, 5, 0.1, 0)}
        <label class="circuit-field">القطب الموجب <select id="k-polarity-${index}">${option(1, 'أعلى')}${option(-1, 'أسفل')}</select></label>
        <label class="circuit-field">السهم المفترض للتيار <select id="k-reference-${index}">${option(1, 'لأعلى')}${option(-1, 'لأسفل')}</select></label>
      </div>
    </details>`).join('')}</div>
    <p class="lab-footnote">مقاومة كل فرع الكلية أكبر من صفر. يمكن استعمال صفر للمقاومة الداخلية أو الخارجية إذا كانت الأخرى موجبة. سرعة العلامات توضيحية.</p>
    <details class="kirchhoff-drill"><summary>جرّب قانون العقدة · تمرين ص ١٣</summary>
      <p>تدخل تيارات مقاديرها <bdi>2 A</bdi> و<bdi>4 A</bdi> و<bdi>5 A</bdi>. يخرج تيار معلوم وفرع آخر مجهول. غيّر التيار المعلوم وحدد اتجاه الآخر.</p>
      ${circuitRange('k-drill', 'التيار الخارج المعلوم', 'A', 0, 15, 1, 8)}
      <p role="status" data-k-drill-result></p>
    </details>
  </div>`;
  const lab = container.firstElementChild;
  const find = selector => lab.querySelector(selector);
  const stage = find('.circuit-stage');
  const selection = find('#kirchhoff-case');
  const loop = find('#kirchhoff-loop');
  const amp = find('#kirchhoff-ammeter');
  const ampRange = find('#kirchhoff-range');
  const volt = find('#kirchhoff-voltmeter');
  const reverseButton = find('[data-kirchhoff-action="reverse"]');
  const resetMotion = bindLabMotion(lab, signal);
  const forms = subs.map((_, index) => ({
    emf: find(`#k-emf-${index}`), load: find(`#k-load-${index}`),
    internal: find(`#k-internal-${index}`), polarity: find(`#k-polarity-${index}`), reference: find(`#k-reference-${index}`),
  }));
  let reverseLoop = false;
  let diagram = false, drag = null, lastDiagram = null;

  function loadCase(key) {
    ampRange.value = key === 'three' ? '10' : '5';
    for (const [index, [emf, load, internal, polarity, reference]] of cases[key].entries()) {
      const fields = forms[index];
      fields.load.min = '0';
      fields.internal.min = '0';
      Object.entries({ emf, load, internal, polarity, reference }).forEach(([id, value]) => { fields[id].value = String(value); });
    }
    render();
  }

  function render() {
    const branches = forms.map(({ emf, load, internal, polarity }) => {
      load.min = internal.valueAsNumber === 0 ? '0.1' : '0';
      internal.min = load.valueAsNumber === 0 ? '0.1' : '0';
      return { sourceEmfV: emf.valueAsNumber * Number(polarity.value), externalOhm: load.valueAsNumber, internalOhm: internal.valueAsNumber };
    });
    const references = forms.map(form => Number(form.reference.value));
    const solution = solveSharedNodeCircuit(branches);
    const currents = solution.branches.map(branch => branch.currentUpA);
    const readings = currents.map((current, index) => current * references[index]);
    const [a, b] = [...loop.value].map(Number);
    const direction = reverseLoop ? -1 : 1;
    const first = solution.branches[a], second = solution.branches[b];
    const emfSum = direction * (first.sourceEmfV - second.sourceEmfV);
    const drop = direction * (currents[a] * first.totalOhm - currents[b] * second.totalOhm);
    const voltmeterValue = volt.value === 'junction' ? solution.junctionV
      : volt.value === 'off' ? null : solution.branches[Number(volt.value.at(-1))].sourceTerminalUpV;
    for (const [index, branch] of solution.branches.entries()) {
      const option = volt.options[index + 1];
      option.disabled = branch.sourceEmfV === 0 && branch.internalOhm === 0;
      if (option.disabled && option.selected) volt.value = 'junction';
    }
    const keptVoltage = volt.value === 'junction' ? solution.junctionV : voltmeterValue;
    const markup = (diagram ? drawKirchhoff : drawKirchhoffApparatus)({
      solution, references, polarities: forms.map(form => Number(form.polarity.value)), loop: [a, b], reverseLoop, voltmeter: volt.value, voltmeterValue: keptVoltage,
      ammeterIndex: Number(amp.value),
      ammeterRange: Number(ampRange.value),
    });
    const template = document.createElement('template'); template.innerHTML = markup;
    const active = document.activeElement;
    const focusedKey = active?.matches('[data-ka-control], [data-ka-action]') ? { key: active.dataset.kaControl, action: active.dataset.kaAction, index: active.dataset.kaIndex } : null;
    if (stage.firstElementChild && lastDiagram === diagram) patchScene(stage.firstElementChild, template.content.firstElementChild);
    else stage.replaceChildren(template.content);
    lastDiagram = diagram;
    if (focusedKey && !active.isConnected) stage.querySelector(`[data-ka-${focusedKey.key ? 'control' : 'action'}="${focusedKey.key || focusedKey.action}"][data-ka-index="${focusedKey.index}"]`)?.focus({ preventScroll: true });
    stage.classList.toggle('ka-stage', !diagram);
    lab.querySelectorAll('[data-ka-view]').forEach(button => button.setAttribute('aria-pressed', String((button.dataset.kaView === 'diagram') === diagram)));
    renderRangeReadings(lab);
    find('[data-kirchhoff="ammeter"]').textContent = `${num(readings[Number(amp.value)])} A`;
    find('[data-kirchhoff="junction"]').textContent = `${num(solution.junctionV)} V`;
    find('[data-kirchhoff="voltmeter"]').textContent = keptVoltage === null ? '—' : `${num(keptVoltage)} V`;
    reverseButton.setAttribute('aria-pressed', String(reverseLoop));
    const nodeTerms = references.map((reference, index) => `${reference < 0 ? '−' : index ? '+' : ''} I${subs[index]}`);
    find('.kirchhoff-equations').innerHTML = `
      <div><strong>قانون العقدة</strong><p dir="ltr">${nodeTerms.join(' ')} = 0</p>
        <p dir="ltr">${signedTerms(currents)} = ${num(nodeCurrentResidual(currents, []))} A</p></div>
      <div><strong>قانون الحلقة</strong><p dir="ltr">ΣV<sub>B</sub> = ΣIR</p>
        <p dir="ltr">${signedTerms([direction * first.totalOhm * references[a], -direction * second.totalOhm * references[b]],
          [`I${subs[a]}`, `I${subs[b]}`])} = ${num(emfSum)} V</p>
        <p>القوتان الدافعتان جبريًا <bdi>${num(emfSum)} V</bdi>، وفروق الجهد جبريًا <bdi>${num(drop)} V</bdi>.</p></div>`;
    find('.kirchhoff-table tbody').innerHTML = currents.map((current, index) =>
      `<tr><th scope="row"><bdi>I${subs[index]}</bdi></th><td dir="ltr">${num(readings[index])}</td>
         <td>${Math.abs(current) < 1e-10 ? 'التيار صفر' : current > 0 ? 'لأعلى ↑' : 'لأسفل ↓'}</td></tr>`).join('');
    const missing = solveNodeCurrent({ incomingA: [2, 4, 5], outgoingA: [find('#k-drill').valueAsNumber], unknownDirection: 'outgoing' });
    find('[data-k-drill-result]').innerHTML = missing === 0 ? 'لا يمر تيار في الفرع المجهول.'
      : `شدة التيار في الفرع المجهول <bdi>${num(Math.abs(missing))} A</bdi> ${missing > 0 ? 'خارج من' : 'داخل إلى'} العقدة.`;
  }

  lab.addEventListener('input', event => { if (event.target.type === 'range') render(); }, { signal });
  lab.addEventListener('change', event => {
    if (event.target === selection) loadCase(selection.value);
    else if (event.target.matches('select:not(.lab-mode)')) render();
  }, { signal });
  lab.addEventListener('click', event => {
    const view = event.target.closest('[data-ka-view]');
    if (view) { diagram = view.dataset.kaView === 'diagram'; render(); }
    const pan = event.target.closest('[data-ka-pan]');
    if (pan) {
      const svg = stage.firstElementChild, scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      stage.scrollLeft = (pan.dataset.kaPan === 'meter' ? 500 : [185, 495, 805][Number(pan.dataset.kaPan)]) * scale - stage.clientWidth / 2;
      if (pan.dataset.kaPan === 'meter') stage.scrollTop = stage.scrollHeight;
      else stage.scrollTop = 60 * scale;
    }
    const onDevice = event.target.closest('[data-ka-action]');
    if (onDevice) {
      const form = forms[Number(onDevice.dataset.kaIndex)], key = onDevice.dataset.kaAction;
      const input = key === 'polarity' ? form.polarity : form.reference;
      input.value = String(-Number(input.value)); render();
    }
    if (event.target.closest('[data-kirchhoff-action="reverse"]')) {
      reverseLoop = !reverseLoop;
      render();
    }
    if (event.target.closest('[data-board-action="reset"]')) {
      selection.value = 'dual';
      loop.value = '02';
      amp.value = '0';
      volt.value = 'junction';
      find('#k-drill').value = '8';
      reverseLoop = false;
      diagram = false;
      resetMotion();
      loadCase('dual');
    }
  }, { signal });
  function updateKnob(target, value) {
    const input = forms[Number(target.dataset.kaIndex)][target.dataset.kaControl];
    const min = Number(input.min), max = Number(input.max), step = Number(input.step);
    input.value = String(Math.max(min, Math.min(max, Math.round(value / step) * step))); render();
  }
  lab.addEventListener('pointerdown', event => {
    const target = event.target.closest('[data-ka-control]'); if (!target || !event.isPrimary || event.button !== 0) return;
    event.preventDefault(); target.focus({ preventScroll: true });
    const input = forms[Number(target.dataset.kaIndex)][target.dataset.kaControl];
    drag = { id: event.pointerId, target, startX: event.clientX, value: input.valueAsNumber, range: Number(input.max) - Number(input.min) };
    lab.setPointerCapture(event.pointerId);
  }, { signal });
  lab.addEventListener('pointermove', event => { if (drag?.id === event.pointerId) updateKnob(drag.target, drag.value + (event.clientX - drag.startX) * drag.range / 220); }, { signal });
  const release = event => { if (drag?.id === event.pointerId) { if (lab.hasPointerCapture(event.pointerId)) lab.releasePointerCapture(event.pointerId); drag = null; } };
  lab.addEventListener('pointerup', release, { signal }); lab.addEventListener('pointercancel', release, { signal });
  lab.addEventListener('touchstart', event => { if (event.target.closest('[data-ka-control]')) event.preventDefault(); }, { signal, passive: false });
  lab.addEventListener('keydown', event => {
    const action = event.target.closest('[data-ka-action]');
    if (action && ['Enter', ' '].includes(event.key)) { event.preventDefault(); action.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
    const target = event.target.closest('[data-ka-control]'); if (!target || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault(); const input = forms[Number(target.dataset.kaIndex)][target.dataset.kaControl];
    updateKnob(target, event.key === 'Home' ? Number(input.min) : event.key === 'End' ? Number(input.max) : input.valueAsNumber + (['ArrowRight', 'ArrowUp'].includes(event.key) ? 1 : -1) * Number(input.step));
  }, { signal });
  loadCase('dual');
  return () => controller.abort();
}
