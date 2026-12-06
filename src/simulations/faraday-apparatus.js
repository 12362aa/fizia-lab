const n=v=>Number(v.toFixed(2));
const t=(x,y,label,cls='',anchor='middle')=>`<text x="${x}" y="${y}" class="fx-label ${cls}" text-anchor="${anchor}">${label}</text>`;
const defs=`<defs>
  <linearGradient id="fx-copper"><stop stop-color="#7e4c2a"/><stop offset=".24" stop-color="#ffd19b"/><stop offset=".58" stop-color="#a86334"/><stop offset=".82" stop-color="#eebc7a"/><stop offset="1" stop-color="#70412b"/></linearGradient>
  <linearGradient id="fx-metal"><stop stop-color="#657773"/><stop offset=".4" stop-color="#eef0dc"/><stop offset=".7" stop-color="#aeb9a6"/><stop offset="1" stop-color="#6b7a6a"/></linearGradient>
  <linearGradient id="fx-red" x2="0" y2="1"><stop stop-color="#ef7965"/><stop offset=".6" stop-color="#c54b40"/><stop offset="1" stop-color="#913632"/></linearGradient>
  <linearGradient id="fx-blue" x2="0" y2="1"><stop stop-color="#89c7e3"/><stop offset=".6" stop-color="#4c8cad"/><stop offset="1" stop-color="#2e5c7b"/></linearGradient>
  <marker id="fx-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#438b72"/></marker>
  <marker id="fx-source-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="var(--fx-source)"/></marker>
  <marker id="fx-induced-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="var(--fx-induced)"/></marker>
<linearGradient id="fx-room" x2="0" y2="1"><stop stop-color="#263b49"/><stop offset="1" stop-color="#111f29"/></linearGradient>
<linearGradient id="fx-table" x2="0" y2="1"><stop stop-color="#30454d"/><stop offset="1" stop-color="#182b32"/></linearGradient>
<linearGradient id="fx-meter-metal" x2=".8" y2="1"><stop stop-color="#8f9b9f"/><stop offset=".3" stop-color="#586b75"/><stop offset="1" stop-color="#283b45"/></linearGradient>
<linearGradient id="fx-meter-front" x2="0" y2="1"><stop stop-color="#586974"/><stop offset=".55" stop-color="#2f414c"/><stop offset="1" stop-color="#23323b"/></linearGradient>
<linearGradient id="fx-glass" x2="0" y2="1"><stop stop-color="#fff5db"/><stop offset="1" stop-color="#dfcfaa"/></linearGradient>
<linearGradient id="fx-bakelite" x2="0" y2="1"><stop stop-color="#805b3b"/><stop offset=".4" stop-color="#513925"/><stop offset="1" stop-color="#2d251e"/></linearGradient>
<linearGradient id="fx-bobbin" x2="0" y2="1"><stop stop-color="#ead4a5"/><stop offset=".3" stop-color="#8f714b"/><stop offset=".7" stop-color="#be9b67"/><stop offset="1" stop-color="#5c462d"/></linearGradient>
<pattern id="fx-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#b8d0d9" stroke-opacity=".07"/></pattern>
</defs>`;

