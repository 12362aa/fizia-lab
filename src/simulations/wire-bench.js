import { measureRoundWire } from '../physics/chapter1.js';
import { bindLabMotion, circuitRange, circuitToolbar, renderRangeReadings } from './circuit-controls.js';
import { arrow, board, point, readingNumber as num, svgText, wiring } from './circuit-visuals.js';

const names = ['الأول', 'الثاني'];
const examples = {
  ratio: { rho: 1.79, voltage: 1, specimens: [[5, 1], [10, .25]] },
  equal: { rho: 1.79, voltage: 1, specimens: [[5, 1], [5, 1]] },
  copper: { rho: 1.79, voltage: 3, specimens: [[30, 2], [60, .5]] },
};

function drawSpecimens(rows, voltage) {
  const scale = 425 / Math.max(...rows.map(row => row.lengthM));
  const diameterScale = 65 / Math.max(...rows.map(row => row.diameterMm));
  const sample = rows.map((row, index) => {
    const y = index === 0 ? 154 : 328;
    const left = 110;
    const right = left + row.lengthM * scale;
    const radius = row.diameterMm * diameterScale / 2;
    return `<g class="wire-sample" data-wire-sample="${index}">
      <path d="M${left - 20} ${y}H${right + 10}" class="wire-rail"/>
      <rect x="${left}" y="${y - radius}" width="${right - left}" height="${2 * radius}" class="wire-cylinder"/>
      <ellipse cx="${left}" cy="${y}" rx="8" ry="${radius}" class="wire-cylinder-end"/>
      <ellipse cx="${right}" cy="${y}" rx="8" ry="${radius}" class="wire-cylinder-end"/>
      ${wiring(`M${left} ${y}H${right}`, row.currentA)}
      ${arrow(point(Math.min(right - 4, (left + right) / 2), y), 0, row.currentA && right - left > 35 ? row.currentA : 0)}
      ${svgText(305, y - 51, `ℓ = ${num(row.lengthM)} m`, 'circuit-annotation')}
      ${svgText(68, y + 5, names[index], 'circuit-label')}
      <circle cx="650" cy="${y}" r="${radius}" class="wire-cross-section"/>
      <path d="M${650 - radius} ${y}h${2 * radius}" class="wire-diameter"/>
      ${svgText(650, y + 58, `${num(row.diameterMm)} mm`, 'circuit-annotation')}
    </g>`;
  }).join('');
  return board('سلكان دائريا المقطع متصلان بجهد واحد. يظهر فرق الطول والسمك وقطاعا السلكين مكبرين.', `
    <path d="M35 240H725" class="wire-divider"/>
    ${svgText(650, 59, 'المقطع المكبّر','circuit-label')}
    ${svgText(306, 398, `V = ${num(voltage)} V`, 'circuit-annotation')}
    ${sample}
  `, false, 'wire-bench');
}

