const rad = d => d * Math.PI / 180;
const n = value => Number(value.toFixed(2));
const path = points => points.map(([x,y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join(' ');
const text = (x,y,value,cls = '',anchor = 'middle') => `<text x="${n(x)}" y="${n(y)}" class="tq-label ${cls}" text-anchor="${anchor}">${value}</text>`;
const arrow = (a,b,cls,label = '') => `<path d="${path([a,b])}" class="tq-vector ${cls}" marker-end="url(#tq-${cls}-arrow)"/>${label ? text(b[0]+9,b[1]-9,label,cls) : ''}`;
const defs = `<defs>
  <linearGradient id="tq-board" x2="0" y2="1"><stop stop-color="#38514d"/><stop offset="1" stop-color="#1d3432"/></linearGradient>
  <linearGradient id="tq-copper"><stop stop-color="#7e3e20"/><stop offset=".24" stop-color="#f8c385"/><stop offset=".5" stop-color="#cf8447"/><stop offset=".76" stop-color="#ffe0a8"/><stop offset="1" stop-color="#8b4827"/></linearGradient>
  <linearGradient id="tq-metal"><stop stop-color="#526268"/><stop offset=".35" stop-color="#e1e5df"/><stop offset=".55" stop-color="#a3b3ad"/><stop offset=".75" stop-color="#f1f2df"/><stop offset="1" stop-color="#5b6b68"/></linearGradient>
  <linearGradient id="tq-north" x2="1" y2="1"><stop stop-color="#f47e68"/><stop offset=".5" stop-color="#c8493e"/><stop offset="1" stop-color="#8d2f31"/></linearGradient>
  <linearGradient id="tq-south" x2="1" y2="1"><stop stop-color="#8ed4ee"/><stop offset=".5" stop-color="#468cb6"/><stop offset="1" stop-color="#285775"/></linearGradient>
  ${['field','force','normal','current'].map(c=>`<marker id="tq-${c}-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" class="tq-fill-${c}"/></marker>`).join('')}
</defs>`;

function pole(x, north, active = true) {
  const fill = north ? 'north' : 'south';
  return `<g class="tq-pole" data-torque-pole="${active?(north?'N':'S'):'off'}">
    <path d="M${x} 142l43 -23h91l-43 23Z" fill="url(#tq-${fill})"/>
    <path d="M${x+91} 142l43 -23v218l-43 23Z" fill="url(#tq-${fill})" opacity=".8"/>
    <rect x="${x}" y="142" width="91" height="218" rx="6" fill="url(#tq-${fill})"/>
    <path d="M${x+11} 155h68M${x+9} 346h73" class="tq-metal-highlight"/>
    ${text(x+45,270,active?(north?'N':'S'):'—','tq-pole-letter')}
    <path d="M${x+18} 360v34h56v-34" fill="url(#tq-metal)"/>
    <ellipse cx="${x+45}" cy="402" rx="58" ry="13" class="tq-base-shadow"/>
    <rect x="${x-9}" y="385" width="110" height="15" rx="6" fill="url(#tq-metal)"/>
  </g>`;
}

export function drawTorqueApparatus(values, r, guides) {
  const alpha = rad(values.angleDeg), w = 82 + 30 * Math.sqrt(values.areaM2/.2), h = w;
  const p = (x,y,z) => [470+x-.50*y, 267+.28*y-z];
  const u = [-Math.sin(alpha), Math.cos(alpha)];
  const at = (side,z) => p(side*w*u[0],side*w*u[1],z);
  const a=at(-1,h), b=at(-1,-h), c=at(1,-h), d=at(1,h);
  const ab=at(-1,0), cd=at(1,0);
  const sign=Math.sign(r.currentA), product=Math.sign(r.currentA*values.fieldT);
  const start=at(-.055,h), end=at(.055,h);
  const coilPath=path([start,a,b,c,d,end]);
  const fieldSign=Math.sign(values.fieldT);
  const fieldLines=fieldSign ? [182,231,280,329].map(y=>arrow(fieldSign>0?[301,y]:[638,y],fieldSign>0?[638,y]:[301,y],'field')).join('') : '';
  const forceAt=(side,dir,label) => {
    const centre=side<0?ab:cd;
    const a=p(side*w*u[0],side*w*u[1]+dir*16,0), z=p(side*w*u[0],side*w*u[1]+dir*145,0);
    return arrow(a,z,'force')+text(z[0]+(side>0?17:-17),z[1]-11,label,'force');
  };
  const normal=sign ? arrow(p(0,0,0),p(Math.cos(alpha)*sign*130,Math.sin(alpha)*sign*130,0),'normal','m<tspan baseline-shift="sub" font-size="11">d</tspan>') : '';
  const frame= `<path d="${coilPath}" class="tq-coil-shadow"/>
    ${[-4,0,4].map(offset=>`<path d="${path([[start[0]+offset,start[1]],...[a,b,c,d].map(([x,y])=>[x+offset,y]),[end[0]+offset,end[1]]])}" class="tq-coil-wire"/>`).join('')}
    ${sign?`<path d="${coilPath}" class="tq-current-stream ${sign<0?'tq-reversed':''}"/>`:''}
    ${sign?[[a,b],[b,c],[c,d],[d,end]].map(([from,to])=>{
      const t=sign>0?[.36,.59]:[.64,.41];
      return arrow([from[0]+(to[0]-from[0])*t[0],from[1]+(to[1]-from[1])*t[0]],[from[0]+(to[0]-from[0])*t[1],from[1]+(to[1]-from[1])*t[1]],'current');
    }).join(''):''}
    ${[['a',a,-14,-8],['b',b,-14,21],['c',c,14,21],['d',d,14,-8]].map(([name,at,dx,dy])=>text(at[0]+dx,at[1]+dy,name,'tq-corner')).join('')}`;
  return `<svg viewBox="0 0 940 580" role="img" aria-label="منضدة ملف مربع متحرك بين قطبي مغناطيس، مع محوره ومصدر التيار. المنظر المائل يبين تركيب الجهاز، والمنظر العلوي يبين الزوايا وذراع الازدواج.">${defs}
    <rect x="2" y="2" width="936" height="576" rx="22" class="tq-scene-back"/>
    <path d="M27 388L124 343H842L912 388V548H27Z" fill="url(#tq-board)"/>
    <path d="M27 388H912M27 402H912" class="tq-board-edge"/>
    ${pole(163,fieldSign>=0,fieldSign!==0)}${pole(684,fieldSign<0,fieldSign!==0)}
    ${fieldLines}
    <path d="M470 72V444" class="tq-shaft-shadow"/>
    <path d="M470 72V444" class="tq-shaft"/>
    <path d="M438 66h64v20h-64zM443 426h54v20h-54z" fill="url(#tq-metal)"/>
    <path d="M455 64V44h31v20M454 446v18h32v-18" class="tq-support"/>
    <circle cx="470" cy="76" r="8" class="tq-bearing"/><circle cx="470" cy="436" r="8" class="tq-bearing"/>
    <path d="M${start[0]} ${start[1]}C${start[0]-18} 55 351 45 345 120V419Q345 447 289 450" class="tq-lead tq-red-lead"/>
    <path d="M${end[0]} ${end[1]}C${end[0]+18} 45 581 46 592 119V416Q592 450 638 450" class="tq-lead tq-blue-lead"/>
    ${guides&&product?[-1,1].map(s=>`<path d="${path([p(s*w*u[0],-200,0),p(s*w*u[0],200,0)])}" class="tq-action-line"/>`).join(''):''}
    ${frame}${normal}${product?forceAt(-1,-product,'F<tspan baseline-shift="sub" font-size="11">ab</tspan>')+forceAt(1,product,'F<tspan baseline-shift="sub" font-size="11">cd</tspan>'):''}
    <circle cx="470" cy="267" r="7" class="tq-bearing"/>
    <path d="M176 449h161v84H176z" class="tq-source-case"/>
    <rect x="190" y="465" width="90" height="39" rx="4" class="tq-source-screen"/>
    ${text(235,490,`${Math.abs(r.currentA).toFixed(1)} A`,'tq-source-digits')}
    <circle cx="309" cy="483" r="15" fill="url(#tq-metal)"/><path d="M309 483l5 -9" class="tq-knob-notch"/>
    <circle cx="289" cy="450" r="7" class="tq-red-terminal"/>
    ${text(289,437,values.currentA>=0?'+':'−','tq-polarity')}
    ${text(256,524,'مصدر تيار مضبوط','tq-on-board')}
    <path d="M638 450v9" class="tq-lead tq-blue-lead"/>
    <rect x="623" y="449" width="118" height="65" rx="8" fill="url(#tq-metal)"/>
    <circle cx="638" cy="459" r="7" class="tq-blue-terminal"/>
    <circle cx="727" cy="459" r="7" class="tq-red-terminal"/>
    <path d="M638 459L${values.connected?727:694} ${values.connected?459:425}" class="tq-switch-blade"/>
    <path d="M727 459V551H153V450H205" class="tq-lead tq-return-lead"/>
    <circle cx="205" cy="450" r="7" class="tq-blue-terminal"/>
    ${text(205,437,values.currentA>=0?'−':'+','tq-polarity')}
    ${text(682,499,values.connected?'المفتاح مغلق':'المفتاح مفتوح','tq-small-label')}
    ${text(470,558,'ملف مربع · لفات الرسم تمثيلية','tq-on-board')}
    ${text(470,24,'ملف يدور حول محور رأسي','tq-top-heading')}
    ${text(809,94,values.fieldT===0?'B = 0':'B','field')}
  </svg>`;
}

export function drawTorquePlan(values,r,guides) {
  const a=rad(values.angleDeg), width=100, cx=240,cy=195;
  const p=(x,y)=>[cx+x,cy-y], u=[-Math.sin(a),Math.cos(a)];
  const ab=p(-width*u[0],-width*u[1]),cd=p(width*u[0],width*u[1]);
  const sign=Math.sign(r.currentA),product=Math.sign(r.currentA*values.fieldT),bSign=Math.sign(values.fieldT);
  const normal=[Math.cos(a)*sign,Math.sin(a)*sign];
  const section=(at,positive,label)=>`<circle cx="${at[0]}" cy="${at[1]}" r="13" class="tq-cross-wire"/>${positive?`<circle cx="${at[0]}" cy="${at[1]}" r="4" class="tq-cross-ink"/>`:`<path d="M${at[0]-5} ${at[1]-5}l10 10m0 -10l-10 10" class="tq-cross-cross"/>`}${text(at[0]+22,at[1]+5,label,'tq-corner')}`;
  let arc='';
  if(r.thetaDeg!==null){
    const start=bSign>0?0:180,end=(values.angleDeg+(sign<0?180:0));
    let diff=((end-start+540)%360)-180;
    const radius=56,first=p(radius*Math.cos(rad(start)),radius*Math.sin(rad(start))),last=p(radius*Math.cos(rad(start+diff)),radius*Math.sin(rad(start+diff)));
    const arcMid=p(61*Math.cos(rad(start+diff/2)),61*Math.sin(rad(start+diff/2)));
    arc=(r.thetaDeg>0?`<path d="M${first[0]} ${first[1]}A${radius} ${radius} 0 0 ${diff>0?0:1} ${last[0]} ${last[1]}" class="tq-angle-arc"/>`:'')+`<path d="M${arcMid[0]} ${arcMid[1]}L336 77" class="tq-theta-leader"/><rect x="329" y="44" width="136" height="34" rx="9" class="tq-theta-panel"/>`+text(397,67,`θ = ${r.thetaDeg}°`,'normal tq-theta-label');
  }
  const d=Math.abs(cd[0]-ab[0]);
  return `<svg viewBox="0 0 480 410" role="img" aria-label="منظر من محور الدوران: التياران في الضلعين عموديان على الصفحة والقوتان متساويتان ومتعاكستان. ذراع الازدواج هو البعد العمودي بين خطي عملهما.">${defs}
    <rect x="2" y="2" width="476" height="406" rx="18" class="tq-plan-back"/>
    ${text(240,29,'انظر من أعلى محور الدوران','tq-plan-heading')}
    ${bSign?[87,143,195,247,303].map(y=>arrow(bSign>0?[45,y]:[435,y],bSign>0?[435,y]:[45,y],'field')).join(''):text(240,75,'B = 0','field')}
    ${guides&&product?[ab[0],cd[0]].map(x=>`<path d="M${x} 64V327" class="tq-action-line"/>`).join(''):''}
    <path d="${path([ab,cd])}" class="tq-plan-coil"/>
    ${sign?section(ab,-sign>0,'ab')+section(cd,sign>0,'cd'):`<circle cx="${ab[0]}" cy="${ab[1]}" r="13" class="tq-cross-wire"/><circle cx="${cd[0]}" cy="${cd[1]}" r="13" class="tq-cross-wire"/>`}
    ${product?arrow([ab[0],ab[1]-(-product)*18],[ab[0],ab[1]-(-product)*43],'force')+text(ab[0]+24,ab[1]-(-product)*31,'F<tspan baseline-shift="sub" font-size="10">ab</tspan>','force')+arrow([cd[0],cd[1]-product*18],[cd[0],cd[1]-product*43],'force')+text(cd[0]+24,cd[1]-product*31,'F<tspan baseline-shift="sub" font-size="10">cd</tspan>','force'):''}
    ${sign?arrow(p(0,0),p(normal[0]*145,normal[1]*145),'normal','m<tspan baseline-shift="sub" font-size="10">d</tspan>'):''}${arc}
    <circle cx="240" cy="195" r="6" class="tq-bearing"/>
    ${d>1e-8?`<path d="M${Math.min(ab[0],cd[0])} 342V358m0 -8H${Math.max(ab[0],cd[0])}m0 -8v16" class="tq-dimension"/>`:''}
    ${text(240,380,d<1e-8?'خَطّا العمل منطبقان · d = 0':'d : البعد العمودي بين خطَّي العمل','tq-dimension-label')}
    ${text(240,402,'⊙ نحوك   ·   ⊗ إلى داخل الصفحة','tq-small-label')}
  </svg>`.replaceAll('id="tq-','id="tqp-').replaceAll('url(#tq-','url(#tqp-');
}

export function drawTorqueGraph(values,reading,samples) {
  const left=55,right=445,top=32,bottom=180;
  const x=d=>left+d/180*(right-left),y=value=>bottom-(reading.maximumTorqueNm?value/reading.maximumTorqueNm:0)*(bottom-top);
  const pts=Array.from({length:91},(_,i)=>[x(i*2),y(reading.maximumTorqueNm*Math.sin(rad(i*2)))]);
  return `<svg viewBox="0 0 480 230" role="img" aria-label="مقدار عزم الازدواج مقابل الزاوية بين عزم ثنائي القطب والمجال. الصفر عند 0 و180 درجة والأعظم عند90 درجة.">
    <path d="M55 32V180H445" class="tq-chart-axis"/>
    ${[0,30,60,90,120,150,180].map(t=>text(x(t),202,t,'tq-chart-label')).join('')}
    ${text(30,35,reading.maximumTorqueNm.toFixed(2),'tq-chart-label')}${text(30,184,'0','tq-chart-label')}
    ${text(250,225,'θ (°)','tq-chart-label')}${text(63,17,'τ (N·m)','tq-chart-label','start')}
    <path d="${path(pts)}" class="tq-chart-curve"/>
    ${samples.map(s=>`<circle cx="${x(s.thetaDeg)}" cy="${y(s.torqueNm)}" r="5" class="tq-chart-sample"/>`).join('')}
    ${reading.thetaDeg===null?'':`<circle cx="${x(reading.thetaDeg)}" cy="${y(reading.torqueNm)}" r="4" class="tq-chart-live"/>`}
  </svg>`;
}
