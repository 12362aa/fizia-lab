import { measureChargeInterval } from '../physics/chapter1.js';
import { bindLabMotion, circuitRange, circuitToolbar, renderRangeReadings } from './circuit-controls.js';
import { board, readingNumber as num, svgText } from './circuit-visuals.js';

function apparatus() {
  const markers = Array.from({ length: 9 }, (_, index) => {
    const x = 118 + 76 * index;
    return `<g transform="translate(${x} 205)"><circle r="10"/><path d="M-4 0H4"/></g>`;
  }).join('');
  return board('نافذة في سلك فلزي. الإلكترونات تتحرك إلى اليسار، والتيار التقليدي يتجه إلى اليمين. يمر الاثنان عبر مستوى المقطع المحدد.', `
    <defs><clipPath id="charge-window"><rect x="95" y="171" width="570" height="72" rx="13"/></clipPath></defs>
    <rect x="45" y="140" width="670" height="130" rx="27" class="circuit-case"/>
    <rect x="95" y="170" width="570" height="72" rx="13" class="circuit-glass"/>
    <g clip-path="url(#charge-window)"><g class="charge-electrons">${markers}</g></g>
    <ellipse cx="374" cy="206" rx="13" ry="51" class="charge-section"/>
    <path d="M374 260V291" class="charge-section-link"/>
    ${svgText(374,316,'مقطع القياس','circuit-label')}
    ${svgText(68,213,'+','circuit-label')}${svgText(692,213,'−','circuit-label')}
    <g class="charge-arrows">
      <path d="M225 105H514M501 98L514 105L501 112" class="charge-right"/>
      <path d="M285 205H178M190 198L178 205L190 212" class="charge-left"/>
    </g>
    ${svgText(370,83,'اتجاه التيار التقليدي','circuit-label')}
    <rect x="143" y="344" width="474" height="78" rx="14" class="circuit-case"/>
    <rect x="161" y="356" width="438" height="49" rx="8" class="circuit-glass"/>
    <text x="380" y="390" text-anchor="middle" class="circuit-digits" data-charge-display>0 C</text>
  `, false, 'charge-bench');
}

