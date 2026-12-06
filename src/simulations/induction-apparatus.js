const digits = new Intl.NumberFormat('en', { maximumFractionDigits: 3, useGrouping: false });
const n = value => digits.format(Math.abs(value) < 1e-10 ? 0 : value).replace(/\u061c/g, '');
const t = (x, y, text, cls = 'iba-label') => `<text x="${x}" y="${y}" text-anchor="middle" class="${cls}">${text}</text>`;
const port = (x, y, positive = false) => `<g class="iba-port ${positive ? 'is-positive' : ''}"><circle cx="${x}" cy="${y}" r="8"/><circle cx="${x}" cy="${y}" r="3.2"/></g>`;
const screw = (x, y) => `<g class="iba-screw"><circle cx="${x}" cy="${y}" r="4"/><path d="M${x - 2.5} ${y + 1.3}l5 -2.6"/></g>`;
const wire = (d, current = 0, red = false) => `<g class="iba-lead ${red ? 'is-red' : ''}"><path d="${d}" class="iba-wire-shadow"/><path d="${d}" class="iba-wire"/><path d="${d}" class="iba-wire-highlight"/><path d="${d}" class="iba-flow${current < 0 ? ' is-reversed' : ''}${Math.abs(current) < 1e-12 ? ' is-zero' : ''}"/></g>`;

function gradients(id) {
  return `<defs>
    <linearGradient id="${id}-metal" x2="0" y2="1"><stop stop-color="#bec8d0"/><stop offset=".22" stop-color="#6b7a89"/><stop offset=".55" stop-color="#38424e"/><stop offset="1" stop-color="#7b8991"/></linearGradient>
    <linearGradient id="${id}-copper" x2="1" y2="0"><stop stop-color="#5c2e1d"/><stop offset=".23" stop-color="#be7038"/><stop offset=".48" stop-color="#ffe0a6"/><stop offset=".66" stop-color="#d89553"/><stop offset="1" stop-color="#6c3821"/></linearGradient>
    <linearGradient id="${id}-ceramic" x2="0" y2="1"><stop stop-color="#fbf3d5"/><stop offset=".28" stop-color="#ded1a8"/><stop offset=".75" stop-color="#ae9f7b"/><stop offset="1" stop-color="#73634c"/></linearGradient>
    <linearGradient id="${id}-blue" x2="0" y2="1"><stop stop-color="#536b83"/><stop offset=".18" stop-color="#334b64"/><stop offset="1" stop-color="#18283c"/></linearGradient>
    <linearGradient id="${id}-case" x2="0" y2="1"><stop stop-color="#64717c"/><stop offset=".12" stop-color="#39424d"/><stop offset="1" stop-color="#171d27"/></linearGradient>
    <linearGradient id="${id}-wood" x2="0" y2="1"><stop stop-color="#96704b"/><stop offset=".2" stop-color="#694c35"/><stop offset="1" stop-color="#342a24"/></linearGradient>
    <linearGradient id="${id}-table" x2="0" y2="1"><stop stop-color="#39434d"/><stop offset=".5" stop-color="#252d37"/><stop offset="1" stop-color="#1c232c"/></linearGradient>
    <linearGradient id="${id}-glass" x2="1" y2="1"><stop stop-color="#f9fcff" stop-opacity=".62"/><stop offset=".43" stop-color="#c6dfec" stop-opacity=".13"/><stop offset="1" stop-color="#a4c0cd" stop-opacity=".28"/></linearGradient>
    <linearGradient id="${id}-wall" x2="0" y2="1"><stop stop-color="#17202b"/><stop offset="1" stop-color="#26313d"/></linearGradient>
  </defs>`;
}