export function mountWireBench(container, modes) {
  const controller = new AbortController();
  const { signal } = controller;
  container.innerHTML = `<div class="circuit-lab wire-lab">
    ${circuitToolbar(modes, 'wire')}
    <p class="circuit-intro">غيّر طول السلكين ومساحة مقطعهما. استخدم نفس المادة والجهد وشوف أيهما يمرر تيارًا أكبر.</p>
    <div class="circuit-selectors">
      <label class="circuit-field">المقارنة
        <select id="wire-preset"><option value="">ضبط يدوي</option><option value="ratio">ضعف الطول ونصف القطر · ص ٢٤</option>
          <option value="equal">سلكان متساويان</option><option value="copper">تمرين سلك النحاس · ص ٢٤</option></select>
      </label>
      ${circuitRange('wire-voltage', 'فرق الجهد على كل سلك <bdi>V</bdi>', 'V', 0, 3, 0.1, 1)}
    </div>
    <div class="circuit-console">
      <div class="circuit-view-options"><button type="button" class="small-button" id="wire-power" aria-pressed="true">جهد القياس موصّل</button></div>
      <div class="circuit-stage" dir="ltr"></div>
    </div>
    ${circuitRange('wire-rho', 'المقاومة النوعية المشتركة <bdi>ρₑ</bdi>', '×10⁻⁸ Ω·m', 1, 100, 0.01, 1.79)}
    <div class="wire-configs">${names.map((name, index) => `
      <fieldset><legend>السلك ${name}</legend>
        ${circuitRange(`wire-length-${index}`, 'الطول <bdi>ℓ</bdi>', 'm', 1, 60, 0.5, 5)}
        ${circuitRange(`wire-area-${index}`, 'مساحة المقطع <bdi>A</bdi>', 'mm²', 0.05, 5, 0.05, 1)}
      </fieldset>`).join('')}</div>
    <div class="circuit-readings">
      <div><span>نسبة مقاومتي السلكين <bdi>R₂/R₁</bdi></span><strong dir="ltr" data-wire="ratio"></strong></div>
      <div><span>التوصيلية المشتركة <bdi>σ</bdi></span><strong dir="ltr" data-wire="conductivity"></strong></div>
    </div>
    <div class="wire-resistance-bars" aria-label="مقارنة مقاومتي السلكين"></div>
    <table class="circuit-table wire-table">
      <caption>قياسات السلكين</caption>
      <thead><tr><th scope="col">السلك</th><th scope="col"><bdi>A (m²)</bdi></th><th scope="col"><bdi>R (Ω)</bdi></th><th scope="col"><bdi>I (A)</bdi></th></tr></thead>
      <tbody></tbody>
    </table>
    <p class="circuit-insight">عند ثبوت المادة والحرارة <bdi>R = ρₑℓ/A</bdi>. جرّب ضعف الطول وربع المساحة، وقارن النسبة بالمسألة في الكتاب.</p>
    <p class="lab-footnote">المقطعان مكبّران على مقياس رسم مشترك. يثبت النموذج درجة الحرارة وسرعة الحركة توضيحية.</p>
  </div>`;
  const lab = container.firstElementChild;
  const find = selector => lab.querySelector(selector);
  const preset = find('#wire-preset');
  const voltage = find('#wire-voltage');
  const rho = find('#wire-rho');
  const power = find('#wire-power');
  const specimens = names.map((_, i) => [find(`#wire-length-${i}`), find(`#wire-area-${i}`)]);
  const resetMotion = bindLabMotion(lab, signal);
  let connected = true;

  function choose(key) {
    const values = examples[key];
    rho.value = String(values.rho);
    voltage.value = String(values.voltage);
    specimens.forEach(([length, area], index) => {
      length.value = String(values.specimens[index][0]);
      area.value = String(values.specimens[index][1]);
    });
    connected = true;
    render();
  }

  function render() {
    const voltageV = connected ? voltage.valueAsNumber : 0;
    const resistivityOhmM = rho.valueAsNumber * 1e-8;
    const wires = specimens.map(([length, area]) => {
      const args = { lengthM: length.valueAsNumber, areaMm2: area.valueAsNumber, resistivityOhmM, voltageV };
      return { ...args, ...measureRoundWire(args) };
    });
    power.textContent = connected ? 'جهد القياس موصّل' : 'جهد القياس مفصول';
    power.setAttribute('aria-pressed', String(connected));
    find('.circuit-stage').innerHTML = drawSpecimens(wires, voltageV);
    renderRangeReadings(lab);
    find('[data-wire="ratio"]').textContent = num(wires[1].resistanceOhm / wires[0].resistanceOhm);
    const [coefficient, exponent] = wires[0].conductivity.toExponential(3).split('e');
    find('[data-wire="conductivity"]').innerHTML = `${coefficient} × 10<sup>${Number(exponent)}</sup> Ω⁻¹·m⁻¹`;
    const highest = Math.max(...wires.map(row => row.resistanceOhm));
    find('.wire-resistance-bars').innerHTML = wires.map((row, index) => `<div><span>السلك ${names[index]}</span>
      <div class="wire-bar-track" aria-hidden="true"><i style="--wire-bar:${100 * row.resistanceOhm / highest}%"></i></div></div>`).join('');
    find('.wire-table tbody').innerHTML = wires.map((row, index) => `<tr><th scope="row">${names[index]}</th>
      <td dir="ltr">${num(row.areaMm2)} × 10<sup>−6</sup></td>
      <td dir="ltr" data-wire-r="${index}">${Number(row.resistanceOhm.toPrecision(5))}</td>
      <td dir="ltr" data-wire-i="${index}">${num(row.currentA)}</td></tr>`).join('');
  }

  lab.addEventListener('input', event => {
    if (event.target.type === 'range') { preset.value = ''; render(); }
  }, { signal });
  preset.addEventListener('change', () => { if (preset.value) choose(preset.value); }, { signal });
  power.addEventListener('click', () => { connected = !connected; render(); }, { signal });
  lab.addEventListener('click', event => {
    if (event.target.closest('[data-board-action="reset"]')) {
      preset.value = '';
      resetMotion();
      choose('equal');
    }
  }, { signal });
  choose('equal');
  return () => controller.abort();
}
