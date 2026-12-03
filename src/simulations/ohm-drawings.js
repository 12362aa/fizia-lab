const terminal = (x, y, color) => `<circle cx="${x}" cy="${y}" r="9" fill="#101718" stroke="${color}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="2.5" fill="#c8d7d7"/>`;
const svgText = (x, y, value, className = '') => `<text x="${x}" y="${y}" class="${className}" text-anchor="middle">${value}</text>`;
const resistor = 'l10 -9 14 18 14 -18 14 18 14 -18 14 18 14 -18 10 9';

export function ohmBenchDrawing({ sourceVoltageV, resistanceOhm, currentA, meterVoltageV, closed, probe, format }) {
  const wires = [
    'M160 249 C224 250 235 238 235 204 Q235 147 303 147',
    'M408 147 C470 147 492 138 575 138',
    'M698 138 C756 158 738 248 686 312',
    'M580 312 C562 366 234 378 98 345 C64 336 65 285 65 249',
  ];
  const leads = {
    load: ['M308 332 C250 185 431 184 575 138', 'M440 332 C519 233 737 222 698 138'],
    source: ['M308 332 C265 306 231 293 160 249', 'M440 332 C365 373 151 321 65 249'],
    switch: ['M308 332 C336 391 529 355 686 312', 'M440 332 C489 309 535 307 580 312'],
    disconnected: [],
  };
  const dialX = 356;
  const dialY = 120;
  const tickAngles = [-60, -40, -20, 0, 20, 40, 60];
  return `<svg class="ohm-bench-svg" viewBox="0 0 760 390" role="img" aria-label="منضدة عليها مصدر جهد وأميتر وفولتميتر ومقاومة ومفتاح. الأميتر في المسار الرئيسي.">
    <defs>
      <linearGradient id="ohm-table" x2="0" y2="1">
        <stop stop-color="#223638"/><stop offset="1" stop-color="#142022"/>
      </linearGradient>
      <linearGradient id="ohm-case" x2="0" y2="1">
        <stop stop-color="#5c6667"/><stop offset=".2" stop-color="#424d4e"/><stop offset="1" stop-color="#222c2d"/>
      </linearGradient>
      <linearGradient id="ohm-glass" x2="0" y2="1">
        <stop stop-color="#fff6da"/><stop offset="1" stop-color="#ddcfa7"/>
      </linearGradient>
      <linearGradient id="ohm-metal" x2="0" y2="1">
        <stop stop-color="#f7d5a1"/><stop offset=".45" stop-color="#c39354"/><stop offset="1" stop-color="#6b482d"/>
      </linearGradient>
      <pattern id="ohm-grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M24 0H0V24" fill="none" stroke="#addad7" stroke-opacity=".08"/>
      </pattern>
      <filter id="ohm-shadow" x="-25%" y="-30%" width="150%" height="175%">
        <feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#000" flood-opacity=".55"/>
      </filter>
    </defs>
    <rect width="760" height="390" rx="20" fill="url(#ohm-table)"/>
    <rect width="760" height="390" rx="20" fill="url(#ohm-grid)"/>
    <g class="ohm-probe-leads" aria-hidden="true">
      ${leads[probe].map((d, index) => `<path d="${d}" stroke="${index ? '#78acd1' : '#fcb375'}"/>`).join('')}
    </g>
    <g class="ohm-cable" aria-hidden="true">
      ${wires.map((d, index) => `<path d="${d}" stroke="#101516" stroke-width="13" transform="translate(0 3)"/><path d="${d}" stroke="${index === 3 ? '#9caeb0' : '#df795f'}" stroke-width="7"/>`).join('')}
    </g>
    <g class="ohm-current ohm-cable" aria-hidden="true">${wires.map(d => `<path d="${d}" stroke="#fbe681" stroke-width="4"/>`).join('')}</g>
    <g filter="url(#ohm-shadow)">
      <rect x="27" y="63" width="166" height="211" rx="14" class="ohm-instrument-case"/>
      <rect x="40" y="103" width="140" height="59" rx="6" class="ohm-display"/>
      ${svgText(110, 93, 'مصدر جهد مستمر')}
      ${svgText(110, 140, `${format(sourceVoltageV)} V`, 'ohm-digital')}
      <circle cx="112" cy="192" r="22" fill="#11191a" stroke="#839394" stroke-width="3"/>
      <path d="M112 191v-14" stroke="#c7d6d5" stroke-width="3" transform="rotate(${sourceVoltageV * 20 - 120} 112 192)"/>
      ${svgText(65, 229, '−')}${svgText(160, 229, '+')}
      ${terminal(65, 249, '#a9babf')}${terminal(160, 249, '#f58d73')}
    </g>
    <g filter="url(#ohm-shadow)">
      <rect x="262" y="31" width="186" height="140" rx="14" class="ohm-instrument-case"/>
      <rect x="275" y="43" width="160" height="86" rx="8" fill="url(#ohm-glass)" stroke="#100f0e" stroke-width="3"/>
      <g class="ohm-meter-ticks">${tickAngles.map((angle, index) => {
        const radians = angle * Math.PI / 180;
        return `<path d="M${dialX} 69V77" transform="rotate(${angle} ${dialX} ${dialY})"/>${svgText(dialX + 64 * Math.sin(radians), dialY - 64 * Math.cos(radians) + 4, format(index * 0.5))}`;
      }).join('')}</g>
      <line x1="${dialX}" y1="${dialY}" x2="${dialX}" y2="76" class="ohm-needle" transform="rotate(${-60 + currentA * 40} ${dialX} ${dialY})"/>
      <circle cx="${dialX}" cy="${dialY}" r="4" fill="#782b22"/>
      ${svgText(355, 101, 'A', 'ohm-dial-unit')}
      ${svgText(355, 152, 'أميتر')}${terminal(303, 147, '#f58d73')}${terminal(408, 147, '#a9babf')}
    </g>
    <g filter="url(#ohm-shadow)">
      <rect x="549" y="47" width="181" height="120" rx="14" class="ohm-instrument-case"/>
      ${svgText(639, 74, 'مقاومة أومية')}
      <rect x="570" y="84" width="140" height="36" rx="8" class="ohm-display"/>
      <path d="M585 102h5${resistor}h5" fill="none" stroke="url(#ohm-metal)" stroke-width="4"/>
      ${terminal(575, 138, '#f58d73')}${terminal(698, 138, '#a9babf')}
      ${svgText(639, 147, `${format(resistanceOhm)} Ω`)}
    </g>
    <g filter="url(#ohm-shadow)">
      <rect x="261" y="219" width="227" height="135" rx="14" class="ohm-instrument-case"/>
      ${svgText(375, 247, 'فولتميتر')}
      <rect x="280" y="257" width="190" height="48" rx="6" class="ohm-display"/>
      ${svgText(375, 290, meterVoltageV === null ? '—' : `${format(meterVoltageV)} V`, 'ohm-digital')}
      ${terminal(308, 332, '#fcb375')}${terminal(440, 332, '#78acd1')}
    </g>
    <g data-ohm-hotspot="switch" filter="url(#ohm-shadow)">
      <rect x="558" y="269" width="155" height="70" rx="12" class="ohm-instrument-case"/>
      ${svgText(636, 333, 'مفتاح الدائرة')}
      <path d="M686 312L${closed ? '580 312' : '609 276'}" stroke="#d7b27c" stroke-width="8" stroke-linecap="round"/>
      ${terminal(580, 312, '#a9babf')}${terminal(686, 312, '#f58d73')}
    </g>
    <g class="ohm-current ohm-direction" fill="#fbe681">
      <path d="M493 132l14 8-14 8z"/><path d="M196 347l-15 7 15 9z"/>
    </g>
  </svg>`;
}

