import { motorPhase } from '../physics/chapter3.js';

const fmt = (value, digits=0) => new Intl.NumberFormat('ar-EG',{maximumFractionDigits:digits}).format(value);
const pt = p => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;

export const motorApparatusStyle = `<style>
.motor-lab{--motor-force:#bd514a}[data-theme="dark"] .motor-lab{--motor-force:#ed9a90}
.motor-stage.motor-device-stage{overflow:hidden;background:var(--motor-paper);border:1px solid var(--motor-line);touch-action:pan-y}
.motor-device-stage .motor-machine{display:grid;grid-template-columns:minmax(280px,1.35fr) minmax(210px,1fr);gap:.7rem;padding:.7rem;align-items:center;direction:ltr}
.motor-machine-svg{width:100%!important;min-width:0!important;max-height:620px;display:block;aspect-ratio:350/480;overflow:hidden;background:var(--motor-fill);border-radius:.8rem;user-select:none}
.motor-machine-svg text{font-family:Tajawal,Tahoma,Arial,sans-serif;text-anchor:middle;dominant-baseline:middle;fill:var(--motor-ink);font-weight:650;font-size:15px}
.motor-machine-svg .mma-small{font-size:12px;fill:var(--motor-soft)}.motor-machine-svg .mma-letter{font-size:17px;paint-order:stroke;stroke:var(--motor-paper);stroke-width:3px;stroke-linejoin:round}
.motor-machine-svg .mma-wire{fill:none;stroke:var(--motor-accent);stroke-width:4;stroke-linejoin:round;stroke-linecap:round}
.motor-machine-svg [role=button],.motor-machine-svg [role=slider]{cursor:pointer;outline:none}
.motor-machine-svg [role=slider]{touch-action:none}.motor-machine-svg [role=slider]:focus-visible .mma-hit,.motor-machine-svg [role=button]:focus-visible .mma-hit{stroke:#d6921d;stroke-width:4}
.motor-machine-svg .mma-hit{stroke:transparent;stroke-width:3;fill:transparent}
.motor-machine-svg .mma-flow{fill:none;stroke:#f5fdf9;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}
.motor-machine-state{direction:rtl;display:grid;gap:.7rem;align-content:start;min-width:0}
.motor-machine-state h4{margin:0}.motor-machine-state p{font-size:.92rem}.motor-contact-readout{display:grid;gap:.45rem;padding:.75rem;background:var(--motor-fill);border:1px solid var(--motor-line);border-radius:.7rem}
.motor-contact-pair{display:flex;justify-content:space-between;gap:.5rem;direction:ltr}.motor-contact-pair span{padding:.3rem .45rem;border-radius:.45rem;background:var(--motor-paper);font-size:.92rem}
.motor-torque-track{height:10px;background:var(--motor-line);border-radius:20px;overflow:hidden}.motor-torque-track span{display:block;height:100%;background:var(--motor-accent)}
.motor-direct-hint{padding:.65rem .75rem;border-inline-start:3px solid var(--motor-accent);background:var(--motor-fill);font-size:.87rem!important}
.motor-lab .motor-views{display:flex}.motor-views button{flex:1;min-width:min(100%,115px)}.motor-lab .motor-help{display:block}
.motor-lab .motor-views [aria-pressed=true]{background:var(--motor-fill)}
.motor-lab .motor-notebook{display:grid;gap:.7rem;border-top:1px solid var(--motor-line);padding-top:1rem;min-width:0}
.motor-notebook-scroll{overflow:auto;max-height:350px}.motor-notebook table{border-collapse:collapse;width:100%;min-width:400px;font-size:.9rem}.motor-notebook :is(th,td){border-bottom:1px solid var(--motor-line);padding:.6rem;text-align:center}.motor-notebook th{background:var(--motor-fill)}
.motor-samples{display:grid;gap:.6rem}.motor-sample{display:grid;grid-template-columns:62px 1fr 55px;align-items:center;gap:.5rem}.motor-sample-track{height:12px;background:var(--motor-fill);border:1px solid var(--motor-line);border-radius:20px;overflow:hidden;direction:ltr}.motor-sample-track span{display:block;height:100%;background:var(--motor-accent)}
@media(max-width:760px){.motor-device-stage .motor-machine{grid-template-columns:minmax(0,1fr);padding:.35rem}.motor-machine-svg{max-height:none}.motor-machine-state{gap:.5rem}.motor-contact-readout{padding:.65rem}.motor-contact-pair span{font-size:.9rem}.motor-lab .motor-views button{font-size:.9rem;padding:.5rem}.motor-machine-state p{font-size:.9rem}.motor-direct-hint{font-size:.85rem!important}.motor-svg-label{font-size:16px}}
@media(prefers-reduced-motion:reduce){.motor-machine-svg *{animation:none!important;transition:none!important}}

.motor-machine-svg{background:#192d36}.motor-machine-svg text{fill:#e3eae5}.motor-machine-svg .mma-small{fill:#cedbdc}.motor-machine-svg .mma-letter{fill:#fff1cb;stroke:#243840;stroke-width:2}.motor-machine-svg .mma-wire{stroke:#cf8b67;stroke-width:4.5}.motor-machine-svg [data-motor-core]{filter:drop-shadow(2px 4px 2px #07192388)}.motor-machine-svg [data-motor-core] path{stroke:#92a8aa}.motor-machine-svg [data-motor-crank]>circle:first-child{fill:#213a46;stroke:#aab9b4}.motor-machine-svg [data-motor-brush] rect{fill:#263c43;stroke:#b4c1b8}.motor-machine-svg [data-motor-brush] circle{stroke:#f7ddb3}.motor-machine-svg [data-motor-switch-art] rect{fill:#645036;stroke:#c1a477}.motor-machine-svg [data-motor-rheostat] text{fill:#e4e3cd}
@media(max-width:600px){.motor-device-stage .motor-machine{padding:3px}.motor-machine-svg{border-radius:11px}}
</style>`;

