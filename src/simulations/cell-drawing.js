import {
  ammeter, arrow, board, closedSwitch, meterDisplay, point, probeLeads, readingNumber, svgText, terminal, wiring, zigzag,
} from './circuit-visuals.js';

const positive = point(297, 316);
const negative = point(96, 316);
const switchLeft = point(436, 316);
const switchRight = point(497, 316);
const loadRight = point(475, 170);
const loadLeft = point(335, 170);
const voltmeterPorts = [point(538, 96), point(628, 96)];

export function drawCell({ emfV, loadOhm, internalOhm, result, closed, schematic, probe, meterVoltage }) {
  const current = result.currentA;
  const taps = { terminals: [positive, negative], load: [loadRight, loadLeft], switch: [switchLeft, switchRight] };
  const load = schematic
    ? `<path class="circuit-wire" d="${zigzag(140)}" transform="translate(405 170)"/>`
    : `<rect x="335" y="153" width="140" height="34" rx="12" class="circuit-resistor"/>
       ${svgText(405, 176, 'مقاومة الحمل', 'circuit-resistor-name')}`;
  return board('عمود تظهر مقاومته الداخلية في المقطع ومتصل بمقاومة حمل ومفتاح وأميتر. يتغير موضع وصلات الفولتميتر مع القياس.', `
    ${wiring('M297 316H436', current)}
    ${wiring('M497 316H676V170H582', current)}
    ${wiring('M554 170H475', current)}
    ${wiring('M335 170H96V316', current)}
    ${ammeter(point(568, 170), Math.PI, schematic)}
    ${arrow(point(645, 170), Math.PI, current)}
    ${arrow(point(96, 248), Math.PI / 2, current)}
    ${probeLeads(taps[probe], voltmeterPorts)}
    ${closedSwitch(switchLeft, switchRight, closed, -current)}
    <g data-cell-probe="load">
      <rect x="325" y="143" width="160" height="56" rx="12" class="circuit-load-hit"/>
      ${load}
      ${terminal(loadLeft, '#dbbe87', 5)}${terminal(loadRight, '#dbbe87', 5)}
      ${svgText(405, 137, `R′ = ${readingNumber(loadOhm)} Ω`, 'circuit-annotation')}
    </g>
    <g data-cell-probe="terminals">
      <rect x="70" y="303" width="251" height="113" rx="16" class="${schematic ? 'cell-model-box' : 'circuit-case'}"/>
      <path class="circuit-wire" d="M96 316V360H147M176 360H196M270 360H297V316"/>
      <path class="circuit-wire" d="M147 350V370M176 341V379"/>
      <path class="circuit-winding" d="${zigzag(74)}" transform="translate(233 360)"/>
      ${terminal(positive, '#ffae83')}${terminal(negative)}
      ${svgText(297, 340, '+', 'circuit-label')}${svgText(96, 340, '−', 'circuit-label')}
      ${svgText(153, 400, `V<tspan baseline-shift="sub" font-size="11">B</tspan> = ${readingNumber(emfV)} V`, 'circuit-annotation')}
      ${svgText(258, 400, `r = ${readingNumber(internalOhm)} Ω`, 'circuit-annotation')}
      ${svgText(195, 442, 'داخل العمود', 'circuit-label')}
    </g>
    ${meterDisplay(496, 37, 'V', meterVoltage)}
    ${svgText(585, 26, 'فولتميتر', 'circuit-label')}
  `, schematic, 'loaded-cell');
}

export function drawCellChart(samples, live, emfV) {
  const peakCurrent = Math.max(live?.currentA ?? 0, samples.at(-1)?.currentA ?? 0);
  const order = 10 ** Math.floor(Math.log10(Math.max(0.5, peakCurrent)));
  const maxI = Math.max(0.5, Math.ceil(peakCurrent / order) * order);
  const maxV = Math.max(0.2, emfV);
  const left = 52, right = 307, top = 30, bottom = 162;
  const x = current => left + current * (right - left) / maxI;
  const y = voltage => bottom - voltage * (bottom - top) / maxV;
  return `<svg viewBox="0 0 336 207" role="img" aria-label="منحنى جهد القطبين بالفولت مقابل التيار بالأمبير. تظهر القراءات في الجدول.">
    <g class="ohm-graph-grid">
      <path d="M${left} ${top}H${right}M${left} ${y(maxV / 2)}H${right}M${x(maxI / 2)} ${top}V${bottom}M${right} ${top}V${bottom}"/>
    </g>
    <path class="ohm-graph-axis" d="M${left} ${top}V${bottom}H${right}"/>
    ${[0, maxI / 2, maxI].map(value => svgText(x(value), 181, readingNumber(value))).join('')}
    ${[0, maxV / 2, maxV].map(value => svgText(28, y(value) + 4, readingNumber(value))).join('')}
    ${svgText(32, 16, 'V (V)')}${svgText(296, 199, 'I (A)')}
    ${samples.length > 1 ? `<polyline class="ohm-graph-line"
      points="${samples.map(sample => `${x(sample.currentA)},${y(sample.terminalV)}`).join(' ')}"/>` : ''}
    ${samples.map(sample => `<circle class="ohm-graph-point" cx="${x(sample.currentA)}" cy="${y(sample.terminalV)}" r="4"/>`).join('')}
    ${live ? `<circle class="ohm-graph-live" cx="${x(live.currentA)}" cy="${y(live.terminalV)}" r="7"/>` : ''}
  </svg>`;
}
