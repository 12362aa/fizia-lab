import { board, point, readingNumber as num, svgText, terminal } from './circuit-visuals.js';

const center = point(380, 244);

export function coilGeometry(type, centimetres) {
  const halfLength = type === 'solenoid' ? 61 + centimetres * 1.34 : 20;
  return {
    left: center.x - halfLength,
    right: center.x + halfLength,
    radius: type === 'solenoid' ? 62 : 56 + centimetres * 1.45,
    axis: center.y,
  };
}

function pointer(x, y, angle, className) {
  return `<path d="M-9 -5L7 0L-9 5Z" class="${className}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
}

function pole(x, y, value) {
  return `<g transform="translate(${x} ${y})" data-pole="${value ?? ''}">
    <rect x="-22" y="-17" width="44" height="34" rx="9" class="coil-pole ${value === 'N' ? 'is-north' : value === 'S' ? 'is-south' : 'is-off'}"/>
    ${svgText(0, 6, value ?? '—', 'coil-pole-letter')}
  </g>`;
}

function windings(d, direction, period) {
  const live = direction
    ? `<path d="${d}" class="circuit-flow coil-current${direction < 0 ? ' is-reversed' : ''}" style="--circuit-period:${period}s"/>`
    : '';
  return `<path d="${d}" class="coil-copper-under"/><path d="${d}" class="coil-copper"/>${live}`;
}

function readout(x, caption, value) {
  return `<g class="coil-svg-readout" transform="translate(${x} 27)">
    <rect width="146" height="77" rx="12" class="circuit-case"/>
    ${svgText(73, 24, caption, 'circuit-label')}
    <rect x="10" y="33" width="126" height="32" rx="5" class="circuit-glass"/>
    ${svgText(73, 56, value, 'circuit-digits circuit-source-digits')}
  </g>`;
}

function meterScale(tesla) {
  if (tesla < 1e-3) return `${num(tesla * 1e6)} μT`;
  if (tesla < 1) return `${num(tesla * 1e3)} mT`;
  return `${num(tesla)} T`;
}

function currentScale(current) {
  return Math.abs(current) > 0 && Math.abs(current) < .1 ? `${num(current * 1000)} mA` : `${num(current)} A`;
}

function faceDrawing({ type, geometry, view, result, turns, period, medium }) {
  const { x, y } = center;
  const r = type === 'solenoid' ? 109 : geometry.radius;
  const face = view === 'right' ? result.rightPole : result.leftPole;
  const apparent = view === 'right' ? result.direction : -result.direction;
  const count = Math.min(12, Math.max(1, Math.round(2 + Math.log10(turns) * 3)), turns);
  const paths = Array.from({ length: count }, (_, index) => {
    const rr = r + (index - (count - 1) / 2) * 2.2;
    const d = `M${x + rr} ${y}a${rr} ${rr} 0 1 0 ${-2 * rr} 0a${rr} ${rr} 0 1 0 ${2 * rr} 0`;
    return windings(d, apparent, period);
  }).join('');
  return `
    <path class="coil-cradle" d="M${x - 101} 419L${x - 68} 367H${x + 68}L${x + 101} 419Z"/>
    <circle cx="${x + 9}" cy="${y + 10}" r="${r + 20}" class="coil-housing-depth"/>
    <circle cx="${x}" cy="${y}" r="${r + 20}" class="coil-rim"/>
    <circle cx="${x}" cy="${y}" r="${r - 16}" class="${medium === 'iron' ? 'coil-iron' : 'coil-aperture'}"/>
    ${paths}
    ${apparent ? pointer(x, y - r - 3, apparent > 0 ? 180 : 0, 'coil-current-arrow') : ''}
    ${apparent ? pointer(x, y + r + 3, apparent > 0 ? 0 : 180, 'coil-current-arrow') : ''}
    ${type === 'circular' ? `<path class="coil-dimension" d="M${x} ${y}H${x + r}"/>` : ''}
    ${type === 'circular' ? svgText(x + r / 2, y + 23, 'r', 'circuit-annotation') : ''}
    <circle cx="${x}" cy="${y}" r="23" class="coil-sensor-face"/>
    ${svgText(x, y + 7, apparent > 0 ? '⊙' : apparent < 0 ? '⊗' : '0', 'coil-glyph')}
    ${pole(x + r + 56, y, face)}
    ${svgText(x, 443, view === 'right' ? 'من جهة الطرف الأيمن' : 'من جهة الطرف الأيسر', 'circuit-label')}
  `;
}

function fieldLoop(geometry, side, spread) {
  const { left, right, axis } = geometry;
  const y = axis + side * (12 + spread * 13);
  const returnY = y + side * (65 + spread * 27);
  const outer = 47 + spread * 13;
  const path = `M${left} ${y}H${right}
    C${right + outer} ${y} ${right + outer} ${returnY} ${right - 15} ${returnY}
    H${left + 15}
    C${left - outer} ${returnY} ${left - outer} ${y} ${left} ${y}Z`;
  return { path, returnY };
}

function fieldLoops(geometry, direction) {
  if (!direction) return '';
  return [1, -1].flatMap(side => [0, 1, 2].map(spread => {
    const { path, returnY } = fieldLoop(geometry, side, spread);
    return `<path d="${path}" class="coil-field-line"/>
      ${pointer(center.x - 28, returnY, direction > 0 ? 180 : 0, 'coil-field-arrow')}`;
  })).join('');
}

function sideWindings(type, { left, right, radius, axis }, turns) {
  const count = type === 'solenoid' ? Math.min(21, Math.max(5, Math.round(6 + turns / 70))) : Math.min(8, Math.max(1, Math.ceil(Math.sqrt(turns))));
  const steps = count * 36;
  return Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    const azimuth = t * 2 * Math.PI * count;
    const x = left + (right - left) * t + 15 * Math.sin(azimuth);
    const y = axis - radius * Math.cos(azimuth);
    return `${index ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join('');
}

function longitudinalDrawing({ type, geometry, result, turns, period, probe, medium, showLines }) {
  const { left, right, radius, axis } = geometry;
  const length = right - left;
  const actualProbe = center.x + (type === 'solenoid' ? probe * length / 100 : 0);
  const railLeft = center.x - length * .3;
  const railRight = center.x + length * .3;
  const symbol = (x, y, upward) => result.direction
    ? `<circle cx="${x}" cy="${y}" r="12" class="coil-cross-section"/>
      ${svgText(x, y + 5, upward === (result.direction > 0) ? '⊙' : '⊗', 'circuit-annotation')}` : '';
  return `
    ${showLines ? fieldLoops(geometry, result.direction) : ''}
    <path class="coil-cradle" d="M${left - 26} 384L${left - 11} ${axis + radius}H${left + 12}L${left + 27} 384Z
      M${right - 28} 384L${right - 13} ${axis + radius}H${right + 12}L${right + 27} 384Z"/>
    <rect x="${left}" y="${axis - radius}" width="${length}" height="${2 * radius}" class="coil-cylinder"/>
    <ellipse cx="${left}" cy="${axis}" rx="17" ry="${radius}" class="coil-rim"/>
    <ellipse cx="${right}" cy="${axis}" rx="17" ry="${radius}" class="coil-rim"/>
    ${medium === 'iron' ? `<rect x="${left - 24}" y="${axis - 21}" width="${length + 48}" height="42" rx="9" class="coil-iron"/>
      ${svgText(center.x, axis + 16, 'قلب حديدي', 'circuit-label')}` : ''}
    ${windings(sideWindings(type, geometry, turns), result.direction, period)}
    ${showLines && result.direction ? [-29, 0, 29].map(dy => `<path d="M${left - 23} ${axis + dy}H${right + 23}" class="coil-axis-field"/>`).join('') : ''}
    ${result.direction ? pointer(center.x + 23, axis, result.direction > 0 ? 0 : 180, 'coil-field-arrow') : ''}
    ${symbol(center.x - 58, axis - radius - 18, true)}
    ${symbol(center.x - 58, axis + radius + 18, false)}
    ${pole(left - 53, axis + 43, result.leftPole)}${pole(right + 53, axis + 43, result.rightPole)}
    <g ${type === 'solenoid' ? 'data-coil-track' : ''}>
      ${type === 'solenoid' ? `<path d="M${railLeft} 361H${railRight}" class="coil-probe-rail"/>
        <rect x="${railLeft - 13}" y="330" width="${railRight - railLeft + 26}" height="62" fill="transparent"/>` : ''}
      <path d="M${actualProbe} 361V${axis}" class="coil-probe-stem"/>
      ${terminal(point(actualProbe, axis), '#99f4da', 7)}
      <rect x="${actualProbe - 13}" y="349" width="26" height="23" rx="5" class="coil-probe-handle"/>
    </g>
    ${type === 'solenoid' ? `<path d="M${left} 401H${right}M${left} 394V408M${right} 394V408" class="coil-dimension"/>`
    : ''}
    ${svgText(center.x, 435, type === 'solenoid' ? 'ℓ' : 'مركز الملف', 'circuit-label')}
  `;
}

function scatteredGrains() {
  let seed = 901;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: 1100 }, () => {
    const x = 48 + next() * 664;
    const y = 90 + next() * 318;
    const a = next() * Math.PI;
    const length = 1.8 + next() * 2.6;
    return `M${x.toFixed(1)} ${y.toFixed(1)}l${(length * Math.cos(a)).toFixed(1)} ${(length * Math.sin(a)).toFixed(1)}`;
  }).join('');
}

