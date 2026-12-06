import {acVisualState} from '../physics/ac-visual.js';
const n = value => {
 if(value!==0&&Math.abs(value)<.001){const [m,e]=value.toExponential(3).split('e'),sup={'-':'⁻','+':'','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};return `${Number(m)} × 10${String(Number(e)).split('').map(c=>sup[c]).join('')}`;}
 return new Intl.NumberFormat('en',{maximumFractionDigits:3,useGrouping:false}).format(value);
};
const text=(x,y,value,cls='aca-label')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="middle">${value}</text>`;
const path=(d,cls,extra='')=>`<path d="${d}" class="${cls}" ${extra}/>`;
export const acPort=(x,y,red=false)=>`<g class="aca-port"><circle cx="${x}" cy="${y}" r="7" fill="${red?'#df8067':'#b8c5c7'}"/><circle cx="${x}" cy="${y}" r="3.4"/><path d="M${x-3} ${y-5}h5" stroke="#fff" opacity=".55"/></g>`;
export function acMaterials(id){return `<defs>
 <linearGradient id="${id}-board" x2="0" y2="1"><stop stop-color="#263b3d"/><stop offset="1" stop-color="#122125"/></linearGradient>
 <linearGradient id="${id}-case" x2="0" y2="1"><stop stop-color="#667174"/><stop offset=".13" stop-color="#465256"/><stop offset="1" stop-color="#202c31"/></linearGradient>
 <linearGradient id="${id}-top" x2="0" y2="1"><stop stop-color="#839194"/><stop offset="1" stop-color="#475457"/></linearGradient>
 <linearGradient id="${id}-copper"><stop stop-color="#743a20"/><stop offset=".3" stop-color="#e2a66b"/><stop offset=".52" stop-color="#fff0b8"/><stop offset=".72" stop-color="#b76a37"/><stop offset="1" stop-color="#71351f"/></linearGradient>
 <linearGradient id="${id}-ceramic" x2="0" y2="1"><stop stop-color="#f2e0b9"/><stop offset=".4" stop-color="#d1bd93"/><stop offset="1" stop-color="#9d895f"/></linearGradient>
 <linearGradient id="${id}-alloy"><stop stop-color="#74868a"/><stop offset=".32" stop-color="#e5e9df"/><stop offset=".58" stop-color="#a4b3b5"/><stop offset="1" stop-color="#566a70"/></linearGradient>
 <linearGradient id="${id}-scale" x2="0" y2="1"><stop stop-color="#fff9df"/><stop offset="1" stop-color="#ddd0a8"/></linearGradient>
 <linearGradient id="${id}-glass" x2="1" y2="1"><stop stop-color="#d8f6f0" stop-opacity=".18"/><stop offset=".45" stop-color="#a0c0c6" stop-opacity=".03"/><stop offset="1" stop-color="#c9e3e2" stop-opacity=".14"/></linearGradient>
 <pattern id="${id}-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#adcac7" stroke-opacity=".055"/></pattern>
 <filter id="${id}-shadow" x="-35%" y="-35%" width="180%" height="190%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".42"/></filter>
 </defs>`;}
export const acApparatusStyle=`<style>
.acb-circuit.is-apparatus{overflow:hidden;background:#1c3033;border-radius:15px}
.acb .aca-apparatus{width:100%;min-width:0;display:block;height:auto;--aca-metal:#95a6a7;--aca-copper:#dcaa6b;--aca-wire:#a4b8b6;--aca-glass:#e9dfbf;--aca-ink:#e9eee5;color:#edf1e9}
.aca-apparatus text{font-family:Tahoma,Arial,sans-serif;dominant-baseline:middle;fill:var(--aca-ink);font-size:15px;direction:rtl;unicode-bidi:plaintext}.aca-apparatus .aca-number{direction:ltr;font-size:17px;font-weight:700}.aca-apparatus .aca-small{font-size:12px}.aca-apparatus .aca-heading{font-size:18px;font-weight:700}.aca-apparatus .aca-engraved{fill:#dce4dd;font-size:12px;letter-spacing:1px}.aca-apparatus .aca-scale-ink{fill:#333a33;font-size:9px;direction:ltr}.aca-apparatus .aca-lcd{fill:#cef8a9;direction:ltr;font-size:16px;font-weight:700}
.aca-case{stroke:#92a4a4;stroke-width:1.2}.aca-side{fill:#17252a;stroke:#536567}.aca-top{stroke:#899a9c}.aca-screw{fill:#b1b8ac;stroke:#233236;stroke-width:1}.aca-feet{fill:#111e21}.aca-screen{fill:#081b1e;stroke:#6d8d8e;stroke-width:1.3}.aca-port circle:last-of-type{fill:#132629;stroke:#455b5e;stroke-width:1}.aca-port{pointer-events:none}
.aca-wire{fill:none;stroke:#b4c4bc;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0px 2px 1px #0008);pointer-events:none}.aca-wire-hot{stroke:#d67e61}.aca-flow{fill:none;stroke:#ffe09b;stroke-width:2.5;stroke-dasharray:3 19;animation:aca-flow 1.2s linear infinite;pointer-events:none}.aca-flow.is-reversed{animation-direction:reverse}.aca-flow.is-zero{opacity:0}
.aca-lead{fill:none;stroke:#c6a16d;stroke-width:4;stroke-linecap:round}.aca-turn-back{fill:none;stroke:#8b4b29;stroke-width:4}.aca-turn-front{fill:none;stroke-width:4.5;stroke-linecap:round}.aca-field{fill:none;stroke:#88d9df;stroke-width:1.7;stroke-dasharray:6 4}.aca-plate{stroke:#d3dfdb;stroke-width:.8}.aca-dielectric{fill:#7fbdc7;opacity:.13}.aca-insulator{stroke:#796944;stroke-width:1.4}.aca-probe-a,.aca-probe-b{fill:none;stroke:#e4ad68;stroke-width:2.6;stroke-linecap:round;filter:drop-shadow(0px 2px 1px #0008);pointer-events:none}.aca-probe-b{stroke:#7eafd5}.aca-lamp{stroke:#c2d7cd;stroke-width:1.5}.aca-switch{fill:none;stroke:#d7af72;stroke-width:7;stroke-linecap:round;filter:drop-shadow(1px 2px 1px #0008)}
.aca-hit{fill:transparent;stroke:none;cursor:pointer;touch-action:none}.aca-knob{fill:#1c2b30;stroke:#c0c7bb;stroke-width:1.8;filter:drop-shadow(1px 3px 1px #0008)}.aca-knob-mark{stroke:#e6d4ac;stroke-width:3;stroke-linecap:round}.aca-apparatus [role]:focus{outline:none}.aca-apparatus [role]:focus-visible .aca-hit{stroke:#ffe6a1;stroke-width:3;fill:#e7d298;fill-opacity:.12}.aca-apparatus [aria-disabled=true]{opacity:.6}.aca-apparatus [aria-disabled=true] .aca-hit{cursor:default}.aca-view-tools{display:flex;gap:8px;flex-wrap:wrap}.aca-view-tools button[aria-pressed=true]{border-color:var(--accent);background:var(--accent-soft)}
@keyframes aca-flow{to{stroke-dashoffset:-44}}@media(prefers-reduced-motion:reduce){.aca-apparatus *{animation:none!important}}
</style>`;
function knob(x,y,key,label,value,min,max,step,unit,disabled=false){
 const angle=-130+260*(Math.min(max,Math.max(min,value))-min)/(max-min);
 return `<g data-aca-knob="${key}" role="slider" tabindex="${disabled?-1:0}" aria-disabled="${disabled}" aria-label="${label}؛ اسحب أفقيًا أو استخدم الأسهم" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${value}" aria-valuetext="${n(value)} ${unit}" data-min="${min}" data-max="${max}" data-step="${step}" data-scale="${({mH:1000,'μF':1e6,pF:1e12,kHz:.001,'μV':1e6})[unit]||1}">
 ${[-130,-65,0,65,130].map(a=>`<path d="M${x} ${y-21}v-3" stroke="#b6c1b8" transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="17" class="aca-knob"/><circle cx="${x}" cy="${y}" r="11" fill="#304147"/>
 ${path(`M${x} ${y-5}V${y-14}`,'aca-knob-mark',`transform="rotate(${angle} ${x} ${y})"`)}<rect x="${x-36}" y="${y-36}" width="72" height="72" rx="10" class="aca-hit"/></g>`;
}
export function acSourceDrawing(x,y,state,r,closed,id='aca',controls=true){
 const ph=state.phaseDegrees*Math.PI/180,vol=state.voltageRmsV*(state.radioMode?1e6:1),freq=state.frequencyHz/(state.radioMode?1000:1);
 return `<g data-aca-source><rect x="${x-62}" y="${y+56}" width="20" height="8" rx="2" class="aca-feet"/><rect x="${x+42}" y="${y+56}" width="20" height="8" rx="2" class="aca-feet"/>
 <path d="M${x-73} ${y-69}l9-10h132l9 10v121l-9 9H${x-73}Z" fill="url(#${id}-case)" class="aca-case" filter="url(#${id}-shadow)"/><path d="M${x-73} ${y-69}l9-10h132l-9 10Z" fill="url(#${id}-top)" class="aca-top"/><path d="M${x+59} ${y-69}l9-10 9 10v121l-9 9V${y-59}Z" class="aca-side"/>
 ${[-62,59].map(xx=>`<circle cx="${x+xx}" cy="${y-58}" r="2.7" class="aca-screw"/><path d="M${x+xx-1.5} ${y-58}h3" stroke="#344348"/>`).join('')}
 <rect x="${x-60}" y="${y-48}" width="109" height="50" rx="4" class="aca-screen"/>${text(x-7,y-35,`${n(vol)} ${state.radioMode?'μV':'V'} eff`,'aca-lcd')}${text(x-7,y-15,`${n(freq)} ${state.radioMode?'kHz':'Hz'}`,'aca-lcd')}
 ${controls?knob(x-35,y+18,'voltageRmsV','جهد المصدر الفعال',vol,0,Math.max(200,vol),1,state.radioMode?'μV':'V')+knob(x+35,y+18,'frequencyHz','تردد المصدر',freq,state.radioMode?500:1,state.radioMode?1500:Math.max(200,freq),state.radioMode?.1:1,state.radioMode?'kHz':'Hz'):[-35,35].map((dx,i)=>`<circle cx="${x+dx}" cy="${y+18}" r="14" class="aca-knob"/><path d="M${x+dx} ${y+18}v-10" class="aca-knob-mark" transform="rotate(${i?40:-35} ${x+dx} ${y+18})"/>`).join('')}
 <path d="M${x-12} ${y+18}${vol>0?'q6 -10 12 0t12 0':'h24'}" stroke="#b5dbbe" stroke-width="1.5" fill="none"/><circle cx="${x-12+24*((ph/(2*Math.PI))%1)}" cy="${y+18-(vol>0?5*Math.sin(ph):0)}" r="2" fill="#f1d98b"/>
 ${text(x-35,y+41,'V','aca-engraved')}${text(x+35,y+41,'f','aca-engraved')}${acPort(x-30,y+55,true)}${acPort(x+30,y+55)}${text(x,y-94,'مصدر متردد','aca-heading')}${controls?text(x-43,y+74,'a ~','aca-small')+text(x+43,y+74,'b ~','aca-small'):''}</g>`;
}
/** The interior is drawn on an insulating base, with real terminal positions. */
export function acElementInterior(key,x,y,state,r,closed,id='aca'){
 const active=closed&&!(key==='l'&&state.bypassInductor)&&!(key==='c'&&state.bypassCapacitor),v=acVisualState(state,r,closed);
 let body=`<ellipse cx="${x+2}" cy="${y+31}" rx="67" ry="9" fill="#07171c" opacity=".5"/>`;
 if(key==='r'){
  body+=path(`M${x-80} ${y}h24M${x+56} ${y}h24`,'aca-lead');
  if(state.lamp)body+=`<path d="M${x-17} ${y+21}v-7q-29-34-5-48q22-15 44 0q24 14-5 48v7Z" fill="#b4e5da" fill-opacity=".12" class="aca-lamp"/><ellipse cx="${x}" cy="${y+24}" rx="19" ry="7" fill="url(#${id}-alloy)"/><path d="M${x-15} ${y+18}V${y-9}l10 8 10-8 10 8v19" stroke="#d9b181" stroke-width="2" fill="none"/><ellipse data-aca-resistor-power cx="${x}" cy="${y-11}" rx="23" ry="29" fill="#ffd085" opacity="${active?v.resistorPowerFraction*.8:0}"/>`;
  else body+=`<rect x="${x-54}" y="${y-20}" width="108" height="40" rx="13" fill="url(#${id}-ceramic)" class="aca-insulator"/><ellipse cx="${x-45}" cy="${y}" rx="7" ry="19" fill="#9a875d"/>${Array.from({length:13},(_,i)=>path(`M${x-41+i*6.5} ${y-18}q-6 17-3 36`,'aca-turn-front',`stroke="url(#${id}-copper)"`)).join('')}<rect data-aca-resistor-power x="${x-46}" y="${y-18}" width="92" height="36" rx="11" fill="#ff9d4d" opacity="${active?v.resistorPowerFraction*.7:0}"/><path d="M${x-43} ${y-15}h84" stroke="#fff2cd" opacity=".32"/>`;
 }else if(key==='l'){
  body+=path(`M${x-80} ${y}h26M${x+54} ${y}h26`,'aca-lead');
  body+=`<path d="M${x-55} ${y-22}h108l9 9v34l-9 7H${x-55}Z" fill="url(#${id}-ceramic)" opacity=".8"/><ellipse cx="${x-52}" cy="${y}" rx="11" ry="30" fill="#685039" stroke="#c6a77b"/><ellipse cx="${x+52}" cy="${y}" rx="11" ry="30" fill="#a2885c" stroke="#e5c895"/>`;
  for(let i=0;i<12;i++){const xx=x-46+i*8;body+=`<path d="M${xx} ${y+23}C${xx-12} ${y+3} ${xx-9} ${y-29} ${xx+2} ${y-25}C${xx+14} ${y-20} ${xx+11} ${y+17} ${xx+4} ${y+24}" stroke="url(#${id}-copper)" stroke-width="5.5" fill="none"/>`;}
  body+=`<g data-aca-field opacity="${active?v.coilFieldFraction*.9:0}">${[25,34,43].map(rr=>`<ellipse cx="${x}" cy="${y}" rx="${rr+25}" ry="${rr}" class="aca-field"/>`).join('')}<path d="M${x-49} ${y}H${x+49}" class="aca-field"/></g>`;
 }else{
  const sign=active?Math.sign(r.capacitorChargeC):0;
  body+=path(`M${x-80} ${y}h48M${x+31} ${y}h49`,'aca-lead')+`<path d="M${x-32} ${y-27}l20-13v67l-20 13Z" fill="url(#${id}-alloy)" class="aca-plate"/><path d="M${x+13} ${y-27}l20-13v67l-20 13Z" fill="url(#${id}-alloy)" class="aca-plate"/><path d="M${x-10} ${y-29}l20-13v69l-20 13Z" fill="#aacbd0" opacity=".15"/><path d="M${x-10} ${y-29}l20-13h22l-20 13Z" fill="#b8d8dd" opacity=".17"/>`;
  body+=`<g data-aca-charge data-sign="${sign}">${text(x-42,y-20,sign>0?'+':sign<0?'−':'','aca-number')}${text(x+43,y-20,sign>0?'−':sign<0?'+':'','aca-number')}</g>`;
  body+=`<g data-aca-electric-field opacity="${active?v.capacitorFieldFraction:0}">${[-16,0,16].map(d=>path(`M${sign<0?x+10:x-10} ${y+d}H${sign<0?x-10:x+10}l${sign<0?5:-5} -3m${sign<0?-5:5} 3l${sign<0?5:-5} 3`,'aca-field')).join('')}</g>`;
  for(let j=0;j<4;j++)body+=`<g data-aca-charge-amount="${j}" opacity="${active?Math.min(1,Math.max(0,v.capacitorFieldFraction*4-j)):0}"><circle cx="${x-25}" cy="${y-20+j*13}" r="3.6" fill="#cbb1f5"/><circle cx="${x+20}" cy="${y-20+j*13}" r="3.6" fill="#cbb1f5"/></g>`;
 }
 return body;
}
function element(key,x,y,state,r,closed,geometry){
 let body=`<path d="M${x-80} ${y+22}l12-10h146l8 10v34H${x-80}Z" fill="url(#aca-case)" class="aca-case" filter="url(#aca-shadow)"/><path d="M${x-80} ${y+22}l12-10h146l8 10Z" fill="url(#aca-top)" class="aca-top"/><path d="M${x+74} ${y+22}l8-10v44l-8 7Z" class="aca-side"/>${[-65,65].map(dx=>`<rect x="${x+dx-7}" y="${y+55}" width="14" height="7" rx="2" class="aca-feet"/>`).join('')}`;
 body+=acElementInterior(key,x,y-1,state,r,closed)+acPort(x-80,y,true)+acPort(x+80,y);
 const label=key==='r'?`${state.lamp?'مصباح · ':''}R=${n(state.resistanceOhm)} Ω`:key==='l'?`L=${n(state.inductanceH*1000)} mH`:`C=${n(state.capacitanceF*(state.radioMode?1e12:1e6))} ${state.radioMode?'pF':'μF'}`;
 body+=text(x,y-63,label,'aca-number');
 const k={r:'resistanceOhm',l:'inductanceH',c:'capacitanceF'}[key],mult=key==='l'?1000:key==='c'?(state.radioMode?1e12:1e6):1,hi=Math.max(key==='r'?100:key==='c'&&state.radioMode?10:1000,state[k]*mult);
 body+=knob(x,y+42,k,key==='r'?'مقاومة العنصر':key==='l'?'الحث الذاتي':'سعة المكثف',state[k]*mult,1,hi,key==='c'&&state.radioMode?.001:1,key==='r'?'Ω':key==='l'?'mH':state.radioMode?'pF':'μF',key==='l'&&geometry);
 body+=`<g data-aca-probe="${key}" role="button" tabindex="0" aria-label="صِل مجسي الفولتميتر بطرفي ${key==='r'?'المقاومة':key==='l'?'الملف':'المكثف'}"><rect x="${x-116}" y="${y-36}" width="72" height="72" rx="7" class="aca-hit"/></g>`;
 if((key==='l'&&state.bypassInductor)||(key==='c'&&state.bypassCapacitor))body+=path(`M${x-80} ${y}v-85h160v85`,'aca-wire')+text(x,y-102,`${key==='l'?'K1':'K2'} مغلق · متجاوز`,'aca-small');
 return `<g data-aca-element="${key}">${body}</g>`;
}
function meter(x,y,label,value,unit){
 const full=value>0?10**Math.ceil(Math.log10(value)):1,small=full<.001,scaleFactor=small?1e6:1,scaleUnit=small?`μ${unit}`:unit,angle=(-60+120*(value===null?0:Math.min(1,value/full)))*Math.PI/180;
 let ticks='';for(let i=0;i<=10;i++){const a=(-60+i*12)*Math.PI/180,rr=i%5?34:32;ticks+=path(`M${x+rr*Math.sin(a)} ${y+6-rr*Math.cos(a)}L${x+39*Math.sin(a)} ${y+6-39*Math.cos(a)}`,'',`stroke="#384039" stroke-width="${i%5?.8:1.2}"`);if(i%5===0)ticks+=text(x+46*Math.sin(a),y+7-46*Math.cos(a),n(full*scaleFactor*i/10),'aca-scale-ink');}
 return `<g class="aca-meter"><g transform="translate(${x} ${y}) scale(1.18) translate(${-x} ${-y})"><rect x="${x-57}" y="${y+44}" width="18" height="7" rx="2" class="aca-feet"/><rect x="${x+39}" y="${y+44}" width="18" height="7" rx="2" class="aca-feet"/><rect x="${x-66}" y="${y-59}" width="132" height="110" rx="12" fill="url(#aca-case)" class="aca-case" filter="url(#aca-shadow)"/><rect x="${x-57}" y="${y-51}" width="114" height="72" rx="8" fill="url(#aca-scale)" stroke="#142428" stroke-width="3"/>${ticks}${text(x,y-15,scaleUnit,'aca-scale-ink')}${path(`M${x} ${y+6}L${x+37*Math.sin(angle)} ${y+6-37*Math.cos(angle)}`,'',`stroke="#ad4836" stroke-width="2" opacity="${value===null?0:1}"`)}<circle cx="${x}" cy="${y+6}" r="3.5" fill="#753b2b"/></g>${text(x,y+34,value===null?'—':`${n(value)} ${unit} eff`,'aca-small')}${acPort(x-30,y+45,true)}${acPort(x+30,y+45)}${text(x,y-89,label,'aca-heading')}</g>`;
}
/** Apparatus keeps the schematic's clockwise reference and terminal geometry. */
export function acApparatus(state,r,parts,closed,probe,compact=false,geometry=false){
 const current=closed?r.currentA:0,positions={},w=compact?360:1060,pitch=compact&&(state.bypassInductor||state.bypassCapacitor)?190:155,lastY=100+(parts.length-1)*pitch,sourceAt=compact?[100,lastY+345]:[100,360],amp=compact?[260,lastY+170]:[865,355],voltmeter=compact?[95,lastY+170]:[530,325],sw=compact?[212,lastY+305]:[675,440],h=compact?lastY+500:540;
 parts.forEach((key,i)=>positions[key]=compact?[180,100+i*pitch]:[340+i*250,140]);
 const from=[sourceAt[0]-30,sourceAt[1]+55],to=[sourceAt[0]+30,sourceAt[1]+55],first=positions[parts[0]],last=positions[parts.at(-1)];
 const wire=(d,hot=false)=>path(d,`aca-wire${hot?' aca-wire-hot':''}`)+path(d,`aca-flow${current<0?' is-reversed':''}${current===0?' is-zero':''}`);
 let body=wire(compact?`M${from}C20 ${from[1]} 22 ${from[1]-30} 22 ${from[1]-60}V135Q22 100 58 100H${first[0]-80}`:`M${from}C25 415 25 395 25 360V180Q25 140 65 140H${first[0]-80}`,true);
 for(let i=0;i<parts.length-1;i++){const [x,y]=positions[parts[i]],[nx,ny]=positions[parts[i+1]];body+=wire(compact?`M${x+80} ${y}Q322 ${y} 322 ${y+35}V${y+53}Q322 ${y+70} 300 ${y+70}H80Q58 ${y+70} 58 ${y+95}V${ny-20}Q58 ${ny} 80 ${ny}H${nx-80}`:`M${x+80} ${y}C${x+100} ${y+8} ${nx-100} ${ny+8} ${nx-80} ${ny}`,true);}
 body+=wire(compact?`M${last[0]+80} ${last[1]}Q336 ${last[1]} 336 ${last[1]+45}V${amp[1]+20}Q336 ${amp[1]+45} 310 ${amp[1]+45}H${amp[0]+30}`:`M${last[0]+80} ${last[1]}H970Q1008 140 1008 185V360Q1008 400 968 400H${amp[0]+30}`);
 body+=wire(`M${amp[0]-30} ${amp[1]+45}V${sw[1]-15}Q${amp[0]-30} ${sw[1]} ${amp[0]-50} ${sw[1]}H${sw[0]+46}`)+wire(compact?`M${sw[0]} ${sw[1]}H192Q176 ${sw[1]} 176 ${sw[1]+18}V${to[1]-15}Q176 ${to[1]} 156 ${to[1]}H${to[0]}`:`M${sw[0]} ${sw[1]}H160Q130 440 130 ${to[1]}`);
 body+=acSourceDrawing(...sourceAt,state,r,closed)+parts.map(k=>element(k,...positions[k],state,r,closed,geometry)).join('')+meter(...amp,'أميتر A',closed?r.currentRmsA:null,'A');
 const [sx,sy]=sw;
 body+=`<g data-aca-switch role="button" tabindex="0" aria-label="مفتاح الدائرة: ${closed?'مغلق؛ افتحه':'مفتوح؛ أغلقه'}" aria-pressed="${closed}"><path d="M${sx-15} ${sy-14}l7-6h63l8 6v31h-78Z" fill="url(#aca-case)" class="aca-case"/>${path(`M${sx} ${sy}L${sx+46} ${sy-(closed?0:31)}`,'aca-switch')}${acPort(sx,sy,true)}${acPort(sx+46,sy)}<circle cx="${sx+35}" cy="${sy-(closed?0:23)}" r="7" fill="#273b3e" stroke="#b3b9a4"/><rect x="${sx-14}" y="${sy-40}" width="76" height="72" rx="7" class="aca-hit"/></g>`;
 const pv=probe==='source'?state.voltageRmsV:closed?r[({r:'resistorVoltageRmsV',l:'inductorVoltageRmsV',c:'capacitorVoltageRmsV'})[probe]]:null,a=probe==='source'?from:[positions[probe][0]-80,positions[probe][1]],b=probe==='source'?to:[positions[probe][0]+80,positions[probe][1]],[vx,vy]=voltmeter;
 const leadA=probe==='source'?(compact?`M${a}V${lastY+430}H7V${vy+60}H${vx-30}V${vy+45}`:`M${a}V455H${vx-30}V${vy+45}`):`M${a}H${compact?36:a[0]}V${vy+65}H${vx-30}V${vy+45}`;
 const leadB=probe==='source'?(compact?`M${b}V${lastY+442}H353V${vy+70}H${vx+30}V${vy+45}`:`M${b}V470H${vx+30}V${vy+45}`):`M${b}H${compact?347:b[0]}V${vy+82}H${vx+30}V${vy+45}`;
 body+=path(leadA,'aca-probe-a')+path(leadB,'aca-probe-b')+meter(vx,vy,'فولتميتر V',pv,'V');
 body+=text(vx,vy-111,probe==='source'?'عبر المصدر':`عبر ${probe.toUpperCase()}`,'aca-small');
 body+=text(compact?180:530,compact?lastY+450:487,closed?`i = ${n(r.currentA)} A · ${r.currentA>0?'a → العناصر → b':r.currentA<0?'b → العناصر → a':'لحظة صفر التيار'}`:'المفتاح مفتوح · الحالة التالية للفصل غير محسوبة','aca-number')+text(compact?180:530,compact?lastY+475:514,'المؤشر قيمة فعالة؛ الظاهرة في المقطع تتبع لحظة الدورة','aca-small');
 return `<svg class="aca-apparatus${compact?' is-compact':''}" viewBox="0 0 ${w} ${h}" role="group" aria-label="منضدة أجهزة مترددة؛ مصدر معدني ومقابض وعناصر مجسمة، أميتر بتدريج ومفتاح وفولتميتر موصول بالطرفين المختارين">${acMaterials('aca')}<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="18" fill="url(#aca-board)"/><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="18" fill="url(#aca-grid)"/>${body}</svg>`;
}
export function patchACApparatus(stage,markup){
 const template=document.createElement('template');template.innerHTML=markup;
 const update=(before,after)=>{
  if(before.nodeType!==after.nodeType||before.nodeName!==after.nodeName){before.replaceWith(after.cloneNode(true));return;}
  if(before.nodeType===Node.TEXT_NODE){if(before.textContent!==after.textContent)before.textContent=after.textContent;return;}
  if(before.nodeType!==Node.ELEMENT_NODE)return;
  for(const a of [...before.attributes])if(!after.hasAttribute(a.name))before.removeAttribute(a.name);
  for(const a of after.attributes)if(before.getAttribute(a.name)!==a.value)before.setAttribute(a.name,a.value);
  if(before.childNodes.length!==after.childNodes.length){before.replaceChildren(...[...after.childNodes].map(n=>n.cloneNode(true)));return;}
  [...before.childNodes].forEach((n,i)=>update(n,after.childNodes[i]));
 };
 if(stage.firstElementChild?.classList.contains('aca-apparatus'))update(stage.firstElementChild,template.content.firstElementChild);
 else stage.replaceChildren(template.content);
}
