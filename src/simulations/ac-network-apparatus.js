const n=value=>new Intl.NumberFormat('en',{...(value!==0&&Math.abs(value)<1?{maximumSignificantDigits:4}:{maximumFractionDigits:3}),useGrouping:false}).format(value);
const text=(x,y,value,cls='ana-label')=>`<text x="${x}" y="${y}" text-anchor="middle" class="${cls}">${value}</text>`;
const wire=d=>`<path d="${d}" class="ana-wire"/>`;
const terminal=(x,y)=>`<circle cx="${x}" cy="${y}" r="6" class="ana-terminal"/><circle cx="${x}" cy="${y}" r="2" fill="#c7d7d3"/>`;

function source(s,x,y){
 return `<g transform="translate(${x} ${y})" data-acna-source>
   <path d="M0 10L9 0H138L145 10V140H0Z" class="ana-side"/><rect y="10" width="138" height="130" rx="8" class="ana-case"/>
   <path d="M8 17H131M8 24H19m100 0h12M8 124h10m103 0h10" class="ana-case-seam"/>
   ${text(69,29,s.source==='ac'?'مصدر متردد ~':'مستمر بعد الشحن','ana-small')}
   <rect x="9" y="41" width="120" height="38" rx="5" class="ana-screen"/>
   ${text(69,56,`${n(s.voltageV)} V${s.source==='ac'?' eff':''}`,'ana-digits')}${text(69,72,s.source==='ac'?`${n(s.frequencyHz)} Hz`:'DC · تيار مستقر صفر','ana-small')}
   ${text(40,102,'ضبط V','ana-small')}<path d="M75 108A25 25 0 0 1 125 108" fill="none" stroke="#bdcfc6" stroke-width="1.5"/>
   <g data-acna-knob role="slider" tabindex="0" aria-label="مقبض جهد مصدر التجميع" aria-valuemin="0" aria-valuemax="200" aria-valuenow="${n(s.voltageV)}" aria-valuetext="${n(s.voltageV)} فولت">
    <circle cx="100" cy="109" r="34" class="ana-hit"/><circle cx="100" cy="111" r="18" fill="#0c1b1d"/><circle cx="100" cy="109" r="15" class="ana-knob"/>${Array.from({length:12},(_,j)=>`<path d="M100 96V99" transform="rotate(${j*30} 100 109)" stroke="#7f9898" stroke-width="1.5"/>`).join('')}<path d="M100 109V98" transform="rotate(${-125+s.voltageV/200*250} 100 109)" class="ana-mark"/>
   </g>
   ${terminal(25,140)}${terminal(115,140)}${s.source==='dc'?text(25,127,'+','ana-small')+text(115,127,'−','ana-small'):''}
 </g>`;
}

function ammeter(r,x,y,dc){
 return `<g transform="translate(${x} ${y})" data-acna-ammeter data-acn-ammeter>
  <path d="M0 8L8 0H100L108 8V100H0Z" class="ana-side"/><rect y="8" width="100" height="92" rx="9" class="ana-case"/>${text(50,20,'أميتر كلي','ana-small')}
  <rect x="6" y="30" width="88" height="42" rx="5" class="ana-screen"/>${text(50,45,`${n(r.currentRmsA)} A`,n(r.currentRmsA).length>7?'ana-digits ana-long':'ana-digits')}${text(50,63,dc?'بعد الشحن':'قيمة فعالة','ana-small')}
  ${text(50,84,'A','ana-meter-unit')}${terminal(20,100)}${terminal(80,100)}
 </g>`;
}

