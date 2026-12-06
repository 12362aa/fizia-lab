import { mountStraightWireBench } from './straight-wire-bench.js';
import { mountCoilBench } from './coil-bench.js';
import { mountMagneticForceBench } from './magnetic-force-bench.js';
import { mountMeterBench } from './meter-bench.js';
import { mountTorqueBench } from './torque-bench.js';
import { mountOerstedSupplement } from './oersted-supplement.js';
import { mountMeterComparisonSupplement } from './meter-comparison-supplement.js';

function supplemented(container, primary, supplement) {
  const cleanupPrimary = primary();
  const extra = document.createElement('div');
  container.append(extra);
  const cleanupSupplement = supplement(extra);
  return () => { cleanupSupplement?.(); cleanupPrimary?.(); extra.remove(); };
}

const modes = {
  straight: 'المجال حول سلك', circular: 'مركز الملف الدائري', solenoid: 'داخل الملف اللولبي',
  force: 'قوة المجال على سلك', parallel: 'سلكان متوازيان', torque: 'عزم الملف',
  galvanometer: 'الجلفانومتر', ammeter: 'تحويل الأميتر', voltmeter: 'تحويل الفولتميتر', ohmmeter: 'الأوميتر',
};

export function mountChapter2Simulation(container, options = {}) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  const selected = options.mode ?? options.lesson?.simulation?.mode ?? options.simulation?.mode ?? 'straight';
  const mode = Object.hasOwn(modes, selected) ? selected : 'straight';
  const isOverview = Array.isArray(options.lesson?.lessons)
    && !options.lesson.lessons.some(entry => entry.title === options.lesson.title);
  if (mode === 'straight') return isOverview
    ? mountStraightWireBench(container, modes)
    : supplemented(container, () => mountStraightWireBench(container, modes), mountOerstedSupplement);
  if (mode === 'circular' || mode === 'solenoid') return mountCoilBench(container, modes, mode);
  if (mode === 'torque') return mountTorqueBench(container, modes);
  if (mode === 'force' || mode === 'parallel') return mountMagneticForceBench(container, modes, mode);
  if (mode === 'ohmmeter' && !isOverview) return supplemented(container, () => mountMeterBench(container, modes, mode), mountMeterComparisonSupplement);
  return mountMeterBench(container, modes, mode);
}
