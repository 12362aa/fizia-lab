import { currentFromOhms, parallelResistance, seriesResistance } from '../physics/chapter1.js';

const fmt = (number, digits = 3) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: digits }).format(number);

/** Interactive Ohm's law and equivalent-resistance visual for chapter one. */
export function mountChapter1Simulation(container) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  container.innerHTML = `
    <div class="c1-sim" dir="rtl">
      <div class="c1-sim-heading"><div><span class="c1-sim-kicker">جرّب بإيدك</span><h3>غيّر القيم وشوف أثرها</h3></div><button type="button" class="c1-reset">إعادة ضبط</button></div>
      <div class="c1-controls">
        <label class="c1-field" for="c1-voltage"><span>فرق الجهد <span class="c1-unit">V</span></span><output data-for="c1-voltage">١٢ فولت</output><input id="c1-voltage" type="range" min="1" max="24" step="1" value="12" aria-label="فرق الجهد بوحدة الفولت"></label>
        <label class="c1-field" for="c1-resistance"><span>المقاومة <span class="c1-unit">R</span></span><output data-for="c1-resistance">١٢ أوم</output><input id="c1-resistance" type="range" min="1" max="120" step="1" value="12" aria-label="المقاومة بوحدة الأوم"></label>
        <label class="c1-field c1-mode" for="c1-mode"><span>طريقة التوصيل</span><select id="c1-mode" aria-label="طريقة توصيل المقاومات"><option value="single">مقاومة واحدة</option><option value="series">توالي: مقاومتان متساويتان</option><option value="parallel">توازي: مقاومتان متساويتان</option></select></label>
      </div>
      <div class="c1-sim-body">
        <div class="c1-circuit-wrap">
          <svg class="c1-circuit" viewBox="0 0 360 164" role="img" aria-labelledby="c1-svg-title c1-svg-desc">
            <title id="c1-svg-title">دائرة كهربية ببطارية ومقاومة</title><desc id="c1-svg-desc">اتجاه التيار الاصطلاحي من القطب الموجب للبطارية عبر المقاومة إلى القطب السالب.</desc>
            <g class="c1-wire" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path class="c1-single-wire" d="M72 32H133M233 32H309V129H72M72 32V76M72 87V129"/>
              <path class="c1-series-wire" d="M72 32H102M174 32H201M273 32H309V129H72M72 32V76M72 87V129"/>
              <path class="c1-parallel-wire" d="M72 32H309V129H72M72 32V76M72 87V129M135 32V53M135 117V129M245 32V53M245 117V129"/>
              <path d="M309 32l-8-5v10z" fill="currentColor" stroke="none"/>
              <path class="c1-resistor-single" d="M133 32h10l6-10 12 20 12-20 12 20 12-20 12 20 7-10h10"/>
              <path class="c1-resistor-series-a" d="M102 32h12l5-10 10 20 10-20 10 20 5-10h10"/>
              <path class="c1-resistor-series-b" d="M201 32h12l5-10 10 20 10-20 10 20 5-10h10"/>
              <path class="c1-resistor-parallel-a" d="M135 53v9l10 5-20 10 20 10-20 10 20 10-10 5v7"/>
              <path class="c1-resistor-parallel-b" d="M245 53v9l10 5-20 10 20 10-20 10 20 10-10 5v7"/>
            </g>
            <g class="c1-battery" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">
              <path d="M60 76h24M66 87h12"/>
            </g>
            <g fill="currentColor" class="c1-polarity"><text x="91" y="79">+</text><text x="91" y="100">−</text></g>
            <g class="c1-current-arrow" fill="none" stroke="#29a778" stroke-width="2.3" stroke-linecap="round"><path d="M273 32h22"/><path d="M295 32l-6-4v8z" fill="#29a778" stroke="none"/></g>
            <g class="c1-branch-arrows" fill="none" stroke="#29a778" stroke-width="2.3" stroke-linecap="round"><path d="M158 48v13"/><path d="M158 61l-4-6h8z" fill="#29a778" stroke="none"/><path d="M268 48v13"/><path d="M268 61l-4-6h8z" fill="#29a778" stroke="none"/></g>
            <text class="c1-diagram-current" x="180" y="151" text-anchor="middle">اتجاه التيار الاصطلاحي</text>
            <text class="c1-diagram-label c1-label-single" x="183" y="18" text-anchor="middle">R</text>
            <text class="c1-diagram-label c1-label-series" x="176" y="18" text-anchor="middle">R₁      R₂</text>
            <text class="c1-diagram-label c1-label-parallel" x="190" y="151" text-anchor="middle">فرعان متوازيان</text>
          </svg>
        </div>
        <div class="c1-readouts" aria-live="polite" aria-atomic="true">
          <div class="c1-reading"><span>المقاومة المكافئة</span><strong data-result="resistance">١٢ <small>أوم</small></strong></div>
          <div class="c1-reading c1-result-primary"><span>شدة التيار <bdi>I</bdi></span><strong data-result="current">١ <small>أمبير</small></strong></div>
          <div class="c1-reading"><span>فرق الجهد</span><strong data-result="voltage">١٢ <small>فولت</small></strong></div>
          <p class="c1-observation" data-result="observation">مع ثبات المقاومة، زيادة فرق الجهد تزيد شدة التيار.</p>
        </div>
      </div>
      <p class="c1-sim-footnote">المجالات هنا حدود تحكم للتجربة، وليست مدى طبيعيًا عامًا للكمية الفيزيائية.</p>
    </div>`;

  const voltage = container.querySelector('#c1-voltage');
  const resistance = container.querySelector('#c1-resistance');
  const mode = container.querySelector('#c1-mode');
  const reset = container.querySelector('.c1-reset');
  const show = (selector, value) => { const node = container.querySelector(selector); if (node) node.textContent = value; };

  function update() {
    const v = Number(voltage.value);
    const r = Number(resistance.value);
    const connection = mode.value;
    const resistances = connection === 'single' ? [r] : [r, r];
    const equivalent = connection === 'series' ? seriesResistance(resistances)
      : connection === 'parallel' ? parallelResistance(resistances) : r;
    const current = currentFromOhms(v, equivalent);
    show('[data-for="c1-voltage"]', `${fmt(v)} فولت`);
    show('[data-for="c1-resistance"]', `${fmt(r)} أوم`);
    show('[data-result="resistance"]', `${fmt(equivalent)} أوم`);
    show('[data-result="current"]', `${fmt(current)} أمبير`);
    show('[data-result="voltage"]', `${fmt(v)} فولت`);
    voltage.setAttribute('aria-valuetext', `${fmt(v)} فولت`);
    resistance.setAttribute('aria-valuetext', `${fmt(r)} أوم`);

    const svg = container.querySelector('.c1-circuit');
    svg.classList.remove('mode-series', 'mode-parallel');
    if (connection !== 'single') svg.classList.add(`mode-${connection}`);
    const desc = connection === 'single' ? 'دائرة كهربية ببطارية ومقاومة واحدة'
      : connection === 'series' ? 'دائرة فيها مقاومتان متساويتان موصلتان على التوالي'
        : 'دائرة فيها مقاومتان متساويتان موصلتان على التوازي';
    container.querySelector('#c1-svg-title').textContent = desc;
    container.querySelector('#c1-svg-desc').textContent = 'اتجاه التيار الاصطلاحي من القطب الموجب للبطارية عبر الدائرة إلى القطب السالب.';
    show('[data-result="observation"]', connection === 'single'
      ? 'عند ثبات المقاومة، زيادة فرق الجهد تزيد شدة التيار. وعند ثبات الجهد، زيادة المقاومة تقلل شدة التيار.'
      : connection === 'series'
        ? 'عند التوصيل على التوالي تزداد المقاومة المكافئة، فيقل التيار الكلي عند نفس فرق الجهد.'
        : 'عند التوصيل على التوازي تقل المقاومة المكافئة، فيزداد التيار الكلي عند نفس فرق الجهد.');
  }

  voltage.addEventListener('input', update);
  resistance.addEventListener('input', update);
  mode.addEventListener('change', update);
  reset.addEventListener('click', () => {
    voltage.value = '12'; resistance.value = '12'; mode.value = 'single'; update(); voltage.focus();
  });
  update();
  return () => {
    voltage.removeEventListener('input', update);
    resistance.removeEventListener('input', update);
    mode.removeEventListener('change', update);
    reset.removeEventListener('click', update);
  };
}
