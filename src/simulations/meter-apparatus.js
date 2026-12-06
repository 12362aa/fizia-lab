import { board, point, svgText, terminal, wiring } from './circuit-visuals.js';

const n = value => new Intl.NumberFormat('en', { maximumFractionDigits: 5, useGrouping: false }).format(value).replace(/\u061c/g, '');
const xy = p => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
const path = points => points.map((p, i) => `${i ? 'L' : 'M'}${xy(p)}`).join('') + 'Z';
const sub = (name,index) => `${name}<tspan baseline-shift="sub" font-size="13">${index}</tspan>`;
const screw = (x,y) => `<g class="ma-screw"><circle cx="${x}" cy="${y}" r="7"/><path d="M${x-4} ${y+2}l8 -4"/></g>`;
const plaque = (x,y,text) => `<g class="ma-plaque"><rect x="${x-67}" y="${y-18}" width="134" height="30" rx="5"/>${svgText(x,y+3,text)}</g>`;

function defs() {
  return `<defs>
    <linearGradient id="ma-metal" x1="0" x2="1"><stop stop-color="#5b7374"/><stop offset=".3" stop-color="#c1d2ce"/><stop offset=".55" stop-color="#819b9b"/><stop offset="1" stop-color="#394e52"/></linearGradient>
    <linearGradient id="ma-copper" x1="0" x2="1"><stop stop-color="#74412b"/><stop offset=".3" stop-color="#ffd195"/><stop offset=".6" stop-color="#c3834b"/><stop offset="1" stop-color="#754329"/></linearGradient>
    <linearGradient id="ma-ceramic" x2="0" y2="1"><stop stop-color="#f0e9cc"/><stop offset=".45" stop-color="#beae84"/><stop offset="1" stop-color="#786950"/></linearGradient>
    <linearGradient id="ma-battery" x1="0" x2="1"><stop stop-color="#9c7135"/><stop offset=".5" stop-color="#e3c077"/><stop offset="1" stop-color="#8b642d"/></linearGradient>
  </defs>`;
}

// Separate housing for the two reopened instruments. Conversion apparatus keeps
// its accepted coil assembly and layout unchanged.
function instrumentHousing() {
  return `<g class="ma-real-housing">
    <ellipse cx="380" cy="388" rx="201" ry="24" fill="#071216" opacity=".55"/>
    <path d="M178 345L198 370H562L582 345V373L561 397H199L178 373Z" fill="#14252d" stroke="#6e8b91"/>
    <rect x="178" y="36" width="404" height="332" rx="43" fill="url(#ma-case-real)" stroke="#8ba4a5" stroke-width="3"/>
    <rect x="195" y="49" width="370" height="306" rx="32" fill="#10252c" stroke="#648189" stroke-width="2"/>
    <path d="M203 151V91Q203 57 237 57H523Q557 57 557 91V151" fill="#e9e0c5" stroke="#a7ad99" stroke-width="2"/>
    <path d="M203 151H557" stroke="#617a7c" stroke-width="3"/>
    <path d="M211 160V326Q211 343 232 343H528Q549 343 549 326V160Z" fill="#18333a" stroke="#7e9b9d"/>
    ${screw(193,347)}${screw(567,347)}
    <path d="M219 397v8h39v-8M502 397v8h39v-8" fill="#09171d"/>
  </g>`;
}

function realDefs() {
  return `<defs>
    <linearGradient id="ma-case-real" x1="0" x2="1" y2=".8"><stop stop-color="#667b80"/><stop offset=".35" stop-color="#344c55"/><stop offset=".8" stop-color="#20353d"/><stop offset="1" stop-color="#71868b"/></linearGradient>
    <linearGradient id="ma-bench-real" x2="0" y2="1"><stop stop-color="#304b59"/><stop offset="1" stop-color="#152a36"/></linearGradient>
  </defs>`;
}

function realBoard(title, body, compact, type) {
  return `<svg class="circuit-board-svg ma-real-scene ma-real-${type}" viewBox="0 0 ${compact?400:760} ${compact?640:465}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">
    ${defs()}${realDefs()}<rect width="100%" height="100%" rx="14" fill="url(#ma-bench-real)"/>
    <path d="M0 ${compact?609:431}H${compact?400:760}" stroke="#6d8790" opacity=".4"/>
    ${body}</svg>`;
}

