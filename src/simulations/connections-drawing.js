import {
  ammeter, arrow, board, closedSwitch, line, meterDisplay, point, position,
  probeLeads, readingNumber, svgText, terminal, wiring, zigzag,
} from './circuit-visuals.js';

const sub = ['₁', '₂', '₃', '₄', '₅'];
const sourcePositive = point(145, 244);
const sourceNegative = point(76, 302);
const rightSwitch = point(563, 420);
const leftSwitch = point(503, 420);
const rheostatPorts = [point(398, 420), point(216, 420)];
const voltmeterPorts = [point(568, 105), point(658, 105)];

function layout(topology) {
  const inlet = point(216, 244);
  const outlet = point(690, 244);
  switch (topology) {
    case 'series': {
      const first = point(374, 244);
      const second = point(532, 244);
      return { inlet, outlet, branchPaths: [[inlet, first], [first, second], [second, outlet]] };
    }
    case 'parallel':
      return {
        inlet, outlet, branchPaths: [155, 244, 333].map(y => [point(inlet.x, y), point(outlet.x, y)]),
        buses: [
          [line(inlet, point(inlet.x, 155)), 0], [line(inlet, point(inlet.x, 333)), 2],
          [line(point(outlet.x, 155), outlet), 0], [line(point(outlet.x, 333), outlet), 2],
        ],
        junctions: [inlet, outlet],
      };
    case 'mixed': {
      const join = point(515, 244);
      return {
        inlet, outlet, branchPaths: [[point(inlet.x, 164), point(join.x, 164)], [point(inlet.x, 314), point(join.x, 314)], [join, outlet]],
        buses: [
          [line(inlet, point(inlet.x, 164)), 0], [line(inlet, point(inlet.x, 314)), 1],
          [line(point(join.x, 164), join), 0], [line(point(join.x, 314), join), 1],
        ],
        junctions: [inlet, join],
      };
    }
    case 'bridge': {
      const upper = point(455, 145);
      const lower = point(455, 343);
      return { inlet, outlet, branchPaths: [[inlet, upper], [upper, outlet], [inlet, lower], [lower, outlet], [upper, lower]],
        junctions: [inlet, upper, lower, outlet] };
    }
  }
}

function branch([from, to], reading, resistance, index, ammeterHere, schematic, selected) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const meter = position(from, length * 0.2, angle);
  const center = position(from, length * 0.58, angle);
  const width = 76;
  const contacts = [position(center, -width / 2, angle), position(center, width / 2, angle)];
  const arrowPoint = position(from, length - 18, angle);
  const leadA = ammeterHere
    ? wiring(line(from, position(meter, -14, angle)), reading.currentA)
      + wiring(line(position(meter, 14, angle), contacts[0]), reading.currentA)
      + ammeter(meter, angle, schematic)
    : wiring(line(from, contacts[0]), reading.currentA);
  const leadB = wiring(line(contacts[1], to), reading.currentA);
  const degrees = angle * 180 / Math.PI;
  const label = schematic ? `R${sub[index]} · ${readingNumber(resistance)} Ω` : `R${sub[index]}`;
  const piece = reading.connected
    ? schematic
      ? `<path d="${zigzag(width)}" class="circuit-wire"/>`
      : `<rect x="-36" y="-14" width="72" height="28" rx="11" class="circuit-resistor"/>`
    : '<path d="M-38 0H-12M13 0H38" class="circuit-wire"/><path d="M13 0L-16 -16" class="circuit-lever"/>';
  return {
    contacts,
    annotation: schematic || !reading.connected
      ? index === 4
        ? svgText(center.x + 59, center.y + 6, label, 'circuit-annotation')
        : svgText(center.x, center.y - 24, label, 'circuit-annotation')
      : '',
    markup: `${leadA}${leadB}${arrow(arrowPoint, angle, reading.currentA)}
      <g data-circuit-load="${index}" class="circuit-load${selected ? ' is-selected' : ''}"
        transform="translate(${center.x} ${center.y}) rotate(${degrees})">
        <rect x="-43" y="-22" width="86" height="44" rx="12" class="circuit-load-hit"/>
        ${piece}${!schematic && reading.connected ? svgText(0, 5, label, 'circuit-resistor-name') : ''}
        ${terminal(point(-38, 0), '#dbbe87', 4)}${terminal(point(38, 0), '#dbbe87', 4)}
      </g>`,
  };
}

