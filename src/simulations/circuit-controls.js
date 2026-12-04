import { readingNumber } from './circuit-visuals.js';

export function circuitToolbar(modes, mode, label = 'اختيار تجربة الفصل الأول') {
  return `<div class="lab-toolbar">
    <label>التجربة <select class="lab-mode" aria-label="${label}">
      ${Object.entries(modes).map(([key, text]) => `<option value="${key}"${key === mode ? ' selected' : ''}>${text}</option>`).join('')}
    </select></label>
    <button type="button" class="small-button" data-board-action="pause">أوقف الحركة</button>
    <button type="button" class="small-button" data-board-action="reset">إعادة ضبط التجربة</button>
  </div>`;
}

export function circuitRange(id, label, unit, min, max, step, value) {
  return `<label class="circuit-field" for="${id}">
    <span><span>${label}</span><output for="${id}" dir="ltr"></output></span>
    <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}">
  </label>`;
}

export function renderRangeReadings(lab, format = readingNumber) {
  for (const input of lab.querySelectorAll('input[data-unit]')) {
    const reading = `${format(input.valueAsNumber)} ${input.dataset.unit}`;
    lab.querySelector(`output[for="${input.id}"]`).textContent = reading;
    input.setAttribute('aria-valuetext', reading);
  }
}

export function bindLabMotion(lab, signal) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const button = lab.querySelector('[data-board-action="pause"]');
  const set = paused => {
    lab.classList.toggle('circuit-paused', paused);
    button.textContent = paused ? 'شغّل الحركة' : 'أوقف الحركة';
  };
  button.addEventListener('click', () => set(!lab.classList.contains('circuit-paused')), { signal });
  preference.addEventListener('change', event => set(event.matches), { signal });
  set(preference.matches);
  return () => set(preference.matches);
}

export function circuitView() {
  return `<div class="circuit-console">
    <div class="circuit-view-options" role="group" aria-label="عرض الدائرة">
      <button class="small-button" type="button" data-board-action="bench" aria-pressed="true">منضدة المعمل</button>
      <button class="small-button" type="button" data-board-action="diagram" aria-pressed="false">مخطط الدائرة</button>
    </div>
    <div class="circuit-stage" dir="ltr"></div>
    <div class="circuit-view-options circuit-switch-options">
      <button class="small-button" type="button" data-board-action="switch" aria-pressed="true">مفتاح الدائرة</button>
      <span role="status" class="circuit-switch-status"></span>
    </div>
  </div>`;
}

export function bindCircuitView(lab, signal, render) {
  const find = selector => lab.querySelector(selector);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { closed: true, diagram: false, paused: motion.matches };
  const setMovement = () => {
    lab.classList.toggle('circuit-paused', state.paused);
    find('[data-board-action="pause"]').textContent = state.paused ? 'شغّل الحركة' : 'أوقف الحركة';
  };
  const refresh = () => {
    find('[data-board-action="bench"]').setAttribute('aria-pressed', String(!state.diagram));
    find('[data-board-action="diagram"]').setAttribute('aria-pressed', String(state.diagram));
    find('[data-board-action="switch"]').setAttribute('aria-pressed', String(state.closed));
    const status = find('.circuit-switch-status');
    const next = state.closed ? 'المفتاح مغلق' : 'المفتاح مفتوح';
    if (status.textContent !== next) status.textContent = next;
    setMovement();
    render();
  };
  lab.addEventListener('click', event => {
    const action = event.target.closest('[data-board-action]')?.dataset.boardAction
      ?? (event.target.closest('[data-circuit-switch="main"]') ? 'switch' : null);
    switch (action) {
      case 'bench':
      case 'diagram':
        state.diagram = action === 'diagram';
        refresh();
        break;
      case 'switch':
        state.closed = !state.closed;
        refresh();
        break;
      case 'pause':
        state.paused = !state.paused;
        setMovement();
        break;
    }
  }, { signal });
  motion.addEventListener('change', event => {
    state.paused = event.matches;
    setMovement();
  }, { signal });
  return {
    state, refresh,
    reset() {
      state.closed = true;
      state.diagram = false;
      state.paused = motion.matches;
      refresh();
    },
  };
}
