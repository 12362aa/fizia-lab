import { mountStraightWireBench } from './straight-wire-bench.js';
import { mountCoilBench } from './coil-bench.js';
import { mountMagneticForceBench } from './magnetic-force-bench.js';
import { mountMeterBench } from './meter-bench.js';

const modes = {
  straight: 'المجال حول سلك', circular: 'مركز الملف الدائري', solenoid: 'داخل الملف اللولبي',
  force: 'قوة المجال على سلك', parallel: 'سلكان متوازيان', torque: 'عزم الملف',
  galvanometer: 'الجلفانومتر', ammeter: 'تحويل الأميتر', voltmeter: 'تحويل الفولتميتر', ohmmeter: 'الأوميتر',
};

export function mountChapter2Simulation(container, options = {}) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  const selected = options.mode ?? options.lesson?.simulation?.mode ?? options.simulation?.mode ?? 'straight';
  const mode = Object.hasOwn(modes, selected) ? selected : 'straight';
  if (mode === 'straight') return mountStraightWireBench(container, modes);
  if (mode === 'circular' || mode === 'solenoid') return mountCoilBench(container, modes, mode);
  if (mode === 'force' || mode === 'parallel' || mode === 'torque') return mountMagneticForceBench(container, modes, mode);
  return mountMeterBench(container, modes, mode);
}
