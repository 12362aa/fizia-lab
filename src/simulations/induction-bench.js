import * as physics from '../physics/induction.js';
import { mountFluorescentStart } from './fluorescent-start.js';
import { inductionApparatus } from './induction-apparatus.js';

const number = value => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 4 }).format(Object.is(value, -0) ? 0 : value);
const signed = value => value > 0 ? `+${number(value)}` : number(value);
const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

const defaults = {
  mutual: { voltage: 12, source: 1, rheostat: 2, coefficient: 0.1, secondaryResistance: 10000, interval: 0.01, secondaryClosed: true },
  self: { voltage: 12, source: 1, rheostat: 2, coefficient: 0.5, interval: 0.01 },
};

const fieldSpecs = {
  mutual: [
    ['voltage', 'قوة المصدر الكهربية V', 'V', 0, 24, 1],
    ['source', 'مقاومة المصدر R₀', 'Ω', 0.5, 5, 0.5],
    ['rheostat', 'مقاومة الريوستات R', 'Ω', 0.5, 20, 0.5],
    ['coefficient', 'معامل الحث المتبادل M', 'H', 0, 1, 0.01],
    ['secondaryResistance', 'مقاومة دائرة الثانوي R₂', 'Ω', 1000, 50000, 1000],
    ['interval', 'الفترة المقاسة للتغير Δt', 's', 0.01, 0.2, 0.01],
  ],
  self: [
    ['voltage', 'قوة المصدر الكهربية V', 'V', 0, 24, 1],
    ['source', 'مقاومة المصدر R₀', 'Ω', 0.5, 5, 0.5],
    ['rheostat', 'مقاومة الريوستات R', 'Ω', 0.5, 20, 0.5],
    ['coefficient', 'معامل الحث الذاتي L', 'H', 0, 2, 0.05],
    ['interval', 'الفترة المقاسة للتغير Δt', 's', 0.002, 0.1, 0.002],
  ],
};

const readout = (key, label, value, unit = '') => `<div class="ib-reading" data-reading="${key}"><span>${label}</span><strong><bdi>${value}</bdi> <small>${unit}</small></strong></div>`;

function svg(title, body, classes = '') {
  return `<svg class="ib-diagram ${classes}" viewBox="0 0 900 420" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>
    <defs>
      <marker id="ib-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker>
      <linearGradient id="ib-glass" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fffbd2"/><stop offset="1" stop-color="#e9bd59"/></linearGradient>
    </defs>${body}</svg>`;
}