const terminal=(x,y,color)=>`<g class="fx-binding-post"><ellipse cx="${x}" cy="${y+5}" rx="12" ry="7" fill="#0e1417"/><rect x="${x-7}" y="${y-7}" width="14" height="14" rx="4" fill="${color}" stroke="#141b20" stroke-width="2"/><circle cx="${x}" cy="${y-5}" r="4" fill="#d8d4b8"/><path d="M${x-3} ${y-5}h6" stroke="#686653"/></g>`;
const cable=(d,color)=>`<path d="${d}" class="fx-cable-shadow"/><path d="${d}" class="fx-cable" stroke="${color}"/><path d="${d}" class="fx-cable-highlight"/>`;
function meter(x,y,angle,current,fullScale,qualitative=false) {
  const ticks=Array.from({length:27},(_,i)=>{const a=(-65+i*5)*Math.PI/180,major=i%4===1||i===0||i===26,r=77,rr=major?64:70;return `<path d="M${n(x+r*Math.sin(a))} ${n(y-r*Math.cos(a))}L${n(x+rr*Math.sin(a))} ${n(y-rr*Math.cos(a))}" class="fx-tick"/>`;}).join('');
  return `<g data-galvanometer>
    <ellipse cx="${x+4}" cy="${y+90}" rx="124" ry="13" fill="#090f13" opacity=".55"/>
    <path d="M${x-111} ${y-108}l13-11h211l12 12v170l-12 12h-211l-13-12Z" fill="url(#fx-meter-metal)" stroke="#10191e" stroke-width="3"/>
    <path d="M${x+104} ${y-102}l12-5v170l-12 9Z" fill="#19282f"/>
    <rect x="${x-104}" y="${y-103}" width="208" height="170" rx="12" fill="url(#fx-meter-front)" stroke="#76858b"/>
    <rect x="${x-94}" y="${y-91}" width="188" height="119" rx="9" fill="url(#fx-glass)" stroke="#111b22" stroke-width="5"/>
    ${ticks}${t(x,y-62,'0','fx-meter-ink')}${t(x-74,y-12,'−','fx-meter-ink')}${t(x+74,y-12,'+','fx-meter-ink')}
    ${t(x,y+18,'G','fx-meter-unit')}
    <path d="M${x} ${y}V${y-74}" transform="rotate(${n(angle)} ${x} ${y})" class="fx-meter-needle" data-needle/>
    <circle cx="${x}" cy="${y}" r="7" class="fx-meter-pivot"/>
    <path d="M${x-87} ${y-85}h130l-36 34h-94Z" fill="#fff" opacity=".16" pointer-events="none"/>
    ${t(x,y+44,'جلفانومتر','fx-meter-name')}
    <text x="${x}" y="${y+61}" class="fx-label fx-meter-range" text-anchor="middle" direction="${qualitative?'rtl':'ltr'}">${qualitative?'اتجاه التيار':`±${fullScale} mA`}</text>
    ${[-1,1].map(side=>`<circle cx="${x+side*93}" cy="${y+52}" r="3" fill="#a9b5b7"/><path d="M${x+side*93-2} ${y+52}h4" stroke="#39464a"/>`).join('')}
    <path d="M${x-98} ${y+67}v16h35v-16M${x+63} ${y+67}v16h35v-16" fill="#121a20"/>
    ${terminal(x-72,y+63,'#ce5c46')}${terminal(x+72,y+63,'#424d53')}

  </g>`;
}

/** Device geometry only: the measured ΔΦ and Δt stay independent of this illustrative position. */
export function drawFaradayField({compact,position,pole}) {
  const scale=compact?.72:1,cx=compact?315:450,cy=compact?158:194,mx=(compact?22:70)+(compact?143:232)*position;
  const right=mx+140,offsets=[-36,-18,0,18,36].map(v=>v*scale);
  return offsets.map((offset,i)=>`<path d="M${right} ${cy}C${right+35} ${cy+offset} ${cx-40} ${cy+offset} ${cx+70*scale} ${cy+offset}" class="fx-source-field" marker-${pole==='N'?'end':'start'}="url(#fx-source-arrow)"/>`).join('');
}

