const fmt=(n,d=2)=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:d}).format(Math.abs(n)<1e-9?0:n).replace(/\u061c/g,'');
const label=(x,y,t,c='')=>`<text x="${x}" y="${y}" class="${c}">${t}</text>`;

export const lcApparatusStyle=`<style>
.lc-stage.lca-stage{overflow:hidden;background:var(--surface);min-width:0;max-width:100%}.lca-layout{display:grid;grid-template-columns:minmax(280px,1.5fr) minmax(180px,1fr);gap:.8rem;padding:.7rem;align-items:center;direction:ltr}.lc-stage svg.lca-machine{display:block;width:100%;min-width:0;height:auto;max-height:720px;background:#192e30;border-radius:14px;user-select:none;touch-action:pan-y}
.lc-stage svg.lca-machine text{font:650 15px Tajawal,Tahoma,Arial,sans-serif;fill:#f3f7ec;text-anchor:middle;dominant-baseline:middle}.lc-stage svg.lca-machine .lca-small{font-size:12px;fill:#d4e1d7}.lc-stage svg.lca-machine .lca-plate-name{font:bold 16px Arial,sans-serif;fill:#f7f9ef;paint-order:stroke;stroke:#173235;stroke-width:4px}.lc-stage svg.lca-machine .lca-plate-charge{font:bold 19px Arial,sans-serif;fill:#702b82;paint-order:stroke;stroke:#f2f6ed;stroke-width:.5px}.lca-wire{fill:none;stroke:#e7896c;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;filter:url(#lca-cable-shadow)}.lca-machine [role=button]{cursor:pointer;outline:none;touch-action:manipulation}.lca-machine [aria-disabled=true]{cursor:default}.lca-hit{fill:transparent;stroke:transparent;stroke-width:3}.lca-machine [role=button]:focus-visible .lca-hit{stroke:#fff1a8;stroke-width:4}.lc-stage .lca-machine .lca-switch-label{fill:#172d2b;font-size:13px;font-weight:800}.lc-stage .lca-machine .lca-value{fill:#c7f5ae;font:700 14px Consolas,monospace}.lc-stage .lca-machine .lca-electric-line{stroke:#79d4f1}.lc-stage .lca-machine .lca-magnetic-line{stroke:#f4ca72}
.lca-machine[data-view=coil] :is([data-lca-capacitor],.lca-cap-label),.lca-machine[data-view=capacitor] :is([data-lca-coil],.lca-coil-label){visibility:hidden}
.lca-state{display:grid;align-content:start;gap:.65rem;min-width:0;direction:rtl}.lca-state p{margin:0;line-height:1.8;font-size:.91rem}.lca-state h4{margin:0}.lca-state-card{background:var(--surface-soft);border:1px solid var(--line);border-radius:12px;padding:.7rem;display:grid;gap:.5rem}.lca-ratios{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}.lca-ratios>div{display:grid;gap:.35rem;min-width:0}.lca-ratios span{font-size:.82rem;color:var(--ink-soft)}.lca-ratios strong{font-size:1.1rem}.lca-meters{display:grid;gap:.45rem}.lca-meter{height:10px;border-radius:10px;background:var(--line);overflow:hidden;direction:ltr}.lca-meter span{display:block;height:100%}.lca-electric-meter span{background:var(--lc-electric)}.lca-magnetic-meter span{background:var(--lc-magnetic)}.lc-bench .lc-pan button{font-size:.9rem;min-width:min(100%,100px)}
@media(max-width:760px){.lca-layout{grid-template-columns:minmax(0,1fr);padding:.35rem;gap:.5rem}.lca-state{gap:.5rem}.lca-state-card{padding:.65rem}.lc-stage svg.lca-machine{max-height:none}.lca-state p{font-size:.88rem}}
@media(prefers-reduced-motion:reduce){.lca-machine *{animation:none!important;transition:none!important}}
</style>`;

