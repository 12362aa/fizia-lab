import { board, point, position, svgText, terminal, wiring, zigzag } from './circuit-visuals.js';

const dub = { ohmmeter: 'الأوميتر', galvanometer: 'الجلفانومتر', ammeter: 'الأميتر', voltmeter: 'الفولتميتر' };
const dialCenter = point(220, 216);
const dialBearing = division => (division * 120 - 150) * Math.PI / 180;
const dialLabels = ['∞', '11250', '3750', '1250', '0'];
const dialUnits = { ohmmeter: 'Ω', galvanometer: '°', ammeter: 'A', voltmeter: 'V' };

export function meterFace(type) {
  const ohms = type === 'ohmmeter';
  const divisions = Array.from({ length: 21 }, (_, i) => {
    const mark = i % 5 === 0;
    const angle = dialBearing(i / 20);
    const a = position(dialCenter, 123, angle);
    const b = position(dialCenter, mark ? 111 : 117, angle);
    const p = position(dialCenter, 145, angle);
    const n = i / 5;
    const inner = position(dialCenter, 96, angle);
    return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" class="meter-dial-tick"/>
      ${mark ? `<text x="${p.x}" y="${p.y + 5}" data-meter-tick="${n}">${ohms ? dialLabels[n] : ''}</text>` : ''}
      ${ohms && mark ? svgText(inner.x, inner.y + 4, 100 * n, 'meter-dial-microamps') : ''}`;
  }).join('');
  const left = position(dialCenter, 123, dialBearing(0));
  const right = position(dialCenter, 123, dialBearing(1));
  return `<svg viewBox="0 0 440 278" class="meter-face-svg" aria-hidden="true">
    <rect x="15" y="11" width="410" height="258" rx="29" class="meter-dial-case"/>
    <rect x="29" y="23" width="382" height="219" rx="23" class="meter-dial-glass"/>
    <path d="M${left.x} ${left.y}A123 123 0 0 1 ${right.x} ${right.y}" class="meter-dial-arc"/>
    <g class="meter-dial-labels">${divisions}</g>
    ${svgText(220, 186, ohms ? 'μA / Ω' : dialUnits[type], 'meter-dial-unit')}
    <g class="meter-needle" data-meter-needle><path d="M220 227V96"/><circle cx="220" cy="216" r="8"/></g>
    ${svgText(220, 259, dub[type], 'meter-case-title')}
  </svg>`;
}

function spring(x, y, radius) {
  const d = Array.from({ length: 73 }, (_, i) => {
    const p = position(point(x, y), radius * (.1 + .9 * i / 72), 6 * Math.PI * i / 72);
    return `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join('');
  return `<path d="${d}" class="meter-spring"/>`;
}

function marker(x, y, label, toX, toY) {
  const anchorY = y + (toY < y ? -25 : 8);
  return `<path d="M${x} ${anchorY}L${toX} ${toY}" class="meter-leader"/>
    <circle cx="${toX}" cy="${toY}" r="3" class="meter-leader-dot"/>
    ${svgText(x, y, label, 'meter-arabic')}`;
}

function radialGap(x, y, angle, reverse) {
  const inner = position(point(x, y), 68, angle);
  const outer = position(point(x, y), 101, angle);
  const direction = reverse ? outer : inner;
  return `<path d="M${inner.x} ${inner.y}L${outer.x} ${outer.y}" class="meter-flux"/>
    <path d="M-8 -4L0 0L-8 4Z" class="meter-flux-tip"
      transform="translate(${direction.x} ${direction.y}) rotate(${angle * 180 / Math.PI + (reverse ? 0 : 180)})"/>`;
}

export function galvanometerDiagram(view) {
  if (view === 'side') return board('مقطع جانبي للجلفانومتر، يظهر المؤشر والزنبركين والملف والقلب.', `
    <path d="M150 176H610V355H150Z" class="meter-yoke"/>
    <path d="M203 171h82v162h-82z" class="meter-north"/><path d="M475 171h82v162h-82z" class="meter-south"/>
    ${svgText(244, 259, 'N', 'meter-pole-label')}${svgText(516, 259, 'S', 'meter-pole-label')}
    <path d="M334 198C334 170 426 170 426 198V305C426 332 334 332 334 305Z" class="meter-core"/>
    <ellipse cx="380" cy="197" rx="46" ry="15" class="meter-core-top"/>
    <path d="M380 88V384" class="meter-axle"/>
    <g class="meter-side-rotor"><rect x="307" y="165" width="146" height="170" rx="17" class="meter-coil-rim"/>
      <rect x="316" y="175" width="128" height="150" rx="10" class="meter-coil-rim"/></g>
    ${spring(380, 135, 24)}${spring(380, 361, 23)}
    <g class="meter-side-pointer"><path d="M380 87l92 -29" class="meter-pointer"/></g>
    ${marker(520, 60, 'المؤشر', 455, 65)}
    ${marker(245, 98, 'الزنبرك العلوي', 366, 130)}
    ${marker(516, 405, 'الزنبرك السفلي', 394, 358)}
    ${marker(244, 409, 'الملف المتحرك', 315, 322)}
    ${marker(625, 116, 'قلب الحديد المطاوع', 414, 195)}
    `, false, 'meter-cutaway-side');
  const radial = [-54, -27, 0, 27, 54].map(angle => {
    const radians = angle * Math.PI / 180;
    return radialGap(380, 237, radians, true) + radialGap(380, 237, radians + Math.PI, false);
  }).join('');
  return board('منظر علوي للجلفانومتر، والملف يدور حول القلب بين قطبين مقعّرين.', `
    <rect x="125" y="87" width="510" height="295" rx="48" class="meter-yoke"/>
    <path d="M172 130H310A128 128 0 0 0 310 344H172Z" class="meter-north"/>
    <path d="M588 130H450A128 128 0 0 1 450 344H588Z" class="meter-south"/>
    ${svgText(212, 245, 'N', 'meter-pole-label')}${svgText(548, 245, 'S', 'meter-pole-label')}
    <circle cx="380" cy="237" r="59" class="meter-core"/>${radial}
    <g class="meter-top-rotor"><rect x="287" y="223" width="186" height="28" rx="13" class="meter-coil-rim"/>
      <path d="M292 237H468" class="meter-coil-bar"/>
      <circle cx="293" cy="237" r="12" class="meter-conductor"/><circle cx="467" cy="237" r="12" class="meter-conductor"/>
      <text x="293" y="242" data-meter-current-mark="left">⊙</text><text x="467" y="242" data-meter-current-mark="right">⊗</text>
    </g>
    ${spring(380, 237, 20)}
    ${marker(187, 65, 'القطب المقعّر', 264, 140)}
    ${marker(575, 65, 'المجال الشعاعي', 441, 171)}
    ${marker(185, 421, 'الملف المتحرك', 294, 244)}
    ${marker(565, 420, 'الحديد المطاوع', 402, 262)}
    `, false, 'meter-cutaway-top');
}

const withSub = (name, sub) => `${name}<tspan baseline-shift="sub" font-size="12">${sub}</tspan>`;

function component(x, y, label, angle = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <rect x="-55" y="-13" width="110" height="26" class="meter-battery-mask"/>
    <path class="meter-resistor" d="${zigzag(110, 10)}"/></g>
    ${svgText(x + (angle ? 71 : 0), y - (angle ? 0 : 22), label, 'meter-schematic-label')}`;
}

function gauge(x, y, symbol, negative = false) {
  return `<g transform="translate(${x} ${y})">
    <circle r="36" class="meter-symbol-shell"/>
    ${svgText(0, 8, symbol, 'meter-symbol-text')}
    ${svgText(-48, -19, negative ? '−' : '+', 'meter-positive')}
    ${svgText(48, -19, negative ? '+' : '−', 'meter-negative')}
  </g>`;
}

function emf(x, y, volts, vertical = false) {
  const transform = `translate(${x} ${y})${vertical ? ' rotate(90)' : ''}`;
  return `<g transform="${transform}"><rect x="-22" y="-24" width="44" height="48" class="meter-battery-mask"/>
      <path d="M-22 0H-13M13 0H22M-13 -25V25M13 -16V16" class="meter-battery-plates"/>
    </g>${svgText(x + (vertical ? -65 : 0), y + (vertical ? 0 : 58), volts, 'meter-schematic-label')}`;
}

function dimension(x1, x2, y, label) {
  return `<path d="M${x1} ${y - 8}v16m0 -8H${x2}m0 -8v16" class="meter-dimension"/>
    ${svgText((x1 + x2) / 2, y + 24, label, 'meter-schematic-label')}`;
}

const node = (x, y) => `<circle cx="${x}" cy="${y}" r="6" class="meter-node"/>`;

export function conversionDiagram(type, state, external) {
  const ammeter = type === 'ammeter';
  const { currentA, coilA, shuntA, connected, reversed, volts, loadLabel } = state;
  let drawing;
  if (!external && ammeter) {
    drawing = `${wiring('M215 226V147H545V226', coilA)}
      ${wiring('M90 226H215', currentA)}${wiring('M545 226H670', currentA)}
      ${connected ? wiring('M215 226V324H545V226', shuntA) + component(380, 324, withSub('R', 's')) : ''}
      ${gauge(380, 147, 'G')}${node(215, 226)}${node(545, 226)}
      ${svgText(380, 85, withSub('I', 'g') + '  ·  ' + withSub('R', 'g'), 'meter-schematic-label')}
      ${connected ? svgText(274, 304, withSub('I', 's'), 'meter-schematic-label') : ''}
      ${svgText(140, 208, 'I', 'meter-schematic-label')}`;
  } else if (!external) {
    drawing = `${wiring('M91 205H669', coilA)}
      ${connected ? component(279, 205, withSub('R', 'm')) : ''}
      ${gauge(481, 205, 'G', reversed)}
      ${svgText(481, 136, withSub('I', 'g') + '  ·  ' + withSub('R', 'g'), 'meter-schematic-label')}
      ${connected ? dimension(177, 374, 288, withSub('V', 'm')) : ''}
      ${dimension(connected ? 374 : 91, 669, 288, withSub('V', 'g'))}
      ${connected ? dimension(91, 669, 363, 'V') : ''}`;
  } else if (ammeter) {
    drawing = `${wiring('M146 330V148H613V346H146V330', currentA)}
      ${gauge(273, 148, connected ? 'A' : 'G')}
      ${component(489, 148, loadLabel)}
      ${emf(379, 346, volts)}
      ${svgText(363, 122, 'I', 'meter-schematic-label')}`;
  } else {
    drawing = `${wiring('M144 326V133H365', currentA)}
      ${wiring('M365 133H610', state.loadA)}
      ${wiring('M610 133V348H144V326', currentA)}
      ${wiring('M365 133V260H610V133', Math.abs(coilA))}
      ${component(249, 133, loadLabel)}${component(495, 133, loadLabel)}
      ${gauge(489, 260, connected ? 'V' : 'G', reversed)}
      ${node(365, 133)}${node(610, 133)}
      ${emf(377, 348, volts)}`;
  }
  if (!external) drawing += terminal(point(90, ammeter ? 226 : 205), '#efb192', 9)
    + terminal(point(670, ammeter ? 226 : 205), '#9cc6df', 9);
  return board(external ? 'الجهاز في الدائرة الخارجية.' : 'توصيلات ملف الجهاز ومقاومة التحويل.', drawing, false, 'meter-conversion');
}

export function ohmmeterDiagram({ currentA, probe, battery, adjustment }) {
  const leads = probe === 'open' ? wiring('M311 344H341M419 344H449')
    : wiring('M311 344H449', currentA);
  return board('دائرة الأوميتر. بطارية ومقاومة متغيرة وملف ومقاومة ثابتة على التوالي مع الطرفين.', `
    ${wiring('M311 344H141V127H619V344H449', currentA)}${leads}
    ${emf(141, 282, battery, true)}
    ${component(141, 190, adjustment, 90)}
    <path d="M108 226l58 -61m-16 1 16 -1 -1 16" class="meter-adjust-arrow"/>
    ${gauge(380, 127, 'G')}${svgText(380, 57, withSub('R', 'g') + ' = 250 Ω', 'meter-schematic-label')}
    ${component(619, 224, '3000 Ω', 90)}
    ${terminal(point(311, 344), '#efb192', 8)}${terminal(point(449, 344), '#9cc6df', 8)}
    ${probe === 'sample' ? component(380, 344, withSub('R', 'x')) : ''}
    ${svgText(380, 400, probe === 'short' ? 'طرفان متلامسان' : probe === 'open' ? 'طرفان مفتوحان' : 'طرفا قياس المقاومة', 'meter-arabic')}
    `, false, 'meter-ohm-circuit');
}