export function mountChargeBench(container, modes) {
  const controller = new AbortController();
  const { signal } = controller;
  container.innerHTML = `<div class="circuit-lab charge-lab">
    ${circuitToolbar(modes, 'charge')}
    <p class="circuit-intro">اضبط الشحنة المنتظرة والزمن، ثم شغّل العداد ليسجّل مقدار الشحنة المارة عبر المقطع.</p>
    <div class="circuit-console">
      <div class="circuit-view-options charge-legend"><span>الإلكترونات − إلى اليسار</span><span>التيار التقليدي إلى اليمين</span></div>
      <div class="circuit-stage" dir="ltr">${apparatus()}</div>
    </div>
    <div class="circuit-controls">
      ${circuitRange('charge-total', 'الشحنة في الفترة <bdi>Q</bdi>', 'C', 0, 180, 1, 12)}
      ${circuitRange('charge-duration', 'مدة القياس <bdi>t</bdi>', 's', 1, 60, 1, 3)}
      ${circuitRange('charge-work', 'الشغل <bdi>W</bdi>', 'J', 0, 360, 1, 18)}
    </div>
    <div class="charge-controls">
      <button type="button" class="primary-button" id="charge-run">ابدأ القياس</button>
      <button type="button" class="small-button" id="charge-example">تمرين الدقيقة · ص ٢١</button>
      <progress max="3" value="0" aria-label="تقدم فترة قياس الشحنة"></progress>
    </div>
    <p role="status" id="charge-status">العداد جاهز.</p>
    <div class="circuit-readings">
      <div><span>الشحنة العابرة</span><strong dir="ltr" data-charge="crossed"></strong></div>
      <div><span>الزمن المقاس</span><strong dir="ltr" data-charge="elapsed"></strong></div>
      <div><span>شدة التيار عند التشغيل <bdi>I</bdi></span><strong dir="ltr" data-charge="current"></strong></div>
      <div><span>فرق الجهد <bdi>V</bdi></span><strong data-charge="voltage"></strong></div>
    </div>
    <p class="circuit-insight">كلما عبرت شحنة أكبر في الفترة نفسها ارتفع التيار <bdi>I = Q/t</bdi>. فرق الجهد يحسب من الشغل لكل كولوم <bdi>V = W/Q</bdi>.</p>
    <p class="lab-footnote">حركة العلامات تمثّل اتجاه انسياق الإلكترونات. العداد يعرض الشحنة بالمقدار الكلي عبر المقطع.</p>
  </div>`;
  const lab = container.firstElementChild;
  const find = selector => lab.querySelector(selector);
  const inputs = { chargeC: find('#charge-total'), durationS: find('#charge-duration'), workJ: find('#charge-work') };
  const run = find('#charge-run');
  const progress = find('progress');
  const status = find('#charge-status');
  const display = find('[data-charge-display]');
  const counters = Object.fromEntries(['crossed', 'elapsed', 'current', 'voltage'].map(name => [name, find(`[data-charge="${name}"]`)]));
  const resetMotion = bindLabMotion(lab, signal);
  let elapsed = 0;
  let frame = null;
  let runtime = null;

  function readSettings() {
    return Object.fromEntries(Object.entries(inputs).map(([key, input]) => [key, input.valueAsNumber]));
  }

  function updateCounter(settings) {
    const data = measureChargeInterval({ ...settings, elapsedS: elapsed });
    const charge = `${num(Math.round(data.crossedChargeC * 100) / 100)} C`;
    counters.crossed.textContent = charge;
    display.textContent = charge;
    counters.elapsed.textContent = `${num(Math.round(elapsed * 10) / 10)} s`;
    progress.value = elapsed;
    return data;
  }

  function stop(label) {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    runtime = null;
    lab.classList.remove('is-measuring');
    if (label) status.textContent = label;
    run.textContent = elapsed === 0 ? 'ابدأ القياس' : elapsed === inputs.durationS.valueAsNumber ? 'أعد القياس' : 'استكمل القياس';
  }

  function prepare(label = 'العداد جاهز.') {
    elapsed = 0;
    stop(label);
    const settings = readSettings();
    progress.max = settings.durationS;
    renderRangeReadings(lab);
    const data = updateCounter(settings);
    counters.current.textContent = `${num(data.currentA)} A`;
    counters.voltage.dir = data.voltageV === null ? 'rtl' : 'ltr';
    counters.voltage.textContent = data.voltageV === null ? 'غير معرّف عند صفر شحنة' : `${num(data.voltageV)} V`;
    lab.classList.toggle('has-charge', data.currentA > 0);
    lab.style.setProperty('--charge-drift-period', `${2.1 / (1 + Math.min(3, Math.sqrt(data.currentA)))}s`);
  }

  function tick(now) {
    const { settings, startedAt, from } = runtime;
    elapsed = Math.min(settings.durationS, from + Math.max(0, now - startedAt) / 1000);
    updateCounter(settings);
    if (elapsed === settings.durationS) {
      stop('انتهت فترة القياس. قارن قراءة العداد بالقيمة المضبوطة.');
    } else frame = requestAnimationFrame(tick);
  }

  run.addEventListener('click', () => {
    if (runtime) { stop('توقف العداد عند القراءة الحالية.'); return; }
    const settings = readSettings();
    if (elapsed === settings.durationS) elapsed = 0;
    runtime = { settings, startedAt: performance.now(), from: elapsed };
    lab.classList.add('is-measuring');
    status.textContent = 'يجري قياس الشحنة العابرة.';
    run.textContent = 'أوقف القياس';
    frame = requestAnimationFrame(tick);
  }, { signal });
  lab.addEventListener('input', event => { if (event.target.type === 'range') prepare(); }, { signal });
  lab.addEventListener('click', event => {
    if (event.target.closest('[data-board-action="reset"]')) {
      for (const input of Object.values(inputs)) input.value = input.defaultValue;
      resetMotion();
      prepare();
    }
    if (event.target.closest('#charge-example')) {
      inputs.chargeC.value = '180';
      inputs.durationS.value = '60';
      prepare('تمرين الكتاب يربط مرور ٣ أمبير لمدة دقيقة بشحنة ١٨٠ كولوم. الشغل بند مستقل قابل للضبط.');
    }
  }, { signal });
  prepare();
  return () => { stop(); controller.abort(); };
}