function source(voltage, schematic) {
  if (schematic) {
    return `<path class="circuit-wire" d="M145 244H76V256M76 280V302M49 256H103M59 280H93"/>
      ${svgText(107, 236, '+', 'circuit-annotation')}${svgText(105, 297, '−', 'circuit-annotation')}
      ${svgText(54, 232, `${readingNumber(voltage)} V`, 'circuit-annotation')}`;
  }
  return `<rect x="23" y="181" width="122" height="130" rx="13" class="circuit-case"/>
    ${svgText(82, 203, 'مصدر جهد', 'circuit-label')}
    <rect x="35" y="214" width="92" height="32" rx="5" class="circuit-glass"/>
    ${svgText(81, 236, `${readingNumber(voltage)} V`, 'circuit-digits circuit-source-digits')}
    ${svgText(128, 264, '+', 'circuit-label')}${svgText(76, 282, '−', 'circuit-label')}
    ${terminal(sourcePositive, '#ffae83')}${terminal(sourceNegative, '#a9c1bf')}`;
}

function rheostat(resistance, currentA, schematic) {
  const thumb = 226 + (resistance / 30) * 160;
  return `<g data-circuit-slide="rheostat">
    <rect x="198" y="380" width="218" height="71" rx="13" class="circuit-rheostat-base"/>
    ${svgText(schematic ? 270 : 307, 397, 'ريوستات', 'circuit-label')}
    ${schematic ? svgText(351, 397, `${readingNumber(resistance)} Ω`, 'circuit-annotation') : ''}
    <path class="circuit-rheostat-lead" d="M216 420H226M398 420V437H${thumb}V420"/>
    <path class="circuit-winding" d="${zigzag(160, 6)}" transform="translate(306 420)"/>
    <path class="circuit-rheostat-track" d="M226 420H${thumb}"/>
    <path class="circuit-rheostat-contact" d="M${thumb} 412V434"/>
    <rect x="${thumb - 9}" y="427" width="18" height="11" rx="4" class="circuit-slider-knob"/>
    ${terminal(rheostatPorts[0])}${terminal(rheostatPorts[1])}
    ${arrow(point(206, 420), Math.PI, currentA)}
  </g>`;
}

export function drawConnections({ topology, resistances, result, voltage, rheostatOhm, closed, ammeterTarget, voltmeterTarget, schematic }) {
  const { inlet, outlet, branchPaths, junctions = [], buses = [] } = layout(topology);
  const { totalA } = result;
  const branches = branchPaths.map((path, index) => branch(path, result.readings[index], resistances[index], index,
    ammeterTarget === String(index), schematic, voltmeterTarget === String(index)));
  const ammeterX = (sourcePositive.x + inlet.x) / 2;
  const incoming = ammeterTarget === 'total'
    ? wiring(line(sourcePositive, point(ammeterX - 14, 244)), totalA)
      + wiring(line(point(ammeterX + 14, 244), inlet), totalA) + ammeter(point(ammeterX, 244), 0, schematic)
    : wiring(line(sourcePositive, inlet), totalA);
  const taps = {
    network: [inlet, outlet], source: [sourcePositive, sourceNegative], rheostat: rheostatPorts,
  };
  const probe = taps[voltmeterTarget] ?? branches[Number(voltmeterTarget)]?.contacts;
  const values = { network: result.networkVoltageV, source: voltage, rheostat: result.rheostatVoltageV };
  const meterVoltage = values[voltmeterTarget] ?? result.readings[Number(voltmeterTarget)]?.voltageV ?? null;
  const cable = wiring(`M${outlet.x} ${outlet.y}H712V420H563`, totalA)
    + wiring(line(leftSwitch, rheostatPorts[0]), totalA)
    + wiring('M216 420H76V302', totalA);
  return board('دائرة بمفتاح وريوستات ومقاومات. الأسهم تتبع اتجاه التيار التقليدي عند مرور التيار.', `
    ${cable}${incoming}${buses.map(([d, index]) => wiring(d, result.readings[index].currentA)).join('')}
    ${probeLeads(probe, voltmeterPorts)}
    ${branches.map(item => item.markup).join('')}${junctions.map(at => terminal(at, '#d7efe8', 4)).join('')}
    ${source(voltage, schematic)}${rheostat(rheostatOhm, totalA, schematic)}
    ${closedSwitch(leftSwitch, rightSwitch, closed, totalA)}
    ${branches.map(item => item.annotation).join('')}
    ${meterDisplay(526, 46, 'V', meterVoltage)}
    ${svgText(614, 35, 'فولتميتر', 'circuit-label')}
  `, schematic, 'connections');
}