function unit(cap,index,value,x,y,selected,dc,charge,live){
 const label=`${cap?'C':'L'}${index+1}`,v=n(value*(cap?1e6:1000));
 const q=live?.chargeFraction||0,i=live?.currentFraction||0,e=live?.voltageFraction||0;
 const density=(value,reference)=>Math.sqrt(2/Math.PI*Math.atan(Math.abs(value)/reference));
 const chargeSigns=q===0?'':`<g data-acna-charge="${index}" opacity="${density(live.chargeC,1e-4)}">${[30,48,66].map(y=>text(58,y,q>0?'+':'−','ana-live-charge')+text(94,y,q>0?'−':'+','ana-live-charge')).join('')}</g>`;
 const electric=e===0?'':`<g data-acna-field="electric" opacity="${density(live.voltageV,50)}"><path d="M66 24H84V74H66Z" fill="#79d4f1" fill-opacity=".12"/>${[31,48,65].map(y=>`<path d="${e>0?`M68 ${y}H82m-4 -3l4 3 -4 3`:`M82 ${y}H68m4 -3l-4 3 4 3`}" class="ana-live-electric"/>`).join('')}</g>`;
 const magnetic=i===0?'':`<g data-acna-field="magnetic" opacity="${density(live.currentA,1)}"><path d="M35 29C7 -1 7 94 35 75M115 29C143 -1 143 94 115 75M42 29C21 10 21 88 42 75M108 29C129 10 129 88 108 75M37 35H113M37 48H113M37 61H113" class="ana-live-magnetic"/><rect x="34" y="31" width="82" height="41" rx="10" fill="#f4ca72" fill-opacity=".1"/></g>`;
 const flow=i===0?'':`<g data-acna-current="${index}" data-direction="${i>0?1:-1}">${[6,127].map(x=>`<path d="${i>0?`M${x} 48h17m-5 -4l5 4 -5 4`:`M${x+17} 48H${x}m5 -4l-5 4 5 4`}" class="ana-live-current"/>`).join('')}</g>`;
 const coilTurn=(start,end)=>Array.from({length:19},(_,j)=>{const t=start+(end-start)*j/18;return `${j?'L':'M'}${(36+12*t/Math.PI/2+8*Math.sin(t)).toFixed(2)} ${(48+27*Math.cos(t)).toFixed(2)}`;}).join('');
 return `<g transform="translate(${x} ${y})" data-acna-unit="${index}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="ضع مجسي الفولتميتر على ${label}؛ ${v} ${cap?'ميكروفاراد':'مللي هنري'}">
  <rect x="-5" y="-2" width="160" height="116" rx="10" class="ana-unit-hit${selected?' ana-selected':''}"/>
  <path d="M10 88H138L145 100V104H5V100Z" class="ana-base"/><path d="M10 88L16 82H133L138 88Z" fill="#9e8865" stroke="#c6ae81"/>
  ${[18,132].map(x=>`<circle cx="${x}" cy="96" r="2" fill="#d5cdb1"/><path d="M${x-1} 95l2 2" stroke="#4e4536"/>`).join('')}
  ${cap?`
   ${wire('M0 48H59M92 48H150')}
   <path d="M54 73V86M96 73V86" stroke="#c4d4bd" stroke-width="7"/>
   <path d="M51 23L60 15H68V73L60 81H51Z" class="ana-plate-side"/><path d="M51 23H63V81H51Z" class="ana-plate"/>
   <path d="M87 23L96 15H104V73L96 81H87Z" class="ana-plate-side"/><path d="M87 23H99V81H87Z" class="ana-plate"/>
   <path d="M72 25L78 20V76L72 81Z" class="ana-dielectric"/>
   ${live?chargeSigns+electric:dc&&charge>0?text(51,35,'+','ana-small')+text(103,35,'−','ana-small'):''}
  `:`
   ${wire('M0 48H27L36 75M120 75L127 48H150')}
   <path d="M40 72V84M113 72V84" stroke="#b5c8b9" stroke-width="7"/>
   ${magnetic}${Array.from({length:7},(_,j)=>`<path d="${coilTurn(j*2*Math.PI,(j*2+1)*Math.PI)}" class="ana-copper-back"/>`).join('')}<path d="M36 27H120V75H36Z" class="ana-form"/><ellipse cx="36" cy="51" rx="8" ry="24" fill="#192c2e" stroke="#a8bfb5"/>
   ${Array.from({length:7},(_,j)=>`<path d="${coilTurn((j*2+1)*Math.PI,(j+1)*2*Math.PI)}" class="ana-copper"/>`).join('')}
  `}
  ${flow}${terminal(0,48)}${terminal(150,48)}
  ${text(75,5,`${label} = ${v} ${cap?'μF':'mH'}`)}
  ${text(75,109,selected?'المجسان هنا':'اضغط للقياس','ana-small')}
 </g>`;
}

