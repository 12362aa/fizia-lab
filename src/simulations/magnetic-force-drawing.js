import { board, line, point, position, svgText, terminal } from './circuit-visuals.js';

export const magneticPivot = point(380, 242);
const radians = degrees => degrees * Math.PI / 180;
const classes = { field: 'magnetic-field', force: 'magnetic-force-vector', normal: 'magnetic-normal' };

function vector(start, end, kind, label = '') {
  const angle = Math.atan2(end.y - start.y, end.x - start.x) * 180 / Math.PI;
  const style = classes[kind];
  return `<g class="${style}"><path class="magnetic-vector-stem" d="${line(start, end)}"/>
    <path class="magnetic-vector-tip" d="M-13 -6L1 0L-13 6Z" transform="translate(${end.x} ${end.y}) rotate(${angle})"/>
    ${label ? svgText(end.x, end.y - 14, label, 'circuit-annotation') : ''}</g>`;
}

function section(at, value, fillClass = 'magnetic-copper-section', radius = 21) {
  return `<circle cx="${at.x}" cy="${at.y}" r="${radius}" class="${fillClass}"/>
    ${svgText(at.x, at.y + 7, value === 0 ? '0' : value > 0 ? '⊙' : '⊗', 'magnetic-section-text')}`;
}

function pole(x, name) {
  return `<rect x="${x - 27}" y="112" width="54" height="257" rx="9"
    class="magnetic-pole ${name ? 'is-' + name.toLowerCase() : ''}"/>
    ${svgText(x, 247, name || '—', 'magnetic-pole-text')}`;
}

function magnets(field) {
  const sign = Math.sign(field);
  const left = sign > 0 ? 'N' : 'S';
  const right = sign > 0 ? 'S' : 'N';
  return `<path d="M96 366V397H664V366" class="magnetic-magnet-base"/>
    ${pole(96, sign ? left : '')}${pole(664, sign ? right : '')}
    ${sign ? [150, 195, 242, 288, 334].map(y => {
      const start = point(sign > 0 ? 137 : 623, y);
      const end = point(sign > 0 ? 623 : 137, y);
      return vector(start, end, 'field');
    }).join('') + svgText(576, 136, 'B', 'circuit-annotation') : ''}`;
}

function protractor(angle) {
  const { x, y } = magneticPivot;
  const radius = 151;
  const grip = position(magneticPivot, radius, -radians(angle));
  const marks = [0, 30, 60, 90, 120, 150, 180].map(value => {
    const a = -radians(value);
    const inner = position(magneticPivot, radius - 7, a);
    const outer = position(magneticPivot, radius + 7, a);
    const label = position(magneticPivot, radius + 26, a);
    return `<path d="${line(inner, outer)}" class="magnetic-protractor-tick"/>
      ${svgText(label.x, label.y + 5, value + '°', 'magnetic-protractor-label')}`;
  }).join('');
  return `<g data-magnetic-grip>
    <path d="M${x - radius} ${y}A${radius} ${radius} 0 0 1 ${x + radius} ${y}" class="magnetic-protractor-track"/>
    ${marks}<path d="${line(magneticPivot, grip)}" class="magnetic-angle-guide"/>
    <circle cx="${grip.x}" cy="${grip.y}" r="15" class="magnetic-grip"/>
  </g>`;
}

function copperPath(d, current) {
  const period = 2 / (1 + Math.sqrt(Math.abs(current)));
  return `<path d="${d}" class="magnetic-copper-outline"/><path d="${d}" class="magnetic-copper"/>
    ${current ? `<path d="${d}" class="circuit-flow magnetic-flow${current < 0 ? ' is-reversed' : ''}"
      style="--circuit-period:${period}s"/>` : ''}`;
}

function copper(near, far, current) {
  return copperPath(line(near, far), current);
}

function lead(post, contact, color) {
  return `<path d="M${post.x} ${post.y}Q${post.x} ${contact.y} ${contact.x} ${contact.y}" class="magnetic-lead" stroke="${color}"/>
    ${terminal(post, color, 10)}${terminal(contact, color, 8)}`;
}

function drawWire(values, signedForce) {
  const a = -radians(values.angle);
  const span = 69 + 58 * values.length;
  const from = position(magneticPivot, -span, a);
  const to = position(magneticPivot, span, a);
  const direction = Math.sign(values.current);
  const arrowStart = position(magneticPivot, 22 * direction, a);
  const arrowEnd = position(magneticPivot, (44 + span / 4) * direction, a);
  return `${magnets(values.field)}
    ${lead(point(180, 396), from, '#eeae7d')}${lead(point(580, 396), to, '#85b7e6')}
    ${copper(from, to, values.current)}
    ${terminal(magneticPivot, '#e5bb82', 9)}
    ${direction ? vector(arrowStart, arrowEnd, 'normal', 'I') : ''}
    ${section(point(665, 61), signedForce, 'magnetic-force-section', 23)}
    ${svgText(626, 68, 'F', 'circuit-annotation')}
    ${protractor(values.angle)}`;
}

