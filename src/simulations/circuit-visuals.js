export const meterNumber = new Intl.NumberFormat('en', { maximumFractionDigits: 3, useGrouping: false });
export const readingNumber = value => meterNumber.format(Math.abs(value) < 1e-10 ? 0 : value);
export const point = (x, y) => ({ x, y });
export const position = (origin, distance, angle) => point(
  origin.x + Math.cos(angle) * distance, origin.y + Math.sin(angle) * distance,
);
export const svgText = (x, y, text, className = '') => (
  `<text x="${x}" y="${y}" class="${className}" text-anchor="middle">${text}</text>`
);
export const line = (a, b) => `M${a.x} ${a.y}L${b.x} ${b.y}`;
export const terminal = (at, color = '#a9c1bf', radius = 7) => (
  `<circle cx="${at.x}" cy="${at.y}" r="${radius}" class="circuit-terminal" stroke="${color}"/>`
);

export function wiring(d, currentA = 0) {
  if (Math.abs(currentA) < 1e-10) return `<path class="circuit-wire" d="${d}"/>`;
  // Limit only the illustration speed. Meter values retain their full scale.
  const period = 2.3 / (1 + Math.min(3, Math.sqrt(Math.abs(currentA))));
  return `<path class="circuit-wire" d="${d}"/>
    <path class="circuit-flow${currentA < 0 ? ' is-reversed' : ''}" d="${d}" style="--circuit-period:${period}s"/>`;
}

export function arrow(at, angle, currentA) {
  if (Math.abs(currentA) < 1e-10) return '';
  const degrees = angle * 180 / Math.PI + (currentA < 0 ? 180 : 0);
  return `<path class="circuit-arrow" d="M-6 -5L5 0L-6 5Z" transform="translate(${at.x} ${at.y}) rotate(${degrees})"/>`;
}

export const zigzag = (width, height = 8) => {
  return [0, -1, 1, -1, 1, -1, 1, -1, 0]
    .map((offset, index) => `${index === 0 ? 'M' : 'L'}${(index / 8 - 0.5) * width} ${offset * height}`).join('');
};

export function ammeter(at, angle, schematic) {
  const degrees = angle * 180 / Math.PI;
  return `<g transform="translate(${at.x} ${at.y})">
    ${schematic
      ? '<circle r="14" class="circuit-symbol"/>'
      : `<rect x="-16" y="-13" width="32" height="26" rx="6" class="circuit-ammeter" transform="rotate(${degrees})"/>`}
    ${svgText(0, 5, 'A', 'circuit-unit')}
  </g>`;
}

export function closedSwitch(left, right, closed, currentA) {
  const ty = closed ? left.y : left.y - 22;
  return `<g data-circuit-switch="main">
    <rect x="${left.x - 17}" y="${left.y - 33}" width="${right.x - left.x + 34}" height="55" rx="10" class="circuit-switch-base"/>
    <path class="circuit-lever" d="M${right.x} ${right.y}L${left.x + (closed ? 0 : 9)} ${ty}"/>
    ${closed && currentA ? arrow(point((left.x + right.x) / 2, left.y), Math.PI, currentA) : ''}
    ${terminal(left)}${terminal(right)}
  </g>`;
}

export function probeLeads(probe, ports) {
  if (!probe) return '';
  return probe.map((tap, index) => {
    const port = ports[index];
    const color = index ? '#84bdf5' : '#ffc07e';
    const bend = index ? 32 : -32;
    return `<path class="circuit-probe" stroke="${color}"
      d="M${port.x} ${port.y} C${port.x + bend} ${port.y + 65} ${tap.x + bend} ${tap.y - 35} ${tap.x} ${tap.y}"/>
      ${terminal(tap, color, 5)}`;
  }).join('');
}

export function meterDisplay(x, y, unit, value) {
  return `<g transform="translate(${x} ${y})" class="circuit-meter">
    <rect width="174" height="71" rx="10" class="circuit-case"/>
    <rect x="12" y="10" width="150" height="36" rx="6" class="circuit-glass"/>
    ${svgText(87, 35, value === null ? '—' : `${readingNumber(value)} ${unit}`, 'circuit-digits')}
    ${terminal(point(42, 59), '#ffc07e', 6)}${terminal(point(132, 59), '#84bdf5', 6)}
  </g>`;
}

export function board(title, body, schematic, id) {
  return `<svg class="circuit-board-svg${schematic ? ' is-schematic' : ''}" viewBox="0 0 760 465"
    role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="${id}-board" x2="0" y2="1"><stop stop-color="#233639"/><stop offset="1" stop-color="#142122"/></linearGradient>
      <linearGradient id="${id}-body" x2="0" y2="1"><stop stop-color="#617273"/><stop offset="1" stop-color="#273637"/></linearGradient>
      <linearGradient id="${id}-load" x2="0" y2="1"><stop stop-color="#f3dca9"/><stop offset="1" stop-color="#ad7541"/></linearGradient>
      <pattern id="${id}-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#cef5ef" stroke-opacity=".08"/></pattern>
    </defs>
    <rect width="760" height="465" fill="url(#${id}-board)"/>
    <rect width="760" height="465" fill="url(#${id}-grid)"/>
    <g style="--circuit-case:url(#${id}-body);--circuit-load:url(#${id}-load)">${body}</g>
  </svg>`;
}
