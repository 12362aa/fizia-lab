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

function fieldLoops(geometry, direction) {
  if (!direction) return '';
  const { left, right, axis } = geometry;
  return [1, -1].map(side => [0, 1, 2].map((_, index) => {
    const y = axis + side * (12 + index * 13);
    const bow = side * (65 + index * 27);
    const outer = 47 + index * 13;
    const d = `M${left} ${y}H${right}
      C${right + outer} ${y} ${right + outer} ${y + bow} ${right - 15} ${y + bow}
      H${left + 15}
      C${left - outer} ${y + bow} ${left - outer} ${y} ${left} ${y}Z`;
    return `<path d="${d}" class="coil-field-line"/>
      ${pointer(center.x - 28, y + bow, direction > 0 ? 180 : 0, 'coil-field-arrow')}`;
  }).join('')).join('');
}

function longitudinalDrawing({ type, geometry, result, turns, period, probe, medium, showLines }) {
  const { left, right, radius, axis } = geometry;
  const length = right - left;
  const count = type === 'solenoid' ? Math.min(21, Math.max(5, Math.round(6 + turns / 70))) : Math.min(8, Math.max(1, Math.ceil(Math.sqrt(turns))));
  const steps = count * 36;
  const windingPath = Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    const azimuth = t * 2 * Math.PI * count;
    const x = left + (length * t) + 15 * Math.sin(azimuth);
    const y = axis - radius * Math.cos(azimuth);
    return `${index ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join('');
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
    ${windings(windingPath, result.direction, period)}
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

export function drawCoilBench(options) {
  const { result, current, type, view } = options;
  const body = view === 'axis' ? longitudinalDrawing(options) : faceDrawing(options);
  const caption = type === 'solenoid' ? 'المجال داخل الملف' : 'المجال عند المركز';
  const captionForScreenReader = view === 'axis'
    ? 'منظر جانبي للملف ومجس على محوره.'
    : `منظر الملف من الطرف ${view === 'right' ? 'الأيمن' : 'الأيسر'}.`;
  return board(
    captionForScreenReader,
    `${body}${readout(23, 'شدة التيار', currentScale(current))}${readout(591, caption, meterScale(result.fieldT))}`,
    false, `coil-${type}`,
  );
}