export function drawFaradayApparatus({compact,position,pole,motion,closed,playing,dragging,active,deflection,fullScale,face,qualitative=false}) {
  const width=compact?430:820,height=compact?545:445;
  const scale=compact?.72:1,coilX=compact?315:450,coilY=compact?158:194;
  const magnetX=(compact?22:70)+(compact?143:232)*position,magnetY=coilY-23;
  const mx=compact?210:672,my=compact?405:216;
  const front=coilX-42*scale,back=coilX+47*scale,pitch=(back-front)/7;
  const baseY=coilY+115*scale,portY=baseY+12,portA=front-25*scale,portB=back+24*scale;
  const switchX=compact?55:385,switchY=compact?304:365;
  const leadA=compact?`M${portA} ${portY}C${portA-45} 294 110 264 ${switchX} ${switchY}`:`M${portA} ${portY}C${portA-45} 355 315 350 ${switchX} ${switchY}`;
  const afterSwitch=compact?`M${switchX+61} ${switchY}C35 341 58 474 ${mx-72} ${my+63}`:`M${switchX+61} ${switchY}C500 402 530 337 ${mx-72} ${my+63}`;
  const leadB=compact?`M${portB} ${portY}C421 287 413 518 ${mx+72} ${my+63}`:`M${portB} ${portY}C573 406 801 391 ${mx+72} ${my+63}`;
  const coilWire=leadA;
  const coils=Array.from({length:14},(_,i)=>front+i*(back-front)/13);
  const coilPitch=(back-front)/13;
  const loop=(x,i,frontHalf)=>frontHalf?`<path d="M${x} ${coilY-74*scale}C${x-39*scale} ${coilY-74*scale} ${x-39*scale} ${coilY+74*scale} ${x} ${coilY+74*scale}" class="fx-coil-front"/>`:(i<13?`<path d="M${x} ${coilY+74*scale}C${x+39*scale} ${coilY+74*scale} ${x+coilPitch+39*scale} ${coilY-74*scale} ${x+coilPitch} ${coilY-74*scale}" class="fx-coil-back"/>`:'');
  const left=pole==='N'?'S':'N',activeWire=closed&&active.current!==0;
  return `<svg class="fx-apparatus ${compact?'fx-compact':'fx-desktop'}" viewBox="0 0 ${width} ${height}" role="img" aria-label="منضدة فاراداي: مغناطيس على مزلق يتحرك داخل بكرة نحاسية على حامل عازل، وأسلاك مرنة ومفتاح وجلفانومتر بإبرة صفرية. اسحب المغناطيس لتشاهد اتجاه الحث.">${defs}
    <rect x="2" y="2" width="${width-4}" height="${height-4}" rx="18" fill="url(#fx-room)"/>
    <path d="M4 ${compact?105:101}L37 ${compact?83:73}H${width-35}L${width-4} ${compact?105:101}V${compact?542:438}H4Z" fill="url(#fx-table)"/>
    <path d="M4 ${compact?105:101}H${width-4}" stroke="#a0b1b3" opacity=".2"/>
    <rect x="5" y="${compact?106:102}" width="${width-10}" height="${compact?435:334}" fill="url(#fx-grid)"/>
    ${t(width/2,35,'حرّك المغناطيس داخل الملف','fx-heading')}
    ${cable(leadA,'#d76751')}${cable(afterSwitch,'#d76751')}${cable(leadB,'#66869d')}
    <g class="fx-coil-rig">
      <ellipse cx="${coilX}" cy="${baseY+29}" rx="${92*scale}" ry="${15*scale}" fill="#071014" opacity=".65"/>
      <path d="M${front-47*scale} ${baseY-9}l16-10h${back-front+75*scale}v34H${front-47*scale}Z" fill="url(#fx-bakelite)" stroke="#151c21" stroke-width="2"/>
      <path d="M${front-47*scale} ${baseY+15}h${back-front+106*scale}v10H${front-47*scale}Z" fill="#111a21"/>
      ${[front,back].map(x=>`<path d="M${x-7*scale} ${coilY+62*scale}v${51*scale}h${14*scale}v-${51*scale}Z" fill="url(#fx-metal)" stroke="#4a555b"/>`).join('')}
      <ellipse cx="${back+8*scale}" cy="${coilY}" rx="${35*scale}" ry="${83*scale}" fill="url(#fx-bobbin)" stroke="#bfa678" stroke-width="3"/>
      <path d="M${front} ${coilY-78*scale}H${back}V${coilY+78*scale}H${front}Z" fill="url(#fx-bobbin)"/>
      ${coils.map((x,i)=>loop(x,i,false)).join('')}
      <ellipse cx="${front-5*scale}" cy="${coilY}" rx="${34*scale}" ry="${83*scale}" fill="url(#fx-bobbin)" stroke="#bfa678" stroke-width="3"/>
      <ellipse cx="${front-6*scale}" cy="${coilY}" rx="${25*scale}" ry="${66*scale}" fill="#0c191e" stroke="#514331" stroke-width="5"/>
      <path d="M${front} ${coilY-74*scale}C${front-44*scale} ${coilY-105*scale} ${portA-12} ${portY-25} ${portA} ${portY}M${back} ${coilY+74*scale}Q${portB+12} ${coilY+88*scale} ${portB} ${portY}" class="fx-winding-tail"/>
      ${terminal(portA,portY,'#c65e49')}${terminal(portB,portY,'#4e626d')}
      ${t(coilX,coilY-104*scale,'ملف نحاسي على بكرة','fx-component')}
    </g>
    <g class="fx-magnet-track" aria-hidden="true">
      <path d="M${compact?14:35} ${coilY+50}h${compact?343:455}l13 9H${compact?14:35}Z" fill="#192a33" stroke="#5d747f"/>
      <path d="M${compact?22:45} ${coilY+47}h${compact?325:435}" stroke="url(#fx-metal)" stroke-width="5"/>
      ${Array.from({length:compact?17:23},(_,i)=>`<path d="M${(compact?25:50)+i*(compact?18:18)} ${coilY+55}v${i%5===0?7:4}" stroke="#bac7cd" opacity=".6"/>`).join('')}
    </g>
    <g data-faraday-field>${drawFaradayField({compact,position,pole})}</g>
    <g data-magnet data-faraday-grip tabindex="0" role="button" aria-label="مغناطيس، اسحب يمينًا لإدخال القطب أو يسارًا لإخراجه؛ ويمكن استخدام السهمين" transform="translate(${magnetX} ${magnetY})">
      <ellipse cx="72" cy="75" rx="82" ry="10" fill="#000" opacity=".3"/>
      <path d="M-4 43h154v28H-4Z" fill="url(#fx-meter-metal)" stroke="#0f1920" stroke-width="2"/>
      <path d="M8 46h130v9H8Z" fill="#8c9a9e"/>
      <path d="M0 0l12-9h140l-12 9Z" fill="#ced7da"/>
      <rect width="70" height="46" rx="3" fill="url(#fx-${left==='N'?'red':'blue'})"/>
      <rect x="70" width="70" height="46" rx="3" fill="url(#fx-${pole==='N'?'red':'blue'})"/>
      <path d="M140 0l12-9v46l-12 9Z" fill="url(#fx-${pole==='N'?'red':'blue'})"/>
      <path d="M4 5h130" stroke="#fff" opacity=".35"/>
      ${t(35,33,left,'fx-pole-letter')}${t(106,33,pole,'fx-pole-letter')}
      <path d="M7 14v14m5-14v14" class="fx-grip-marks"/>
      <rect x="-10" y="-14" width="174" height="89" rx="8" fill="transparent"/>
    </g>
    ${coils.map((x,i)=>loop(x,i,true)).join('')}
    <g data-faraday-coil-flow>${active.current!==0?coils.map((x,i)=>loop(x,i,true).replace('fx-coil-front',`fx-winding-flow ${active.current<0?'fx-reverse':''}`)).join('')+`<path d="M${front-27*scale} ${coilY+(active.current>0?-26:26)*scale}V${coilY+(active.current>0?26:-26)*scale}" class="fx-coil-current-arrow" marker-end="url(#fx-arrow)"/>`:''}</g>
    <g data-induced-face>${face?`<rect x="${front-49*scale}" y="${coilY+12*scale}" width="30" height="27" rx="5" class="fx-face-tag"/>${t(front-34*scale,coilY+32*scale,face,'fx-induced-letter')}`:''}</g>
    <g data-faraday-induced-field>${face?`<path d="M${face==='N'?back+25:front-25} ${coilY+42*scale}H${face==='N'?front-25:back+25}" class="fx-induced-field" marker-end="url(#fx-induced-arrow)"/>`:''}</g>
    <g data-faraday-switch role="button" tabindex="0" aria-label="${closed?'افتح الدائرة':'أغلق الدائرة'}" aria-pressed="${closed}">
      <ellipse cx="${switchX+30}" cy="${switchY+25}" rx="54" ry="12" fill="#080e11" opacity=".45"/>
      <path d="M${switchX-19} ${switchY-16}l8-8h83v41l-8 8h-83Z" fill="url(#fx-bakelite)" stroke="#161d20" stroke-width="2"/>
      ${terminal(switchX,switchY,'#c65e49')}${terminal(switchX+61,switchY,'#c65e49')}
      <path d="M${switchX} ${switchY-7}L${switchX+61} ${switchY-(closed?7:38)}" class="fx-switch-blade"/>
      <circle cx="${switchX+44}" cy="${switchY-(closed?7:29)}" r="8" fill="#17222a" stroke="#7d929a" stroke-width="2"/>
      <rect x="${switchX-24}" y="${switchY-47}" width="110" height="89" fill="transparent"/>
    </g>
    <g data-faraday-lead-flow>${activeWire?`<path d="${coilWire}${afterSwitch}" class="fx-current-flow ${active.current>0?'fx-reverse':''}" data-current-flow/><path d="${leadB}" class="fx-current-flow ${active.current<0?'fx-reverse':''}"/>`:''}</g>
    ${meter(mx,my,deflection.angleDeg,active.current,fullScale,qualitative)}
    <g class="fx-event-sign"><rect x="${compact?36:45}" y="${compact?503:381}" width="${compact?358:295}" height="31" rx="7"/>
      ${t(compact?215:192,compact?525:403,playing?(active.deltaFluxWb===0?'تغير الفيض صفر':motion===1?'تقريب · راقب إبرة G':'إبعاد · راقب إبرة G'):dragging?'توقفت اليد · الإبرة صفر':'اسحب المغناطيس من جسمه','fx-event-label')}
    </g>
    <g data-faraday-motion>${playing?`<path d="M${magnetX+36+(motion<0?60:0)} ${magnetY-20}h${motion*56}" class="fx-motion-arrow" data-motion-arrow marker-end="url(#fx-arrow)"/>`:''}</g>
    <g data-faraday-opposition>${face?`<path d="M${magnetX+70} ${magnetY-49}h${-motion*45}" class="fx-opposition-arrow" marker-end="url(#fx-induced-arrow)"/>${t(magnetX+70,magnetY-62,motion===1?'يقاوم الاقتراب':'يقاوم الابتعاد','fx-force-caption')}`:''}</g>


  </svg>`;
}