const line = (x1, y1, x2, y2, extra = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" class="ib-wire ${extra}"/>`;
const label = (x, y, value, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="ib-svg-label ${extra}">${esc(value)}</text>`;

function battery(x, y, v) {
  return `<g class="ib-component"><path d="M${x - 23} ${y - 7}h46M${x - 11} ${y + 8}h22" class="ib-battery-plate"/></g>${label(x + 36, y - 7, '+')}${label(x + 36, y + 15, '−')}${label(x + 4, y + 55, 'مصدر مستمر')}${label(x + 4, y + 77, `${number(v)} V`)}`;
}

function rheostat(x, y, resistance) {
  return `<g class="ib-component"><path d="M${x - 55} ${y}h12l9 -14 12 28 12 -28 12 28 12 -28 12 14h12" class="ib-wire"/><path d="M${x + 4} ${y - 38}v27" class="ib-slider" marker-end="url(#ib-arrow)"/></g>${label(x, y + 48, `ريوستات ${number(resistance)} Ω`)}`;
}

function coil(x, y, name, current = 0, showTitle = true) {
  const turns = Array.from({ length: 7 }, (_, index) => {
    const cx = x - 42 + index * 14;
    return `<ellipse cx="${cx}" cy="${y}" rx="9" ry="30" class="ib-turn"/>`;
  }).join('');
  const orientation = current === 0 ? '' : `<path d="M${x - 52} ${y + 43}C${x - 12} ${y + 66} ${x + 57} ${y + 45} ${x + 48} ${y + 9}" class="ib-current-arrow" marker-end="url(#ib-arrow)"/>`;
  return `<g class="ib-coil">${turns}${orientation}</g>${showTitle ? label(x, y - 65, name) : ''}${label(x, y + 60, current ? `I = ${number(current)} A` : 'I = 0 A', 'ib-small-label')}`;
}

function galvanometer(x, y, angle, current, closed) {
  return `<g class="ib-galvanometer" transform="translate(${x} ${y})">
    <rect x="-62" y="-48" width="124" height="96" rx="13" class="ib-meter-case"/>
    <path d="M-39 15A42 42 0 0 1 39 15" class="ib-meter-arc"/>
    ${[-30, -15, 0, 15, 30].map(tick => `<path d="M${tick} 16v-8" class="ib-meter-tick"/>`).join('')}
    <g class="ib-needle" transform="rotate(${angle} 0 16)"><path d="M0 16V-28"/><circle cx="0" cy="16" r="4"/></g>
    <text x="0" y="39" text-anchor="middle" class="ib-meter-mark">G</text>
  </g>${label(x, y + 72, `جلفانومتر — ${number(current * 1000)} mA`, 'ib-small-label')}${closed ? '' : label(x, y + 94, 'الدائرة الثانوية مفتوحة؛ لا يمر تيار', 'ib-open-label')}`;
}

function mutualDrawing(state, values, transition) {
  const current = state.primaryCurrent;
  const emf = state.emf;
  const secondary = physics.secondaryCurrent(emf, values.secondaryResistance, values.secondaryClosed);
  const deflection = physics.galvanometerDeflection(secondary, 0.005, 60);
  const switchClosed = state.primaryClosed;
  const primaryX = 475;
  const secondaryX = 620;
  const leftX = 95;
  const rightX = 790;
  const primaryWire = `M${leftX} 191V162H210 M260 162H280 M390 162H423 M527 162H540V300H${leftX}V206`;
  const secondaryWire = `M${secondaryX - 52} 160V75H${rightX}V237 M${rightX} 333V340H${secondaryX + 52}V160`;
  const field = Array.from({ length: 5 }, (_, i) => `<path d="M535 ${107 + i * 24}H558" class="ib-field-line" marker-end="url(#ib-arrow)"/>`).join('');
  const switchBlade = switchClosed ? '<path d="M210 162L260 162" class="ib-switch-blade"/>' : '<path d="M210 162L252 130" class="ib-switch-blade ib-switch-open"/>';
  const circuit = `<path d="${primaryWire}" class="ib-wire"/><path d="M395 112H700M395 212H700" class="ib-core"/><path d="${secondaryWire}" class="ib-wire"/>
    ${battery(95, 198, values.voltage)}${switchBlade}<circle cx="210" cy="162" r="5" class="ib-joint"/><circle cx="260" cy="162" r="5" class="ib-joint"/>
    ${label(235, 112, switchClosed ? 'مفتاح مغلق' : 'مفتاح مفتوح', 'ib-small-label')}
    ${rheostat(335, 162, values.rheostat)}${coil(primaryX, 162, 'ملف ابتدائي N₁', current)}
    ${coil(secondaryX, 160, 'ملف ثانوي N₂', secondary)}${field}
    ${galvanometer(790, 285, deflection.angleDeg, secondary, values.secondaryClosed)}
    ${label(548, 53, 'قلب حديدي مشترك — اتجاه اللفين ومرجع M موجب معلنان', 'ib-small-label')}
    ${label(620, 410, 'المرجع الموجب للثانوي: تيار ⟳ من الأمام', 'ib-reference')}
    ${label(338, 350, transition ? `تغير I₁: ${number(transition.from)} → ${number(transition.to)} A خلال ${number(values.interval)} s` : `الحالة: ${switchClosed ? 'تيار مستقر' : 'المفتاح مفتوح'}`, 'ib-status')}`;
  return svg('منضدة حث متبادل: مصدر ومفتاح وريوستات وملفان وجلفانومتر', circuit, transition ? 'ib-active' : '');
}

function neonLamp(x, y, lit) {
  return `<g class="ib-neon ${lit ? 'is-lit' : ''}"><circle cx="${x}" cy="${y}" r="27" class="ib-neon-glass"/><path d="M${x - 10} ${y + 10}l19 -20M${x + 10} ${y + 10}l-19 -20" class="ib-neon-electrodes"/>${lit ? `<path d="M${x - 42} ${y - 42}l-9 -9M${x} ${y - 52}v-13M${x + 42} ${y - 42}l9 -9" class="ib-neon-rays"/>` : ''}</g>${label(x + 165, y, 'مصباح نيون على التوازي', 'ib-small-label')}`;
}

function selfDrawing(state, values, transition) {
  const current = state.primaryCurrent;
  const emf = state.emf;
  const lit = Boolean(state.cutEvent && physics.neonThresholdReached(emf, 180));
  const closed = state.primaryClosed;
  const switchBlade = closed ? '<path d="M205 147L252 147" class="ib-switch-blade"/>' : '<path d="M205 147L248 116" class="ib-switch-blade ib-switch-open"/>';
  const body = `<path d="M85 189V147H205M260 147H265M375 147H420M560 147V295H85V204" class="ib-wire"/>
    <path d="M420 147H439M541 147H560" class="ib-wire"/>
    ${battery(85, 196, values.voltage)}${switchBlade}<circle cx="205" cy="147" r="5" class="ib-joint"/><circle cx="260" cy="147" r="5" class="ib-joint"/>
    ${label(233, 103, closed ? 'مفتاح مغلق' : 'مفتاح مفتوح', 'ib-small-label')}${rheostat(320, 147, values.rheostat)}
    ${coil(490, 147, 'ملف حثي L', current, false)}${label(490, 245, 'ملف حثي L', 'ib-component-label')}
    <path d="M420 147V75H463M517 75H560V147" class="ib-wire ib-neon-wire"/>${neonLamp(490, 75, lit)}
    ${label(710, 238, closed ? 'الدائرة موصلة' : 'تم قطع التيار', 'ib-status')}
    ${label(490, 337, transition ? `ΔI = ${number(transition.to - transition.from)} A خلال ${number(values.interval)} s` : 'لا تغير في التيار الآن', 'ib-small-label')}`;
  return svg('منضدة حث ذاتي: مصدر ومفتاح وريوستات وملف ومصباح نيون موصل على التوازي', body, transition ? 'ib-active' : '');
}

export function mountInductionBench(container, options = {}) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  let mode = options.mode === 'self' ? 'self' : 'mutual';
  let values = { ...defaults[mode] };
  let state = { primaryClosed: false, primaryCurrent: 0, emf: 0, secondaryClosed: true, cutEvent: false, phase: 'steady' };
  let samples = [];
  let frame = 0;
  let disposeApplication = () => {};
  let controller = new AbortController();
  const motionPreference = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionPreference?.matches ?? false;
  let disposed = false;
  let apparatusView = true, wiperDrag = null, stagedWiper = false;
  let lastCompact;

  const styles = `<style>
    .induction-bench{--ib-copper:#c68a35;--ib-wire:#435360;--ib-surface:#f4f7f9;color:var(--ink);padding:clamp(12px,3vw,24px);background:var(--surface-soft);border:1px solid var(--line);border-radius:18px;overflow:hidden}
    .induction-bench *{box-sizing:border-box}.ib-header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-block-end:14px}.ib-header h3{margin:0}.ib-mode-switch,.ib-actions,.ib-switches{display:flex;gap:8px;flex-wrap:wrap}
    .induction-bench button,.induction-bench select{font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;min-height:44px;padding:8px 13px;cursor:pointer}.induction-bench button:focus-visible,.induction-bench select:focus-visible,.induction-bench input:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.induction-bench button[aria-pressed="true"]{background:var(--accent-soft);border-color:var(--accent);font-weight:800}
    .ib-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:10px}.ib-field{display:grid;gap:6px;padding:11px;background:var(--surface);border:1px solid var(--line);border-radius:12px;font-size:13px}.ib-field output{color:var(--accent);font-weight:800}.ib-field input{width:100%;direction:ltr;accent-color:var(--accent);min-height:32px}
    .ib-toolbar{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-block:14px}.ib-stage{background:var(--ib-surface);border:1px solid var(--line);border-radius:16px;overflow-x:auto;direction:ltr;overscroll-behavior-inline:contain;scrollbar-width:thin}.ib-stage:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.ib-diagram{width:100%;min-width:900px;max-width:none;height:auto;display:block;color:#283744}.ib-pan-tools{display:none}.ib-pan-tools p{margin:6px 0;font-size:12px;color:var(--ink-soft)}.ib-pan-links{display:flex;gap:8px;flex-wrap:wrap}.ib-wire{fill:none;stroke:var(--ib-wire);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.ib-component{color:#273c4b}.ib-battery-plate,.ib-switch-blade,.ib-slider,.ib-meter-tick,.ib-neon-electrodes{stroke:currentColor;stroke-width:4;stroke-linecap:round}.ib-terminal-plus{fill:#a94440}.ib-terminal-minus{fill:#435360}.ib-joint{fill:var(--ib-copper)}.ib-turn{fill:none;stroke:var(--ib-copper);stroke-width:5}.ib-current-arrow{fill:none;stroke:#25865a;stroke-width:4;stroke-dasharray:9 7;animation:ib-current-flow 1.1s linear infinite}.ib-field-line{fill:none;stroke:#4882af;stroke-width:2;opacity:.8}.ib-svg-label{font:16px Tahoma,Arial,sans-serif;fill:#20313d}.ib-small-label{font-size:13px}.ib-reference{font-size:13px;fill:#405968}.ib-status{font-size:14px;font-weight:700;fill:#355b45}.ib-component-label{font-size:17px;font-weight:800}.ib-switch-open{stroke:#a14f46}.ib-open-label{font-size:12px;fill:#9a423a}.ib-meter-case{fill:#fdfefe;stroke:#42535f;stroke-width:3}.ib-meter-arc{fill:none;stroke:#445761;stroke-width:3}.ib-meter-tick{stroke-width:2}.ib-needle{transform-origin:0px 16px;transform:rotate(var(--ib-needle-angle));transition:transform .25s ease}.ib-needle path{stroke:#b3423d;stroke-width:4}.ib-needle circle{fill:#b3423d}.ib-meter-mark{font:bold 21px Arial;fill:#293b45}.ib-neon-glass{fill:#f8f0d8;stroke:#687780;stroke-width:3}.ib-neon-electrodes{stroke:#576875;stroke-width:3}.ib-neon.is-lit .ib-neon-glass{fill:#ffed8a;stroke:#e9a615;filter:drop-shadow(0 0 9px #edb600)}.ib-neon-rays{fill:none;stroke:#e0a50e;stroke-width:3}.ib-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:9px;margin-block:13px}.ib-reading{padding:11px;background:var(--surface);border:1px solid var(--line);border-radius:12px}.ib-reading span{display:block;font-size:12px;color:var(--ink-soft)}.ib-reading strong{display:block;margin-block-start:4px;color:var(--accent);font-size:18px;overflow-wrap:anywhere}.ib-note,.ib-limits{padding:12px 14px;border-radius:12px;background:var(--accent-soft);font-size:13px;line-height:1.75}.ib-limits{background:var(--surface);border:1px solid var(--line)}.ib-ledger{overflow-x:auto}.ib-ledger table{width:100%;border-collapse:collapse;min-width:700px;background:var(--surface);font-size:12px}.ib-ledger th,.ib-ledger td{padding:8px;border-bottom:1px solid var(--line);text-align:right}.ib-ledger th{color:var(--ink-soft)}.ib-empty{text-align:center;color:var(--muted);padding:14px}.ib-chart{margin-block:12px;background:var(--surface);border:1px solid var(--line);border-radius:14px}.ib-chart svg{width:100%;height:auto;display:block;direction:ltr}.ib-chart text{fill:var(--ink);font:13px Tahoma,Arial,sans-serif}.ib-chart path,.ib-chart line{stroke:var(--line);stroke-width:2}.ib-chart circle{fill:var(--accent)}.ib-active .ib-current-arrow{animation-duration:.45s}
    .ib-core{fill:none;stroke:#71828b;stroke-width:8;opacity:.72}
    .induction-bench .iba-field-source{fill:none;stroke:#8cdded;stroke-width:2;pointer-events:none}.induction-bench .iba-field-induced{fill:none;stroke:#ffca81;stroke-width:2;pointer-events:none}.induction-bench .iba-flux-arrow{stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}.induction-bench .iba-flux-arrow path{fill:none}.induction-bench .iba-apparatus .iba-field-state{font:700 15px Tajawal,Arial,sans-serif;direction:rtl;fill:#aee8f1}.induction-bench .iba-apparatus .iba-induced-state{font:700 14px Tajawal,Arial,sans-serif;direction:rtl;fill:#ffcf93}.induction-bench .iba-field-key{margin:.5rem 0;font-size:.8rem;line-height:1.8;color:var(--ink-soft)}.induction-bench .iba-live-progress{fill:#85d9e9}.induction-bench .iba-live-track{fill:#345152}.induction-bench .iba-live-head{font:700 13px Tajawal,Arial,sans-serif;fill:#dce8da}
    @keyframes ib-current-flow{to{stroke-dashoffset:-32}}@media(prefers-reduced-motion:reduce){.induction-bench *, .induction-bench *::before,.induction-bench *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.001ms!important}}
    @media(max-width:950px){.ib-pan-tools{display:block}}
  </style>`;

  const measuredCurrent = () => physics.sourceCurrent(values.voltage, values.source + values.rheostat);
  const currentSecondary = () => mode === 'mutual' ? physics.secondaryCurrent(state.emf, values.secondaryResistance, values.secondaryClosed) : 0;
  const abortAnimation = () => { if (frame) cancelAnimationFrame(frame); frame = 0; };
  const currentReading = () => mode === 'mutual' ? currentSecondary() : 0;

  function build() {
    disposeApplication();
    const mutual = mode === 'mutual';
    const fields = fieldSpecs[mode].map(([key, title, unit, min, max, step]) => `<label class="ib-field" for="ib-${key}"><span>${title}</span><output id="ib-output-${key}">${number(values[key])} ${unit}</output><input id="ib-${key}" data-control="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${values[key]}" aria-label="${title} (${unit})"></label>`).join('');
    container.innerHTML = `${styles}<section class="induction-bench" dir="rtl" aria-label="منضدة الحث ${mutual ? 'المتبادل' : 'الذاتي'}">
      <header class="ib-header"><h3>${mutual ? 'منضدة الحث المتبادل بين ملفين' : 'منضدة الحث الذاتي وفتح دائرة الملف'}</h3>
        <div class="ib-mode-switch" role="group" aria-label="نوع تجربة الحث"><button type="button" data-mode="mutual" aria-pressed="${mutual}">الحث المتبادل</button><button type="button" data-mode="self" aria-pressed="${!mutual}">الحث الذاتي</button></div></header>
      <div class="ib-controls">${fields}</div>
      <div class="ib-toolbar"><div class="ib-actions"><button type="button" data-action="close" ${state.primaryClosed ? 'disabled' : ''}>${mutual ? 'غلق المفتاح وبدء التيار' : 'غلق المفتاح'}</button><button type="button" data-action="adjust" ${!state.primaryClosed ? 'disabled' : ''}>تطبيق ضبط الريوستات</button><button type="button" data-action="steady" ${!state.primaryClosed ? 'disabled' : ''}>انتقل إلى الاستقرار مباشرة</button><button type="button" data-action="open" ${!state.primaryClosed ? 'disabled' : ''}>${mutual ? 'فتح المفتاح' : 'قطع التيار ورصد النيون'}</button></div>
        ${mutual ? `<button type="button" data-action="secondary" aria-pressed="${state.secondaryClosed}">الثانوي: ${state.secondaryClosed ? 'مغلق' : 'مفتوح'}</button>` : ''}</div>
      <div class="iba-view-options" role="group" aria-label="عرض أجهزة الحث"><button type="button" data-iba-view="apparatus" aria-pressed="true">منضدة الأجهزة</button><button type="button" data-iba-view="diagram" aria-pressed="false">مخطط التحليل</button></div>
      <p class="iba-mobile-instruction">المصدر والملف والقراءة متصلون على المنضدة. اسحب ملامس الريوستات أفقيًا ثم أفلت لتطبيق التغير خلال Δt المختارة؛ بلوحة المفاتيح استخدم الأسهم ثم Enter. زمن سحب يدك لا يحدد Δt.</p>
      <div class="iba-phase-card" data-iba-phase role="status"></div><div class="iba-cause-chain" data-iba-chain></div>
      <div class="ib-stage" data-stage tabindex="0" role="region" aria-label="رسم أجهزة الحث؛ اسحب أفقيًا أو استخدم السهمين لرؤية بقية الأجهزة"></div><div class="ib-pan-tools"><p>اسحب الرسم أفقيًا لرؤية الأجهزة، أو انتقل مباشرةً إلى الجزء المطلوب.</p><div class="ib-pan-links" role="group" aria-label="التنقل داخل رسم الحث"><button type="button" data-pan="source">المصدر والمفتاح</button><button type="button" data-pan="coils">${mutual ? 'الملفان' : 'الملف والنيون'}</button>${mutual ? '<button type="button" data-pan="meter">الجلفانومتر</button>' : ''}</div></div><div class="ib-readings" data-readings aria-live="polite" aria-atomic="true"></div>
      <p class="iba-field-key">الأزرق: ${mutual?'فيض الابتدائي المرتبط بالثانوي':'مجال الملف'}؛ يتسع ويقوى عند زيادة التيار ويضعف عند نقصه. الذهبي: ${mutual?'مجال الثانوي واتجاهه الذي يقاوم تغير الفيض':'اتجاه دفع emf الذاتية الذي يقاوم تغير التيار'}. شدة الرسم نوعية، بلا حساب B أو فيض من أبعاد الجهاز. مرجع اللف الموجب: التيار يسير من طرف الملف الأيسر إلى الأيمن خلال اللفات، فيكون المجال داخلها نحو اليمين.</p>
      <p class="ib-note" data-note></p><p class="ib-limits">قراءة ` + (mutual ? '`emf₂ = −M ΔI₁/Δt`' : '`emf = −L ΔI/Δt`') + ` تعتمد على التغير المتوسط خلال الفترة التي تختارها. الحركة الخطية تبطئ عرض التغير للمشاهدة ثم تستقر تلقائيًا؛ عند الاستقرار تعود emf والمؤشر إلى الصفر ويختفي وهج النيون، ويبقى قياس الحدث في الدفتر. الفترةΔtقياس مفترض مستقل عن زمن العرض؛ لا نحسب ديناميكاRL. مقاومة المصدر والريوستات تحددان قيمة التيار المستقر وفق قانون أوم في الدائرة المبينة. معايرة مؤشر الجلفانومتر حدود عرض تعليمية. يشير الكتاب إلى جهد يقارب 180 V في مثال مصباح النيون عند القطع؛ هذه عتبة المثال وليست جهدًا مضمونًا أو قانونًا عامًا، ولا نمثل خواص المصباح أو الشرارة.</p>
      <section class="ib-notebook"><div class="ib-toolbar"><h4>دفتر قراءات الطالب</h4><div class="ib-actions"><button type="button" data-action="record">سجّل الحالة</button><button type="button" data-action="clear">امسح الدفتر</button></div></div><div class="ib-chart" data-chart></div><div class="ib-ledger" data-ledger aria-live="polite"></div></section>
      ${mutual ? '' : '<div data-fluorescent-application></div>'}
    </section>`;
    paint();
    disposeApplication = mutual ? () => {} : mountFluorescentStart(container.querySelector('[data-fluorescent-application]'));
  }

  function readingsMarkup() {
    const target = measuredCurrent();
    const secondary = currentReading();
    if (mode === 'mutual') {
      return readout('primary', 'تيار الملف الابتدائي I₁', number(state.primaryCurrent), 'A')
        + readout('target', 'القيمة المستقرة المتوقعة', number(target), 'A')
        + readout('emf', 'القوة الدافعة المستحثة emf₂', signed(state.emf), 'V')
        + readout('secondary', 'تيار الملف الثانوي I₂', number(secondary * 1000), 'mA')
        + readout('needle', 'زاوية مؤشر الجلفانومتر', number(physics.galvanometerDeflection(secondary, 0.005).angleDeg), '°')
        + readout('range', 'مدى عرض مؤشر G: ±5 mA',physics.galvanometerDeflection(secondary,.005).overRange?'تجاوز المدى؛ المؤشر عند نهايته':'ضمن مدى العرض')
        + readout('loop', 'مسار الثانوي', state.secondaryClosed ? 'مغلق' : 'مفتوح');
    }
    return readout('primary', 'تيار الملف I', number(state.primaryCurrent), 'A')
      + readout('emf', 'القوة الدافعة الذاتية emf', signed(state.emf), 'V')
      + readout('neon', 'جهد مثال مصباح النيون في الكتاب', 'نحو 180', 'V')
      + readout('lamp', 'حالة العتبة أثناء القطع', state.cutEvent ? (physics.neonThresholdReached(state.emf) ? 'بلغ الجهد المعروض العتبة' : 'أقل من العتبة') : 'لا يحدث قطع الآن');
  }

  function chartMarkup() {
    const W = 640, H = 170, x0 = 64, y0 = 24, x1 = 612, y1 = 130;
    if (!samples.length) return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="منحنى تجريبي يظهر بعد تسجيل قراءات"><path fill="none" d="M${x0} ${y0}V${y1}H${x1}"/><text x="${(x0 + x1) / 2}" y="160" text-anchor="middle">ΔI/Δt (A/s)</text><text x="18" y="80" transform="rotate(-90 18 80)" text-anchor="middle">emf (V)</text><text x="320" y="75" text-anchor="middle">سجّل قراءتين أو أكثر لرؤية تغير القوة الدافعة مع معدل تغير التيار</text></svg>`;
    const maxRate = Math.max(1, ...samples.map(s => Math.abs(s.rate)));
    const maxEmf = Math.max(1, ...samples.map(s => Math.abs(s.emf)));
    const originX = (x0 + x1) / 2;
    const originY = (y0 + y1) / 2;
    const points = samples.map((s, i) => {
      const x = originX + s.rate / maxRate * (x1 - x0) / 2;
      const y = originY - s.emf / maxEmf * (y1 - y0) / 2;
      return `<circle cx="${x}" cy="${y}" r="5"><title>ΔI/Δt ${number(s.rate)} A/s, emf ${number(s.emf)} V</title></circle>`;
    }).join('');
    const meanRelation = mode === 'mutual' ? 'emf₂ = −M ΔI₁/Δt' : 'emf = −L ΔI/Δt';
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="سجل تجريبي للقوة الدافعة مقابل معدل تغير التيار"><path fill="none" d="M${x0} ${originY}H${x1}M${originX} ${y0}V${y1}"/><text x="${(x0 + x1) / 2}" y="160" text-anchor="middle">ΔI/Δt (A/s) — ±${number(maxRate)}</text><text x="18" y="80" transform="rotate(-90 18 80)" text-anchor="middle">emf (V) — ±${number(maxEmf)}</text>${points}<text x="550" y="18" text-anchor="end">${meanRelation}</text></svg>`;
  }

  function paint() {
    const stage = container.querySelector('[data-stage]');
    state.manipulatingWiper=Boolean(wiperDrag);
    stage.classList.toggle('is-apparatus',apparatusView);
    const compact=stage.clientWidth<520;
    if(apparatusView){
      const next=inductionApparatus(mode,state,values,currentSecondary(),physics.galvanometerDeflection(currentSecondary(),.005,60).angleDeg,compact);
      const template=document.createElement('template');template.innerHTML=next;
      const old=stage.firstElementChild;
      // Preserve controls, pointer capture, focus and the current-flow animation between frames.
      function patch(before,after){
        if(before.nodeType===Node.TEXT_NODE){if(before.textContent!==after.textContent)before.textContent=after.textContent;return;}
        if(before.nodeType!==Node.ELEMENT_NODE)return;
        for(const attr of [...before.attributes])if(!after.hasAttribute(attr.name))before.removeAttribute(attr.name);
        for(const attr of after.attributes)if(before.getAttribute(attr.name)!==attr.value)before.setAttribute(attr.name,attr.value);
        if(before.childNodes.length!==after.childNodes.length){before.replaceChildren(...[...after.childNodes].map(el=>el.cloneNode(true)));return;}
        [...before.childNodes].forEach((child,index)=>patch(child,after.childNodes[index]));
      }
      if(old?.classList.contains('iba-apparatus')&&lastCompact===compact)patch(old,template.content.firstElementChild);
      else stage.replaceChildren(template.content);
      lastCompact=compact;
      const locked=state.phase==='changing';
      for(const control of stage.querySelectorAll('[data-iba-wiper],[data-iba-switch]')){
        control.setAttribute('aria-disabled',String(locked));control.setAttribute('tabindex',locked?'-1':'0');
      }
    } else stage.innerHTML=mode==='mutual'?mutualDrawing(state,values,state.transition):selfDrawing(state,values,state.transition);
    container.querySelectorAll('[data-iba-view]').forEach(button=>button.setAttribute('aria-pressed',String((button.dataset.ibaView==='apparatus')===apparatusView)));
    container.querySelector('.iba-mobile-instruction').hidden=!apparatusView;
    const event=state.eventData, ongoing=state.phase==='changing', rate=ongoing&&event?physics.meanCurrentRate(event.from,event.to,event.interval):0;
    const phase=ongoing?'عرض بطيء لحدث تغير التيار':state.primaryClosed?'تيار مستقر':'المفتاح مفتوح';
    const phaseCard=container.querySelector('[data-iba-phase]');
    phaseCard.setAttribute('aria-live',ongoing?'off':'polite');
    phaseCard.innerHTML=`<strong>${phase}</strong><p>${ongoing?`الحدث المقاس خلال ${number(event.interval)} s؛ العرض أبطأ للملاحظة ولا يمثل ديناميكا RL. يعود الجهاز تلقائيًا إلى الاستقرار.`:stagedWiper?'الضبط الجديد جاهز؛ طبّقه بزر الريوستات أو Enter.':event?'انتهى التغير فعاد الجلفانومتر أو النيون إلى السكون؛ حُفظ متوسط قياس الحدث في الدفتر.':'تغيير التيار يولّد emf؛ التيار الثابت لا يولّدها.'}</p>`;
    container.querySelector('[data-iba-chain]').innerHTML=`<div><span>تغير التيار</span><strong dir="ltr">${ongoing&&event?`${number(event.from)} → ${number(event.to)} A`:'ΔI = 0 الآن'}</strong></div><div><span>معدل التغير</span><strong dir="ltr">${number(rate)} A/s</strong></div><div><span>${mode==='mutual'?'emf₂':'emf'}</span><strong dir="ltr">${signed(state.emf)} V</strong></div>`;
    container.querySelector('[data-readings]').setAttribute('aria-live',ongoing?'off':'polite');
    container.querySelector('[data-readings]').innerHTML = readingsMarkup();
    container.querySelector('[data-note]').textContent = mode === 'mutual'
      ? state.phase === 'changing'
        ? 'أثناء التغير يظهر انحراف مؤقت: اتجاه emf₂ يعاكس تغير تيار الملف الابتدائي وفق مرجع اللف والطرفين المرسوم. عند ثبات التيار يختفي emf₂ ويعود مؤشر الجلفانومتر للصفر. فتح الدائرة الثانوية يلغي تيارها فقط مع بقاء القوة الدافعة بين طرفيها.'
        : 'ملف الابتدائي في دائرة على التوالي مع المصدر والمفتاح والريوستات. التغير في I₁ يولد emf₂؛ بعد استقرار التيار لا يستمر الانحراف. اللفات مرسومة في الاتجاه نفسه، ومرجع emf₂ موجب كما في السهم ⟳ أمام الملف الثانوي.'
      : state.cutEvent
        ? 'لحظة الفتح يتناقص تيار الملف؛ لذلك تدفع القوة الدافعة الذاتية في اتجاه التيار السابق لمقاومة النقص. يتوقف مسار المصدر عند المفتاح المفتوح. المصباح موصل على التوازي مع الملف، ووهجه علامة بلوغ |emf| عتبة المثال فقط؛ لا نحسب تيار المصباح أو الشرارة.'
      : state.phase === 'changing'
          ? 'أثناء الغلق يتزايد التيار وتعاكس القوة الدافعة الذاتية هذه الزيادة. بعد الاستقرار يصبح معدل تغير التيار صفرًا فتزول emf المستحثة. لا نستنتج مدة الانتقال من L أو R؛ الفترة المختارة هنا قياس مفترض للمقارنة.'
        : 'الملف الحثي موصل في دائرة المصدر مع المفتاح والريوستات؛ مصباح النيون موصل على التوازي مع الملف. بعد استقرار التيار لا توجد emf مستحثة. عند القطع يعارض الحث الذاتي نقص التيار.';
    for (const [key, , unit] of fieldSpecs[mode]) {
      const input = container.querySelector(`#ib-${key}`);
      const output = container.querySelector(`#ib-output-${key}`);
      if (input) { input.setAttribute('aria-valuetext', `${number(values[key])} ${unit}`); input.disabled = ongoing; }
      if(input)input.value=String(values[key]);
      if (output) output.textContent = `${number(values[key])} ${unit}`;
    }
    container.querySelectorAll('[data-action]').forEach(button => {
      const action = button.dataset.action;
      button.disabled = ongoing && !['steady','record','clear'].includes(action)
        || (action === 'close' && state.primaryClosed)
        || (action === 'adjust' && !state.primaryClosed)
        || (action === 'open' && !state.primaryClosed)
        || (action === 'steady' && !state.primaryClosed && !ongoing);
    });
    const secondarySwitch=container.querySelector('[data-action="secondary"]');
    if(secondarySwitch){
      secondarySwitch.textContent=`الثانوي: ${state.secondaryClosed?'مغلق':'مفتوح'}`;
      secondarySwitch.setAttribute('aria-pressed',String(state.secondaryClosed));
    }
    const table = container.querySelector('[data-ledger]');
    table.innerHTML = samples.length ? `<table><thead><tr><th>الحدث</th><th>التيار قبل ← بعد (A)</th><th>Δt (s)</th><th>ΔI/Δt (A/s)</th><th>emf (V)</th>${mode === 'mutual' ? '<th>I₂ (mA)</th><th>زاوية G</th><th>حالة الثانوي</th>' : '<th>النيون</th>'}</tr></thead><tbody>${samples.map(s => `<tr><td>${esc(s.event)}</td><td>${number(s.from)} ← ${number(s.to)}</td><td>${number(s.interval)}</td><td>${number(s.rate)}</td><td>${signed(s.emf)}</td>${mode === 'mutual' ? `<td>${number(s.secondaryCurrent * 1000)}</td><td>${number(s.needleAngle)}°</td><td>${s.secondaryClosed ? 'مغلق' : 'مفتوح'}</td>` : `<td>${s.cutEvent ? (s.neon ? 'بلغ العتبة' : 'أقل من العتبة') : '—'}</td>`}</tr>`).join('')}</tbody></table>` : '<p class="ib-empty">لا توجد قراءات بعد. سجّل حالة مستقرة أو سجّل حدث غلق/ضبط/فتح بعد اكتماله.</p>';
    container.querySelector('[data-chart]').innerHTML = chartMarkup();
  }

  function record(event = null, eventData = null) {
    const heldEvent = state.phase === 'changing' ? state.eventData : null;
    const source = eventData || heldEvent || { from: state.primaryCurrent, to: state.primaryCurrent, interval: values.interval, emf: 0, cutEvent: false };
    const label = event || (heldEvent ? 'قراءة محفوظة: ' + heldEvent.event : 'حالة مستقرة');
    const rate = physics.meanCurrentRate(source.from, source.to, source.interval);
    const emf = source.emf ?? state.emf;
    const secondaryClosed=source.secondaryClosed??state.secondaryClosed;
    const current = mode === 'mutual' ? physics.secondaryCurrent(emf, source.secondaryResistance??values.secondaryResistance, secondaryClosed) : 0;
    const needle = physics.galvanometerDeflection(current, 0.005, 60);
    const cutEvent = source.cutEvent ?? state.cutEvent;
    samples.push({ event: label, from: source.from, to: source.to, interval: source.interval, rate,
      emf, secondaryCurrent: current, needleAngle: needle.angleDeg,
      secondaryClosed, cutEvent,
      neon: mode === 'self' && cutEvent && physics.neonThresholdReached(emf) });
    if (samples.length > 24) samples.shift();
    paint();
  }

  function finishTransition(target, event, cutEvent = false, opening = false) {
    stagedWiper=false;
    abortAnimation();
    const from = state.primaryCurrent;
    const to = target;
    const durationS = values.interval;
    const delta = to - from;
    state.transition = { from, to };
    state.phase = Math.abs(delta) > 0 ? 'changing' : 'steady';
    state.cutEvent = cutEvent;
    state.emf = mode === 'mutual'
      ? physics.mutualInducedEmf(values.coefficient, delta, durationS)
      : physics.selfInducedEmf(values.coefficient, delta, durationS);
    state.primaryClosed = opening ? false : true;
    const eventData = { from, to, interval: durationS, emf: state.emf, cutEvent, secondaryClosed:state.secondaryClosed, secondaryResistance:values.secondaryResistance };
    state.eventData = { ...eventData, event };
    state.progress = 0;
    if (Math.abs(delta) < 1e-12) {
      state.primaryCurrent = to;
      settleTransition();
      return;
    }
    if (reducedMotion) {
      state.primaryCurrent = to;
      settleTransition();
      return;
    }
    const start = performance.now();
    const visualDuration = 2400; // Slow observation, independent of the measured Δt.
    function tick(now) {
      if(disposed||!container.isConnected){abortAnimation();return;}
      const fraction = Math.min(1, (now - start) / visualDuration);
      state.progress = fraction;
      state.primaryCurrent = from + delta * fraction;
      paint();
      if (fraction < 1) frame = requestAnimationFrame(tick);
      else {
        frame = 0;
        settleTransition();
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function settleTransition() {
    const event=state.eventData;
    abortAnimation();
    if(state.transition)state.primaryCurrent=state.transition.to;
    state.phase='steady';state.transition=null;state.emf=0;state.cutEvent=false;state.progress=1;
    if(event&&!event.recorded){event.recorded=true;record(event.event,event);}
    else paint();
  }

  function switchMode(nextMode) {
    if (!defaults[nextMode] || nextMode === mode) return;
    if (options.lesson) {
      location.hash = '#lesson-chapter-3-' + (nextMode === 'self' ? 4 : 3);
      return;
    }
    abortAnimation();
    mode = nextMode;
    values = { ...defaults[mode] };
    state = { primaryClosed: false, primaryCurrent: 0, emf: 0, secondaryClosed: true, cutEvent: false, phase: 'steady' };
    samples = [];
    apparatusView=true;stagedWiper=false;lastCompact=undefined;
    build();
  }

  container.addEventListener('input', event => {
    const key = event.target.dataset?.control;
    if (!key || !(key in values) || state.phase==='changing') return;
    values[key] = Number(event.target.value);
    if(['voltage','source','rheostat'].includes(key))stagedWiper=state.primaryClosed;
    paint();
  }, { signal: controller.signal });

  container.addEventListener('click', event => {
    const viewButton=event.target.closest('[data-iba-view]');
    if(viewButton){apparatusView=viewButton.dataset.ibaView==='apparatus';paint();return;}
    const apparatusSwitch=event.target.closest('[data-iba-switch]');
    if(apparatusSwitch?.getAttribute('aria-disabled')==='true')return;
    const button = event.target.closest('button');
    if (!button&&!apparatusSwitch) return;
    if(button?.disabled)return;
    if (button?.dataset.mode) { switchMode(button.dataset.mode); return; }
    if (button?.dataset.pan) {
      const stage = container.querySelector('[data-stage]');
      const center = button.dataset.pan === 'source' ? 170 : button.dataset.pan === 'meter' ? 790 : mode === 'mutual' ? 550 : 490;
      stage.scrollTo({ left: Math.max(0, center - stage.clientWidth / 2), behavior: 'instant' });
      return;
    }
    const action = apparatusSwitch ? apparatusSwitch.dataset.ibaSwitch==='secondary'?'secondary':state.primaryClosed?'open':'close' : button.dataset.action;
    if (action === 'close') {
      state.primaryClosed = true;
      state.cutEvent = false;
      finishTransition(measuredCurrent(), 'غلق المفتاح');
    } else if (action === 'adjust' && state.primaryClosed) {
      finishTransition(measuredCurrent(), 'تغيير ضبط الريوستات');
    } else if (action === 'steady' && (state.primaryClosed || state.phase === 'changing')) {
      if(state.phase==='changing')settleTransition();
      else if(stagedWiper){finishTransition(measuredCurrent(),'تطبيق ضبط التيار');if(state.phase==='changing')settleTransition();}
      else record('استقرار تيار الملف');
    } else if (action === 'open' && state.primaryClosed) {
      finishTransition(0, mode === 'mutual' ? 'فتح المفتاح' : 'قطع تيار الملف', mode === 'self', true);
    } else if (action === 'secondary' && mode === 'mutual') {
      state.secondaryClosed = !state.secondaryClosed;
      values.secondaryClosed = state.secondaryClosed;
      paint();
      record(state.secondaryClosed ? 'غلق دائرة الثانوي' : 'فتح دائرة الثانوي');
    } else if (action === 'record') record();
    else if (action === 'clear') { samples = []; paint(); }
  }, { signal: controller.signal });

  const wiperLocked=()=>state.phase==='changing';
  function adjustWiper(value){values.rheostat=Math.max(.5,Math.min(20,Math.round(value*2)/2));stagedWiper=state.primaryClosed;paint();}
  function applyWiper(){if(state.primaryClosed&&stagedWiper)finishTransition(measuredCurrent(),'تحريك ملامس الريوستات');else paint();}
  container.addEventListener('pointerdown',event=>{
    const wiper=event.target.closest('[data-iba-wiper]');if(!wiper||wiperLocked()||event.button!==0)return;
    const matrix=wiper.ownerSVGElement.getScreenCTM();if(!matrix)return;
    event.preventDefault();wiperDrag={pointer:event.pointerId,left:Number(wiper.dataset.left),right:Number(wiper.dataset.right),inverse:matrix.inverse()};container.setPointerCapture(event.pointerId);paint();
  },{signal:controller.signal});
  container.addEventListener('touchstart',event=>{if(event.target.closest('[data-iba-wiper]')&&!wiperLocked())event.preventDefault();},{passive:false,signal:controller.signal});
  container.addEventListener('pointermove',event=>{
    if(!wiperDrag||event.pointerId!==wiperDrag.pointer)return;
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(wiperDrag.inverse);
    adjustWiper(.5+(point.x-wiperDrag.left)/(wiperDrag.right-wiperDrag.left)*19.5);
  },{signal:controller.signal});
  const releaseWiper=event=>{if(!wiperDrag||event.pointerId!==wiperDrag.pointer)return;wiperDrag=null;if(container.hasPointerCapture(event.pointerId))container.releasePointerCapture(event.pointerId);applyWiper();};
  container.addEventListener('pointerup',releaseWiper,{signal:controller.signal});
  container.addEventListener('pointercancel',event=>{if(wiperDrag?.pointer===event.pointerId){wiperDrag=null;paint();}},{signal:controller.signal});
  container.addEventListener('keydown',event=>{
    const switchPart=event.target.closest('[data-iba-switch]');
    if(switchPart&&['Enter',' '].includes(event.key)){event.preventDefault();switchPart.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}
    const wiper=event.target.closest('[data-iba-wiper]');if(!wiper||wiperLocked())return;
    if(['Enter',' '].includes(event.key)){event.preventDefault();applyWiper();return;}
    const delta={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5,PageUp:2,PageDown:-2}[event.key];
    if(delta===undefined&&!['Home','End'].includes(event.key))return;
    event.preventDefault();adjustWiper(event.key==='Home'?.5:event.key==='End'?20:values.rheostat+delta);
  },{signal:controller.signal});
  const resizeObserver=new ResizeObserver(()=>{
    const stage=container.querySelector('[data-stage]');if(stage&&apparatusView&&(stage.clientWidth<520)!==lastCompact)paint();
  });resizeObserver.observe(container);
  motionPreference?.addEventListener('change',event=>{reducedMotion=event.matches;if(reducedMotion&&state.phase==='changing')settleTransition();},{signal:controller.signal});

  build();
  return () => {
    disposed=true;
    abortAnimation();
    disposeApplication();
    resizeObserver.disconnect();
    controller.abort();
    container.replaceChildren();
  };
}