function coil(x, y, width, current, id, name, compact = false) {
  const r = compact ? 35 : 43, rx = compact ? 6 : 8, turns = compact ? 11 : 15, steps = 360;
  const left = x - width / 2, right = x + width / 2, py = y + 90;
  const point = i => { const a = i / steps * turns * 2 * Math.PI + Math.PI / 2; return [left + width * i / steps + rx * Math.cos(a), y + r * Math.sin(a)]; };
  const segments = front => Array.from({ length: steps }, (_, i) => {
    const a = point(i), b = point(i + 1), isFront = Math.cos((i + .5) / steps * turns * 2 * Math.PI + Math.PI / 2) >= 0;
    return isFront === front ? `M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}` : '';
  }).join('');
  const front = segments(true), back = segments(false);
  const flow = d => `<path d="${d}" class="iba-coil-flow${current < 0 ? ' is-reversed' : ''}${Math.abs(current) < 1e-12 ? ' is-zero' : ''}"/>`;
  return `<g class="iba-coil" data-iba-coil="${name}">
    <ellipse cx="${x + 7}" cy="${y + 89}" rx="${width * .72}" ry="15" class="iba-shadow"/>
    <path d="M${left - 22} ${y + 64}l13 -14h${width + 18}l20 14v16H${left - 22}Z" fill="url(#${id}-wood)" class="iba-solid-edge"/>
    <path d="M${left - 15} ${y + 64}h${width + 40}" class="iba-edge-light"/>
    <path d="M${left + 10} ${y + r - 2}v22M${right - 10} ${y + r - 2}v22" class="iba-coil-support"/>
    <path d="${back}" class="iba-coil-back"/>${flow(back)}
    <rect x="${left - 9}" y="${y - r + 3}" width="${width + 18}" height="${r * 2 - 6}" rx="9" class="iba-bobbin-body"/>
    <ellipse cx="${left - 2}" cy="${y}" rx="10" ry="${r + 6}" class="iba-bobbin-end"/><ellipse cx="${right + 2}" cy="${y}" rx="10" ry="${r + 6}" class="iba-bobbin-end"/>
    <rect x="${left - 24}" y="${y - 17}" width="${width + 48}" height="34" rx="5" fill="url(#${id}-metal)" class="iba-core-skin"/>
    <path d="M${left - 22} ${y - 11}H${right + 23}M${left - 22} ${y + 11}H${right + 23}" class="iba-core-lamination"/>
    <path d="${front}" class="iba-coil-under"/><path d="${front}" stroke="url(#${id}-copper)" class="iba-coil-front"/>${flow(front)}
    <path d="M${left} ${y + r}C${left} ${y + 67} ${left - 18} ${y + 65} ${left - 18} ${py}M${right} ${y + r}C${right} ${y + 67} ${right + 18} ${y + 65} ${right + 18} ${py}" class="iba-coil-lead"/>
    ${port(left - 18, py, true)}${port(right + 18, py)}${screw(left - 11, y + 72)}${screw(right + 21, y + 72)}
    ${t(x, y - r - 22, name, 'iba-coil-title')}${t(x, y + 122, `I${name.startsWith('N₁') ? '₁' : name.startsWith('N₂') ? '₂' : ''} = ${n(current)} A`, 'iba-numeric')}
  </g>`;
}

function source(x, y, voltage, id, resistance) {
  return `<g class="iba-source">
    <ellipse cx="${x + 4}" cy="${y + 86}" rx="98" ry="15" class="iba-shadow"/>
    <path d="M${x - 83} ${y - 81}l17 -15h141l12 15v151l-12 12h-158Z" fill="url(#${id}-blue)" class="iba-source-shell"/>
    <path d="M${x - 83} ${y - 81}H${x + 74}v163M${x + 74} ${y - 81}l13 -15" class="iba-edge-light"/>
    ${t(x - 4, y - 58, 'مصدر تيار مستمر', 'iba-device-label')}
    <rect x="${x - 69}" y="${y - 45}" width="130" height="49" rx="5" class="iba-screen-bezel"/>
    <rect x="${x - 62}" y="${y - 38}" width="116" height="34" rx="2" class="iba-screen"/>${t(x - 4, y - 13, `${n(voltage)} V`, 'iba-digits')}
    <circle cx="${x - 4}" cy="${y + 32}" r="19" class="iba-source-dial"/><path d="M${x - 4} ${y + 16}v11" class="iba-knob-mark"/>
    ${t(x - 45, y + 53, '+', 'iba-terminal-label')}${t(x + 45, y + 53, '−', 'iba-terminal-label')}
    ${port(x - 45, y + 70, true)}${port(x + 45, y + 70)}${screw(x - 73, y - 73)}${screw(x + 64, y + 71)}
    ${t(x - 4, y + 108, `R₀ = ${n(resistance)} Ω`, 'iba-small')}
  </g>`;
}