export function drawFaradayAnalysis({compact,active,face,pole,motion,closed,playing}){
  return `<svg class="fx-apparatus fx-analysis" viewBox="0 ${compact?544:441} ${compact?430:820} ${compact?150:92}" role="img" aria-label="منظر تحليل الفيض واتجاه التيار والوجه المستحث"><g data-faraday-cause-panel>${facePanel(compact,active,face,pole,motion,closed,playing)}</g></svg>`;
}

function facePanel(compact,active,face,pole,motion,closed,playing){
  const x=compact?86:110,y=compact?616:492,cy=compact?551:447,tx=compact?280:475;
  const current=active.current,ccw=current>0,arrow=current?`<path d="${ccw?`M${x+24} ${y+17}A29 29 0 1 0 ${x-24} ${y+17}`:`M${x-24} ${y+17}A29 29 0 1 1 ${x+24} ${y+17}`}" class="fx-face-current" marker-end="url(#fx-arrow)"/>`:'';
  return `<rect x="13" y="${cy}" width="${compact?404:794}" height="${compact?139:79}" rx="12" class="fx-cause-case"/>
  ${t(x,y-40,'وجه الملف القريب','fx-face-view-title')}<circle cx="${x}" cy="${y}" r="31" class="fx-face-ring"/>${arrow}${t(x,y+8,face||'—','fx-face-letter')}${t(compact?x:260,compact?y+51:y+7,current?(ccw?'عكس الساعة':'مع الساعة'):'التيار صفر','fx-face-state')}
  ${t(tx,cy+25,playing?(pole==='N'?'فيض المغناطيس ⊗':'فيض المغناطيس ⊙'):'المجال ثابت أثناء السكون','fx-cause-external')}
  ${t(tx,cy+49,playing?(active.emf===0?'ΔΦₘ = 0':motion===1?'الفيض يزداد':'الفيض ينقص'):'لا تغير في الفيض؛ لا حث','fx-cause-change')}
  ${t(compact?tx:681,compact?cy+77:cy+25,face?(motion===1?'المستحث يقاوم الزيادة':'المستحث يقاوم النقص'):playing&&!closed?'emf موجودة':'الإبرة عند الصفر','fx-cause-result')}
  ${t(compact?tx:681,compact?cy+103:cy+49,face?(face==='N'?'المستحث نحوك ⊙':'المستحث بعيدًا ⊗'):playing&&!closed?'المسار مفتوح؛ I = 0':'حرك المغناطيس لتجرب','fx-cause-result')}`;
}
