import { selfInducedEmf } from '../physics/induction.js';

const number = value => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 4 }).format(value);
const phases = ['قبل تغير التيار', 'أثناء التغير السريع', 'بعد انتهاء التغير'];

/** Functional application only: p64 gives the role of a high-L coil, no starter circuit. */
export function mountFluorescentStart(container) {
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let phase = 0, inductance = 0.5, current = 0.4, interval = 0.002, frame = 0, started = 0;
  let progress = 0;
  container.innerHTML = `<style>
    .fl-start{display:grid;gap:.8rem;padding:1rem;border:1px solid var(--line);border-radius:1rem;min-width:0;background:var(--surface);color:var(--ink)}
    .fl-start h4,.fl-start p{margin:0;line-height:1.7}.fl-start .fl-muted{color:var(--ink-soft);font-size:.9rem}
    .fl-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:.8rem}.fl-controls label{display:grid;gap:.4rem}.fl-controls input{width:100%;accent-color:var(--accent);min-height:36px}.fl-controls output{font-weight:700}
    .fl-phases{display:flex;gap:.4rem;flex-wrap:wrap}.fl-phases button{flex:1;min-width:min(100%,160px);min-height:44px;font:inherit;padding:.6rem;border:1px solid var(--line);border-radius:.5rem;color:var(--ink);background:var(--surface);cursor:pointer}.fl-phases button[aria-pressed=true]{background:var(--accent-soft);border-color:var(--accent)}
    .fl-start :focus-visible{outline:3px solid #e4a93a;outline-offset:2px}.fl-stage{max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;direction:ltr;border:1px solid var(--line);border-radius:.6rem}.fl-stage svg{width:100%;min-width:610px;height:auto;display:block}.fl-stage text{font-family:inherit;fill:var(--ink);font-size:16px;text-anchor:middle;dominant-baseline:middle}.fl-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:.5rem}.fl-result{padding:.65rem;border-radius:.6rem;background:var(--accent-soft)}.fl-result strong{display:block;color:var(--accent-strong);font-size:1.15rem}.fl-note{min-height:3em}
    @media(min-width:700px){.fl-stage svg{min-width:0}.fl-diagram-nav{display:none}}
  </style><section class="fl-start" dir="rtl" aria-label="دور الحث الذاتي في بدء مصباح الفلورسنت">
    <h4>تطبيق: لماذا يفيد ملف حث كبير في بدء الفلورسنت؟ · ص٦٤</h4>
    <p>تتبّع تغير تيار الملف، ثم قارن أثر L وزمن التغير على القوة الدافعة الذاتية. يذكر الكتاب استخدام ملف لولبي ذي معامل حث ذاتي كبير في بدء إضاءة المصباح.</p>
    <div class="fl-controls">
      <label for="fl-inductance">معامل الحث L <output data-fl-output="inductance"></output><input id="fl-inductance" data-fl-input="inductance" type="range" min="0" max="2" step="0.05" value="0.5"></label>
      <label for="fl-current">مقدار انخفاض التيار |ΔI| <output data-fl-output="current"></output><input id="fl-current" data-fl-input="current" type="range" min="0" max="1" step="0.05" value="0.4"></label>
      <label for="fl-interval">الفترة Δt <output data-fl-output="interval"></output><input id="fl-interval" data-fl-input="interval" type="range" min="0.001" max="0.02" step="0.001" value="0.002"></label>
    </div>
    <div class="fl-phases" role="group" aria-label="مراحل دور الملف في البدء">${phases.map((title, index) => `<button type="button" data-fl-phase="${index}" aria-pressed="${index === 0}">${title}</button>`).join('')}</div>
    <div class="fl-stage" data-fl-stage tabindex="0" role="region" aria-label="مخطط وظيفي قابل للتمرير يربط تغير التيار بالملف ثم دور القوة الدافعة في بدء المصباح"></div>
    <div class="fl-phases fl-diagram-nav" role="group" aria-label="التنقل داخل مخطط تطبيق الفلورسنت"><button type="button" data-fl-pan="90">تغير التيار</button><button type="button" data-fl-pan="265">الملف</button><button type="button" data-fl-pan="540">المصباح</button></div>
    <p class="fl-muted">على الهاتف اسحب المخطط أفقيًا، أو ركّز عليه واستخدم السهمين.</p>
    <div class="fl-results" aria-live="polite"><div class="fl-result">متوسط القوة الدافعة للحدث<strong data-fl-event dir="ltr"></strong></div><div class="fl-result">القوة الدافعة المستحثة في المرحلة<strong data-fl-now dir="ltr"></strong></div></div>
    <p class="fl-note" data-fl-note></p>
    <p class="fl-muted">مخطط وظيفي لدور الملف في البدء؛ الأسهم تعبر عن تسلسل السبب والنتيجة. لا تعرض توصيلات بادئ آلي أو حالة التشغيل المستمر. قيم التحكم تدريبية، ومتوسط |emf| = L |ΔI|/Δt لا يمثل شكل نبضة حقيقية أو عتبة إضاءة؛ لا نستنتج منه تيار المصباح أو سطوعه. زمن الحركة على الشاشة مبطأ للملاحظة.</p>
  </section>`;
  const find = selector => container.querySelector(selector);
  function stop() { if (frame) cancelAnimationFrame(frame); frame = 0; }
  function paint() {
    const emf = Math.abs(selfInducedEmf(inductance, -current, interval));
    const active = phase === 1 && emf > 0;
    const pulse = active ? `<path d="M345 151h19l8-38 10 74 10-74 9 38h27" fill="none" stroke="#ba6334" stroke-width="4"/><circle cx="${350+progress*80}" cy="151" r="6" fill="#ba6334"/>` : '';
    const coil = Array.from({ length: 7 }, (_, index) => `M${219+index*13} 143c-12-35 23-35 12 0`).join('');
    find('[data-fl-stage]').innerHTML = `<svg viewBox="0 0 660 270" role="img" aria-label="${phases[phase]}: ${phase === 1 ? number(emf)+' فولت متوسط مستحث' : 'القوة الدافعة المستحثة صفر'}"><defs><marker id="fl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--accent)"/></marker></defs>
      <rect x="14" y="32" width="152" height="182" rx="12" fill="var(--accent-soft)" stroke="var(--line)"/>
      <text x="90" y="65">تغير تيار الملف</text><path data-fl-current-curve d="M39 102v76h104M43 ${current === 0 || phase === 2 ? '167H138' : phase === 0 ? '119H138' : '119h25l28 48h42'}" stroke="var(--accent)" stroke-width="3" fill="none"/>
      <text x="90" y="197">${phase === 0 ? 'تيار ثابت قبل الحدث' : phase === 1 ? 'ΔI / Δt' : 'انتهى التغير'}</text>
      <path d="M172 143h29M335 143h91" stroke="var(--accent)" stroke-width="3" fill="none" marker-end="url(#fl-arrow)"/>
      <path d="${coil}" fill="none" stroke="var(--accent-strong)" stroke-width="4"/><path d="M213 151h108M213 158h108" stroke="var(--ink-soft)" stroke-width="3"/>
      <text x="265" y="66">ملف لولبي</text><text x="265" y="196">L = ${number(inductance)} H</text>${pulse}
      <rect x="440" y="99" width="197" height="83" rx="28" fill="var(--surface)" stroke="var(--ink-soft)" stroke-width="3"/><path d="M455 125q10-13 15 0t15 0M592 151q10-13 15 0t15 0" stroke="#9562bd" stroke-width="3" fill="none"/><text x="539" y="67">مصباح فلورسنت</text><text x="539" y="207">دور الملف في البدء</text>
      <text x="330" y="247">${phases[phase]}</text></svg>`;
    for (const [key, value, unit] of [['inductance',inductance,'H'],['current',current,'A'],['interval',interval,'s']]) {
      find(`[data-fl-output="${key}"]`).textContent = `${number(value)} ${unit}`;
      find(`[data-fl-input="${key}"]`).setAttribute('aria-valuetext',`${number(value)} ${unit}`);
    }
    find('[data-fl-event]').textContent = `${number(emf)} V`;
    find('[data-fl-now]').textContent = `${number(phase === 1 ? emf : 0)} V`;
    find('[data-fl-note]').textContent = phase === 0 ? 'قبل الحدث، التيار ثابت؛ معدل تغيره صفر، فلا توجد قوة دافعة مستحثة. اختر مرحلة التغير لرصد أثر الملف.' : phase === 1 ? active ? 'عند انخفاض التيار يقاوم الملف نقصه بقوة دافعة في اتجاه التيار السابق. لنفس تغير التيار والفترة، تكبير L يزيد مقدارها؛ وتقليل Δt يزيدها أيضًا. هذه هي صلة الحث الذاتي بتطبيق البدء.' : 'القوة الدافعة المستحثة صفر لأن L أو تغير التيار يساوي صفرًا؛ لا نبضة من الملف في هذه الحالة.' : 'انتهى التغير المفترض، فعاد معدل تغير التيار إلى الصفر وزالت القوة الدافعة المستحثة. قيمة الحدث محفوظة للمقارنة، ولا تعني جهدًا مستمرًا بعده.';
    container.querySelectorAll('[data-fl-phase]').forEach(button => button.setAttribute('aria-pressed',String(Number(button.dataset.flPhase) === phase)));
  }
  function animate(now) {
    progress = Math.min(1, (now-started)/1300);
    paint();
    if (progress < 1) frame = requestAnimationFrame(animate); else frame = 0;
  }
  function showPhase(next) {
    stop(); phase = next; progress = 0; paint();
    if (phase === 1 && !reduced.matches) { started = performance.now(); frame = requestAnimationFrame(animate); }
  }
  container.addEventListener('click',event => {
    const pan = event.target.closest('[data-fl-pan]');
    if (pan) { const stage=find('[data-fl-stage]'); stage.scrollTo({left:Math.max(0,Number(pan.dataset.flPan)-stage.clientWidth/2),behavior:'auto'});return; }
    const button = event.target.closest('[data-fl-phase]');
    if (button) showPhase(Number(button.dataset.flPhase));
  }, { signal });
  container.addEventListener('input',event => {
    const key = event.target.dataset.flInput;
    if (!key) return;
    const value = Number(event.target.value);
    if (key === 'inductance') inductance = value;
    else if (key === 'current') current = value;
    else if (key === 'interval') interval = value;
    showPhase(phase);
  }, { signal });
  reduced.addEventListener('change',() => { if(reduced.matches) { stop(); progress=1; paint(); } }, { signal });
  paint();
  return () => { stop(); controller.abort(); container.replaceChildren(); };
}