/** Apparatus only: all branch and group readings come from acNetworkReading. */
export function acNetworkApparatus(s,r,{count,probe='source',compact=false,focus='all',live=null}={}){
 const c=compact,cap=s.kind==='capacitors',series=s.connection==='series';
 const w=c?340:760,h=c?count*160+300:560;
 const sx=c?18:30,sy=c?40:160,ax=c?200:210,ay=c?70:340;
 const positions=Array.from({length:count},(_,i)=>c?[95,230+i*160]:series?[count===2?325+i*235:245+i*170,160]:[400,55+i*140]);
 const ends=positions.map(([x,y])=>[[x,y+48],[x+150,y+48]]);
 let paths='';
 if(c){
  paths+=wire(`M${sx+25} ${sy+140}H30V${ends[0][0][1]}H${ends[0][0][0]}`);
  paths+=wire(`M${sx+115} ${sy+140}V215H${ax+20}V${ay+100}M${ax+80} ${ay+100}H335V${h-25}`);
  if(series){
   for(let i=0;i<count-1;i++)paths+=wire(`M${ends[i][1]}H310V${positions[i][1]+128}H30V${ends[i+1][0][1]}H${ends[i+1][0][0]}`);
   paths+=wire(`M${ends.at(-1)[1]}H310V${h-25}H335`);
  }else{
   // Two continuous buses with one branch between them at each actual terminal pair.
   paths=wire(`M${sx+25} ${sy+140}H30V${ends.at(-1)[0][1]}M${sx+115} ${sy+140}V215H${ax+20}V${ay+100}M${ax+80} ${ay+100}H310V${ends.at(-1)[1][1]}`);
   for(const [a,b] of ends)paths+=wire(`M30 ${a[1]}H${a[0]}M${b}H310`);
  }
 }else{
  paths+=wire(`M${sx+25} ${sy+140}H15V${series?120:40}H${series?ends[0][0][0]:330}${series?'V208':`V${ends.at(-1)[0][1]}`}`);
  paths+=wire(`M${sx+115} ${sy+140}V465H${ax+20}V${ay+100}M${ax+80} ${ay+100}V465H740V${series?208:40}${series?'':`H660V${ends.at(-1)[1][1]}`}`);
  if(series){for(let i=0;i<count-1;i++)paths+=wire(`M${ends[i][1]}H${ends[i+1][0][0]}`);paths+=wire(`M${ends.at(-1)[1]}H740`);}
  else for(const [a,b] of ends)paths+=wire(`M330 ${a[1]}H${a[0]}M${b}H660`);
 }
 const p=probe==='source'?[[sx+25,sy+140],[sx+115,sy+140]]:ends[Number(probe)];
 const chosen=probe==='source'?null:r.branches[Number(probe)];
 const voltage=chosen?chosen.voltageV:s.voltageV;
 const mx=c?60:440,my=c?h-111:470,mw=c?220:240,red=[mx+30,my+76],blue=[mx+mw-30,my+76];
 const redCord=c?`M${p[0]}H52V${my+76}H${red[0]}`:probe==='source'?`M${p[0]}V320H180V${my+76}H${red[0]}`:`M${p[0]}h-16v-70H180V${my+76}H${red[0]}`;
 const blueCord=c?`M${p[1]}H285V${my+76}H${blue[0]}`:probe==='source'?`M${p[1]}V325H715V${my+76}H${blue[0]}`:`M${p[1]}h16v-70H715V${my+76}H${blue[0]}`;
 const cords=`<path d="${redCord}" class="ana-probe-red"/><path d="${blueCord}" class="ana-probe-blue"/>`;
 const vb=focus==='source'?(c?'0 20 340 210':'0 125 340 360'):focus==='elements'?(c?`25 220 300 ${count*160-24}`:'230 28 520 440'):focus==='probe'?`${mx-10} ${my-7} ${mw+20} 94`:`0 0 ${w} ${h}`;
 return `<svg class="acna-apparatus${focus==='all'?'':' acna-detail'}" viewBox="${vb}" role="group" aria-label="منضدة ${count} ${cap?'مكثفات':'ملفات غير مقترنة'} على ${series?'التوالي':'التوازي'}، مصدر وأميتر ومجسان إلى ${probe==='source'?'المصدر':`${cap?'C':'L'}${Number(probe)+1}`}" data-acna-focus="${focus}">
  <defs>
   <linearGradient id="ana-table" x2="0" y2="1"><stop stop-color="#2e484a"/><stop offset="1" stop-color="#14282a"/></linearGradient>
   <linearGradient id="ana-case" x2="0" y2="1"><stop stop-color="#66777a"/><stop offset=".2" stop-color="#46595d"/><stop offset="1" stop-color="#25373a"/></linearGradient>
   <linearGradient id="ana-copper"><stop stop-color="#633713"/><stop offset=".2" stop-color="#c78b40"/><stop offset=".45" stop-color="#ffe8a5"/><stop offset=".7" stop-color="#b97b31"/><stop offset="1" stop-color="#6b3e1c"/></linearGradient>
   <linearGradient id="ana-plate" x2="1" y2=".3"><stop stop-color="#71949c"/><stop offset=".32" stop-color="#e8f6f2"/><stop offset=".7" stop-color="#a7c5ca"/><stop offset="1" stop-color="#5c7a83"/></linearGradient>
   <pattern id="ana-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#b8dfd3" stroke-opacity=".055"/></pattern>
   <filter id="ana-shadow" x="-20%" y="-20%" width="150%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="2.5" flood-color="#071719" flood-opacity=".65"/></filter>
   <filter id="ana-cable" filterUnits="userSpaceOnUse" x="-20" y="-20" width="1200" height="1200"><feDropShadow dx="0" dy="3" stdDeviation="1" flood-color="#081719" flood-opacity=".9"/></filter>
  </defs>
  <rect width="${w}" height="${h}" rx="14" class="ana-board"/>
  <rect width="${w}" height="${h}" rx="14" fill="url(#ana-grid)"/>
  <path d="M8 ${h-12}H${w-8}V${h-4}H8Z" fill="#84704f" stroke="#b39d76"/>
  ${paths}<g visibility="${focus==='all'||focus==='source'?'visible':'hidden'}">${source(s,sx,sy)}${ammeter(r,ax,ay,s.source==='dc')}</g>
  <g visibility="${focus==='all'||focus==='elements'?'visible':'hidden'}">${positions.map(([x,y],i)=>unit(cap,i,s.values[i],x,y,String(i)===String(probe),s.source==='dc',r.branches[i].chargeC,live?.branches[i])).join('')}</g>
  ${cords}${p.map((a,i)=>`<circle cx="${a[0]}" cy="${a[1]}" r="6" class="${i?'ana-tip-blue':'ana-tip-red'}"/>`).join('')}
  <g transform="translate(${mx} ${my})" data-acna-voltmeter visibility="${focus==='all'||focus==='probe'?'visible':'hidden'}">
   <path d="M0 7L7 0H${mw}L${mw+7} 7V84H0Z" class="ana-side"/><rect y="7" width="${mw}" height="77" rx="9" class="ana-case"/>
   ${text(mw/2,17,`V · ${probe==='source'?'طرفا المصدر':`${cap?'C':'L'}${Number(probe)+1}`}`,'ana-small')}
   <rect x="10" y="28" width="${mw-20}" height="35" rx="5" class="ana-screen"/>${text(mw/2,46,`${n(voltage)} V${s.source==='ac'?' eff':''}`,'ana-digits')}
   <circle cx="30" cy="76" r="5" class="ana-tip-red"/><circle cx="${mw-30}" cy="76" r="5" class="ana-tip-blue"/>
  </g>
 </svg>`;
}

export function paintACNetworkApparatus(stage,markup){
 const t=document.createElement('template');t.innerHTML=markup;
 const patch=(a,b)=>{
  if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b.cloneNode(true));return;}
  if(a.nodeType===Node.TEXT_NODE){if(a.textContent!==b.textContent)a.textContent=b.textContent;return;}
  if(a.nodeType!==Node.ELEMENT_NODE)return;
  for(const x of [...a.attributes])if(!b.hasAttribute(x.name))a.removeAttribute(x.name);
  for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value);
  if(a.childNodes.length!==b.childNodes.length){a.replaceChildren(...[...b.childNodes].map(n=>n.cloneNode(true)));return;}
  [...a.childNodes].forEach((n,i)=>patch(n,b.childNodes[i]));
 };
 const next=t.content.firstElementChild;
 if(stage.firstElementChild?.classList.contains('acna-apparatus'))patch(stage.firstElementChild,next);else stage.replaceChildren(next);
}