export function lcApparatusMarkup(){
  return `<div class="lca-layout"><svg class="lca-machine" data-lca-machine viewBox="0 0 380 465" role="group" aria-label="منضدة LC ببطارية ومفتاحي a وb ومكثف من لوحين مع عازل وملف ذي لفات أمامية وخلفية">
    <defs>
      <linearGradient id="lca-table" x2="0" y2="1"><stop stop-color="#304b4d"/><stop offset="1" stop-color="#142728"/></linearGradient>
      <linearGradient id="lca-metal" x2=".8" y2="1"><stop stop-color="#e0f3f4"/><stop offset=".28" stop-color="#a9c7cc"/><stop offset=".55" stop-color="#eef9f8"/><stop offset="1" stop-color="#63858e"/></linearGradient>
      <linearGradient id="lca-copper"><stop stop-color="#5d3014"/><stop offset=".25" stop-color="#b47332"/><stop offset=".48" stop-color="#ffdc8f"/><stop offset=".7" stop-color="#cb8b40"/><stop offset="1" stop-color="#76421b"/></linearGradient>
      <linearGradient id="lca-cell" x2="1" y2=".3"><stop stop-color="#34474b"/><stop offset=".3" stop-color="#718186"/><stop offset=".7" stop-color="#334448"/><stop offset="1" stop-color="#18272a"/></linearGradient>
      <linearGradient id="lca-wood" x2="0" y2="1"><stop stop-color="#9d8260"/><stop offset="1" stop-color="#473a2c"/></linearGradient>
      <pattern id="lca-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#b4e5d9" stroke-opacity=".055"/></pattern>
      <filter id="lca-shadow" x="-25%" y="-25%" width="160%" height="175%"><feDropShadow dx="0" dy="5" stdDeviation="3" flood-color="#071516" flood-opacity=".6"/></filter>
      <filter id="lca-cable-shadow" filterUnits="userSpaceOnUse" x="-20" y="-20" width="500" height="600"><feDropShadow dx="0" dy="3" stdDeviation="1" flood-color="#061011" flood-opacity=".7"/></filter>
      <marker id="lca-flow-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#ffe58d"/></marker><marker id="lca-electric-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#79d4f1"/></marker>
    </defs>
    <g data-lca-drawing></g>
    <g data-lca-switch="a" role="button" tabindex="0" aria-label="أغلق a لإتمام شحن المكثف" aria-disabled="false"><rect class="lca-hit" x="80" y="75" width="82" height="84" rx="9"/></g>
    <g data-lca-switch="b" role="button" tabindex="0" aria-label="أغلق b بعد شحن المكثف وعزل البطارية" aria-disabled="true"><rect class="lca-hit" x="207" y="75" width="82" height="84" rx="9"/></g>
  </svg><aside class="lca-state" aria-label="حالة التجربة وقراءة الطاقة">
    <div class="lca-state-card"><h4 data-lca-step></h4><p data-lca-step-hint></p><div class="lca-ratios"><div><span>شحنة اللوح A</span><strong data-lca-charge dir="ltr"></strong></div><div><span>تيار التفريغ</span><strong data-lca-current dir="ltr"></strong></div></div></div>
    <div class="lca-state-card lca-meters"><h4>أين الطاقة الآن؟</h4><span data-lca-electric-label></span><div class="lca-meter lca-electric-meter"><span data-lca-electric-bar></span></div><span data-lca-magnetic-label></span><div class="lca-meter lca-magnetic-meter"><span data-lca-magnetic-bar></span></div><p data-lca-energy-note></p></div>
    <p>اضغط المفتاح a على المنضدة للشحن ثم العزل، وبعدها اضغط b لتوصيل LC. يقابل كل مفتاح زر في خطوات التجربة، ويعمل بلوحة المفاتيح.</p>
  </aside></div>`;
}

function windingPath(start,end){
  return Array.from({length:27},(_,j)=>{const t=start+(end-start)*j/26;return `${j?'L':'M'}${(302+28*Math.cos(t)).toFixed(2)} ${(177+18*t/(2*Math.PI)+8*Math.sin(t)).toFixed(2)}`;}).join('');
}