function rheostat(x, y, width, resistance, id) {
  const fraction = (resistance - .5) / 19.5, left = x - width / 2, right = x + width / 2, knobX = left + fraction * width;
  return `<g class="iba-rheostat">
    <ellipse cx="${x + 5}" cy="${y + 51}" rx="${width * .69}" ry="15" class="iba-shadow"/>
    <path d="M${left - 28} ${y + 27}l14 -12h${width + 37}l15 12v19H${left - 28}Z" fill="url(#${id}-wood)" class="iba-solid-edge"/>
    <path d="M${left - 16} ${y - 21}v48M${right + 17} ${y - 21}v48" class="iba-rheostat-post"/>
    <rect x="${left}" y="${y - 19}" width="${width}" height="39" rx="17" fill="url(#${id}-ceramic)" class="iba-ceramic-edge"/>
    ${Array.from({ length: 35 }, (_, i) => `<path d="M${left + 5 + i * (width - 10) / 34} ${y - 17}q-7 17 -2 35" class="iba-resistance-turn"/>`).join('')}
    <path d="M${left} ${y + 18}H${knobX}" class="iba-active-resistance"/>
    <path d="M${left - 14} ${y}H${left}M${knobX} ${y - 6}V${y - 47}H${right + 18}" class="iba-wiper-lead"/>
    <path d="M${left - 18} ${y - 47}H${right + 18}" class="iba-slider-bar"/><path d="M${left - 18} ${y - 50}H${right + 18}" class="iba-slider-highlight"/>
    <g data-iba-wiper role="slider" tabindex="0" aria-label="ملامس الريوستات؛ اسحب أفقيًا ثم أفلت لتطبيق التغير" aria-valuemin="0.5" aria-valuemax="20" aria-valuenow="${n(resistance)}" aria-valuetext="${n(resistance)} أوم" data-left="${left}" data-right="${right}">
      <rect x="${knobX - 38}" y="${y - 78}" width="76" height="86" rx="10" class="iba-wiper-hit"/>
      <path d="M${knobX - 18} ${y - 69}q18 -10 36 0v24h-36Z" class="iba-wiper-grip"/>
      <path d="M${knobX - 11} ${y - 66}v14m7 -16v16m8 -16v16m7 -14v14" class="iba-grip-ridges"/>
    </g>
    ${port(left - 14, y, true)}${port(right + 18, y - 47)}${screw(left - 17, y + 35)}${screw(right + 28, y + 35)}
    ${t(x, y + 73, `ريوستات · R = ${n(resistance)} Ω`, 'iba-numeric')}
  </g>`;
}

function studentHand(x,y,width,resistance,manipulating) {
  const knobX=x-width/2+(resistance-.5)/19.5*width;
  return `<g class="iba-student-hand" opacity="${manipulating ? '.94' : '0'}" transform="translate(${knobX} ${y - 66})"><path d="M-5 -5v-37c0 -13 15 -13 16 0v23l4 -9c4 -10 15 -5 13 4 8 -7 17 -1 15 6 10 -3 17 5 13 15L43 30c-9 18 -30 17 -42 7L-18 18c-10 -10 -3 -22 6 -14L-5 11Z"/><path d="M11 -19v22M28 -23v21M43 -15v17"/></g>`;
}