export function motorApparatusMarkup() {
  return `<div class="motor-machine">
    <svg class="motor-machine-svg" data-motor-machine viewBox="0 0 350 480" role="group" aria-label="محرك على قاعدة، ملف وقلب دواران على محور بين محملين، ومبدل وفرشتان متصلتان ببطارية ومفتاح">
      <defs>
        <linearGradient id="mma-steel" x1="0" x2="1"><stop stop-color="#708886"/><stop offset=".45" stop-color="#d2dfdc"/><stop offset="1" stop-color="#687f80"/></linearGradient>
        <linearGradient id="mma-copper" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f2bc70"/><stop offset=".5" stop-color="#bc7631"/><stop offset="1" stop-color="#e4a54f"/></linearGradient>
        <linearGradient id="mma-room" x2="0" y2="100%"><stop stop-color="#354a56"/><stop offset="1" stop-color="#142730"/></linearGradient>
        <linearGradient id="mma-red" x2="0" y2="100%"><stop stop-color="#dc8a70"/><stop offset="1" stop-color="#994a40"/></linearGradient>
        <linearGradient id="mma-blue" x2="0" y2="100%"><stop stop-color="#83b1c2"/><stop offset="1" stop-color="#355f78"/></linearGradient>
        <linearGradient id="mma-base" x2="0" y2="100%"><stop stop-color="#927149"/><stop offset=".4" stop-color="#59432f"/><stop offset="1" stop-color="#2b302c"/></linearGradient>
        <marker id="mma-field-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--motor-accent)"/></marker>
        <marker id="mma-current-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#f5fdf9"/></marker>
      </defs>
      <g data-motor-drawing></g>
      <g data-motor-crank role="slider" tabindex="0" aria-label="أدر محور الملف يدويًا؛ اسحب أفقيًا أو استخدم الأسهم" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0">
        <circle cx="175" cy="39" r="23" fill="var(--motor-paper)" stroke="var(--motor-soft)" stroke-width="2"/>
        <g data-motor-crank-mark><path d="M175 39L190 39" stroke="#567c78" stroke-width="6" stroke-linecap="round"/><circle cx="190" cy="39" r="6" fill="var(--motor-accent)" stroke="var(--motor-paper)" stroke-width="1.5"/></g>
        <circle class="mma-hit" cx="175" cy="39" r="32"/>
      </g>
      <g data-motor-source role="button" tabindex="0" data-motor-action="reverse-source" aria-label="اعكس قطبي البطارية">
        <rect class="mma-hit" x="83" y="390" width="108" height="64" rx="9"/>
      </g>
      <g data-motor-device-switch role="button" tabindex="0" data-motor-action="switch" aria-label="افتح المفتاح">
        <rect class="mma-hit" x="207" y="390" width="65" height="64" rx="8"/>
      </g>
    </svg>
    <aside class="motor-machine-state" aria-label="تفسير الجهاز وقراءته">
      <div class="motor-contact-readout"><h4>على الجهاز الآن</h4><div data-motor-device-plane></div><strong data-motor-device-torque></strong><div class="motor-torque-track" aria-hidden="true"><span data-motor-torque-bar></span></div><p data-motor-device-direction></p></div>
      <div class="motor-contact-readout"><h4>اتصال الفرشتين الثابتتين</h4><div class="motor-contact-pair"><span data-motor-contact-left></span><span data-motor-contact-right></span></div><p data-motor-device-contact-note></p></div>
      <p class="motor-direct-hint">أدر المقبض أعلى المحور بالسحب أفقيًا أو بالأسهم. اضغط المفتاح على القاعدة لفتح الدائرة، واضغط البطارية لعكس قطبيها.</p>
      <p>الملف والقلب والمبدل تدور معًا. المحملان والفرشتان ثابتة. تظهر الأسلاك المعزولة على المحور بلونَي طرفَي الملف. القلب مكشوف لتتبّع الجانب الخلفي؛ يُرسم بخط متقطع.</p>
    </aside>
  </div>`;
}

