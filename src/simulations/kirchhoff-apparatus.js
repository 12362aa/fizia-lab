import { readingNumber as n } from './circuit-visuals.js';

const xs = [185, 495, 805], subs = ['₁', '₂', '₃'];
const text = (x, y, value, cls = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="ka-text ${cls}">${value}</text>`;
const terminal = (x, y, color = '#a4bdc2') => `<g class="ka-terminal"><ellipse cx="${x}" cy="${y + 5}" rx="10" ry="5"/><circle cx="${x}" cy="${y}" r="7.5" stroke="${color}"/><circle cx="${x}" cy="${y}" r="3" class="ka-terminal-hole"/></g>`;
const wire = (d, current = 0, color = '#a5b9b7') => `<path d="${d}" class="ka-wire-shadow"/><path d="${d}" class="ka-wire" stroke="${color}"/><path d="${d}" class="ka-current ${current < 0 ? 'ka-reverse' : ''}" opacity="${Math.abs(current) > 1e-10 ? 1 : 0}"/>`;
const button = (key, index, label, body) => `<g data-ka-action="${key}" data-ka-index="${index}" role="button" tabindex="0" aria-label="${label}">${body}</g>`;
const knob = (x, y, key, index, value, min, max, step, label) => `<g data-ka-control="${key}" data-ka-index="${index}" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${value}" aria-valuetext="${n(value)} ${key === 'emf' ? 'V' : 'Ω'}" data-ka-step="${step}"><circle cx="${x}" cy="${y}" r="32" class="ka-hit"/><circle cx="${x}" cy="${y}" r="15" class="ka-knob"/><path d="M${x} ${y - 11}V${y - 3}" class="ka-knob-line" transform="rotate(${-130 + 260 * (value - min) / (max - min)} ${x} ${y})"/></g>`;

function meter(x, y, value, unit, label, reversePorts = false, currentRange = 5) {
  const scale = unit === 'A' ? currentRange : 30;
  const angle = value === null ? 0 : Math.max(-60, Math.min(60, value / scale * 60));
  const ticks = Array.from({ length: 13 }, (_, i) => {
    const a = (-60 + i * 10) * Math.PI / 180;
    return `<path d="M${x + Math.sin(a) * 60} ${y + 90 - Math.cos(a) * 60}L${x + Math.sin(a) * (i % 3 ? 54 : 50)} ${y + 90 - Math.cos(a) * (i % 3 ? 54 : 50)}"/>`;
  }).join('');
  return `<g class="ka-meter"><ellipse cx="${x + 3}" cy="${y + 148}" rx="95" ry="12" class="ka-shadow"/>
    <path d="M${x - 86} ${y + 5}l10-10h157l10 10v127l-9 11h-168Z" fill="url(#ka-metal)" stroke="#8da6aa" stroke-width="2"/>
    <path d="M${x + 81} ${y - 5}l10 10v127l-9 11v-131Z" class="ka-case-side"/>
    <rect x="${x - 74}" y="${y + 7}" width="148" height="104" rx="12" class="ka-bezel"/>
    <rect x="${x - 66}" y="${y + 14}" width="132" height="90" rx="8" fill="url(#ka-paper)"/>
    <g class="ka-ticks">${ticks}</g>${text(x - 46, y + 65, `−${n(scale)}`, 'ka-scale')}${text(x, y + 27, '0', 'ka-scale')}${text(x + 47, y + 65, n(scale), 'ka-scale')}${text(x - 32, y + 86, unit, 'ka-meter-unit')}
    <path data-ka-needle="${unit}" d="M${x} ${y + 90}V${y + 35}" transform="rotate(${angle} ${x} ${y + 90})" class="ka-needle"/><circle cx="${x}" cy="${y + 90}" r="5" class="ka-hub"/>
    ${text(x, y - 16, label + (Math.abs(value) > scale ? ' · تجاوز المدى' : ''), 'ka-device-title')}${text(x, y + 125, value === null ? 'مفصول' : `${n(value)} ${unit}`, 'ka-meter-reading')}
    ${terminal(x - 49, y + 143, reversePorts ? '#84bdf5' : '#ef9874')}${terminal(x + 49, y + 143, reversePorts ? '#ef9874' : '#84bdf5')}
    <path d="M${x - 62} ${y + 145}v7h22v-7M${x + 40} ${y + 145}v7h22v-7" class="ka-feet"/></g>`;
}

function resistor(b, index) {
  const x = xs[index], current = -b.currentUpA;
  if (b.externalOhm === 0) return `<g data-ka-part="load${index}">${wire(`M${x} 155C${x + 16} 197 ${x - 16} 238 ${x} 280`, current)}${text(x + 62, 200, 'R = 0 Ω', 'ka-small')}${text(x + 62, 218, 'وصلة مباشرة', 'ka-small')}${knob(x + 62, 247, 'load', index, 0, 0, 20, .1, `مقاومة الفرع ${index+1}، حرّك أفقيًا أو استخدم السهمين`)}</g>`;
  return `<g data-ka-part="load${index}"><ellipse cx="${x + 5}" cy="251" rx="94" ry="11" class="ka-shadow"/>
    <path d="M${x - 88} 185h167l14 11v54H${x - 88}Z" fill="url(#ka-metal)" stroke="#799494"/><path d="M${x - 88} 185l13-10h155l13 21H${x - 88}" class="ka-top"/>
    <path d="M${x - 61} 228v-39M${x + 59} 228v-39" class="ka-support"/><path d="M${x-88} 197H${x+88}" class="ka-load-lead"/><rect x="${x - 67}" y="178" width="134" height="38" rx="13" fill="url(#ka-ceramic)"/>
    <ellipse cx="${x - 57}" cy="197" rx="9" ry="19" class="ka-end"/>${Array.from({ length: 18 }, (_, j) => `<path d="M${x - 54 + j * 6.1} 179q-8 17-2 36" class="ka-winding"/>`).join('')}<ellipse cx="${x + 59}" cy="197" rx="8" ry="19" class="ka-end"/>
    ${wire(`M${x} 155C${x - 34} 153 ${x - 101} 163 ${x - 88} 197`, current)}${wire(`M${x + 88} 197C${x + 123} 229 ${x + 13} 257 ${x} 280`, current)}
    ${terminal(x - 88, 197, '#d6b081')}${terminal(x + 88, 197, '#d6b081')}${knob(x, 237, 'load', index, b.externalOhm, b.internalOhm > 0 ? 0 : .1, 20, .1, `مقاومة الفرع ${index + 1}، حرّك أفقيًا أو استخدم السهمين`)}${text(x, 169, `R${subs[index]} = ${n(b.externalOhm)} Ω`, 'ka-reading')}</g>`;
}

function source(b, index) {
  const x = xs[index], positive = b.positive, installed = b.sourceEmfV !== 0 || b.internalOhm !== 0;
  return `<g data-ka-part="source${index}"><ellipse cx="${x + 3}" cy="427" rx="97" ry="12" class="ka-shadow"/>
    <path d="M${x - 86} 302l12-11h152l15 11v108l-13 12H${x - 86}Z" fill="url(#ka-metal)" stroke="#7f9b9d" stroke-width="2"/><path d="M${x + 78} 291l15 11v108l-13 12V304Z" class="ka-case-side"/>
    <rect x="${x - 74}" y="309" width="143" height="43" rx="7" class="ka-screen"/>${text(x - 2, 338, `${n(Math.abs(b.sourceEmfV))} V`, 'ka-digits')}${text(x + 45, 280, installed ? `مصدر ${subs[index]}` : 'مصدر صفري', 'ka-device-title')}
    ${knob(x - 37, 377, 'emf', index, Math.abs(b.sourceEmfV), 0, 30, .5, `القوة الدافعة للمصدر ${index + 1}، حرّك أفقيًا أو استخدم السهمين`)}
    ${button('polarity', index, `اعكس قطبية المصدر ${index + 1}`, `<rect x="${x + 8}" y="350" width="64" height="64" rx="7" class="ka-hit"/><rect x="${x + 10}" y="358" width="60" height="44" rx="7" class="ka-polarity-hit"/>${text(x + 40, 373, 'عكس', 'ka-small')}${text(x + 40, 392, positive ? '↑ +' : '↓ +', 'ka-polarity')}`)}
    ${wire(`M${x} 280C${x - 27} 277 ${x - 91} 283 ${x - 91} 365Q${x - 91} 401 ${x - 61} 401`, -b.currentUpA, positive ? '#e88964' : '#8fbbdd')}
    ${terminal(x - 61, 401, positive ? '#ef9874' : '#84bdf5')}${terminal(x + 61, 401, positive ? '#84bdf5' : '#ef9874')}
    ${text(x - 62, 387, positive ? '+' : '−', 'ka-polarity')}${text(x + 64, 414, positive ? '−' : '+', 'ka-polarity')}${text(x + 40, 300, `r=${n(b.internalOhm)} Ω`, 'ka-internal')}
    <path d="M${x - 67} 422v7h25v-7M${x + 42} 422v7h25v-7" class="ka-feet"/></g>`;
}

export function drawKirchhoffApparatus({ solution, references, polarities, loop, reverseLoop, voltmeter, voltmeterValue, ammeterIndex, ammeterRange = 5 }) {
  const branches = solution.branches.map((b, i) => ({ ...b, positive: polarities?.[i] === undefined ? b.sourceEmfV >= 0 : polarities[i] > 0 })), first = xs[loop[0]], last = xs[loop[1]];
  const rail = level => [0, 1].map(i => {
    const current = branches.slice(0, i + 1).reduce((sum, b) => sum + b.currentUpA, 0) * (level === 155 ? 1 : -1);
    return `<g>${wire(`M${xs[i]} ${level}C${xs[i] + 90} ${level - 5} ${xs[i + 1] - 90} ${level + 5} ${xs[i + 1]} ${level}`, current)}</g>`;
  }).join('');
  const branchBodies = branches.map((b, i) => {
    const x = xs[i], out = [x + 61, 401];
    const returnWire = i === ammeterIndex
      ? wire(`M${out[0]} ${out[1]}C${x + 124} 447 ${x - 103} 556 ${x - 49} 591`, -b.currentUpA) + wire(`M${x + 49} 591C${x + 92} 619 ${x + 56} 621 ${x} 615`, -b.currentUpA)
      : wire(`M${out[0]} ${out[1]}C${x + 116} 464 ${x + 27} 570 ${x} 615`, -b.currentUpA);
    return `<g data-ka-branch="${i}">${resistor(b, i)}${source(b, i)}${returnWire}${i === ammeterIndex ? meter(x, 448, b.currentUpA * references[i], 'A', `أميتر · الفرع ${subs[i]}`, references[i] > 0, ammeterRange) : ''}</g>`;
  }).join('');
  let leads = '';
  if (voltmeter !== 'off') {
    const sourceIndex = voltmeter === 'junction' ? null : Number(voltmeter.at(-1));
    if (sourceIndex === null) {
      leads = wire('M451 813C325 851 26 828 26 732V198Q26 155 185 155', 0, '#ed9870')
        + wire('M549 813C568 855 38 850 38 724Q38 615 185 615', 0, '#83b9e2')
        + terminal(185, 155, '#ed9870') + terminal(185, 615, '#83b9e2');
    } else {
      const x = xs[sourceIndex];
      leads = wire(`M451 813C360 856 ${x - 135} 828 ${x - 135} 706V445Q${x - 135} 402 ${x - 61} 401`, 0, '#ed9870')
        + wire(`M549 813C635 859 ${x + 135} 834 ${x + 135} 716V450Q${x + 135} 401 ${x + 61} 401`, 0, '#83b9e2')
        + terminal(x - 61, 401, '#ed9870') + terminal(x + 61, 401, '#83b9e2');
    }
  }
  return `<svg class="ka-apparatus" viewBox="0 0 990 880" role="img" aria-label="منضدة كيرتشوف بثلاثة فروع بين عقدتين، مصادر ومقاومات وأميتر على التوالي في الفرع المختار وفولتميتر. المؤشرات والأسهم تتبع الحل؛ سرعة العلامات توضيحية.">
    <defs><linearGradient id="ka-board" x2="0" y2="1"><stop stop-color="#273d42"/><stop offset="1" stop-color="#101f23"/></linearGradient><linearGradient id="ka-metal" x2=".2" y2="1"><stop stop-color="#70868a"/><stop offset=".35" stop-color="#3e555b"/><stop offset="1" stop-color="#24383d"/></linearGradient><linearGradient id="ka-paper" x2="0" y2="1"><stop stop-color="#fff6d7"/><stop offset="1" stop-color="#dfcda0"/></linearGradient><linearGradient id="ka-ceramic" x2="0" y2="1"><stop stop-color="#ffefd0"/><stop offset=".5" stop-color="#cfad73"/><stop offset="1" stop-color="#896a43"/></linearGradient><pattern id="ka-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" stroke="#b8ddd8" opacity=".055" fill="none"/></pattern></defs>
    <rect width="990" height="880" rx="16" fill="url(#ka-board)"/><path d="M20 82L48 60H950l24 22V859H20Z" fill="#11282a" opacity=".3"/><rect width="990" height="880" fill="url(#ka-grid)"/>
    ${text(495, 35, 'عقدتان · ثلاثة فروع · قياس مباشر', 'ka-heading')}
    <path d="M${first - 133} 636V127H${last + 133}V636Z" class="ka-loop"/><path d="M-20 0H20M11-7L20 0L11 7" transform="translate(${(first + last) / 2} 127) rotate(${reverseLoop ? 180 : 0})" class="ka-loop-arrow"/>
    ${rail(155)}${rail(615)}${branchBodies}<g data-ka-probes>${leads}</g>
    ${branches.map((b, i) => `<g>${terminal(xs[i], 155)}${terminal(xs[i], 615)}${text(xs[i], 109, `الفرع I${subs[i]}`, 'ka-device-title')}
      ${button('reference', i, `اعكس السهم المفترض للفرع ${i + 1}`, `<rect x="${xs[i] - 143}" y="246" width="64" height="64" rx="8" class="ka-hit"/><rect x="${xs[i] - 137}" y="252" width="50" height="53" rx="8" class="ka-reference-hit"/><path d="M${xs[i] - 111} ${references[i] > 0 ? 290 : 262}V${references[i] > 0 ? 261 : 291}m-6 ${references[i] > 0 ? 7 : -7}l6 ${references[i] > 0 ? -7 : 7} 6 ${references[i] > 0 ? 7 : -7}" class="ka-assumed"/>`)}
      <path d="M-6 9L0-10 6 9Z" transform="translate(${xs[i] + 116} 277) rotate(${b.currentUpA > 0 ? 0 : 180})" class="ka-real" opacity="${Math.abs(b.currentUpA) < 1e-10 ? 0 : 1}"/><g opacity="${i === ammeterIndex ? 0 : 1}">${text(xs[i], i === 1 ? 595 : 658, `I${subs[i]} = ${n(b.currentUpA * references[i])} A`, 'ka-current-reading')}</g></g>`).join('')}
    ${meter(500, 670, voltmeterValue, 'V', 'فولتميتر')}
    ${text(495, 865, 'المتقطع: المفترض · الأصفر: الحقيقي · المقابض تعمل بالسحب أو السهمين', 'ka-caption')}</svg>`;
}
