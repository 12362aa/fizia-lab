import { mountChargeBench } from './charge-bench.js';
import { mountOhmBench } from './ohm-bench.js';
import { mountWireBench } from './wire-bench.js';
import { mountConnectionsBench } from './connections-bench.js';
import { mountCellBench } from './cell-bench.js';
import { mountKirchhoffBench } from './kirchhoff-bench.js';

const modes = {
  charge: 'الشحنة والتيار وفرق الجهد',
  ohm: 'أوم وأجهزة القياس',
  wire: 'المقاومة النوعية',
  connections: 'توالي وتوازي',
  battery: 'البطارية والمقاومة الداخلية',
  kirchhoff: 'قانونا كيرتشوف',
};
const benches = {
  charge: mountChargeBench, ohm: mountOhmBench, wire: mountWireBench,
  connections: mountConnectionsBench, battery: mountCellBench, kirchhoff: mountKirchhoffBench,
};

export function mountChapter1Simulation(container, { mode, lesson } = {}) {
  const selected = mode ?? lesson?.simulation?.mode;
  return (Object.hasOwn(benches, selected) ? benches[selected] : mountOhmBench)(container, modes);
}