function drawFleming(values, signedForce) {
  const current = Math.sign(values.current);
  const field = Math.sign(values.field);
  const force = Math.sign(signedForce);
  const half = 82 + 46 * values.length;
  const y = 247;
  const wireX = 552;
  const holes = field ? [434, 484, 624, 685].map(x => [157, 216, 279, 338].map(yy =>
    section(point(x, yy), -field, 'fleming-field-mark', 12)).join('')).join('') : '';
  return `
    <path d="M353 54V411" class="coil-screw-divider"/>
    ${svgText(175, 66, 'اليد اليسرى لفلمنج', 'fleming-heading')}
    ${svgText(552, 66, 'منظر السلك في وضع التعامد', 'fleming-heading')}
    <path d="M151 398L150 350C142 325 126 304 110 280
      C95 257 80 239 62 231C44 224 37 211 50 203
      C68 192 99 208 119 226L138 243C146 215 145 190 144 162L144 112
      C144 94 166 91 172 110L181 203C199 191 230 190 253 200
      C268 207 268 221 257 227C279 235 278 251 263 256
      C274 267 267 280 252 283C247 305 235 328 218 345L217 398Z" class="fleming-hand"/>
    <path d="M181 203l-9 21m-33 20c27 8 47 29 52 62m23 -86q20 14 43 7m-35 14q18 18 41 15m-38 9q11 17 27 18" class="fleming-hand-detail"/>
    ${vector(point(193, 162), point(193, 98), 'field', 'B')}
    ${vector(point(115, 216), point(40, 216), 'force', 'F')}
    ${section(point(238, 205), 1, 'fleming-current-mark', 16)}
    ${svgText(264, 181, 'I', 'circuit-annotation')}
    ${holes}
    ${copper(point(wireX, y + half), point(wireX, y - half), values.current)}
    ${current ? vector(point(579, y + 45 * current), point(579, y - 57 * current), 'normal', 'I') : ''}
    ${force ? vector(point(wireX + 15 * force, y), point(wireX + 139 * force, y), 'force', 'F') : ''}
    <path d="M716 ${y - half}h-15m8 0V${y + half}m-8 0h15" class="magnetic-dimension"/>
    ${svgText(729, 254, 'ℓ', 'circuit-annotation')}
    ${svgText(645, 391, field ? `B ${field > 0 ? '⊗' : '⊙'}` : 'B = 0', 'circuit-annotation')}
  `;
}

function drawTorque(values, signedTorque, showGuides, view) {
  const a = -radians(values.angle);
  const half = 67 + 94 * Math.sqrt(values.area);
  const sideAngle = a + Math.PI / 2;
  const near = position(magneticPivot, half, sideAngle);
  const far = position(magneticPivot, -half, sideAngle);
  const normalAngle = a + (values.current < 0 ? Math.PI : 0);
  const sign = Math.sign(values.current);
  const forceSign = Math.sign(values.current * values.field);
  const forceLength = 43 + 4 * Math.sqrt(Math.abs(values.current * values.field));
  const oblique = view === 'oblique';
  const guides = showGuides && forceSign ? [near.x, far.x].map(x =>
    `<path d="M${x} 105V387" class="magnetic-action-line"/>`).join('') : '';
  const forceArrows = forceSign
    ? vector(point(near.x, near.y + 18 * forceSign), point(near.x, near.y + forceLength * forceSign), 'force')
      + vector(point(far.x, far.y - 18 * forceSign), point(far.x, far.y - forceLength * forceSign), 'force')
      + svgText(near.x + 24, near.y + (forceLength - 8) * forceSign, 'F<tspan baseline-shift="sub" font-size="11">cd</tspan>', 'circuit-annotation')
      + svgText(far.x - 24, far.y - (forceLength - 8) * forceSign, 'F<tspan baseline-shift="sub" font-size="11">ab</tspan>', 'circuit-annotation')
    : '';
  const offsetAt = (position, z) => point(position.x + z * 38, position.y + z * 50);
  const frame = oblique ? [
    offsetAt(far, -1), offsetAt(far, 1), offsetAt(near, 1), offsetAt(near, -1),
  ] : [];
  const framePath = frame.map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join('') + 'Z';
  const frameMarkup = oblique ? copperPath(framePath, values.current)
    : `<path d="${line(near, far)}" class="magnetic-rotor-edge"/>${section(near, -sign)}${section(far, sign)}`;
  return `${magnets(values.field)}${guides}${frameMarkup}
    ${terminal(magneticPivot, '#f4dfaf', 10)}
    ${sign ? vector(magneticPivot, position(magneticPivot, 105, normalAngle), 'normal', 'm<tspan baseline-shift="sub" font-size="11">d</tspan>') : ''}
    ${forceArrows}
    ${section(point(665, 61), signedTorque, 'magnetic-force-section', 23)}
    ${svgText(625, 68, 'τ', 'circuit-annotation')}
    ${protractor(values.angle)}`;
}

