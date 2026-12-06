const n = value => new Intl.NumberFormat('en', { maximumFractionDigits: 3, useGrouping: false }).format(Math.abs(value ?? 0) < 1e-9 ? 0 : value);
const text = (x,y,value,cls='ta-label') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="middle">${value}</text>`;
const wire = d => `<path d="${d}" class="ta-wire"/>`;
const terminal = (x,y) => `<g class="ta-binding"><ellipse cx="${x}" cy="${y+4}" rx="7" ry="5" fill="#101c23"/><circle cx="${x}" cy="${y}" r="5" class="ta-terminal"/><circle cx="${x}" cy="${y}" r="2" fill="#ddd6bb"/></g>`;

// A continuous helix: rear semicircles lie behind each leg; front diagonals connect turns.
// Seven drawn turns are representative only; Np/Ns remain the selected numerical values.
function winding(x, mirrored, front) {
  const a=x+(mirrored?26:-26), b=x+(mirrored?-26:26);
  return Array.from({length:13},(_,i)=>{
    const y=72+i*(126/13);
    return `<path d="${front?`M${b} ${y}Q${x} ${y+20} ${a} ${y+126/13}`:`M${a} ${y}Q${x} ${y-16} ${b} ${y}`}" class="ta-copper${front?'':' ta-copper-back'}"/>`;
  }).join('');
}

function core(flux, id, detail=false) {
  const shape='M30 27H240V225H30Z M73 70V182H197V70Z';
  return `<g data-ta-core>
    <ellipse cx="139" cy="253" rx="140" ry="11" fill="#08141b" opacity=".65"/>
    ${[50,220].map(x=>`<path d="M${x-30} 64h60v145h-60Z" class="ta-bobbin"/><path d="M${x-34} 64h68v12h-68ZM${x-34} 198h68v12h-68Z" class="ta-bobbin-flange"/>`).join('')}
    ${winding(50,false,false)}${winding(220,true,false)}
    <path d="${shape}" transform="translate(10 -7)" fill-rule="evenodd" class="ta-core-side"/>
    ${[8,6,4,2].map(v=>`<path d="${shape}" transform="translate(${v} ${-v*.7})" fill-rule="evenodd" class="ta-core-plate"/>`).join('')}
    <path d="${shape}" fill-rule="evenodd" class="ta-core-face"/>
    ${detail?Array.from({length:5},(_,i)=>`<path d="M${33+i*3} 30V66M${203+i*3} 184V222" class="ta-insulation"/>`).join(''):''}
    <path d="M50 48H220V203H50V48" fill="none" class="ta-flux" stroke-dasharray="14 7" opacity="${flux===null?0:Math.abs(flux)}" data-tb-flux="${flux===null?'':Math.sign(flux)}"/>
    <path d="${flux<0?'M145 39l-12 9 12 9':'M125 39l12 9-12 9'}" class="ta-flux-arrow" opacity="${flux===null?0:Math.abs(flux)}"/>
    ${winding(50,false,true)}${winding(220,true,true)}
    <path d="M24 72H13V63M24 198H13V207M246 72h11v-9M246 198h11v9" fill="none" stroke="#d8ab70" stroke-width="3"/>
    ${terminal(24,72)}${terminal(24,198)}${terminal(246,72)}${terminal(246,198)}
    <path d="M12 228H258L268 244H2Z" class="ta-foot"/><path d="M2 244H268v8H2Z" fill="#121f24"/>
    <circle cx="26" cy="236" r="3" class="ta-bolt"/><circle cx="244" cy="236" r="3" class="ta-bolt"/>
  </g>`;
}

function knob(x,y,key,value,min,max,label) {
  return `<g data-ta-knob="${key}" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${n(value)}" aria-valuetext="${n(value)}" transform="translate(${x} ${y})">
    <circle r="34" class="ta-knob-hit"/><circle r="15" class="ta-knob"/><path d="M0 0V-11" transform="rotate(${-125+(value-min)/(max-min)*250})" class="ta-knob-mark"/>
  </g>`;
}

function source(v,r,x,y) {
  return `<g transform="translate(${x} ${y})" data-ta-source>
    <path d="M0 8L9 0H139L148 8V150H0Z" class="ta-case-side"/><rect x="0" y="8" width="139" height="142" rx="9" class="ta-case"/>
    <path d="M7 153h25v8H7M108 153h25v8h-25" fill="#111b22"/>
    ${text(70,28,v.source==='ac'?'مصدر متردد ~':'مصدر مستمر ⎓')}
    <rect x="10" y="40" width="120" height="42" rx="5" class="ta-screen"/>
    ${text(70,57,`Vp ${n(v.voltage)} V`,'ta-digits')}${text(70,74,r.primaryCurrentA===null?'Ip غير محسوب':`Ip ${n(r.primaryCurrentA)} A`,'ta-small')}
    ${knob(98,112,'voltage',v.voltage,0,240,'مقبض جهد المصدر بالفولت')}
    ${text(40,115,'ضبط Vp','ta-small')}${terminal(25,150)}${terminal(115,150)}
  </g>`;
}

function load(v,r,x,y) {
  const polarity=Math.sign(r.secondaryInstantV);
  return `<g transform="translate(${x} ${y})" data-ta-load>
    <path d="M0 8L9 0h130l9 8v142H0Z" class="ta-case-side"/><rect x="0" y="8" width="139" height="142" rx="9" class="ta-case"/>
    <path d="M7 153h25v8H7M108 153h25v8h-25" fill="#111b22"/>
    ${text(70,28,'حمل أومي + جهاز قياس','ta-small')}
    <rect x="9" y="40" width="121" height="42" rx="5" class="ta-screen"/>
    ${text(70,57,`Vs ${n(r.secondaryVoltageV)} V`,'ta-digits')}${text(70,74,`Is ${n(r.secondaryCurrentA)} A`,'ta-small')}
    <text x="70" y="95" class="ta-small" text-anchor="middle" pointer-events="none" data-ta-instant-voltage="${n(r.secondaryInstantV)}">vs(t) ${n(r.secondaryInstantV)} V</text>
    ${wire('M25 150V136H6V115H10M58 115H68V121H80M122 121H133V136H115V150')}
    <rect x="10" y="105" width="48" height="20" rx="7" class="ta-resistor"/><path d="M11 110H57M11 115H57M11 120H57" class="ta-ridges"/>
    <g data-ta-switch role="button" tabindex="0" aria-label="${v.load?'افصل':'وصل'} حمل الثانوي" aria-pressed="${v.load}">
      <rect x="68" y="84" width="70" height="66" rx="6" class="ta-switch-hit"/>
      <path d="M80 121${v.load?'H122':'L115 97'}" class="ta-switch"/>
      ${terminal(80,121)}${terminal(122,121)}
    </g>
    ${terminal(25,150)}${terminal(115,150)}
    <g data-ta-secondary-polarity="${polarity}" pointer-events="none" aria-label="مرجع الجهد اللحظي: طرف الحمل الأيسر بالنسبة إلى طرفه الأيمن"><text x="43" y="146" text-anchor="middle" class="ta-label">${polarity>0?'+':polarity<0?'−':'0'}</text><text x="97" y="146" text-anchor="middle" class="ta-label">${polarity>0?'−':polarity<0?'+':'0'}</text></g>
  </g>`;
}

export function transformerApparatus(v,r,compact=false,focus='all') {
  const c=compact, w=c?340:850, h=c?550:410;
  const cx=c?35:290,cy=c?42:65,sc=c?1:1.05;
  const sx=c?13:40,sy=c?355:173,lx=c?188:665,ly=sy;
  const p1=[cx+24*sc,cy+72*sc],p2=[cx+24*sc,cy+198*sc],s1=[cx+246*sc,cy+72*sc],s2=[cx+246*sc,cy+198*sc];
  const view = focus==='core'?(c?'20 25 300 300':'275 30 315 330'):focus==='source'?`${c?0:20} ${sy-10} 165 190`:focus==='load'?`${lx-10} ${ly-10} 165 190`:`0 0 ${w} ${h}`;
  const phase=v.phase*Math.PI/180, instant=r.secondaryInstantV;
  const primaryPath=c?`M${p1}C4 70 2 283 12 331S${sx+25} 492 ${sx+25} ${sy+150}M${p2}C157 264 166 382 166 481Q170 530 ${sx+115} ${sy+150}`:`M${p1}C253 81 9 83 14 246S${sx+25} 380 ${sx+25} ${sy+150}M${p2}C235 318 236 391 180 376Q${sx+115} 371 ${sx+115} ${sy+150}`;
  const secondaryPath=c?`M${s1}C338 91 339 286 333 337S${lx+115} 486 ${lx+115} ${ly+150}M${s2}C178 283 171 385 174 474Q171 529 ${lx+25} ${ly+150}`:`M${s1}C648 81 836 91 836 243S${lx+115} 375 ${lx+115} ${ly+150}M${s2}C632 318 627 393 665 378Q${lx+25} 367 ${lx+25} ${ly+150}`;
  return `<svg class="ta-apparatus${focus==='all'?'':' ta-detail'}" viewBox="${view}" role="img" aria-label="محول صفائحي وملفان معزولان؛ مصدر بمقبض وقراءات ابتدائي وحمل بمفتاح وقراءات ثانوي؛ ${v.load?'الحمل موصل':'الحمل مفصول'}" data-ta-focus="${focus}">
    <defs><linearGradient id="ta-steel" x2="0" y2="100%"><stop stop-color="#bdcacb"/><stop offset=".25" stop-color="#788a90"/><stop offset=".7" stop-color="#3b535e"/><stop offset="1" stop-color="#20353e"/></linearGradient><linearGradient id="ta-copper-real"><stop stop-color="#774c2b"/><stop offset=".3" stop-color="#ffcc91"/><stop offset=".65" stop-color="#b47740"/><stop offset="1" stop-color="#e9b777"/></linearGradient><linearGradient id="ta-case-real" x2="0" y2="100%"><stop stop-color="#5b7079"/><stop offset="1" stop-color="#263d49"/></linearGradient><linearGradient id="ta-board-real" x2="0" y2="100%"><stop stop-color="#344a53"/><stop offset="1" stop-color="#162931"/></linearGradient></defs>
    <rect width="${w}" height="${h}" rx="13" class="ta-board"/>
    <path d="M8 ${h-36}H${w-8}L${w-18} ${h-14}H18Z" class="ta-bench-top"/>
    <path d="${primaryPath}${secondaryPath}" class="ta-wire-shadow"/><path d="${primaryPath}" class="ta-wire ta-primary-lead"/><path d="${secondaryPath}" class="ta-wire ta-secondary-lead"/>
    <g transform="translate(${cx} ${cy}) scale(${sc})">${core(r.normalizedFlux,'main',focus==='core')}
      ${text(50,-8,`Np = ${n(v.primary)}`)}${text(220,-8,`Ns = ${n(v.secondary)}`)}
      ${text(135,108,'قلب صفائحي','ta-small')}${text(135,128,'عازل بين الصفائح','ta-small')}
      ${text(135,159,v.source==='dc'?'فيض ثابت':'فيض مشترك ~','ta-small')}
    </g>
    ${source(v,r,sx,sy)}${load(v,r,lx,ly)}
    ${c?'':text(445,365,v.source==='dc'?'بعد الاستقرار: Vs = 0':`vs = ${n(instant)} V · الطور ${n(v.phase)}°`,'ta-label')}
    ${focus==='all'?text(c?170:445,c?535:395,'Vp وVs وI فعالة · vs(t) والقطبية لحظيان','ta-small'):''}
  </svg>`;
}

function smallTransformer(x,y,scale,kind,ratio) {
  return `<g data-transformer-symbol="${kind}" transform="translate(${x} ${y}) scale(${scale})">${core(.65,'network')}${text(135,-10,kind==='up'?'محول رافع':'محول خافض','ta-network-name')}${text(135,275,`×${n(ratio)}`,'ta-network-name')}</g>`;
}

function tower(x,y) {
  return `<g transform="translate(${x} ${y})"><path d="M0 155L30 0L60 155M9 110H51M15 78H45M20 47H40M10 110L45 78L20 47M50 110L15 78L40 47M0 155L51 110M60 155L9 110M-17 24H77M-10 45H70" class="ta-tower"/><path d="M-14 24v11m8-11v11m64-11v11m8-11v11" class="ta-insulator"/></g>`;
}

export function transmissionApparatus(state,r,compact=false,focus='all') {
  const c=compact,w=c?340:1000,h=c?780:355;
  // Three separately closed circuits: generator/primary, transmission/secondary+primary, load/secondary.
  const up=c?[150,50,.48]:[185,83,.48],down=c?[15,538,.48]:[665,83,.48];
  const [ux,uy,s]=up,[dx,dy]=down;
  const uL=ux+24*s,uR=ux+246*s,dL=dx+24*s,dR=dx+246*s;
  const uT=uy+72*s,uB=uy+198*s,dT=dy+72*s,dB=dy+198*s;
  const gen=c?[55,112]:[70,145],loadPos=c?[241,628]:[921,145];
  const view=focus==='generator'?(c?'0 20 335 205':'0 40 360 270'):focus==='line'?(c?'0 224 340 286':'345 0 320 355'):focus==='load'?(c?'0 515 340 265':'650 40 350 280'):`0 0 ${w} ${h}`;
  // The compact return uses the opposite receiving terminal so its two insulated
  // leads remain separate. This power-only model does not prescribe AC polarity.
  const loop=c?`M${uR} ${uT}H320V300Q170 360 5 300V${dB}H${dL}M${uR} ${uB}H300V320Q170 380 20 320V${dT}H${dL}`:`M${uR} ${uT}H350Q500 170 650 ${dT}H${dL}M${uR} ${uB}H350Q500 240 650 ${dB}H${dL}`;
  const input=`M${gen[0]+28} ${gen[1]-18}H${uL}V${uT}M${gen[0]+28} ${gen[1]+18}H${uL-12}V${uB}H${uL}`;
  const output=`M${dR} ${dT}H${loadPos[0]+22}V${loadPos[1]-25}M${dR} ${dB}H${loadPos[0]-22}V${loadPos[1]+25}`;
  const active=state.showFlow&&r.sendingPowerW>0;
  return `<svg class="ta-apparatus ta-network${active?' ta-energy-on':''}" viewBox="${view}" role="img" aria-label="مولد ثم محول رافع ثم سلكا خط نقل ثم محول خافض وحمل؛ القدرة المفقودة ${n(r.lineLossW)} واط والواصلة ${n(r.deliveredPowerW)} واط" data-ta-focus="${focus}">
    <defs><linearGradient id="ta-steel" x2="0" y2="100%"><stop stop-color="#bdcacb"/><stop offset=".25" stop-color="#788a90"/><stop offset=".7" stop-color="#3b535e"/><stop offset="1" stop-color="#20353e"/></linearGradient><linearGradient id="ta-copper-real"><stop stop-color="#774c2b"/><stop offset=".3" stop-color="#ffcc91"/><stop offset=".65" stop-color="#b47740"/><stop offset="1" stop-color="#e9b777"/></linearGradient><linearGradient id="ta-case-real" x2="0" y2="100%"><stop stop-color="#5b7079"/><stop offset="1" stop-color="#263d49"/></linearGradient><linearGradient id="ta-board-real" x2="0" y2="100%"><stop stop-color="#344a53"/><stop offset="1" stop-color="#162931"/></linearGradient></defs>
    <rect width="${w}" height="${h}" rx="13" class="ta-board"/>
    ${wire(input)}${wire(loop)}${wire(output)}
    ${c?tower(100,300):tower(370,35)}${c?tower(180,320):tower(570,35)}
    <g transform="translate(${gen[0]} ${gen[1]})"><path d="M-35 32H38L49 45H-44Z" class="ta-foot"/><rect x="-35" y="-35" width="70" height="70" rx="17" class="ta-case"/><circle r="23" class="ta-generator-face"/><path d="M-15 0q7-20 15 0t15 0" class="ta-flux-arrow"/>${terminal(28,-18)}${terminal(28,18)}${text(0,-52,'مولد ~')}${text(0,67,'220 V','ta-digits')}</g>
    ${smallTransformer(...up,'up',r.stepUpRatio)}${smallTransformer(...down,'down',r.stepDownRatio)}
    <g transform="translate(${loadPos[0]} ${loadPos[1]})"><rect x="-42" y="-39" width="84" height="80" rx="8" class="ta-case"/>${wire('M22-25H33V-2H26M-26-2H-33V25H-22')}<rect x="-26" y="-15" width="52" height="27" rx="8" class="ta-resistor"/><path d="M-23-9H23M-23-2H23M-23 5H23" class="ta-ridges"/>${terminal(22,-25)}${terminal(-22,25)}${text(0,58,'الحمل الأومي')}${text(0,80,`${n(r.loadVoltageV)} V`,'ta-digits')}</g>
    <rect x="${c?12:335}" y="${c?228:270}" width="${c?316:330}" height="${c?43:55}" rx="7" class="ta-screen"/>
    ${text(c?170:500,c?245:291,`Iline ${n(r.lineCurrentA)} A · R ${n(r.lineResistanceOhm)} Ω`,'ta-digits')}
    ${text(c?170:500,c?263:311,`فقد الخط ${n(r.lineLossW)} W`,'ta-small')}
    ${text(c?170:386,c?207:20,`${n(r.sendingVoltageV)} V إرسال`,'ta-label')}
    ${text(c?170:620,c?500:20,`${n(r.receivingVoltageV)} V استقبال`,'ta-label')}
    ${text(c?170:820,c?739:320,`Pload = ${n(r.deliveredPowerW)} W`,'ta-digits')}
    ${text(c?170:500,c?765:344,'المحولان مثاليان · سهم الطاقة ليس اتجاه التيار','ta-small')}
    <path d="${c?'M35 367V477':'M400 240H600'}" class="ta-energy tr-energy" opacity="${active?1:0}"/>
    <path d="${c?'M29 468l6 10 6-10':'M589 234l12 6-12 6'}" class="ta-energy-tip" opacity="${active?1:0}"/>
  </svg>`;
}

// Preserve the live SVG controls and focus during animation and direct manipulation.
export function paintTransformerApparatus(stage,markup) {
  const template=document.createElement('template');template.innerHTML=markup;
  const patch=(before,after)=>{
    if(before.nodeType!==after.nodeType||before.nodeName!==after.nodeName){before.replaceWith(after.cloneNode(true));return;}
    if(before.nodeType===Node.TEXT_NODE){if(before.textContent!==after.textContent)before.textContent=after.textContent;return;}
    if(before.nodeType!==Node.ELEMENT_NODE)return;
    for(const a of [...before.attributes])if(!after.hasAttribute(a.name))before.removeAttribute(a.name);
    for(const a of after.attributes)if(before.getAttribute(a.name)!==a.value)before.setAttribute(a.name,a.value);
    if(before.childNodes.length!==after.childNodes.length){before.replaceChildren(...[...after.childNodes].map(n=>n.cloneNode(true)));return;}
    [...before.childNodes].forEach((node,i)=>patch(node,after.childNodes[i]));
  };
  const next=template.content.firstElementChild,old=stage.firstElementChild;
  if(old?.classList.contains('ta-apparatus'))patch(old,next);else stage.replaceChildren(next);
}