function realCoil(angle, selected, mode='galvanometer') {
  // Shared physical geometry is reused only inside a new casing; no changes to
  // the accepted ammeter/voltmeter conversion views.
  return `<g class="ma-real-instrument">${instrumentHousing()}${coilAssembly(angle,selected,false,mode)}</g>`;
}

function flexibleLead(d,current,negative=false) {
  return `<g class="ma-flexible-lead ${negative?'is-negative':''}"><path class="ma-lead-shadow" d="${d}"/><path class="ma-lead-jacket" d="${d}"/>${Math.abs(current)>1e-10?`<path class="ma-lead-live ${current<0?'is-reversed':''}" d="${d}"/>`:''}</g>`;
}

function coilAssembly(angle, selected, compact = false, instrumentMode='') {
  const radians = -angle * Math.PI / 180;
  // Geometric projection only: the measured equilibrium angle comes from chapter2.js.
  const project = (x,y,z=0) => ({ x:380 + x*Math.cos(radians)+z*Math.sin(radians), y:235+y+.30*(-x*Math.sin(radians)+z*Math.cos(radians)) });
  const loop = inset => path([project(-72+inset,-85,-12),project(72-inset,-85,-12),project(72-inset,90,-12),project(-72+inset,90,-12)]);
  const rotor = Array.from({length:7},(_,i)=>`<path d="${loop(i*2)}"/>`).join('');
  const pointerStart = project(0,-137), pointerEnd = project(0,-137,-150);
  return `<g class="ma-assembly ${compact ? 'is-compact' : ''}" data-ma-part="${selected}">
    <ellipse cx="380" cy="356" rx="181" ry="28" class="ma-shadow"/>
    <path d="M207 151L237 134H522L553 151V328L522 350H237L207 328Z" class="ma-yoke"/>
    <path d="M225 158H313Q277 238 313 321H225Z" class="ma-pole ma-north"/>
    <path d="M535 158H447Q483 238 447 321H535Z" class="ma-pole ma-south"/>
    <path d="M225 158l18 -15h79l-9 15M447 158l-9 -15h79l18 15" class="ma-edge"/>
    ${svgText(252,245,'N','ma-pole-letter')}${svgText(508,245,'S','ma-pole-letter')}
    <g class="ma-part ma-core" data-ma-highlight="core"><path d="M330 168V307C330 332 430 332 430 307V168Z"/><ellipse cx="380" cy="168" rx="50" ry="18"/></g>
    <g class="ma-gap-lines" data-ma-highlight="field">${[-45,-22,0,22,45].map(d=>`<path d="M${304+d*.1} ${235+d}L${329+d*.08} ${235+d*.7}"/><path d="M${431-d*.08} ${235+d*.7}L${456-d*.1} ${235+d}"/>`).join('')}</g>
    <path d="M380 91V365" class="ma-axis"/>
    <g class="ma-part ma-frame" data-ma-highlight="coil">${rotor}</g>
    <g class="ma-part ma-spring-pair" data-ma-highlight="springs">
      <path d="M380 122c-24 0 -24 -16 0 -16s24 26 0 26 -32 -35 0 -35 38 44 0 44"/>
      <path d="M380 344c-20 0 -20 -14 0 -14s20 22 0 22 -29 -30 0 -30 34 38 0 38"/>
    </g>
    <circle cx="380" cy="365" r="8" class="ma-bearing"/>
    <g data-ma-highlight="pointer"><path d="M260 80Q380 7 500 80L490 100Q380 38 270 100Z" class="ma-scale"/>
      ${instrumentMode ? Array.from({length:17},(_,i)=>{
        const a=(-60+i*7.5)*Math.PI/180;
        const x=380+150*Math.sin(a),y=98-45*Math.cos(a);
        const label=instrumentMode==='ohmmeter'?['∞','11250','3750','1250','0'][i/4]:['−60','−30','0','30','60'][i/4];
        return `<path d="M${x} ${y}l${-Math.sin(a)*5} ${i%4?5:9}" class="ma-tick"/>${i%4?'':svgText(x,y+16,label,'ma-real-scale-label')}`;
      }).join('')+svgText(380,143,instrumentMode==='ohmmeter'?'Ω':'θ (°)','ma-real-scale-label') : `${Array.from({length:17},(_,i)=>{const x=272+i*13.5; const y=50+(x-380)**2/330;return `<path d="M${x} ${y+10}l${(380-x)/30} ${i%4 ? 6 : 13}" class="ma-tick"/>`;}).join('')}${svgText(380,47,'0','ma-scale-zero')}`}
      <path d="M${xy(pointerStart)}L${xy(pointerEnd)}" class="ma-coupled-pointer" data-ma-pointer/>
    </g>
    <path d="M380 122C359 108 304 110 294 91M380 344C408 365 465 355 475 376" class="ma-connection"/>
    ${terminal(point(294,91),'#f5ad8c',8)}${terminal(point(475,376),'#95c5e8',8)}
    ${screw(222,336)}${screw(538,336)}
  </g>`;
}

