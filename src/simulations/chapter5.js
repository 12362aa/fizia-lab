import { mountBlackbodyBench } from './blackbody-bench.js';
import { mountCRTBench } from './crt-bench.js';
import { mountPhotoelectricBench } from './photoelectric-bench.js';
import { mountComptonBench } from './compton-bench.js';
import { mountPhotonBeamBench } from './photon-beam-bench.js';
import { mountMatterWaveBench } from './matter-wave-bench.js';

const benches={
 thermal:['الجسم الأسود وبلانك',mountBlackbodyBench],
 crt:['الانبعاث الحراري وأنبوبة الكاثود',mountCRTBench],
 photoelectric:['الظاهرة الكهروضوئية',mountPhotoelectricBench],
 compton:['كومبتون: التصادم وانتقال الطاقة',mountComptonBench],
 photon:['خواص الفوتون وقوة الحزمة',mountPhotonBeamBench],
 matter:['دي برولي والمجهر الإلكتروني',mountMatterWaveBench],
};

/** One owned mount; mode changes dispose the previous apparatus and its listeners. */
export function mountChapter5Simulation(container,options={}){
 if(!(container instanceof HTMLElement))throw new TypeError('container must be an HTML element');
 const controller=new AbortController();let mode=options.mode||options.lesson?.simulation?.mode||'photoelectric',dispose=()=>{},frozen=false;
 if(!benches[mode])mode='photoelectric';
 container.innerHTML=`<section class="c5-workbench"><style>.c5-workbench{min-width:0}.c5-workbench>.c5-toolbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px;border-bottom:1px solid var(--line)}.c5-toolbar label{display:grid;gap:6px;flex:1;min-width:min(100%,210px);font-size:13px;font-weight:700}.c5-toolbar select,.c5-toolbar button{min-height:44px;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:9px;padding:8px 12px;max-width:100%}.c5-toolbar :focus-visible{outline:3px solid var(--accent);outline-offset:3px}.c5-frozen *{animation-play-state:paused!important}.c5-toolbar p{font-size:12px;margin:0;color:var(--ink-soft)}</style><div class="c5-toolbar" dir="rtl"><label>منضدة الفصل الخامس<select data-c5-mode aria-label="اختيار تجربة الفصل الخامس">${Object.entries(benches).map(([k,[label]])=>`<option value="${k}">${label}</option>`).join('')}</select></label><button data-c5-freeze aria-pressed="false">ثبّت العلامات المتحركة</button><p>الحركة مبطأة للتوضيح، وليست قياسًا لزمن الظاهرة.</p></div><div data-c5-slot></div></section>`;
 const root=container.firstElementChild,slot=root.querySelector('[data-c5-slot]'),select=root.querySelector('[data-c5-mode]');
 function mount(){dispose();root.classList.remove('c5-frozen');frozen=false;root.querySelector('[data-c5-freeze]').setAttribute('aria-pressed','false');root.querySelector('[data-c5-freeze]').textContent='ثبّت العلامات المتحركة';select.value=mode;slot.replaceChildren();dispose=benches[mode][1](slot);}
 select.addEventListener('change',()=>{mode=select.value;mount();},{signal:controller.signal});
 root.querySelector('[data-c5-freeze]').addEventListener('click',e=>{frozen=!frozen;root.classList.toggle('c5-frozen',frozen);e.currentTarget.setAttribute('aria-pressed',String(frozen));e.currentTarget.textContent=frozen?'حرّك العلامات':'ثبّت العلامات المتحركة';slot.dispatchEvent(new CustomEvent('c5-freeze',{detail:frozen,bubbles:false}));},{signal:controller.signal});
 mount();return()=>{dispose();controller.abort();container.replaceChildren();};
}
