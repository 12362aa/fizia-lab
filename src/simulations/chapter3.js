import { mountFaradayBench } from './faraday-bench.js';
import { mountInductionBench } from './induction-bench.js';
import { mountEddyBench } from './eddy-bench.js';
import { mountRodBench } from './rod-bench.js';
import { mountGeneratorBench } from './generator-bench.js';
import { mountRmsBench } from './rms-bench.js';
import { mountTransformerBench } from './transformer-bench.js';
import { mountMotorBench } from './motor-bench.js';

const modes = [
  ['faraday', 'تجربة فاراداي'], ['lenz', 'قاعدة لنز'], ['mutual', 'الحث المتبادل'],
  ['self', 'الحث الذاتي'], ['eddy', 'التيارات الدوامية'], ['rod', 'القضيب المتحرك'],
  ['generator', 'المولد'], ['rms', 'القيمة الفعالة'], ['transformer', 'المحول والكفاءة'], ['motor', 'المحرك المستمر'],
];
const benches = {
  faraday: mountFaradayBench, lenz: mountFaradayBench,
  mutual: mountInductionBench, self: mountInductionBench,
  eddy: mountEddyBench, rod: mountRodBench, generator: mountGeneratorBench,
  rms: mountRmsBench, transformer: mountTransformerBench, motor: mountMotorBench,
};

/** Routes each lesson to its apparatus; all calculations live in physics modules. */
export function mountChapter3Simulation(container, options = {}) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  const requested = options.mode || options.lesson?.simulation?.mode || 'faraday';
  const mode = Object.hasOwn(benches, requested) ? requested : 'faraday';
  const dispose = benches[mode](container, {...options, mode});
  if (!container.querySelector('#c3-mode')) {
    container.insertAdjacentHTML('afterbegin', `<div dir="rtl" style="padding:12px;display:grid;gap:6px;max-width:100%"><label for="c3-mode">تجربة الفصل</label><select id="c3-mode" style="font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;min-height:44px;max-width:100%;padding:8px 12px">${modes.map(([id,title])=>`<option value="${id}"${id===mode?' selected':''}>${title}</option>`).join('')}</select></div>`);
  }
  return dispose;
}