export function galvanometerApparatus(angle, current, selected, compact=false) {
  const source=`<g class="ma-current-source"><path d="M35 84L48 71H168V184L156 198H35Z" fill="#172a31" stroke="#769399"/><rect x="35" y="71" width="122" height="115" rx="12"/>
    <rect x="45" y="96" width="102" height="28" rx="3"/>
    ${svgText(96,91,'مصدر تيار','ma-label')}${svgText(96,116,`${n(current)} μA`,'ma-numeric')}
    ${terminal(point(65,178),'#f3ac8d',7)}${terminal(point(125,178),'#92bad8',7)}
    ${svgText(65,163,current<0?'−':'+','ma-current-tag')}${svgText(125,163,current<0?'+':'−','ma-current-tag')}
  </g>`;
  const body=compact?`
    <g transform="translate(-142 12) scale(.9)">${realCoil(angle,selected)}</g>
    ${flexibleLead('M163 550C24 563 22 167 123 95',current)}
    ${flexibleLead('M285.5 350.4C378 382 372 577 223 550',current,true)}
    <g transform="translate(98 372)">${source}</g>
    ${svgText(200,410,'جلفانومتر ذو ملف متحرك','ma-caption')}
    ${svgText(200,445,'تركيب كاشف للأجزاء الداخلية','ma-caption')}
    ${svgText(200,601,'القلب ثابت؛ الملف والمؤشر يتحركان معًا','ma-caption')}`:`
    ${realCoil(angle,selected)}
    ${flexibleLead('M65 178C18 58 175 9 250 40S279 73 294 91',current)}
    ${flexibleLead('M475 376C362 442 115 425 125 178',current,true)}
    ${source}
    ${plaque(380,434,'جلفانومتر')}
    ${svgText(666,254,'N → S','ma-numeric')}${svgText(660,281,'مجال شعاعي','ma-label')}
    ${svgText(380,460,'القلب ثابت؛ الملف والمؤشر يتحركان معًا','ma-caption')}`;
  return realBoard('جلفانومتر على قاعدة وجسم كاشف: ملف نحاسي ومؤشر متصلان بالمحور بين قطبين مقعرين، وقلب ثابت وزنبركان ومصدر ذو أطراف.',body,compact,'gal');
}

function ceramic(x,y,label,wide=120) {
  return `<g class="ma-resistor"><path d="M${x-wide/2-25} ${y}H${x+wide/2+25}"/>
    <rect x="${x-wide/2}" y="${y-14}" width="${wide}" height="28" rx="8"/>
    ${[-.3,-.1,.1,.3].map(f=>`<path d="M${x+wide*f} ${y-13}v26"/>`).join('')}
    ${svgText(x,y-26,label,'ma-numeric')}
  </g>`;
}

function visibleCoil(x,y,angle) {
  return `<g transform="translate(${x-380*.7} ${y-235*.7}) scale(.7)">${coilAssembly(angle,'coil',true)}</g>`;
}