function drawParallel(values, signedForce, view, showGuides) {
  const gap = 105 + 7 * (values.distance - 1);
  const { x, y } = magneticPivot;
  const left = point(x - gap / 2, y);
  const right = point(x + gap / 2, y);
  const cross = view === 'cross';
  const wire = (at, current, label) => {
    if (cross) return section(at, current) + svgText(at.x, at.y - 37, label, 'circuit-annotation');
    const half = 91 + 35 * values.length;
    const from = point(at.x + 34, y - half);
    const to = point(at.x - 34, y + half);
    const mark = direction => point(at.x - direction * 8, at.y + direction * half / 4);
    const sign = Math.sign(current);
    return copper(from, to, current) + svgText(from.x, from.y - 19, label, 'circuit-annotation')
      + (sign ? vector(mark(-sign), mark(sign), 'normal') : '')
      + terminal(from, '#dba073', 8) + terminal(to, '#dba073', 8);
  };
  const fieldAt = (at, sign, label) => sign
    ? vector(point(at.x + 30, y - sign * 50), point(at.x + 30, y + sign * 39), 'field', label) : '';
  const direction = Math.sign(signedForce);
  const length = Math.min(67, gap / 2 - 7);
  const forceAt = (at, sign, label) => vector(point(at.x + sign * 24, y),
    point(at.x + sign * length, y), 'force', label);
  return `<path d="M${left.x} 411H${right.x}M${left.x} 399v24M${right.x} 399v24" class="magnetic-dimension"/>
    ${svgText(x, 443, 'd', 'circuit-annotation')}
    ${cross && showGuides ? fieldAt(left, Math.sign(values.current2), 'B₂') + fieldAt(right, -Math.sign(values.current1), 'B₁') : ''}
    ${wire(left, values.current1, 'I₁')}${wire(right, values.current2, 'I₂')}
    ${direction ? forceAt(left, direction, 'F₁') + forceAt(right, -direction, 'F₂') : ''}`;
}

export function drawMagneticBench(mode, values, reading, view, showGuides) {
  if (mode === 'parallel') return board(
    view === 'cross' ? 'مقطع عمودي على السلكين وموضع كل سلك من الآخر.' : 'منظر على امتداد السلكين.',
    drawParallel(values, reading.signed, view, showGuides), false, 'magnetic-parallel',
  );
  if (view === 'fleming') return board(
    'قاعدة فلمنج لليد اليسرى، وسلك في مجال عمودي على الصفحة.',
    drawFleming(values, reading.signed), false, 'magnetic-fleming',
  );
  return board(
    mode === 'force' ? 'سلك نحاسي بين قطبي مغناطيس، مع ذراع لتدويره.'
      : view === 'oblique' ? 'منظر مائل لملف مستطيل يدور بين قطبي مغناطيس.' : 'مقطع ملف مستطيل على محور دورانه بين قطبي مغناطيس.',
    mode === 'force' ? drawWire(values, reading.signed) : drawTorque(values, reading.signed, showGuides, view),
    false, 'magnetic-' + mode,
  );
}

export function drawFieldComponents(values) {
  const origin = point(215, 112);
  const bearing = -radians(values.angle);
  const length = 138 * Math.sign(values.field);
  const projectedLength = length * Math.cos(bearing);
  const fieldEnd = point(origin.x + length, origin.y);
  const projected = position(origin, projectedLength, bearing);
  const hasParallel = Math.abs(projectedLength) > 1e-8;
  const hasPerpendicular = Math.abs(length * Math.sin(bearing)) > 1e-8;
  const offset = hasParallel && hasPerpendicular ? 0 : 12;
  return `<svg viewBox="0 0 430 220" role="img" aria-label="تحليل المجال إلى مركبتين موازية للسلك وعمودية عليه">
    <path d="${line(position(origin, -100, bearing), position(origin, 100, bearing))}" class="magnetic-component-axis"/>
    ${vector(point(origin.x, origin.y + offset), point(fieldEnd.x, fieldEnd.y + offset), 'field')}
    ${hasParallel ? vector(origin, projected, 'normal') : ''}
    ${hasPerpendicular ? vector(projected, fieldEnd, 'force') : ''}
    <circle cx="${origin.x}" cy="${origin.y}" r="4" class="magnetic-component-pivot"/>
  </svg>`;
}
