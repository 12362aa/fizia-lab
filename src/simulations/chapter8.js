import { mountElectronicsBench } from './electronics-bench.js';
export function mountChapter8Simulation(container, options = {}) {
  return mountElectronicsBench(container, options.mode || options.lesson?.simulation?.mode || 'intrinsic');
}