export function updateLCApparatus(host,state,s,view='whole'){
  const charging=state.stage==='charge',oscillating=state.stage==='oscillate',charged=state.stage!=='empty';
  const q=s.chargeFraction,i=s.dischargeCurrentFraction,electric=s.electricEnergyFraction*100,magnetic=s.magneticEnergyFraction*100;
  const svg=host.querySelector('[data-lca-machine]');
  const boxes={whole:'0 60 380 405',battery:'15 60 284 328',capacitor:'115 163 143 190',coil:'242 147 118 221'};
  svg.setAttribute('viewBox',boxes[view]||boxes.whole);svg.dataset.view=view;
  const dims=(boxes[view]||boxes.whole).split(' ');svg.style.aspectRatio=`${dims[2]} / ${dims[3]}`;
  const positive=q>1e-9?'+':q< -1e-9?'−':'0',negative=q>1e-9?'−':q< -1e-9?'+':'0';
  // q is the normalized q/q₀ ratio: show its magnitude on the plates without
  // assigning a particle count or applying a cutoff in coulombs.
  const chargeOpacity=Math.min(1,Math.abs(q));
  const coilBack=Array.from({length:6},(_,n)=>`<path data-lca-winding="back" d="${windingPath(n*2*Math.PI+Math.PI,(n+1)*2*Math.PI)}" fill="none" stroke="#99612b" stroke-width="5"/>`).join('');
  const coilFront=Array.from({length:6},(_,n)=>`<path data-lca-winding="front" d="${windingPath(n*2*Math.PI,n*2*Math.PI+Math.PI)}" fill="none" stroke="url(#lca-copper)" stroke-width="6"/><path d="${windingPath(n*2*Math.PI,n*2*Math.PI+Math.PI)}" fill="none" stroke="#ffe4a8" stroke-width=".7" opacity=".6"/>`).join('');
  const currentArrow=(path,sign)=>`<path data-lca-current-arrow="${sign}" d="${path}" fill="none" stroke="#ffe58d" stroke-width="3" marker-end="url(#lca-flow-tip)"/>`;
  const terminal=(x,y,color='#d99062')=>`<circle cx="${x}" cy="${y}" r="7" fill="#101c1e" stroke="${color}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="2.5" fill="#d4e2df"/>`;
  svg.querySelector('[data-lca-drawing]').innerHTML=`
    <rect x="0" y="60" width="380" height="405" rx="14" fill="url(#lca-table)"/><rect x="0" y="60" width="380" height="405" rx="14" fill="url(#lca-grid)"/>
    <ellipse cx="190" cy="434" rx="173" ry="13" fill="#071416" opacity=".75"/>
    <path d="M16 419H364V434L353 441H28L16 433Z" fill="#5c4a35" stroke="#b09b76"/><path d="M16 419L30 408H351L364 419Z" fill="url(#lca-wood)" stroke="#bea47d"/>
    ${[35,345].map(x=>`<ellipse cx="${x}" cy="423" rx="5" ry="2.5" fill="#c3b99b"/><path d="M${x-2} 422l4 2" stroke="#5e5345"/>`).join('')}
    <path class="lca-wire" data-lca-wire="battery-a" d="M55 258C30 222 36 142 55 125H103"/>
    <path class="lca-wire" data-lca-wire="a-node-b" d="M145 125H226M180 125V209"/>
    <path class="lca-wire" data-lca-wire="b-coil" d="M268 125H313Q343 125 338 150L330 177"/>
    <path class="lca-wire" data-lca-wire="return" d="M330 285C350 331 351 383 330 393H72Q43 393 55 336M180 263V393" style="stroke:#a6c5cd"/>
    ${[180,330].map(x=>terminal(x,393,'#a6c5cd')).join('')}${terminal(180,125)}
    <g data-lca-battery filter="url(#lca-shadow)"><path d="M25 270L35 260H82V326L73 338H25Z" fill="#1c2c2f" stroke="#a6b6b1"/><rect x="25" y="270" width="49" height="68" rx="5" fill="url(#lca-cell)" stroke="#a6b6b1"/><path d="M34 287H66V320H34Z" fill="#b69b5e" stroke="#e8d79c"/><path d="M55 258V270M55 329V336" stroke="#d6d7c2" stroke-width="5"/><text x="50" y="287" style="fill:#213735;font-size:19px">+</text><text x="50" y="303" style="fill:#213735;font-size:12px">DC</text><text x="50" y="320" style="fill:#213735;font-size:19px">−</text>${terminal(55,258)}${terminal(55,336,'#a6c5cd')}</g>
    ${label(55,354,'بطارية')}
    ${[['a',103,145,charging],['b',226,268,oscillating]].map(([key,left,right,closed])=>`<g data-lca-switch-art="${key}" data-closed="${closed}" filter="url(#lca-shadow)"><path d="M${left-12} 110H${right+12}V144H${left-12}Z" fill="#3b3027" stroke="#d0bc91"/><path d="M${left-12} 110l6 -7H${right+18}l-6 7Z" fill="#a68e67"/><rect x="${left-6}" y="112" width="12" height="20" rx="2" fill="url(#lca-copper)"/><rect x="${right-6}" y="112" width="12" height="20" rx="2" fill="url(#lca-copper)"/>${terminal(left,125)}${terminal(right,125)}<path d="M${left} 125L${closed?`${right} 125`:`${right-7} 96`}" stroke="#d4b67c" stroke-width="7" stroke-linecap="round"/><path d="M${closed?`${right-8} 125H${right+3}`:`${right-14} 101l13 -10`}" stroke="#172326" stroke-width="10" stroke-linecap="round"/><rect x="${left-10}" y="69" width="62" height="24" rx="4" fill="#e5dbb9"/>${label((left+right)/2,81,`${key} · ${closed?'مغلق':'مفتوح'}`,'lca-switch-label')}</g>`).join('')}
    <g data-lca-capacitor><path d="M150 265V408M212 265V408" stroke="#789ba0" stroke-width="5"/><path d="M140 402H220L230 413H130Z" fill="#172e31" stroke="#9bb7b7"/><path d="M145 265V299M207 265V299" stroke="#bfd2bd" stroke-width="9"/><path d="M146 270h-8m8 7h-8m70 -7h8m-8 7h8" stroke="#677f78" stroke-width="2"/>
      <g filter="url(#lca-shadow)"><path d="M133 207L148 194H231L220 207V219H133Z" fill="url(#lca-metal)" stroke="#d9f0ed" stroke-width="1.2"/><path d="M133 251L148 238H231L220 251V263H133Z" fill="url(#lca-metal)" stroke="#d9f0ed" stroke-width="1.2"/></g>
      <path data-lca-dielectric d="M141 227L154 218H222V238L211 247H141Z" fill="#78bdd0" fill-opacity=".14" stroke="#b0d4db" stroke-dasharray="3 3" stroke-width="1.1"/>
      ${label(228,203,'A','lca-plate-name')}${label(228,253,'B','lca-plate-name')}
      <g data-lca-charge-marks opacity="${chargeOpacity}">${[147,169,191,213].map(x=>label(x,207,positive,'lca-plate-charge')+label(x,252,negative,'lca-plate-charge')).join('')}</g>
      ${Math.abs(q)>1e-9?`<g data-lca-electric-field opacity="${Math.abs(q)}"><path d="M140 220H219V240H140Z" fill="#79d4f1" fill-opacity=".15"/>${[151,177,203].map(x=>`<path d="M${x} ${q>0?222:238}V${q>0?238:222}" class="lca-electric-line" fill="none" stroke-width="1.8" marker-end="url(#lca-electric-tip)"/>`).join('')}</g>`:''}
    </g>
    ${label(181,316,'عازل بين لوحين','lca-small lca-cap-label')}${label(181,339,`C = ${fmt(state.capacitanceUF)} μF`,'lca-value lca-cap-label')}
    <g data-lca-coil><path d="M279 291V407M326 291V407" stroke="#849497" stroke-width="5"/><path d="M267 401H337L345 413H259Z" fill="#172e31" stroke="#9bb7b7"/>
      ${Math.abs(i)>1e-9?`<g data-lc-field opacity="${Math.abs(i)}"><path d="M284 183Q254 151 250 232Q253 321 284 287M319 183Q350 151 354 232Q351 321 319 287M289 180Q266 166 264 232Q266 304 289 288M314 180Q338 166 340 232Q338 304 314 288" class="lca-magnetic-line" fill="none" stroke-width="1.4"/><path d="M285 183V286H319V183Z" fill="#f4ca72" fill-opacity=".11"/>${[291,302,313].map(x=>`<path d="M${x} 184V285" class="lca-magnetic-line" stroke-width="1.2"/>`).join('')}</g>`:''}
      ${coilBack}<path d="M276 173V290Q302 301 328 290V173Z" fill="#c3d1c5" fill-opacity=".14" stroke="#a6b8af"/><ellipse cx="302" cy="173" rx="26" ry="7" fill="#13282a" stroke="#b1c2b7"/><ellipse cx="302" cy="173" rx="19" ry="4" fill="#091719"/>${coilFront}
      ${terminal(330,177)}${terminal(330,285,'#a6c5cd')}
    </g>
    ${label(302,331,`L = ${fmt(state.inductanceMH)} mH`,'lca-value lca-coil-label')}${label(302,352,'شدة المجال ∝ |I|','lca-small lca-coil-label')}
    ${Math.abs(i)>1e-9?(i>0?currentArrow('M284 125H317',1)+currentArrow('M291 393H232',1):currentArrow('M317 125H284',-1)+currentArrow('M232 393H291',-1)):''}
    ${label(190,456,oscillating?`θ = ${fmt(state.angle,1)}° · q/q₀ = ${fmt(q)} · I/I₀ = ${fmt(i)}`:state.stage==='empty'?'مكثف غير مشحون':charging?'تمام الشحن · تيار البطارية صفر':'البطارية معزولة · الشحنة محفوظة','lca-small')}
  `;
  const a=svg.querySelector('[data-lca-switch="a"]'),b=svg.querySelector('[data-lca-switch="b"]');
  a.setAttribute('aria-disabled',String(state.stage!=='empty'&&!charging));a.setAttribute('aria-pressed',String(charging));a.setAttribute('aria-label',charging?'افتح a واعزل البطارية':state.stage==='empty'?'أغلق a لإتمام شحن المكثف':'a مفتوح أثناء العزل والاهتزاز؛ أعد التجربة لإعداد جديد');
  b.setAttribute('aria-disabled',String(state.stage!=='stored'));b.setAttribute('aria-pressed',String(oscillating));b.setAttribute('aria-label',oscillating?'b مغلق أثناء الاهتزاز؛ أعد التجربة لإعداد جديد':'أغلق b بعد الشحن وعزل البطارية');
  for(const control of [a,b])control.setAttribute('tabindex',view==='whole'||view==='battery'?'0':'-1');
  const titles={empty:'١ · أتمّ الشحن',charge:'٢ · اعزل البطارية',stored:'٣ · صِل المكثف بالملف',oscillate:'دورة LC والطاقة'};
  host.querySelector('[data-lca-step]').textContent=titles[state.stage];
  host.querySelector('[data-lca-step-hint]').textContent=state.stage==='empty'?'a وb مفتوحان. أغلق a للوصول إلى تمام شحن المكثف.':charging?'a مغلق وb مفتوح. انتهى الشحن وتوقف تيار البطارية؛ افتح a الآن.':state.stage==='stored'?'a وb مفتوحان. المكثف مشحون والبطارية معزولة؛ أغلق b.':Math.abs(q)<1e-9?'الشحنة صفر ومقدار التيار أعظمي؛ الطاقة في الملف.':Math.abs(i)<1e-9?'التيار صفر ومقدار الشحنة أعظمي؛ الطاقة في المكثف.':q*i>0?'يتناقص مقدار الشحنة وتنتقل الطاقة من المكثف إلى الملف.':'يزداد مقدار الشحنة ويعيد الملف الطاقة إلى المكثف.';
  host.querySelector('[data-lca-charge]').textContent=`q/q₀ = ${fmt(q)}`;
  host.querySelector('[data-lca-current]').textContent=`I/I₀ = ${fmt(i)}`;
  host.querySelector('[data-lca-electric-label]').textContent=`كهربية في المكثف ${fmt(electric,1)}٪`;
  host.querySelector('[data-lca-magnetic-label]').textContent=`مغناطيسية في الملف ${fmt(magnetic,1)}٪`;
  host.querySelector('[data-lca-electric-bar]').style.width=`${electric}%`;
  host.querySelector('[data-lca-magnetic-bar]').style.width=`${magnetic}%`;
  host.querySelector('[data-lca-energy-note]').textContent=charged?'المجموع ١٠٠٪ من الطاقة المخزونة أولًا. تظهر المجالات للمقارنة دون قيم عددية.':'قبل الشحن: لا شحنة ولا طاقة ابتدائية مخزونة.';
}