export function conversionApparatus(type, state) {
  const ammeter = type === 'ammeter';
  const {coilA,shuntA,currentA,connected,addedOhm,coilOhm,angle} = state;
  let lines;
  if(ammeter) lines = `${wiring('M205 241V105H320V127',coilA)}${wiring('M447 327V351H555V241',coilA)}
    ${wiring('M89 241H205',currentA)}${wiring('M555 241H671',currentA)}
    ${wiring(`M205 241V385H280`,connected ? shuntA : 0)}${wiring('M480 385H555V241',connected ? shuntA : 0)}
    ${ceramic(390,385,`Rₛ = ${n(addedOhm)} Ω`,130)}
    <path d="M280 385L${connected ? '300 385' : '294 363'}" class="ma-switch-lever"/>
    ${terminal(point(280,385))}${terminal(point(300,385))}
    ${svgText(110,208,`I = ${n(currentA)} A`,'ma-numeric')}
    ${svgText(555,103,`${sub('I','g')} = ${n(coilA*1000)} mA`,'ma-numeric')}
    ${svgText(653,360,`Iₛ = ${n(shuntA)} A`,'ma-numeric')}`;
  else lines = `${wiring('M89 355H265V127H320',coilA)}${wiring('M447 327H489V108H558V214',coilA)}
    ${wiring('M558 338V355H671',coilA)}
    ${connected ? `<g transform="rotate(90 558 276)">${ceramic(558,276,'',74)}</g>` : wiring('M558 214V338',coilA)}
    ${svgText(643,203,connected ? `Rₘ = ${n(addedOhm)} Ω` : 'المضاعف متجاوز','ma-numeric')}
    ${svgText(193,333,`${sub('I','g')} = ${n(coilA*1000)} mA`,'ma-numeric')}`;
  return board(ammeter ? 'تركيب الأميتر: الملف المتحرك ومجزئ تيار على التوازي بين الطرفين.' : 'تركيب الفولتميتر: الملف المتحرك ومضاعف جهد على التوالي بين الطرفين.', `${defs()}
    <rect x="178" y="60" width="405" height="356" rx="24" class="ma-open-case"/>
    ${screw(194,78)}${screw(567,78)}${screw(194,400)}${screw(567,400)}
    ${lines}${visibleCoil(380,228,angle)}
    ${plaque(380,38,`${sub('R','g')} = ${n(coilOhm)} Ω`)}
    ${terminal(point(89,ammeter?241:355),'#efaa8d',12)}${terminal(point(671,ammeter?241:355),'#9dc7e6',12)}
    ${svgText(89,ammeter?285:398,state.reversed ? '−' : '+','ma-current-tag')}${svgText(671,ammeter?285:398,state.reversed ? '+' : '−','ma-current-tag')}
    ${svgText(380,451,ammeter ? 'العقدتان تجمعان فرعي الملف والمجزئ' : 'مسار واحد: الملف ثم مضاعف الجهد','ma-caption')}
    `,false,'meter-apparatus-conversion');
}