function knifeSwitch(x, y, closed, secondary = false) {
  return `<g class="iba-knife-switch">
    <ellipse cx="${x + 31}" cy="${y + 37}" rx="65" ry="12" class="iba-shadow"/>
    <path d="M${x - 23} ${y - 22}l10 -9h93l11 9v49l-11 9H${x - 23}Z" class="iba-switch-base"/>
    <path d="M${x - 23} ${y - 22}H${x + 80}v58" class="iba-edge-light"/>
    <path d="M${x} ${y}v-10m64 10v-10" class="iba-switch-jaw"/>
    <g transform="rotate(${closed ? 0 : -34} ${x} ${y})" class="iba-switch-arm"><path d="M${x} ${y}H${x + 64}" class="iba-switch-blade"/><rect x="${x + 35}" y="${y - 13}" width="26" height="21" rx="5" class="iba-switch-handle"/></g>
    ${port(x, y, true)}${port(x + 64, y)}${screw(x - 12, y + 23)}${screw(x + 78, y + 23)}
    <rect x="${x - 20}" y="${y - 58}" width="108" height="97" rx="10" class="iba-switch-hit" role="button" tabindex="0" data-iba-switch="${secondary ? 'secondary' : 'primary'}" aria-label="${secondary ? 'مفتاح دائرة الثانوي' : 'مفتاح دائرة المصدر'}: ${closed ? 'مغلق؛ افتحه' : 'مفتوح؛ أغلقه'}" aria-pressed="${closed}"/>
    ${t(x + 31, y + 64, secondary ? 'مفتاح الثانوي' : 'مفتاح المصدر', 'iba-device-label')}
  </g>`;
}

function gauge(x, y, current, angle, closed, id) {
  const ticks = Array.from({ length: 21 }, (_, i) => {
    const a = (-60 + i * 6) * Math.PI / 180, outer = 92, inner = i % 5 ? 85 : 78;
    return `<path d="M${x + Math.sin(a) * outer} ${y + 30 - Math.cos(a) * outer}L${x + Math.sin(a) * inner} ${y + 30 - Math.cos(a) * inner}" class="iba-gauge-tick"/>`;
  }).join('');
  return `<g class="iba-gauge">
    <ellipse cx="${x + 7}" cy="${y + 147}" rx="129" ry="15" class="iba-shadow"/>
    <path d="M${x - 119} ${y - 110}l13 -13h218l11 13v233l-11 16h-231Z" fill="url(#${id}-case)" class="iba-gauge-case"/>
    <rect x="${x - 106}" y="${y - 99}" width="212" height="157" rx="15" class="iba-gauge-bezel"/>
    <rect x="${x - 98}" y="${y - 91}" width="196" height="140" rx="10" class="iba-gauge-glass"/>
    <path d="M${x - 79.67} ${y - 16}A92 92 0 0 1 ${x + 79.67} ${y - 16}" class="iba-gauge-arc"/>${ticks}
    ${t(x - 79, y + 4, '−5', 'iba-gauge-zero')}${t(x, y - 70, '0', 'iba-gauge-zero')}${t(x + 79, y + 4, '+5', 'iba-gauge-zero')}${t(x, y + 12, 'G · mA', 'iba-gauge-mark')}
    <path d="M${x} ${y + 30}V${y - 59}" transform="rotate(${angle} ${x} ${y + 30})" class="iba-gauge-needle" data-iba-needle/><circle cx="${x}" cy="${y + 30}" r="6" class="iba-needle-pivot"/>
    <path d="M${x - 90} ${y - 85}h88l-110 74v-47q0 -21 22 -27" class="iba-glass-reflection"/>
    <rect x="${x - 92}" y="${y + 66}" width="184" height="38" rx="5" class="iba-screen"/>${t(x, y + 93, `${n(current * 1000)} mA`, 'iba-gauge-reading')}
    ${t(x, y + 121, closed ? Math.abs(current) > .005 ? 'خارج المدى ±5 mA' : 'جلفانومتر · ±5 mA' : 'الثانوي مفتوح', 'iba-gauge-caption')}
    ${port(x - 50, y + 139, true)}${port(x + 50, y + 139)}${screw(x - 107, y - 110)}${screw(x + 107, y + 126)}
  </g>`;
}

