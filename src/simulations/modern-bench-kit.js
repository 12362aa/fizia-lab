let serial=0;
export const modernId=()=>`modern-${++serial}`;
export const num=(value,digits=3)=>{
 if(value!==0&&(Math.abs(value)<.001||Math.abs(value)>=1e7)){
  const [m,e]=value.toExponential(digits).split('e'),sup={'-':'⁻','+':'','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
  return `${Number(m)} × 10${String(Number(e)).split('').map(c=>sup[c]).join('')}`;
 }
 return new Intl.NumberFormat('ar-EG',{maximumFractionDigits:digits}).format(value).replace(/\u061c/g,'');
};
export const mt=(x,y,value,cls='',size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" class="${cls}" font-size="${size}">${value}</text>`;
export const mp=(d,cls='mb-wire',extra='')=>`<path d="${d}" class="${cls}" ${extra}/>`;
export function ma(x,y,a,b,cls='mb-ray'){
 const t=Math.atan2(b-y,a-x);return mp(`M${x} ${y}L${a} ${b}`,cls)+mp(`M${a-10*Math.cos(t-.5)} ${b-10*Math.sin(t-.5)}L${a} ${b}L${a-10*Math.cos(t+.5)} ${b-10*Math.sin(t+.5)}`,cls);
}
export function mk(x,y,key,label,value,min,max,step,unit){
 const t=-130+260*(value-min)/(max-min);
 return `<g data-mb-knob="${key}" role="slider" tabindex="0" aria-label="${label}؛ اسحب أفقيًا أو استخدم الأسهم" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${value}" aria-valuetext="${num(value)} ${unit}" data-min="${min}" data-max="${max}" data-step="${step}"><circle cx="${x}" cy="${y}" r="19" class="mb-knob"/>${mp(`M${x} ${y-5}V${y-16}`,'mb-mark',`transform="rotate(${t} ${x} ${y})"`)}<rect x="${x-36}" y="${y-36}" width="72" height="72" rx="9" class="mb-hit"/></g>`;
}
export const mf=(uid,key,label,min,max,step,value,unit)=>`<label class="mb-field" for="${uid}-${key}"><span>${label}</span><output data-mb-out="${key}">${num(value)} ${unit}</output><input id="${uid}-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-mb-key="${key}" aria-valuetext="${num(value)} ${unit}"></label>`;
export const mr=(key,label,value,unit='')=>`<div class="mb-reading"><span>${label}</span><strong data-mb-read="${key}"><bdi>${typeof value==='number'?num(value):value}</bdi> <small>${unit}</small></strong></div>`;
export const modernStyle=`<style>
.mb-lab{--mb-metal:#526e67;--mb-edge:#274f4b;--mb-copper:#a65e22;--mb-ray:#b44320;--mb-blue:#216f9c;--mb-screen:#e5eedb;display:grid;gap:14px;padding:clamp(12px,3vw,24px);min-width:0;color:var(--ink)}html[data-theme=dark] .mb-lab{--mb-metal:#72958c;--mb-edge:#a3c5b9;--mb-copper:#edb577;--mb-ray:#f4a780;--mb-blue:#8bd0ee;--mb-screen:#213b34}.mb-lab p{margin:0;line-height:1.9}.mb-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:10px}.mb-field{display:grid;gap:7px;border:1px solid var(--line);background:var(--surface-soft);padding:11px;border-radius:12px;font-size:13px}.mb-field input{width:100%;min-height:32px;accent-color:var(--accent);direction:ltr}.mb-field output{direction:ltr;color:var(--accent);font-weight:700}.mb-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mb-lab button,.mb-lab select{font:inherit;color:inherit;border:1px solid var(--line);border-radius:9px;min-height:44px;padding:8px 11px;background:var(--surface);cursor:pointer;max-width:100%}.mb-lab button[aria-pressed=true]{border-color:var(--accent);background:var(--accent-soft)}.mb-lab button:disabled{opacity:.5;cursor:default}.mb-lab button:focus-visible,.mb-lab input:focus-visible,.mb-scroll:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.mb-panel{border:1px solid var(--line);background:var(--surface-soft);border-radius:14px;overflow:hidden;min-width:0;margin:0}.mb-panel>header,.mb-panel>figcaption{padding:11px;font-size:13px;line-height:1.8}.mb-panel h4{margin:0}.mb-stage{direction:ltr;overflow:hidden}.mb-lab svg{display:block;width:100%;height:auto;color:var(--ink)}.mb-lab svg text{font-family:Tahoma,Arial,sans-serif;fill:currentColor;dominant-baseline:middle;direction:rtl;unicode-bidi:plaintext}.mb-lab svg .mb-number{direction:ltr}.mb-lab .mb-case{fill:var(--surface);stroke:var(--mb-edge);stroke-width:2}.mb-lab .mb-side{fill:var(--mb-metal);stroke:var(--mb-edge);stroke-width:2}.mb-wire{fill:none;stroke:var(--mb-metal);stroke-width:3;stroke-linejoin:round}.mb-ray{fill:none;stroke:var(--mb-ray);stroke-width:3;stroke-linecap:round}.mb-blue{fill:none;stroke:var(--mb-blue);stroke-width:3}.mb-knob{fill:var(--mb-metal);stroke:var(--mb-edge);stroke-width:2}.mb-mark{fill:none;stroke:var(--surface);stroke-width:3}.mb-hit{fill:transparent;stroke:none;touch-action:none;cursor:ew-resize}.mb-lab [data-mb-knob],.mb-lab [data-mb-knob] *{touch-action:none}.mb-lab svg [role]:focus{outline:none}.mb-lab svg [role]:focus-visible .mb-hit{stroke:var(--accent);stroke-width:3}.mb-screen{fill:var(--mb-screen);stroke:var(--mb-edge);stroke-width:1.5}.mb-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px}.mb-reading{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:11px;overflow-wrap:anywhere}.mb-reading span{display:block;font-size:12px;color:var(--ink-soft)}.mb-reading strong{display:block;margin-top:4px;color:var(--accent);font-size:18px}.mb-reading small{font-size:11px}.mb-note{background:var(--accent-soft);border-inline-start:3px solid var(--accent);border-radius:10px;padding:12px;font-size:13px;line-height:1.9}.mb-source{font-size:12px;color:var(--ink-soft)}.mb-scroll{overflow-x:auto;overscroll-behavior-inline:contain;direction:ltr}.mb-chart svg{min-width:580px}.mb-ledger{overflow-x:auto;overscroll-behavior-inline:contain}.mb-ledger table{border-collapse:collapse;min-width:650px;width:100%;font-size:12px}.mb-ledger th,.mb-ledger td{padding:9px;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap}.mb-spectrum{display:flex;flex-wrap:wrap;gap:6px;font-size:12px;direction:ltr}.mb-spectrum span{border:1px solid var(--line);padding:8px;border-radius:8px;flex:1;text-align:center;min-width:75px;background:var(--surface)}.mb-pulse{animation:mb-pulse 1.8s ease-in-out infinite}@keyframes mb-pulse{50%{opacity:.45}}@media(prefers-reduced-motion:reduce){.mb-lab *{animation:none!important;transition:none!important}}@media(min-width:1000px){.lab-focus-dialog .mb-stage svg{max-height:70dvh}}
.mb-flight{offset-rotate:0deg;animation:mb-flight 2.4s linear infinite}@keyframes mb-flight{0%{offset-distance:0%;opacity:0}8%,92%{opacity:1}100%{offset-distance:100%;opacity:0}}@media(prefers-reduced-motion:reduce){.mb-flight{offset-path:none!important;transform:var(--mb-rest)}}
</style>`;
/** Patch SVG in place: keep the grabbed control, its focus and animation nodes. */
export function patchModern(stage,markup){
 const temp=document.createElement('template');temp.innerHTML=markup;const next=temp.content.firstElementChild;
 function sync(a,b){
  if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b.cloneNode(true));return;}
  if(a.nodeType===3){if(a.textContent!==b.textContent)a.textContent=b.textContent;return;}
  for(const attr of [...a.attributes])if(!b.hasAttribute(attr.name))a.removeAttribute(attr.name);
  for(const attr of b.attributes)if(a.getAttribute(attr.name)!==attr.value)a.setAttribute(attr.name,attr.value);
  for(let i=0;i<b.childNodes.length;i++){if(!a.childNodes[i])a.append(b.childNodes[i].cloneNode(true));else sync(a.childNodes[i],b.childNodes[i]);}
  while(a.childNodes.length>b.childNodes.length)a.lastChild.remove();
 }
 if(stage.firstElementChild)sync(stage.firstElementChild,next);else stage.append(next);
}
export function bindModernKnobs(root,setValue,signal){
 let drag=null;
 const set=(el,value)=>{const min=Number(el.dataset.min),max=Number(el.dataset.max),step=Number(el.dataset.step);setValue(el.dataset.mbKnob,Math.min(max,Math.max(min,min+Math.round((value-min)/step)*step)));};
 root.addEventListener('touchstart',e=>{if(e.target.closest('[data-mb-knob]'))e.preventDefault();},{passive:false,signal});
 root.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-mb-knob]');if(!el||e.button!==0)return;e.preventDefault();el.focus({preventScroll:true});drag={el,id:e.pointerId,x:e.clientX,value:Number(el.getAttribute('aria-valuenow')),span:Number(el.dataset.max)-Number(el.dataset.min)};root.setPointerCapture(e.pointerId);},{signal});
 root.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)set(drag.el,drag.value+(e.clientX-drag.x)/200*drag.span);},{signal});
 const end=e=>{if(drag?.id===e.pointerId){drag=null;if(root.hasPointerCapture(e.pointerId))root.releasePointerCapture(e.pointerId);}};
 root.addEventListener('pointerup',end,{signal});root.addEventListener('pointercancel',end,{signal});
 root.addEventListener('keydown',e=>{const el=e.target.closest('[data-mb-knob]');if(!el)return;const v=Number(el.getAttribute('aria-valuenow')),s=Number(el.dataset.step),values={ArrowRight:v+s,ArrowUp:v+s,ArrowLeft:v-s,ArrowDown:v-s,PageUp:v+10*s,PageDown:v-10*s,Home:Number(el.dataset.min),End:Number(el.dataset.max)};if(values[e.key]!==undefined){e.preventDefault();set(el,values[e.key]);}},{signal});
}
export function syncModernControls(root,state,units){
 for(const input of root.querySelectorAll('[data-mb-key]')){
  const k=input.dataset.mbKey;input.value=String(state[k]);const label=`${num(state[k])} ${units[k]||''}`;input.setAttribute('aria-valuetext',label);root.querySelector(`[data-mb-out="${k}"]`).textContent=label;
 }
}