export function ohmmeterApparatus({currentA, probe, battery, adjustment, specimen, fraction},compact=false) {
  const angle=(Math.min(1,Math.max(0,fraction))*2-1)*60;
  const knob=(x,y)=>`<g class="ma-adjuster" transform="translate(${x} ${y})"><rect x="-52" y="-34" width="104" height="89" rx="10" fill="#1a3039" stroke="#779399"/><circle r="27"/><circle r="20"/>
    ${Array.from({length:16},(_,i)=>`<path d="M0 -24V-20" transform="rotate(${i*22.5})" class="ma-knurl"/>`).join('')}
    <path d="M0 0L${Math.sin(adjustment/6565*Math.PI*1.5-.75*Math.PI)*17} ${-Math.cos(adjustment/6565*Math.PI*1.5-.75*Math.PI)*17}"/>
    ${terminal(point(-52,0),'#a7d5c9',5)}${terminal(point(52,0),'#a7d5c9',5)}
    ${svgText(0,48,`${n(adjustment)} Ω`,'ma-numeric')}</g>`;
  const cell=(x,y)=>`<g class="ma-cell" transform="translate(${x} ${y})"><path d="M0 0L10 -8H151L161 0V45L151 53H10L0 45Z" fill="#273e43" stroke="#94a69c"/><rect width="152" height="45" rx="12"/><rect x="152" y="12" width="9" height="21" rx="3"/>
    ${svgText(76,29,`${n(battery)} V`,'ma-numeric')}${svgText(16,29,'−')}${svgText(137,29,'+')}</g>`;
  const probes=(y)=>`<g class="ma-probe"><path d="M116 ${y}H151M249 ${y}H284"/><rect x="67" y="${y-10}" width="52" height="20" rx="8"/><rect x="281" y="${y-10}" width="52" height="20" rx="8"/></g>
    ${probe==='short'?flexibleLead(`M249 ${y}H151`,currentA):''}
    ${probe==='sample'?ceramic(200,y,`Rₓ = ${n(specimen)} Ω`,48):''}
    ${terminal(point(151,y),'#efaa8d',5)}${terminal(point(249,y),'#9dc7e6',5)}`;
  const body=compact?`
    <g transform="translate(-142 0) scale(.9)">${realCoil(angle,'coil','ohmmeter')}</g>
    ${flexibleLead('M187 442C207 443 225 437 228 423',currentA)}
    ${flexibleLead('M332 423C394 410 386 134 360 63S191 44 122.6 81.9',currentA)}
    ${flexibleLead('M285.5 338.4C291 372 173 360 90 372V390',currentA)}
    ${flexibleLead('M188 390H204V490H325V536H284',currentA)}
    ${flexibleLead('M116 536H26V442',currentA,true)}
    ${ceramic(139,390,'3000 Ω',48)}
    ${cell(26,420)}${knob(280,423)}${probes(536)}
    ${svgText(200,587,probe==='short'?'اضبط صفر الأوم والطرفان متلامسان':probe==='open'?'طرفا القياس مفتوحان':'المقاومة بين طرفي القياس','ma-caption')}
    ${svgText(200,621,'البطارية والمقاومتان داخل الجهاز','ma-caption')}`:`
    <path d="M158 32H693Q713 32 713 52V345Q713 365 693 365H158Z" fill="#203740" stroke="#708b91" stroke-width="2"/>
    <g transform="translate(42 10) scale(.76)">${realCoil(angle,'coil','ohmmeter')}</g>
    ${flexibleLead('M551 260C620 245 631 81 567 100',currentA)}
    ${flexibleLead('M463 100C419 82 423 12 329 31S253 53 265.44 79.16',currentA)}
    ${flexibleLead('M403 295.76C466 329 472 160 564 160',currentA)}
    ${flexibleLead('M696 160C731 229 710 390 564 390',currentA)}
    ${flexibleLead('M396 390H386C170 441 106 329 390 260',currentA,true)}
    ${cell(390,238)}${knob(515,100)}${ceramic(630,160,'3000 Ω',82)}
    <g transform="translate(280 -146)">${probes(536)}</g>
    ${svgText(380,449,probe==='short'?'الطرفان متلامسان: اضبط صفر الأوم':probe==='open'?'طرفا القياس مفتوحان':'المقاومة بين طرفي القياس','ma-caption')}`;
  return realBoard('أوميتر كاشف على منضدة: ملف ومؤشر وبطارية داخلية ومقاومة تصفير ومقاومة ثابتة، وأسلاك ومجسا قياس.',body,compact,'ohm');
}

export const meterPartDescriptions = {
  coil: ['الملف المتحرك', 'لفات نحاسية رفيعة حول إطار خفيف. يمر بها التيار فينشأ عزم يدير الملف والمؤشر معًا حول القلب الثابت.'],
  core: ['قلب الحديد المطاوع', 'أسطوانة ثابتة داخل الملف. يزيد القلب كثافة الفيض ويعاون السطحين المقعّرين في تكوين المجال الشعاعي.'],
  field: ['القطبان والمجال الشعاعي', 'السطحان المقعّران يجعلان خطوط الفيض في الفجوة على أنصاف الأقطار؛ يبقى المجال موازيًا لمستوى الملف وعموديًا على ضلعيه الطويلين. افتح المنظر العلوي لتتبع الخطوط.'],
  springs: ['الزنبركان', 'يوصلان التيار إلى الملف ويولدان عزم إرجاع يعاكس انحرافه. يقف المؤشر حين يتزن العزمان، ويعود إلى الصفر بعد فصل التيار.'],
  pointer: ['المحور والمؤشر', 'المؤشر مثبت بمحور الملف. زاوية اتزانه تتناسب مع تيار الملف؛ التدريج يترجم هذه الحركة إلى قراءة الجهاز.'],
};