export function ohmCircuitDrawing({ resistanceOhm, closed, probe, format }) {
  const taps = {
    load: [266, 454, 100, 187],
    source: [229, 286, 250, 310],
    switch: [426, 564, 250, 310],
  };
  let voltmeter = '';
  if (taps[probe]) {
    const [left, right, fromY, toY] = taps[probe];
    const x = (left + right) / 2;
    voltmeter = `<path class="ohm-diagram-branch" d="M${left} ${fromY}V${toY}H${x - 19}M${x + 19} ${toY}H${right}V${fromY}"/>
      <circle cx="${x}" cy="${toY}" r="19"/>${svgText(x, toY + 7, 'V')}`;
  }
  return `<svg class="ohm-schematic" viewBox="0 0 660 346" role="img" aria-label="مخطط برموز الدائرة يوضّح توصيل الأميتر على التوالي والفولتميتر على التوازي مع العنصر المختار.">
    <g class="ohm-diagram-wire">
      <path d="M240 250H64V100H140M188 100H308${resistor}H606V250H542M448 250H273M248 225V275M265 235V265M248 250H240M265 250H273M448 250L${closed ? '542 250' : '522 217'}"/>
      <circle cx="164" cy="100" r="24"/><circle cx="448" cy="250" r="4"/><circle cx="542" cy="250" r="4"/>
      ${voltmeter}
    </g>
    <g class="ohm-current ohm-direction" fill="currentColor">
      <path d="M103 92l15 8-15 8zM512 92l15 8-15 8zM598 167l8 15 8-15zM192 242l-15 8 15 8z"/>
    </g>
    ${svgText(164, 107, 'A')}${svgText(360, 72, `R = ${format(resistanceOhm)} Ω`)}
    ${svgText(233, 224, '+')}${svgText(282, 224, '−')}${svgText(100, 80, 'I')}
  </svg>`;
}

