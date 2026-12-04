import {
  ammeter, arrow, board, meterDisplay, point, probeLeads, readingNumber, svgText, terminal, wiring, zigzag,
} from './circuit-visuals.js';

const xs = [153, 370, 580];
const subs = ['₁', '₂', '₃'];
const top = 119, bottom = 409;
const voltmeterPorts = [point(579, 80), point(669, 80)];
const upperTap = 287, lowerTap = 357;

function drawBranch(branch, index, assumed, withAmmeter) {
  const x = xs[index];
  const i = branch.currentUpA;
  const installsSource = branch.sourceEmfV !== 0 || branch.internalOhm !== 0;
  const isPositive = branch.sourceEmfV >= 0;
  const upperWidth = isPositive ? 20 : 11;
  const lowerWidth = isPositive ? 11 : 20;
  const source = installsSource ? `
    <rect x="${x - 53}" y="278" width="106" height="91" rx="10" class="circuit-case"/>
    <path class="circuit-wire" d="M${x} ${lowerTap}V341M${x} 325V318M${x} 294V${upperTap}
      M${x - upperWidth} 325H${x + upperWidth}M${x - lowerWidth} 341H${x + lowerWidth}"/>
    ${branch.internalOhm > 0
      ? `<path class="circuit-winding" d="${zigzag(24, 5)}" transform="translate(${x} 306) rotate(-90)"/>`
      : `<path class="circuit-wire" d="M${x} 318V294"/>`}
    ${svgText(x + 32, 330, isPositive ? '+' : '−', 'circuit-annotation')}
    ${svgText(x + 32, 346, isPositive ? '−' : '+', 'circuit-annotation')}
    ${svgText(x, 390, `V<tspan baseline-shift="sub" font-size="13">B${index + 1}</tspan> = ${readingNumber(Math.abs(branch.sourceEmfV))} V`, 'circuit-annotation')}
    ${svgText(x - 35, 280, `r${subs[index]} = ${readingNumber(branch.internalOhm)} Ω`, 'circuit-annotation')}
    ${terminal(point(x, upperTap), '#ffc07e', 5)}${terminal(point(x, lowerTap), '#84bdf5', 5)}
  ` : wiring(`M${x} ${lowerTap}V${upperTap}`, i);
  const load = branch.externalOhm === 0 ? wiring(`M${x} 225V166`, i)
    : `<path class="circuit-wire" d="${zigzag(59)}" transform="translate(${x} 195.5) rotate(-90)"/>
      ${svgText(x + 64, 201, `R${subs[index]} = ${readingNumber(branch.externalOhm)} Ω`, 'circuit-annotation')}`;
  const assumedArrow = `<g class="kirchhoff-assumed" transform="translate(${x - 37} 243) rotate(${assumed > 0 ? 0 : 180})">
      <path d="M0 13V-15M-5 -7L0 -15L5 -7"/>
    </g>`;
  return `${wiring(`M${x} ${bottom}V${lowerTap}`, i)}
    ${source}
    ${withAmmeter
      ? wiring(`M${x} ${upperTap}V268`, i) + wiring(`M${x} 240V225`, i) + ammeter(point(x, 254), -Math.PI / 2, true)
      : wiring(`M${x} ${upperTap}V225`, i)}
    ${load}${wiring(`M${x} 166V${top}`, i)}
    ${assumedArrow}${svgText(x - 62, 249, `I${subs[index]}`, 'circuit-annotation')}
    ${arrow(point(x + 26, 249), -Math.PI / 2, i)}
    ${terminal(point(x, top), '#d0e6df', 5)}${terminal(point(x, bottom), '#d0e6df', 5)}`;
}

export function drawKirchhoff({ solution, references, loop, reverseLoop, voltmeter, voltmeterValue, ammeterIndex }) {
  const { branches } = solution;
  const rail = index => {
    const first = xs[index], next = xs[index + 1];
    const current = branches.slice(0, index + 1).reduce((sum, branch) => sum + branch.currentUpA, 0);
    return wiring(`M${first} ${top}H${next}`, current) + wiring(`M${first} ${bottom}H${next}`, -current);
  };
  const firstX = xs[loop[0]], lastX = xs[loop[1]];
  const center = (firstX + lastX) / 2;
  const lead = voltmeter === 'junction' ? [point(xs[0], top), point(xs[0], bottom)]
    : voltmeter.startsWith('cell') ? [point(xs[Number(voltmeter.at(-1))], upperTap), point(xs[Number(voltmeter.at(-1))], lowerTap)] : null;
  return board('ثلاثة فروع بين عقدتين. الأسهم المتقطعة هي الاتجاهات المفترضة والصفراء هي الاتجاه الحقيقي. إطار أزرق يبين الحلقة المختارة.', `
    <path class="kirchhoff-loop" d="M${firstX - 83} 428V98H${lastX + 82}V428Z"/>
    <path class="kirchhoff-loop-direction" d="M-18 0H18M10 -7L18 0L10 7"
      transform="translate(${center} 98) rotate(${reverseLoop ? 180 : 0})"/>
    ${rail(0)}${rail(1)}
    ${probeLeads(lead, voltmeterPorts)}
    ${branches.map((branch, index) => drawBranch(branch, index, references[index], ammeterIndex === index)).join('')}
    ${svgText(368, 453, 'عقدة المرجع', 'circuit-label')}
    ${svgText(75, 128, 'العقدة', 'circuit-label')}
    ${meterDisplay(537, 21, 'V', voltmeterValue)}
  `, true, 'kirchhoff');
}
