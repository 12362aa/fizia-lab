const fmt = value => new Intl.NumberFormat('en', { maximumFractionDigits: 3, useGrouping: false }).format(Math.abs(value) < 1e-9 ? 0 : value);
const p = a => a.map(v => v.toFixed(2)).join(' ');
const polar = (cx,cy,rx,ry,a) => [cx+rx*Math.cos(a*Math.PI/180),cy+ry*Math.sin(a*Math.PI/180)];
const arc = (cx,cy,rx,ry,a,b) => `M${p(polar(cx,cy,rx,ry,a))}A${rx} ${ry} 0 0 1 ${p(polar(cx,cy,rx,ry,b))}`;
const text = (x,y,s,c='') => `<text x="${x}" y="${y}" text-anchor="middle" class="gqa-label ${c}">${s}</text>`;

const rotorPoint = ([x,y]) => [180+(y-52)*.88,178+(x-280)*.9];
const rotorPolar=(cy,ry,a)=>rotorPoint(polar(280,cy,48,ry,a));
const rotorArc=(cy,ry,a,b)=>Array.from({length:37},(_,i)=>`${i?'L':'M'}${p(rotorPolar(cy,ry,a+(b-a)*i/36))}`).join('');
function rotor(state,uid) {
  const a=state.angle*Math.PI/180,dx=83*Math.sin(a)+26*Math.cos(a),dy=-20*Math.cos(a);
  const points=[[280-dx,173-dy-78],[280+dx,173+dy-78],[280+dx,173+dy+78],[280-dx,173-dy+78]].map(rotorPoint);
  const dc=state.connection==='dc',ringRy=dc?19:14,ca=rotorPolar(dc?340:320,ringRy,state.angle+90),cb=rotorPolar(dc?340:360,ringRy,state.angle+270);
  const endA=rotorPoint([280-.16*dx,251-.16*dy]),endB=rotorPoint([280+.16*dx,251+.16*dy]);
  const winding=`M${p(endA)}L${p(points[3])}L${p(points[0])}L${p(points[1])}L${p(points[2])}L${p(endB)}`;
  const insetLoop=j=>{const k=1-j*.04,c=[points.reduce((v,q)=>v+q[0],0)/4,points.reduce((v,q)=>v+q[1],0)/4];return points.map(q=>[c[0]+(q[0]-c[0])*k,c[1]+(q[1]-c[1])*k]);};
  return `<path d="M${p(rotorPoint([280,246]))}L${p(rotorPoint([280,385]))}" class="gqa-insulator" stroke-width="22"/>
    <path d="${winding}" stroke="#673c25" stroke-width="14" fill="none" stroke-linejoin="round"/>
    ${Array.from({length:5},(_,j)=>`<path d="M${insetLoop(j).map(p).join('L')}Z" class="gqa-turn"/>`).join('')}
    <path data-generator-coil points="${points.map(p).join(',')}" d="${winding}" class="gqa-coil"/>
    <path d="M${p(endA)}L${p(rotorPoint([273,279]))}L${p(ca)}" class="gqa-lead-a"/><path d="M${p(endB)}L${p(rotorPoint([287,286]))}L${p(cb)}" class="gqa-lead-b"/>
    ${text(endA[0]-9,endA[1]-14,'A','gqa-end-a')}${text(endB[0]+9,endB[1]+21,'B','gqa-end-b')}
    ${dc?`<path class="gb-segment-a gqa-segment-a" d="${rotorArc(340,19,state.angle+5,state.angle+175)}"/><path class="gb-segment-b gqa-segment-b" d="${rotorArc(340,19,state.angle+185,state.angle+355)}"/>`:
      `<ellipse cx="${rotorPoint([280,320])[0]}" cy="178" rx="12.32" ry="43.2" class="gb-ring gqa-ring"/><ellipse cx="${rotorPoint([280,360])[0]}" cy="178" rx="12.32" ry="43.2" class="gb-ring gqa-ring"/>`}
    <circle cx="${ca[0]}" cy="${ca[1]}" r="4" class="gqa-end-a"/><circle cx="${cb[0]}" cy="${cb[1]}" r="4" class="gqa-end-b"/>
    ${text(291,307,`θ = ${fmt(state.angle)}°`,'gqa-angle')}
    <path d="M291 178L${291+44*Math.sin(a)} ${178+40*Math.cos(a)}" class="gqa-normal"/>${text(291+48*Math.sin(a),188+40*Math.cos(a),'n','gqa-small')}`;
}
const post=(x,y,color)=>`<g><ellipse cx="${x}" cy="${y+4}" rx="8" ry="5" fill="#0c151c"/><circle cx="${x}" cy="${y}" r="5" fill="${color}" stroke="#d5d2b9" stroke-width="2"/></g>`;
const cord=(d,color)=>`<path d="${d}" class="gqa-cord-shadow"/><path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;

export function generatorApparatus(state,reading,uid) {
  const compact=matchMedia('(max-width:600px)').matches;
  return `<div class="gqa-console"><div class="gqa-view-controls" aria-label="مناظر جهاز المولد"><button type="button" data-action="view-all" aria-pressed="true">الجهاز كاملًا</button><button type="button" data-action="view-rotor" aria-pressed="false">تفاصيل الملف</button><button type="button" data-action="view-contacts" aria-pressed="false">الحلقات والفرش</button></div>
  <div class="gqa-stage" data-gqa-stage><svg class="gb-apparatus gqa-apparatus" data-gqa-compact="${compact}" viewBox="${compact?'0 0 400 670':'0 0 660 535'}" role="img" aria-label="مولد معمل أفقي: محور معدني في محملين، ملف نحاسي بين قطبي مغناطيس، وحلقات أو مبدل فوق عازل وفرش ثابتة على حوامل. اسحب مقبض الإدارة.">
  <defs>
    <linearGradient id="${uid}-metal"><stop stop-color="#33444b"/><stop offset=".32" stop-color="#d7e2df"/><stop offset=".55" stop-color="#8c9da0"/><stop offset="1" stop-color="#30474e"/></linearGradient>
    <linearGradient id="${uid}-copper"><stop stop-color="#744326"/><stop offset=".25" stop-color="#f7cb8d"/><stop offset=".55" stop-color="#b5793e"/><stop offset=".82" stop-color="#f4c48a"/><stop offset="1" stop-color="#83502f"/></linearGradient>
    <linearGradient id="${uid}-board" x2="0" y2="100%"><stop stop-color="#354752"/><stop offset="1" stop-color="#17242e"/></linearGradient>
    <linearGradient id="${uid}-ivory" x2="0" y2="100%"><stop stop-color="#fff3d4"/><stop offset="1" stop-color="#ded0a5"/></linearGradient>
    <marker id="${uid}-ga-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#8ec6df"/></marker>
  </defs>
  <rect x="3" y="3" width="${compact?394:654}" height="${compact?664:529}" rx="18" fill="url(#${uid}-board)"/>
  <path d="${compact?'M5 99L25 76H375L395 99V667H5Z':'M5 99L37 76H625L655 99V529H5Z'}" fill="#21343c"/>
  ${text(compact?200:330,30,'أدر المقبض وراقب الملف وتلامس الفرش','gqa-heading')}
  <g class="gqa-mechanism" transform="${compact?'translate(-43 37) scale(.72)':''}">
  <ellipse cx="334" cy="289" rx="245" ry="16" fill="#08131a" opacity=".6"/>
  <path d="M90 266L115 247H554L579 266V286H90Z" fill="#463e31" stroke="#a48d65"/>
  <path d="M90 286H579V294H90Z" fill="#151e23"/>
  <path d="M130 250V198H169V250M506 250V198H545V250" fill="url(#${uid}-metal)" stroke="#243b42" stroke-width="3"/>
  ${[150,525].map(x=>`<g><path d="M${x-22} 157h44v42h-44Z" fill="url(#${uid}-metal)" stroke="#15242d" stroke-width="2"/><ellipse cx="${x}" cy="178" rx="13" ry="18" fill="#1c2e35" stroke="#b7c4bd" stroke-width="4"/></g>`).join('')}
  <rect x="111" y="171.5" width="452" height="13" rx="6.5" fill="url(#${uid}-metal)"/>
  <path d="M204 87l15-13h150l16 13v43H204Z" fill="#7f3e37"/><rect x="204" y="87" width="166" height="44" rx="5" fill="#bf6554" stroke="#e08b72"/>
  <path d="M204 229l15-13h150l16 13v30H204Z" fill="#315a6e"/><rect x="204" y="229" width="166" height="34" rx="5" fill="#53849c" stroke="#86acc0"/>
  ${text(191,116,'N','gqa-pole')}${text(191,252,'S','gqa-pole')}
  <g data-gqa-field>${[236,280,324,355].map(x=>`<path d="M${x} 135V224" class="gb-field gqa-field" marker-end="url(#${uid}-ga-arrow)"/>`).join('')}</g>
  <g data-gqa-rotor>${rotor(state,uid)}</g>
  <g data-gqa-crank role="slider" tabindex="0" aria-label="مقبض إدارة المولد؛ اسحب أفقيًا لتغيير زاوية الفحص" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0">
    <ellipse cx="111" cy="178" rx="17" ry="48" class="gqa-wheel"/><g data-gqa-crank-arm></g><rect x="55" y="105" width="110" height="145" rx="20" class="gqa-crank-hit"/>
  </g>
  ${text(111,102,'مقبض الإدارة','gqa-small')}${text(460,91,'الحلقات والفرش','gqa-small')}
  <g data-gqa-brushes></g></g><g data-gqa-external></g>
  <g transform="${compact?'translate(2 42) scale(1.08)':''}">
  <path d="M30 346l12-12h168l12 12v134H30Z" fill="url(#${uid}-metal)" stroke="#0e2028" stroke-width="3"/>
  <rect x="37" y="347" width="177" height="125" rx="8" fill="#32454c"/>
  <rect x="46" y="356" width="159" height="91" rx="6" fill="url(#${uid}-ivory)" stroke="#15262b" stroke-width="3"/>
  ${Array.from({length:21},(_,i)=>{const a=(-65+i*6.5)*Math.PI/180;return `<path d="M${125+64*Math.sin(a)} ${432-64*Math.cos(a)}L${125+(i%5?58:52)*Math.sin(a)} ${432-(i%5?58:52)*Math.cos(a)}" stroke="#3c4a4b" stroke-width="1.2"/>`;}).join('')}
  <text x="125" y="384" text-anchor="middle" fill="#344346" font-size="13">0</text>
  <path data-gqa-needle d="M125 432V373" class="gqa-meter-needle"/><circle cx="125" cy="432" r="5" fill="#a19063"/>
  <text x="125" y="465" text-anchor="middle" fill="#f3e6c5" font-size="14" direction="ltr">I / Imax</text>
  ${post(62,477,'#bc624e')}${post(190,477,'#607d91')}</g>
  <g transform="${compact?'translate(-55 145) scale(.92)':''}">
  <g data-gqa-switch role="button" tabindex="0" aria-label="افتح دائرة الحمل">
    <path d="M286 442l9-8h105v49H286Z" fill="#4e3e2d" stroke="#a58f67"/>
    ${post(308,454,'#c3694e')}${post(380,454,'#6b8897')}
    <path data-gqa-switch-blade d="M308 454H380" class="gqa-switch-blade"/><rect x="278" y="409" width="135" height="85" rx="12" class="gqa-hit"/>
  </g>
  </g><g transform="${compact?'translate(-175 52) scale(.92)':''}"><path d="M451 362l10-8h144v42H451Z" fill="#3c4a49" stroke="#8b9a92"/><rect x="468" y="328" width="120" height="48" rx="12" fill="url(#${uid}-ivory)"/>
  ${Array.from({length:17},(_,i)=>`<path d="M${473+i*6.6} 328q-10 25 0 48" stroke="url(#${uid}-copper)" stroke-width="3.4" fill="none"/>`).join('')}
  <path data-gqa-glow d="M472 346H586" class="gqa-heater-glow"/>
  ${post(459,374,'#bd664e')}${post(605,374,'#617d91')}
  </g>
  ${text(compact?260:343,compact?622:511,'مفتاح الحمل','gqa-small')}${text(compact?332:528,compact?452:420,'حمل مقاوم R','gqa-small')}
  </svg></div><div class="gqa-instruments" aria-live="off"><div><span>زاوية الفحص θ</span><strong data-gqa-angle></strong></div><div><span>بين الفرشتين emf</span><strong data-gqa-output dir="ltr"></strong></div><div><span>تيار الحمل اللحظي</span><strong data-gqa-current dir="ltr"></strong></div></div><p class="gqa-contact-status" data-gqa-contact-status></p></div>`;

}

export function updateGeneratorApparatus(host,state,r,uid,view='all') {
  const dc=state.connection==='dc',a=state.angle*Math.PI/180;
  host.querySelector('[data-gqa-rotor]').innerHTML=rotor(state,uid);
  host.querySelector('[data-gqa-field]').style.display=state.field?'':'none';
  const crank=host.querySelector('[data-gqa-crank]');crank.setAttribute('aria-valuenow',fmt(state.angle));crank.setAttribute('aria-valuetext',`${fmt(state.angle)} درجة`);
  const end=[111+17*Math.sin(a),178-45*Math.cos(a)];
  host.querySelector('[data-gqa-crank-arm]').innerHTML=`<path d="M111 178L${p(end)}" class="gqa-crank-arm"/><ellipse cx="${end[0]}" cy="${end[1]}" rx="12" ry="9" class="gqa-crank-knob"/>`;
  const compact=host.querySelector('.gqa-apparatus').dataset.gqaCompact==='true';
  const x1=rotorPoint([280,dc?340:320])[0],x2=rotorPoint([280,dc?340:360])[0];
  host.querySelector('[data-gqa-brushes]').innerHTML=`${[[x1,134,-1,'F₁'],[x2,222,1,'F₂']].map(([x,y,sign,title])=>`<g><path d="M${x-12} ${y-sign*8}v${sign*42}h24v-${sign*42}" fill="#5f7379" stroke="#a7b7b7"/><rect x="${x-9}" y="${y-9}" width="18" height="18" rx="2" class="gqa-brush"/>${text(x+29,y+4,title,'gqa-small')}</g>`).join('')}`;
  const pA=compact?`M${x1*.72-43} 109C355 53 385 266 385 320S12 328 18 464Q17 543 69 557`:`M${x1} 100C566 56 624 196 624 298S28 294 24 413Q19 475 62 477`,pB=compact?'M207 557C215 604 214 563 228 563':'M190 477C225 492 263 464 308 454',pC=compact?'M295 563C353 544 218 438 247 396':'M380 454C432 467 428 391 459 374',pD=compact?`M382 396C389 449 377 245 ${x2*.72-43} 219`:`M605 374C649 373 644 259 ${x2} 253`;
  const path=`${pA}${pB}${pC}${pD}`;
  host.querySelector('[data-gqa-external]').innerHTML=`${cord(pA,'#c66b53')}${cord(pB,'#c66b53')}${cord(pC,'#c66b53')}${cord(pD,'#7794a7')}${r.current?`<path d="${path}" class="gqa-flow${r.current<0?' is-reversed':''}"/>`:''}${text(compact?332:530,compact?472:440,`R = ${fmt(state.resistance)} Ω`,'gqa-small')}`;
  host.querySelector('[data-gqa-switch-blade]').setAttribute('d',`M308 454L${state.closed?'380 454':'366 426'}`);
  const sw=host.querySelector('[data-gqa-switch]');sw.setAttribute('aria-label',state.closed?'افتح دائرة الحمل':'أغلق دائرة الحمل');sw.setAttribute('aria-pressed',String(state.closed));
  host.querySelector('[data-gqa-needle]').setAttribute('transform',`rotate(${r.peak?r.current/(r.peak/state.resistance)*55:0} 125 432)`);
  host.querySelector('[data-gqa-glow]').style.opacity=String(state.closed&&r.peak?Math.min(1,(r.output/r.peak)**2):0);
  for(const [k,v] of [['angle',`${fmt(state.angle)}°`],['output',`${fmt(r.output)} V`],['current',`${fmt(r.current)} A`]])host.querySelector(`[data-gqa-${k}]`).textContent=v;
  // Mechanical contact follows rotor position even when B or f makes emf zero.
  const contactSine=Math.sin(a),atGap=r.atZero||Math.abs(contactSine)<1e-9;
  host.querySelector('[data-gqa-contact-status]').textContent=dc?(atGap?'الفرشتان عند فجوتي العزل — تبديل الاتصال وemf = 0':contactSine>0?'اتصال الفرشتين: F₁ ↔ A، وF₂ ↔ B':'اتصال الفرشتين: F₁ ↔ B، وF₂ ↔ A'):'اتصال ثابت طوال الدوران: F₁ ↔ A، وF₂ ↔ B';
  const svg=host.querySelector('.gqa-apparatus');svg.setAttribute('viewBox',view==='rotor'?(compact?'76 83 180 180':'166 64 235 244'):view==='contacts'?(compact?'229 83 107 170':'386 65 133 222'):compact?'0 0 400 670':'0 0 660 535');
  host.querySelector('[data-gqa-stage]').dataset.view=view;
  for(const el of [crank,sw])el.setAttribute('tabindex',view==='all'||(view==='rotor'&&el===crank)?'0':'-1');
  host.querySelectorAll('[data-action^="view-"]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.action===`view-${view}`)));
}

export const generatorApparatusStyles = `<style>
.gqa-console{min-width:0;border:1px solid var(--gb-line);border-radius:16px;overflow:hidden;background:#142b30;color:#e6f2dc}.gqa-view-controls{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:10px}.generator-bench .gqa-view-controls button{background:#284640;border-color:#799b86;color:#edf4df;font-size:.85rem}.generator-bench .gqa-view-controls button[aria-pressed=true]{background:#476647;border-color:#c6d98e}.gqa-stage{direction:ltr;max-width:790px;margin:auto}.gqa-stage svg.gb-apparatus{display:block;width:100%;min-width:0;max-height:none;touch-action:pan-y}.gqa-stage[data-view=contacts] svg{aspect-ratio:1.45}.gqa-stage[data-view=rotor] svg{aspect-ratio:1.2}.gqa-label{font:17px Tajawal,Tahoma,Arial,sans-serif;fill:#e7efd4;direction:rtl;unicode-bidi:plaintext}.gqa-small{font-size:14px}.gqa-pole{font:700 28px Arial,sans-serif;fill:#fff}.gqa-board{fill:#19383b;stroke:#5a8078;stroke-width:2}.gqa-frame{stroke:#829e97;stroke-width:14;stroke-linejoin:round;fill:none}.gqa-bearing rect{fill:#708d84;stroke:#bdc9af;stroke-width:2}.gqa-bearing ellipse{fill:#263e3c;stroke:#d2dabe;stroke-width:3}.gqa-field{fill:none;stroke:#8fb9cb;opacity:.65;stroke-width:2}.gqa-normal{fill:none;stroke:#eda184;stroke-width:3;stroke-dasharray:5 3}.gqa-coil{stroke:#e2ae55;stroke-width:6;stroke-linejoin:round;fill:none}.gqa-lead-a{fill:none;stroke:#ed9b75;stroke-width:3}.gqa-lead-b{fill:none;stroke:#79b5d0;stroke-width:3}.gqa-end-a{fill:#ffd2b2}.gqa-end-b{fill:#b2e7f0}.gqa-insulator{fill:#243a36;stroke:#859c87;stroke-width:2}.gqa-ring{stroke:#d5a658;stroke-width:9;fill:none}.gqa-segment-a{fill:none;stroke:#de9070;stroke-width:12}.gqa-segment-b{fill:none;stroke:#71acc6;stroke-width:12}.gqa-brush{fill:#283536;stroke:#bac5b1;stroke-width:2}.gqa-wire{fill:none;stroke:#a7b8a7;stroke-width:3;stroke-linejoin:round}.gqa-flow{fill:none;stroke:#d5e488;stroke-width:3;stroke-dasharray:4 12;animation:gqa-flow 1s linear infinite}.gqa-flow.is-reversed{animation-direction:reverse}.gqa-current-arrow{fill:none;stroke:#e4ef9a;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.gqa-terminal{fill:#d5c390;stroke:#173436;stroke-width:2}.gqa-switch-blade{stroke:#e0cf91;stroke-width:6;stroke-linecap:round}.gqa-hit,.gqa-crank-hit{fill:transparent;cursor:pointer}.gqa-crank-hit{stroke:none}.gqa-crank-arm{stroke:#b9c7b5;stroke-width:9;stroke-linecap:round}.gqa-wheel{fill:#223c39;stroke:#9aae8e;stroke-width:4}.gqa-crank-knob{fill:#bc8750;stroke:#f2d19d;stroke-width:2}.gqa-crank-hit,.gqa-crank-arm,.gqa-crank-knob,.gqa-wheel{cursor:ew-resize}.gqa-load-body{fill:#c8bb96;stroke:#e5d8b4;stroke-width:2}.gqa-heater,.gqa-heater-glow{stroke:#615243;stroke-width:3;fill:none}.gqa-heater-glow{stroke:#f6a458;stroke-width:7;filter:drop-shadow(0 0 6px #ed9a4f)}.gqa-meter-case{fill:#4d665d;stroke:#a9baa1;stroke-width:2}.gqa-meter-glass{fill:#ece9cf}.gqa-meter-arc{stroke:#425047;fill:none;stroke-width:1.5}.gqa-meter-zero{font:13px Arial;fill:#2b413b}.gqa-meter-needle{fill:none;stroke:#a34833;stroke-width:2.5;stroke-linecap:round}.gqa-instruments{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;padding:9px 12px;background:#10272b;direction:rtl}.gqa-instruments>div{display:grid;gap:5px;min-width:0;text-align:center}.gqa-instruments span{font-size:.8rem;color:#c2d1b8}.gqa-instruments strong{font:700 1.1rem Arial,sans-serif;color:#e9ecad;overflow-wrap:anywhere}.generator-bench .gqa-contact-status{color:#d8e8ca;margin:0;padding:9px 12px;text-align:center;line-height:1.6;font-size:.87rem}.gqa-apparatus [role]:focus-visible{outline:none;filter:drop-shadow(0 0 6px #ffcf63)}.gqa-apparatus [role=slider],.gqa-apparatus [role=button]{touch-action:none}.gb-scroll:has(.gqa-console){background:transparent;overflow:hidden;border:0}.gb-plot{min-width:0!important}.generator-bench .gb-scroll:has(.gb-plot){overflow:hidden}.gb-plot text{font-size:15px}@keyframes gqa-flow{to{stroke-dashoffset:-32}}@media(max-width:520px){.gqa-view-controls{padding:8px 4px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.generator-bench .gqa-view-controls button{font-size:.73rem;padding:5px 7px;min-height:44px}.gqa-instruments{padding:10px 7px;gap:5px}.gqa-instruments span{font-size:.7rem}.gqa-instruments strong{font-size:.94rem}.gqa-contact-status{font-size:.76rem}.gqa-stage{max-width:520px}.gqa-stage svg.gb-apparatus{max-height:none}}@media(prefers-reduced-motion:reduce){.gqa-console *{animation:none!important;transition:none!important}}
.gqa-console{background:#16262f}.gqa-label{fill:#e6ece8}.gqa-heading{font-size:19px;font-weight:700}.gqa-cord-shadow{fill:none;stroke:#08141b;stroke-width:9;stroke-linecap:round;opacity:.55;transform:translateY(4px)}.gqa-turn{fill:none;stroke:#e5b579;stroke-width:1.2;stroke-linejoin:round}.gqa-coil{stroke:#e9ba7e;stroke-width:2.5}.gqa-insulator{stroke:#26363d;fill:none}.gqa-ring{stroke:#d8b57c;stroke-width:7}.gqa-stage[data-view=contacts] svg{aspect-ratio:133/222}.gqa-stage[data-view=rotor] svg{aspect-ratio:235/244}.gqa-stage .gqa-small{font-size:14px}.gqa-stage .gqa-pole{font-size:25px}.gqa-stage .gqa-meter-needle{stroke-width:2.6}.gqa-stage .gqa-flow{stroke:#ffe2a1;stroke-width:2;stroke-dasharray:4 15;pointer-events:none}.gqa-stage .gqa-field{opacity:.55}.gqa-stage .gqa-crank-hit{touch-action:none}.gqa-stage .gqa-wheel{stroke:#9caeab;fill:#2b3e46}.gqa-instruments{background:#182c35}.gqa-view-controls{background:#1d323c}.generator-bench .gqa-view-controls button{background:#293f4b;border-color:#667d87}.generator-bench .gqa-view-controls button[aria-pressed=true]{background:#4b6269}.gqa-console .gqa-contact-status{background:#1b303a;color:#e1e7dd}
</style>`;