export function measurementGraph(points, current, format) {
  const observed = Math.max(0, current?.currentA ?? 0, points.at(-1)?.currentA ?? 0);
  const maximumI = Math.max(0.5, Math.ceil(observed * 2) / 2);
  const left = 52, right = 313, top = 32, bottom = 172;
  const x = currentA => left + (right - left) * currentA / maximumI;
  const y = voltageV => bottom - (bottom - top) * voltageV / 12;
  const tickVoltages = [0, 3, 6, 9, 12];
  const tickCurrents = [0, maximumI / 2, maximumI];
  return `<svg viewBox="0 0 344 220" role="img" aria-label="فرق الجهد بالفولت رأسيًا والتيار بالأمبير أفقيًا. القراءات الرقمية في الجدول.">
    <g class="ohm-graph-grid">
      ${tickVoltages.map(voltage => `<path d="M${left} ${y(voltage)}H${right}"/>`).join('')}
      ${tickCurrents.map(currentA => `<path d="M${x(currentA)} ${top}V${bottom}"/>`).join('')}
    </g>
    <path class="ohm-graph-axis" d="M${left} ${top}V${bottom}H${right}"/>
    ${tickVoltages.map(voltage => svgText(33, y(voltage) + 4, format(voltage))).join('')}
    ${tickCurrents.map(currentA => svgText(x(currentA), 192, format(currentA))).join('')}
    ${svgText(25, 16, 'V (V)')}${svgText(292, 212, 'I (A)')}
    ${points.length > 1 ? `<polyline class="ohm-graph-line" points="${points.map(point => `${x(point.currentA)},${y(point.voltageV)}`).join(' ')}"/>` : ''}
    ${points.map(point => `<circle class="ohm-graph-point" cx="${x(point.currentA)}" cy="${y(point.voltageV)}" r="4"/>`).join('')}
    ${current ? `<circle class="ohm-graph-live" cx="${x(current.currentA)}" cy="${y(current.voltageV)}" r="7"/>` : ''}
  </svg>`;
}