function arcPath(cx,cy,rx,ry,start,end) {
  return Array.from({length:25},(_,i)=>{const t=(start+(end-start)*i/24)*Math.PI/180;return `${i?'L':'M'}${(cx+rx*Math.cos(t)).toFixed(2)} ${(cy+ry*Math.sin(t)).toFixed(2)}`;}).join('');
}

// θ is measured from the maximum-torque plane, toward the initial force on AB.
// x is right, y is up, z is toward the viewer. Drawing projection alone is not
// a field or mechanical model. The original motorPhase supplies commutation.
export function updateMotorApparatus(host,{angleDeg,closed,sourceSign=1,fieldSign=1,view='whole'}) {
  const phase=motorPhase(angleDeg), theta=phase.angleDeg*Math.PI/180;
  const contact=phase.currentSign, current=closed?contact*sourceSign:0;
  const torque=closed?phase.relativeTorque:0, direction=sourceSign*fieldSign;
  const r=64, top=109, bottom=239, cx=175;
  const project=(u,y)=>({x:cx+u*Math.cos(theta)-u*Math.sin(theta)*.46,y:y+u*Math.sin(theta)*.24});
  const A=project(r,top), B=project(r,bottom), C=project(-r,bottom), D=project(-r,top);
  const gA=project(8,top),gD=project(-8,top),leadA=project(18,307),leadD=project(-18,307);
  const side=(a,b,name,sign,color)=>{
    const start={x:a.x+(b.x-a.x)*.68,y:a.y+(b.y-a.y)*.68},end={x:a.x+(b.x-a.x)*.32,y:a.y+(b.y-a.y)*.32};
    const from=sign>0?start:end,to=sign>0?end:start;
    const back=name==='AB'?Math.sin(theta)>1e-8:Math.sin(theta)<-1e-8;
    return `<path data-motor-side="${name}" data-depth="${back?'back':'front'}" d="M${pt(a)}L${pt(b)}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" ${back?'stroke-dasharray="6 5" opacity=".75"':''}/>
      ${current?`<path data-motor-current="${name}" data-current-sign="${sign}" d="M${pt(from)}L${pt(to)}" class="mma-flow" marker-end="url(#mma-current-tip)"/>`:''}`;
  };
  const force=(a,b,sign,name)=>{
    if(!current)return '';
    const x=(a.x+b.x)/2+(a.x>=cx?23:-23),y=(a.y+b.y)/2;
    return `<g data-motor-force="${name}" data-force-sign="${sign}"><circle cx="${x}" cy="${y}" r="15" fill="var(--motor-paper)" stroke="var(--motor-force)" stroke-width="2"/><text x="${x}" y="${y+1}" style="fill:var(--motor-force);font-size:24px">${sign>0?'⊙':'⊗'}</text><text x="${x}" y="${y-24}" style="fill:var(--motor-force);font-size:13px">F</text></g>`;
  };
  const coilOutline=`M${pt(gD)}L${pt(D)}M${pt(C)}L${pt(B)}M${pt(A)}L${pt(gA)}`;
  const segment=(label,index)=>{
    const center=(index?0:180)+phase.angleDeg,start=center-87,end=center+87;
    const outer=arcPath(cx,315,37,16,start,end),inner=arcPath(cx,315,18,8,end,start);
    const lt=(center*Math.PI/180),lx=cx+27*Math.cos(lt),ly=315+12*Math.sin(lt);
    return `<g data-motor-segment="${label}"><path d="${outer}L${cx+18*Math.cos(end*Math.PI/180)} ${315+8*Math.sin(end*Math.PI/180)}${inner.replace(/^M/,'L')}Z" fill="${index?'#d69a52':'#ba7633'}" stroke="var(--motor-paper)" stroke-width="1.5"/><text x="${lx}" y="${ly}" style="font-size:13px;fill:#152524;paint-order:stroke;stroke:#e4bc80;stroke-width:2px">${label}</text></g>`;
  };
  const wall= index=>{
    const center=(index?0:180)+phase.angleDeg;
    return [-2,-1,0,1,2].map(turn=>{
      const start=Math.max(0,center-87+360*turn),end=Math.min(180,center+87+360*turn);
      if(end<=start)return '';
      const topArc=arcPath(cx,315,37,16,start,end),bottomArc=arcPath(cx,336,37,16,end,start);
      return `<path d="${topArc}${bottomArc.replace(/^M/,'L')}Z" fill="${index?'#d69a52':'#ba7633'}" stroke="#94642d" stroke-width=".6"/>`;
    }).join('');
  };
  const brushLeft=contact>0?'x':contact<0?'y':'فجوة',brushRight=contact>0?'y':contact<0?'x':'فجوة';
  const svg=host.querySelector('[data-motor-machine]');
  svg.setAttribute('viewBox',view==='rotor'?'8 3 334 286':view==='circuit'?'45 280 285 196':'0 0 350 480');
  svg.style.aspectRatio=view==='rotor'?'334 / 286':view==='circuit'?'285 / 196':'350 / 480';
  svg.dataset.view=view;
  svg.querySelector('[data-motor-drawing]').innerHTML=`
    <rect x="1" y="1" width="348" height="478" rx="14" fill="url(#mma-room)"/>
    <path d="M4 95L27 78H323L346 95V475H4Z" fill="#21353e"/>
    <ellipse cx="175" cy="374" rx="157" ry="12" fill="var(--motor-line)" opacity=".45"/>
    <path d="M20 357H330V374L320 381H30L20 374Z" fill="url(#mma-base)" stroke="#a58d67"/>
    <path d="M20 357L34 347H316L330 357Z" fill="#8a7454" stroke="var(--motor-soft)"/>
    <path d="M31 383h34v7H31M285 383h34v7h-34" fill="#0e1c22"/>
    <path d="M88 350V88Q88 69 108 69H242Q262 69 262 88V350" fill="none" stroke="#748c86" stroke-width="10"/>
    ${[35,315].map(x=>`<ellipse cx="${x}" cy="360" rx="5" ry="2.5" fill="#4c625e"/>`).join('')}
    <g data-motor-shaft><path d="M175 56V354" stroke="#4c6260" stroke-width="10"/><path d="M173 56V354" stroke="#c6d8d3" stroke-width="4"/></g>
    <g data-motor-bearing="top"><rect x="156" y="69" width="38" height="24" rx="7" fill="url(#mma-steel)" stroke="#4c625e" stroke-width="2"/><ellipse cx="175" cy="79" rx="9" ry="4" fill="#667e78"/><ellipse cx="175" cy="78" rx="4" ry="2" fill="#c6d8d3"/></g>
    <g data-motor-field="${fieldSign}">
      <path d="M18 107L32 95H70L82 107V248L70 260H18Z" fill="${fieldSign>0?'#b95550':'#4a8295'}" stroke="var(--motor-soft)"/><path d="M18 107H64V260H18Z" fill="url(#mma-${fieldSign>0?'red':'blue'})"/><path d="M64 107L82 95V248L64 260Z" fill="${fieldSign>0?'#a6433d':'#3c6b7d'}"/>
      <path d="M268 107L282 95H320L332 107V248L320 260H268Z" fill="${fieldSign>0?'#4a8295':'#b95550'}" stroke="var(--motor-soft)"/><path d="M268 107H314V260H268Z" fill="url(#mma-${fieldSign>0?'blue':'red'})"/><path d="M314 107L332 95V248L314 260Z" fill="${fieldSign>0?'#3c6b7d':'#a6433d'}"/>
      <text x="41" y="181" style="font-size:29px;fill:white">${fieldSign>0?'N':'S'}</text><text x="292" y="181" style="font-size:29px;fill:white">${fieldSign>0?'S':'N'}</text>
      ${[113,150,200,237].map(y=>`<path d="M${fieldSign>0?85:265} ${y}H${fieldSign>0?265:85}" fill="none" stroke="var(--motor-accent)" stroke-width="1.3" opacity=".7" marker-end="url(#mma-field-tip)"/>`).join('')}
    </g>
    <path d="M${pt(gD)}L${pt(project(-10,130))}L${pt(leadD)}M${pt(gA)}L${pt(project(10,130))}L${pt(leadA)}" fill="none" stroke="#987044" stroke-width="4"/>
    <path d="${coilOutline}" fill="none" stroke="#a87338" stroke-width="11" stroke-linejoin="round"/>
    <g data-motor-core aria-label="قلب من أقراص معزولة يدور مع الملف">
      <path d="M123 133V215C123 235 227 235 227 215V133" fill="url(#mma-steel)" stroke="#5f7670"/>
      ${[140,153,166,179,192,205,218].map(y=>`<path d="M123 ${y}C123 ${y+17} 227 ${y+17} 227 ${y}" fill="none" stroke="var(--motor-paper)" stroke-width="2.5"/>`).join('')}
      <ellipse cx="175" cy="133" rx="52" ry="13" fill="#b7cac2" stroke="#5f7670"/>
      <path d="M${pt(project(30,135))}L${pt(project(30,219))}" fill="none" stroke="#67877a" stroke-width="4" opacity=".75"/>
    </g>
    ${Array.from({length:5},(_,j)=>{const rj=r-j*2.3,topj=top+j*2.1,bottomj=bottom-j*2.1;return `<path d="M${pt(project(rj,topj))}L${pt(project(rj,bottomj))}L${pt(project(-rj,bottomj))}L${pt(project(-rj,topj))}Z" fill="none" stroke="url(#mma-copper)" stroke-width="1.5" stroke-linejoin="round"/>`;}).join('')}
    <path d="${coilOutline}" fill="none" stroke="url(#mma-copper)" stroke-width="6" stroke-linejoin="round"/>
    ${side(A,B,'AB',current,'#c78232')}${side(D,C,'CD',-current,'#487d9f')}
    ${[[A,'A'],[B,'B'],[C,'C'],[D,'D']].map(([p,l])=>`<text x="${p.x+(p.x>=cx?13:-13)}" y="${p.y+(l==='A'||l==='D'?-9:13)}" class="mma-letter">${l}</text>`).join('')}
    ${force(A,B,-current*fieldSign,'AB')}${force(D,C,current*fieldSign,'CD')}
    <text x="175" y="276" class="mma-small">القلب والملف على محور واحد</text>
    <g data-motor-commutator data-angle="${phase.angleDeg}">
      <path d="M138 315V336C138 357 212 357 212 336V315" fill="#61675b" stroke="#475248"/>
      ${wall(0)}${wall(1)}
      ${segment('x',0)}${segment('y',1)}
      <path d="M${pt(leadD)}L${cx-18*Math.cos(theta)} ${315-8*Math.sin(theta)}" fill="none" stroke="#487d9f" stroke-width="3"/><path d="M${pt(leadA)}L${cx+18*Math.cos(theta)} ${315+8*Math.sin(theta)}" fill="none" stroke="#c78232" stroke-width="3"/>
      <ellipse cx="175" cy="315" rx="7" ry="3" fill="#668077"/>
    </g>
    <path d="M101 326V345H124V326M224 326V345H247V326" fill="url(#mma-steel)" stroke="#758d92"/>
    <path d="M109 347h40v8h-40M205 347h40v8h-40" fill="#59422d" stroke="#b29665"/>
    <g data-motor-brush="left" data-contact="${brushLeft}"><rect x="102" y="305" width="36" height="20" rx="3" fill="#5e7470" stroke="#324e47" stroke-width="2"/><path d="M104 310H132" stroke="#aebfba" stroke-width="2"/><circle cx="138" cy="315" r="4" fill="${current?'#e1a83e':'var(--motor-paper)'}" stroke="var(--motor-ink)"/><text x="115" y="294">F₁</text></g>
    <g data-motor-brush="right" data-contact="${brushRight}"><rect x="212" y="305" width="36" height="20" rx="3" fill="#5e7470" stroke="#324e47" stroke-width="2"/><path d="M218 310H244" stroke="#aebfba" stroke-width="2"/><circle cx="212" cy="315" r="4" fill="${current?'#e1a83e':'var(--motor-paper)'}" stroke="var(--motor-ink)"/><text x="234" y="294">F₂</text></g>
    <g data-motor-bearing="bottom"><path d="M154 342H196L202 354H148Z" fill="url(#mma-steel)" stroke="#4c625e"/><ellipse cx="175" cy="345" rx="8" ry="3" fill="#5b726b"/></g>
    <path class="mma-wire" d="M102 315C39 311 42 359 56 378S83 390 109 386M165 386C192 363 211 376 220 414M260 414Q282 432 302 414M302 382C326 350 306 311 248 315"/>
    <g data-motor-rheostat aria-label="مقاومة متغيرة لتحديد التيار؛ قيمتها ثابتة أثناء مقارنة الزوايا"><rect x="293" y="382" width="18" height="32" rx="4" fill="#b4ad8e" stroke="#827151"/>${[386,391,396,401,406,411].map(y=>`<path d="M294 ${y}H310" stroke="#75684b" stroke-width="1.5"/>`).join('')}<path d="M316 377L299 404" stroke="var(--motor-ink)" stroke-width="2"/><path d="M297 397L299 404L306 402" fill="none" stroke="var(--motor-ink)" stroke-width="2"/><text x="305" y="446" style="font-size:11px">ريوستات</text></g>
    <g data-motor-battery><path d="M94 394l8-7h86v42l-8 7Z" fill="#1a303a" stroke="#6e858b"/><rect x="94" y="394" width="86" height="42" rx="5" fill="#405d6a" stroke="#284c40" stroke-width="2"/><path d="M101 394V386H116V394M158 394V386H173V394" fill="#b5c8bd" stroke="#567364"/><text x="109" y="415" style="fill:white;font-size:23px">${sourceSign>0?'+':'−'}</text><text x="165" y="415" style="fill:white;font-size:23px">${sourceSign>0?'−':'+'}</text><text x="137" y="417" style="fill:white;font-size:12px">DC</text></g>
    <g data-motor-switch-art><rect x="211" y="399" width="58" height="30" rx="5" fill="#c4b493" stroke="#827151"/><circle cx="220" cy="414" r="4" fill="#57796a"/><circle cx="260" cy="414" r="4" fill="#57796a"/><path d="M220 414L${closed?'260 414':'250 394'}" stroke="#e5c68c" stroke-width="6" stroke-linecap="round"/></g>
    <text x="135" y="452">بطارية مستمرة</text><text x="240" y="452">${closed?'مفتاح مغلق':'مفتاح مفتوح'}</text>
    <text x="175" y="469" class="mma-small">${phase.atCommutation?'عبور الفجوة · عزم صفر':`زاوية الدوران ${fmt(phase.angleDeg)}° · عزم ${fmt(torque*100)}٪`}</text>
  `;
  const crank=svg.querySelector('[data-motor-crank]');
  crank.setAttribute('tabindex',view==='circuit'?'-1':'0');
  crank.setAttribute('aria-valuenow',String(Math.round(phase.angleDeg)));
  crank.setAttribute('aria-valuetext',`${fmt(phase.angleDeg)} درجة، عزم ${fmt(torque*100)} بالمائة`);
  svg.querySelector('[data-motor-crank-mark]').setAttribute('transform',`rotate(${phase.angleDeg} 175 39)`);
  svg.querySelector('[data-motor-device-switch]').setAttribute('aria-label',closed?'افتح المفتاح':'أغلق المفتاح');
  for(const target of svg.querySelectorAll('[role="button"]'))target.setAttribute('tabindex',view==='rotor'?'-1':'0');
  host.querySelector('[data-motor-device-plane]').textContent=phase.atCommutation?'مستوى الملف عمودي على المجال':phase.angleDeg%180===0?'مستوى الملف موازٍ للمجال':'يتغير ذراع الازدواج مع دوران الملف';
  host.querySelector('[data-motor-device-torque]').textContent=`مقدار العزم النسبي ${fmt(torque*100,1)}٪`;
  host.querySelector('[data-motor-torque-bar]').style.width=`${torque*100}%`;
  host.querySelector('[data-motor-device-direction]').textContent=torque?`اتجاه العزم ${direction>0?'مع زاوية الدوران الموجبة':'عكس زاوية الدوران الموجبة'}`:phase.atCommutation&&closed?'في المحرك الحقيقي يعبر هذا الموضع بقصوره الذاتي':'لا عزم مغناطيسي والدائرة مفتوحة';
  host.querySelector('[data-motor-contact-left]').textContent=`F₁ ${sourceSign>0?'+':'−'} ↔ ${brushLeft}`;
  host.querySelector('[data-motor-contact-right]').textContent=`F₂ ${sourceSign>0?'−':'+'} ↔ ${brushRight}`;
  host.querySelector('[data-motor-device-contact-note]').textContent=!closed?'التلامس الميكانيكي قائم؛ المصدر مفصول والتيار صفر.':phase.atCommutation?'الفرشتان عند الشقين المعزولين. تتبدل القطعتان بعد عبور الموضع.':`التيار داخل الملف ${current>0?'D→C→B→A':'A→B→C→D'}. يتبادل النصفان الاتصال كل نصف دورة.`;
}