function neon(x, y, lit, id) {
  return `<g class="iba-neon ${lit ? 'is-lit' : ''}" data-iba-neon>
    <ellipse cx="${x + 5}" cy="${y + 53}" rx="100" ry="12" class="iba-shadow"/>
    <path d="M${x - 92} ${y + 16}l12 -10h160l13 10v27H${x - 92}Z" class="iba-neon-base"/>
    <path d="M${x - 74} ${y + 36}V${y}h29m90 0h29v36" class="iba-neon-electrodes"/>
    <rect x="${x - 52}" y="${y - 21}" width="104" height="43" rx="21" fill="url(#${id}-glass)" class="iba-neon-glass"/>
    <path d="M${x - 31} ${y - 12}v24m62 -24v24" class="iba-neon-electrodes"/><path d="M${x - 26} ${y}h52" class="iba-neon-discharge"/>
    <path d="M${x - 34} ${y - 15}h56" class="iba-glass-shine"/>
    ${port(x - 74, y + 36, true)}${port(x + 74, y + 36)}${t(x, y - 36, 'مصباح نيون', 'iba-device-label')}
  </g>`;
}

export function inductionApparatus(mode, state, values, secondary, angle, compact = false) {
  const mutual = mode === 'mutual', id = `iba-${mode}`, primary = state.primaryCurrent;
  const sourceCurrent = state.primaryClosed ? primary : 0, changing = state.phase === 'changing';
  const delta = changing && state.transition ? state.transition.to - state.transition.from : 0;
  // These fixed scales show qualitative field strength; device dimensions do not calculate B or flux.
  const field = Math.sqrt(Math.min(1, Math.abs(primary) / 24));
  const linked = field * Math.sqrt(Math.min(1, Math.max(0, values.coefficient)));
  const induced = Math.sqrt(Math.min(1, Math.abs(secondary) / .005));
  const fluxState = delta > 0 ? 'الفيض يزداد' : delta < 0 ? 'الفيض يتناقص' : primary > 0 ? 'فيض ثابت' : 'لا تيار في الملف';
  const inducedState = mutual ? Math.abs(secondary) > 1e-12 ? secondary < 0 ? 'يقاوم زيادة الفيض' : 'يقاوم نقص الفيض' : changing && state.emf !== 0 ? 'emf دون تيار ثانوي' : 'تيار الثانوي صفر' : state.emf < 0 ? 'الحث يقاوم زيادة التيار' : state.emf > 0 ? 'الحث يقاوم نقص التيار' : 'emf المستحثة صفر';
  const fieldPaths = (x, y, rx, strength, type) => `<g data-iba-field="${type}" data-iba-field-strength="${strength}" opacity="${strength > 0 ? .22 + .65 * strength : 0}">${[48, 70, 88].map(ry => `<ellipse cx="${x}" cy="${y}" rx="${rx * (.65 + .35 * strength)}" ry="${ry * (.72 + .28 * strength)}" class="iba-field-${type === 'induced' ? 'induced' : 'source'}"/>`).join('')}</g>`;
  const arrow = (x, y, length, sign, type, strength) => { const span=length*(.35+.65*Math.min(1,Math.sqrt(Math.abs(strength)))); return `<g class="iba-field-${type === 'source' ? 'source' : 'induced'} iba-flux-arrow" data-iba-field-arrow="${type}" data-direction="${sign}" opacity="${sign && strength > 0 ? .4+.6*Math.min(1,Math.sqrt(Math.abs(strength))) : 0}"><path d="M${x - sign * span / 2} ${y}H${x + sign * span / 2}m${-sign * 8} -6 ${sign * 8} 6 ${-sign * 8} 6"/></g>`; };
  const progress = (x, y, width) => `<g data-iba-event-progress="${changing ? state.progress ?? 0 : 1}"><rect x="${x}" y="${y}" width="${width}" height="6" rx="3" class="iba-live-track"/><rect x="${x}" y="${y}" width="${width * (changing ? state.progress ?? 0 : 1)}" height="6" rx="3" class="iba-live-progress"/></g>`;
  const emfCard = (x, y, w) => `<g class="iba-emf-card"><rect x="${x - w / 2}" y="${y - 40}" width="${w}" height="110" rx="12"/>${t(x, y - 15, 'جهد الحدث المتوسط', 'iba-small')}${t(x, y + 20, `emf = ${n(state.emf)} V`, 'iba-emf-value')}${t(x, y + 52, inducedState, 'iba-induced-state')}</g>`;
  let body;
  if (!compact) {
    const c1 = { x: mutual ? 330 : 420, y: mutual ? 215 : 250, w: mutual ? 160 : 250 }, c2 = { x: 565, y: 215, w: 160 };
    const left = c1.x - c1.w / 2 - 18, right = c1.x + c1.w / 2 + 18, portY = c1.y + 90;
    body = `${wire(`M75 560C15 465 115 335 ${left} ${portY}`, sourceCurrent, true)}${wire(`M${right} ${portY}C${right + 65} 365 250 373 286 465`, sourceCurrent, true)}${wire('M554 418C630 412 620 520 680 520', sourceCurrent, true)}${wire('M744 520C830 630 145 650 165 560', sourceCurrent)}
      ${mutual ? `${wire('M663 305C704 310 700 315 755 339', secondary, true)}${wire('M855 339C891 420 717 440 650 378', secondary)}${wire('M586 378C508 377 438 340 467 305', secondary)}` : `${wire(`M${left} ${portY}C250 244 260 161 346 148`, 0, true)}${wire(`M494 148C580 161 590 274 ${right} ${portY}`, 0)}`}
      ${fieldPaths(c1.x, c1.y, c1.w * .68, field, 'primary')}${mutual ? fieldPaths(445, c1.y, 245, linked, 'linked') + fieldPaths(c2.x, c2.y, 105, induced, 'induced') : ''}
      ${mutual ? `<path d="M205 215H690" stroke="url(#${id}-metal)" class="iba-core-link"/><path d="M205 204H690" class="iba-core-lamination"/>` : ''}
      ${source(120, 490, values.voltage, id, values.source)}${rheostat(420, 465, 240, values.rheostat, id)}${knifeSwitch(680, 520, state.primaryClosed)}
      ${coil(c1.x, c1.y, c1.w, primary, id, mutual ? 'N₁ · الملف الابتدائي' : 'L · الملف الحثي')}
      ${mutual ? `${coil(c2.x, c2.y, c2.w, secondary, id, 'N₂ · الملف الثانوي')}${gauge(805, 200, secondary, angle, state.secondaryClosed, id)}${knifeSwitch(586, 378, state.secondaryClosed, true)}${arrow(448, 215, 70, 1, 'source', linked)}${arrow(565, 250, 105, Math.sign(secondary), 'induced', induced)}${t(805, 54, inducedState, 'iba-induced-state')}` : `${neon(420, 112, state.cutEvent && Math.abs(state.emf) >= 180, id)}${arrow(420, 250, 130, 1, 'source', field)}${arrow(420, 285, 130, Math.sign(state.emf), 'self', Math.abs(state.emf))}${emfCard(790, 240, 254)}`}
      ${t(350, 36, fluxState, 'iba-field-state')}${progress(250, 49, 200)}${t(420, 645, 'اسحب مقبض الريوستات لتغيير التيار', 'iba-caption')}`;
  } else {
    const cx = mutual ? 105 : 200, cy = mutual ? 170 : 270, width = mutual ? 108 : 220;
    const left = cx - width / 2 - 18, right = cx + width / 2 + 18;
    body = `${wire(`M55 940C8 868 8 425 ${left} ${cy + 90}`, sourceCurrent, true)}${wire(`M${right} ${cy + 90}C${mutual ? '180 335 174' : '370 440 178'} 562 96 650`, sourceCurrent, true)}${wire('M348 603C391 642 387 860 240 895', sourceCurrent, true)}${wire('M304 895C375 1022 87 1038 145 940', sourceCurrent)}
      ${mutual ? `${wire('M357 260C392 280 392 519 320 564', secondary, true)}${wire('M220 564C170 570 142 480 124 420', secondary)}${wire('M60 420C20 416 29 279 213 260', secondary)}` : `${wire('M72 360C40 313 53 157 126 151', 0, true)}${wire('M274 151C349 162 362 309 328 360', 0)}`}
      ${fieldPaths(cx, cy, mutual ? 82 : 146, field, 'primary')}${mutual ? fieldPaths(195, cy, 185, linked, 'linked') + fieldPaths(285, cy, 82, induced, 'induced') : ''}
      ${mutual ? `<path d="M26 170H365" stroke="url(#${id}-metal)" class="iba-core-link"/>` : ''}
      ${source(100, 870, values.voltage, id, values.source)}${rheostat(220, 650, 220, values.rheostat, id)}${knifeSwitch(240, 895, state.primaryClosed)}
      ${coil(cx, cy, width, primary, id, mutual ? 'N₁ · الابتدائي' : 'L · الملف الحثي', mutual)}
      ${mutual ? `${coil(285, cy, 108, secondary, id, 'N₂ · الثانوي', true)}${gauge(270, 425, secondary, angle, state.secondaryClosed, id)}${knifeSwitch(60, 420, state.secondaryClosed, true)}${arrow(195, 170, 56, 1, 'source', linked)}${arrow(285, 201, 64, Math.sign(secondary), 'induced', induced)}${t(200, 76, inducedState, 'iba-induced-state')}` : `${neon(200, 115, state.cutEvent && Math.abs(state.emf) >= 180, id)}${arrow(200, 270, 120, 1, 'source', field)}${arrow(200, 305, 120, Math.sign(state.emf), 'self', Math.abs(state.emf))}${emfCard(200, 475, 300)}`}
      ${t(200, 32, fluxState, 'iba-field-state')}${progress(105, 46, 190)}`;
  }
  const W = compact ? 400 : 960, H = compact ? 1036 : 670;
  const title = mutual ? 'تجربة الحث المتبادل: ملفان نحاسيان على قلب حديدي، مصدر وريوستات ومفتاح، وجلفانومتر ذو صفر أوسط.' : 'تجربة الحث الذاتي: ملف نحاسي ومصدر وريوستات ومفتاح؛ مصباح نيون موصل بطرفي الملف.';
  return `<svg class="iba-apparatus${compact ? ' is-compact' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg"><title>${title}</title>${gradients(id)}
    <rect width="${W}" height="${H}" rx="16" fill="url(#${id}-wall)" class="iba-board"/>
    <path d="M0 ${compact ? 104 : 82}H${W}V${H - 30}H0Z" fill="url(#${id}-table)" class="iba-table"/>
    <path d="M0 ${H - 30}H${W}V${H}H0Z" fill="url(#${id}-wood)" class="iba-table-apron"/><path d="M0 ${H - 30}H${W}" class="iba-table-edge"/>
    ${body}${studentHand(compact?220:420,compact?650:465,compact?220:240,values.rheostat,state.manipulatingWiper)}</svg>`;
}