const grainBed = scatteredGrains();

function filingsDrawing({ type, geometry, result, medium, turns, period, showLines }) {
  const { left, right, axis } = geometry;
  const lines = result.direction ? [1, -1].flatMap(side => Array.from({ length: 17 }, (_, index) => {
    const { path } = fieldLoop(geometry, side, .045 + index * .122);
    return `<path d="${path}" class="coil-filings-aligned" stroke-dashoffset="${index * 5 % 13}"/>`;
  })).join('') : '';
  return `<rect x="33" y="77" width="694" height="344" rx="19" class="coil-filings-tray"/>
    <path d="${grainBed}" class="coil-filings-grains${lines ? ' is-aligned' : ''}"/>${lines}
    ${medium === 'iron' ? `<rect x="${left - 13}" y="${axis - 13}" width="${right - left + 26}" height="26" rx="6" class="coil-iron"/>` : ''}
    ${windings(sideWindings(type, geometry, turns), result.direction, period)}
    ${showLines ? fieldLoops(geometry, result.direction) : ''}
    ${svgText(center.x, 449, 'لوح برادة الحديد', 'circuit-label')}`;
}

function screwDrawing(direction, period) {
  const live = direction ? ` is-turning${direction < 0 ? ' is-reversed' : ''}` : '';
  const threads = Array.from({ length: 10 }, (_, index) => {
    const x = 410 + index * 15;
    return `<path d="M${x - 6} 214L${x + 9} 257" class="coil-screw-thread"/>`;
  }).join('');
  return `<path d="M363 135V389" class="coil-screw-divider"/>
    ${svgText(197, 154, 'من الطرف الأيمن', 'circuit-label')}
    ${svgText(548, 154, 'على محور الملف', 'circuit-label')}
    <circle cx="197" cy="245" r="63" class="coil-screw-head"/>
    <g style="--coil-screw-period:${period}s" class="coil-screw-rotor${live}">
      <path d="M156 245H238M197 204V286" class="coil-screw-slot"/>
      <circle cx="197" cy="211" r="6" class="coil-screw-dot"/>
    </g>
    ${direction ? `<path d="M271 245A74 74 0 0 0 123 245" class="coil-screw-orbit"/>
      ${pointer(197, 171, direction > 0 ? 180 : 0, 'coil-current-arrow')}${svgText(279, 196, 'I', 'circuit-annotation')}` : ''}
    <path d="M388 236H704" class="coil-screw-axis"/>
    <g style="--coil-screw-period:${period}s" class="coil-screw-travel${live}">
      <path d="M381 236L410 217H625V255H410Z" class="coil-screw-body"/>${threads}
      <rect x="625" y="201" width="29" height="69" rx="8" class="coil-screw-head"/>
    </g>
    ${direction ? `<path d="M447 319H654" class="coil-screw-b"/>
      ${pointer(direction > 0 ? 654 : 447, 319, direction > 0 ? 0 : 180, 'coil-field-arrow')}
      ${svgText(549, 355, 'B', 'circuit-annotation')}` : ''}
    ${svgText(380, 420, 'قاعدة البريمة اليمنى', 'circuit-label')}`;
}

export function drawCoilBench(options) {
  const { result, current, type, view } = options;
  const body = view === 'axis' ? longitudinalDrawing(options)
    : view === 'filings' ? filingsDrawing(options)
    : view === 'screw' ? screwDrawing(result.direction, options.period) : faceDrawing(options);
  const caption = type === 'solenoid' ? 'المجال داخل الملف' : 'المجال عند المركز';
  const captionForScreenReader = view === 'axis'
    ? 'منظر جانبي للملف ومجس على محوره.'
    : view === 'filings' ? 'ترتيب برادة الحديد في مقطع المجال حول الملف.'
    : view === 'screw' ? 'قاعدة البريمة اليمنى: دوران على الوجه وحركة على المحور.'
    : `منظر الملف من الطرف ${view === 'right' ? 'الأيمن' : 'الأيسر'}.`;
  return board(
    captionForScreenReader,
    `${body}${readout(23, 'شدة التيار', currentScale(current))}${readout(591, caption, meterScale(result.fieldT))}`,
    false, `coil-${type}`,
  );
}
