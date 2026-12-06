import { mountACWaveBench } from './ac-wave-bench.js';
import { mountThermalAmmeterBench } from './thermal-ammeter-bench.js';
import { mountACCircuitBench } from './ac-circuit-bench.js';
import { mountACNetworkBench } from './ac-network-bench.js';
import { mountLCBench } from './lc-bench.js';

const modes=[
 ['wave','الموجة والتردد'],['thermal','الفعالة والأميتر الحراري'],['resistor','مقاومة أومية'],
 ['inductor','ملف مثالي'],['coils','توصيل ملفات'],['capacitor','مكثف على المتردد'],
 ['capacitors','توصيل مكثفات'],['rl','دائرة RL'],['rc','دائرة RC'],['rlc','دائرة RLC'],
 ['power','القدرة المستهلكة'],['lc','الدائرة المهتزة LC'],['resonance','الرنين والتوليف'],
];
let serial=0;

/** Each lesson mounts its apparatus and returns its own complete cleanup. */
export function mountChapter4Simulation(container,options={}){
 if(!(container instanceof HTMLElement))throw new TypeError('container must be an HTML element');
 const requested=options.mode||options.lesson?.simulation?.mode||'rlc';
 const mode=modes.some(([id])=>id===requested)?requested:'rlc';
 const mount=mode==='wave'?mountACWaveBench:mode==='thermal'?mountThermalAmmeterBench:mode==='lc'?mountLCBench:['coils','capacitors'].includes(mode)?mountACNetworkBench:mountACCircuitBench;
 const dispose=mount(container,{...options,mode}),uid=`c4-bench-mode-${++serial}`;
 container.insertAdjacentHTML('afterbegin',`<label for="${uid}" dir="rtl" style="display:grid;gap:6px;padding:12px;font-size:13px">تجربة الفصل<select id="${uid}" data-mode aria-label="اختيار تجربة الفصل الرابع" style="font:inherit;max-width:100%;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;min-height:44px;padding:8px">${modes.map(([id,title])=>`<option value="${id}"${mode===id?' selected':''}>${title}</option>`).join('')}</select></label>`);
 return dispose;
}
