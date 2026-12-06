// Small, scoped presentation helpers for the cathode tube and matter-wave benches.
export const cmNumber=(value,digits=3)=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:digits}).format(value).replace(/\u061c/g,'');
export const cmSci=value=>value===0?'0':Number(value).toExponential(3).replace('e+',' × 10^').replace('e-',' × 10^−');
export const cmText=(x,y,label,size=17,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" ${extra}>${label}</text>`;
export const cmLine=(d,color='currentColor',width=3,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;
export const cmReading=(key,label,unit='')=>`<div class="cm-reading"><span>${label}</span><strong data-cm-reading="${key}" dir="ltr"></strong><small>${unit}</small></div>`;
export const cmKnob=(prefix,key,x,y,label,min,max,value,step=1)=>`<g class="cm-knob" data-${prefix}-knob="${key}" transform="translate(${x} ${y})" role="slider" tabindex="0" aria-label="${label}؛ اسحب أفقيًا أو استخدم الأسهم" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${value}" data-min="${min}" data-max="${max}" data-step="${step}"><circle r="31" fill="var(--cm-panel)" stroke="currentColor" stroke-width="2"/><circle r="22" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><path data-cm-knob-pointer d="M0 0V-22" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/><text x="0" y="54" text-anchor="middle" font-size="16">${label}</text></g>`;

export function cmBindKnobs(root,prefix,state,changed,signal){
  let drag=null;
  const selector=`[data-${prefix}-knob]`;
  const clamp=(value,node)=>Math.max(Number(node.dataset.min),Math.min(Number(node.dataset.max),value));
  const apply=(node,value)=>{
    const step=Number(node.dataset.step),key=node.getAttribute(`data-${prefix}-knob`);
    state[key]=clamp(Math.round(value/step)*step,node);changed(key);
  };
  root.addEventListener('touchstart',event=>{if(event.target.closest(selector))event.preventDefault();},{signal,passive:false});
  root.addEventListener('pointerdown',event=>{
    const node=event.target.closest(selector);if(!node)return;
    event.preventDefault();node.focus({preventScroll:true});node.setPointerCapture(event.pointerId);
    const key=node.getAttribute(`data-${prefix}-knob`);
    drag={node,key,id:event.pointerId,x:event.clientX,value:state[key]};
  },{signal});
  root.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const span=Number(drag.node.dataset.max)-Number(drag.node.dataset.min);
    apply(drag.node,drag.value+(event.clientX-drag.x)*span/180);
  },{signal});
  const end=event=>{if(drag?.id===event.pointerId)drag=null;};
  root.addEventListener('pointerup',end,{signal});root.addEventListener('pointercancel',end,{signal});
  root.addEventListener('keydown',event=>{
    const node=event.target.closest(selector);if(!node)return;
    const key=node.getAttribute(`data-${prefix}-knob`),step=Number(node.dataset.step),amount=step*(event.shiftKey?10:1);
    if(['ArrowRight','ArrowUp','ArrowLeft','ArrowDown','Home','End'].includes(event.key)){
      event.preventDefault();apply(node,event.key==='Home'?Number(node.dataset.min):event.key==='End'?Number(node.dataset.max):state[key]+(['ArrowRight','ArrowUp'].includes(event.key)?amount:-amount));
    }
  },{signal});
}
export function cmUpdateKnobs(root,prefix,state){
  for(const node of root.querySelectorAll(`[data-${prefix}-knob]`)){
    const value=state[node.getAttribute(`data-${prefix}-knob`)],fraction=(value-Number(node.dataset.min))/(Number(node.dataset.max)-Number(node.dataset.min));
    node.setAttribute('aria-valuenow',value);node.setAttribute('aria-valuetext',cmNumber(value));
    node.querySelector('[data-cm-knob-pointer]').setAttribute('transform',`rotate(${-130+fraction*260})`);
  }
}
export const cmStyle=`<style>
.crt-bench,.mw-bench{padding:clamp(12px,2.5vw,24px);min-width:0;color:var(--ink);--cm-panel:#dce7e9;--cm-metal:#718a94;--cm-electron:#007e9b;--cm-hot:#b95716;--cm-glow:#437a18;--cm-glass:#d6edef;--cm-screen:#cce3ac}
:is(.crt-bench,.mw-bench) *{box-sizing:border-box}:is(.crt-bench,.mw-bench) h3{margin:0;font-size:21px}:is(.crt-bench,.mw-bench) h4{margin-block:14px 8px}:is(.crt-bench,.mw-bench) button{font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:9px 12px;min-height:44px;max-width:100%;cursor:pointer}:is(.crt-bench,.mw-bench) button[aria-pressed=true]{background:var(--accent-soft);border-color:var(--accent)}:is(.crt-bench,.mw-bench) :is(button,input,select,[tabindex]):focus-visible{outline:3px solid var(--accent);outline-offset:3px}.cm-toolbar,.cm-actions,.cm-views{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cm-toolbar{justify-content:space-between}.cm-actions{margin-block:10px}.cm-views{margin-block:12px}.cm-views button{flex:1}.cm-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:10px;margin-block:12px}.cm-control{display:grid;gap:8px;padding:12px;background:var(--surface-soft);border:1px solid var(--line);border-radius:12px;min-width:0;font-size:13px}.cm-control span{font-weight:700}.cm-control output{color:var(--accent);font-weight:800;direction:ltr;text-align:right}.cm-control input{width:100%;min-height:34px;direction:ltr;accent-color:var(--accent)}.cm-stage,.cm-scroll{overflow-x:auto;overscroll-behavior-inline:contain;direction:ltr;border:1px solid var(--line);border-radius:14px;background:var(--surface-soft)}.cm-stage svg{display:block;width:100%;min-width:0;height:auto;direction:ltr;color:var(--ink)}.cm-stage.cm-close svg{min-width:680px}.cm-stage svg text,.cm-chart svg text{font-family:Tahoma,Arial,sans-serif;direction:rtl;unicode-bidi:plaintext;fill:currentColor}.cm-knob{touch-action:none;cursor:ew-resize}.cm-switch{cursor:pointer;touch-action:manipulation}.cm-note{font-size:13px;line-height:1.9;background:var(--accent-soft);padding:11px 14px;border-radius:11px}.cm-note p{margin-block:4px}.cm-status{font-weight:800;color:var(--accent)}.cm-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:9px;margin-block:12px}.cm-reading{display:grid;gap:7px;background:var(--surface-soft);border:1px solid var(--line);border-radius:12px;padding:12px;min-width:0}.cm-reading span,.cm-reading small{font-size:12px;color:var(--ink-soft)}.cm-reading strong{font-size:17px;color:var(--accent);overflow-wrap:anywhere}.cm-chart{margin:12px 0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--surface-soft)}.cm-chart svg{display:block;width:100%;min-width:630px;direction:ltr}.cm-chart figcaption{padding:11px 14px;font-size:13px;line-height:1.9}.cm-scroll table{width:100%;min-width:790px;border-collapse:collapse;direction:rtl;font-size:13px}.cm-scroll :is(th,td){padding:10px;text-align:center;border-bottom:1px solid var(--line)}.cm-scroll caption{padding:12px;text-align:right;font-weight:800}.cm-empty{padding:12px;direction:rtl;font-size:13px}.cm-scroll :is(th,td) bdi{white-space:nowrap}.cm-footnote{font-size:12px;line-height:1.9;color:var(--ink-soft)}.cm-electron-dot{animation:cm-electron-pulse var(--cm-flight,1.8s) linear infinite}.cm-paused .cm-electron-dot{animation-play-state:paused}@keyframes cm-electron-pulse{0%,100%{opacity:.15}40%,65%{opacity:1}}html[data-theme=dark] :is(.crt-bench,.mw-bench){--cm-panel:#263e48;--cm-metal:#91aab4;--cm-electron:#7cdaed;--cm-hot:#ffa75b;--cm-glow:#c0e98d;--cm-glass:#213b45;--cm-screen:#31482a}@media(prefers-reduced-motion:reduce){:is(.crt-bench,.mw-bench) *{animation:none!important;transition:none!important}}@media(max-width:480px){.cm-toolbar{align-items:flex-start}.cm-views button{flex-basis:42%;font-size:12px}.cm-controls{grid-template-columns:1fr}.cm-reading strong{font-size:16px}}
.cm-electron-dot{offset-rotate:0deg;animation-name:cm-electron-travel}@keyframes cm-electron-travel{0%{offset-distance:0%;opacity:0}8%,92%{opacity:1}100%{offset-distance:100%;opacity:0}}@media(prefers-reduced-motion:reduce){.cm-electron-dot{offset-path:none!important;transform:var(--cm-rest)}}
</style>`;
