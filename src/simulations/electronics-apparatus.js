import { num, mt, mp, ma, mk } from './modern-bench-kit.js';
const text=(x,y,t,size=17,cls='')=>mt(x,y,t,'eb-label '+cls,size);
const wire=(d,live=false)=>mp(d,live?'eb-wire eb-live':'eb-wire');
const terminal=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" class="eb-terminal"/><circle cx="${x}" cy="${y}" r="2.5" fill="#161f25"/>`;
function box(x,y,w,h,title,uid){return `<path d="M${x+8} ${y+h}l12 10h${w-16}l-4-10Z" fill="#151f24"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="15" fill="url(#${uid}-metal)" stroke="#6c8c95" stroke-width="2"/><rect x="${x+9}" y="${y+9}" width="${w-18}" height="${h-18}" rx="9" fill="var(--eb-face)" stroke="#7c9699"/>${[x+7,x+w-7].map(xx=>[y+7,y+h-7].map(yy=>`<circle cx="${xx}" cy="${yy}" r="2.5" fill="#aab9b5"/>`).join('')).join('')}${text(x+w/2,y+31,title,15)}`;}
function resistor(x,y,vertical=false){return `<g transform="translate(${x} ${y}) ${vertical?'rotate(90)':''}">${wire('M-42 0H-27M27 0H42')}<rect x="-27" y="-11" width="54" height="22" rx="8" fill="#e4c995" stroke="#7b6e4b"/>${[-14,-3,10].map((n,i)=>`<path d="M${n} -10V10" stroke="${['#87563c','#34302e','#9b6b2d'][i]}" stroke-width="5"/>`).join('')}</g>`;}
function toggle(x,y,key,label,on){return `<g data-eb-action="${key}" role="button" tabindex="0" aria-label="${label}" aria-pressed="${on}"><rect x="${x-29}" y="${y-28}" width="58" height="56" rx="9" class="eb-switch-base"/>${terminal(x-19,y)}${terminal(x+19,y)}<path d="M${x-19} ${y}L${x+18} ${y-(on?0:19)}" class="eb-switch-blade"/><circle cx="${x+18}" cy="${y-(on?0:19)}" r="6" fill="#e9bb70"/>${text(x,y+47,label,13)}<rect x="${x-31}" y="${y-29}" width="62" height="60" class="mb-hit"/></g>`;}
function lamp(x,y,on){return `<g class="eb-lamp" data-lit="${on}"><ellipse cx="${x}" cy="${y+36}" rx="32" ry="10" fill="#17282e"/><rect x="${x-13}" y="${y+9}" width="26" height="25" rx="4" fill="#8c998b"/><path d="M${x-14} ${y+13}Q${x-42} ${y-17} ${x-21} ${y-39}Q${x} ${y-59} ${x+21} ${y-39}Q${x+42} ${y-17} ${x+14} ${y+13}Z" class="eb-bulb"/><path d="M${x-8} ${y+12}V${y-12}l8-8 8 8V${y+12}" class="eb-filament"/></g>`;}
function screen(x,y,w,h,top,bottom){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="eb-screen"/>${text(x+w/2,y+h*.42,top,18)}${text(x+w/2,y+h*.76,bottom,14)}`;}
const dots=(x1,y1,x2,y2,phase,active,reverse=false)=>Array.from({length:6},(_,i)=>{const t=((i/6+(reverse?-phase:phase))%1+1)%1;return `<circle cx="${x1+t*(x2-x1)}" cy="${y1+t*(y2-y1)}" r="4" class="eb-current" opacity="${active?1:0}"/>`;}).join('');

export function electronicsApparatus(mode,s,r,compact,uid,view='whole'){
 const w=compact?400:1000,h=compact?820:580;
 let b=`<defs><linearGradient id="${uid}-metal" x2=".8" y2="1"><stop stop-color="#b9c9c4"/><stop offset=".35" stop-color="#526f79"/><stop offset=".75" stop-color="#263e49"/><stop offset="1" stop-color="#152c34"/></linearGradient><linearGradient id="${uid}-crystal" x2="1" y2="1"><stop stop-color="#355463"/><stop offset=".5" stop-color="#193440"/><stop offset="1" stop-color="#477988"/></linearGradient></defs><rect x="4" y="4" width="${w-8}" height="${h-8}" rx="20" class="eb-bench"/>`;
 if(mode==='intrinsic'||mode==='doping'){
  const x=compact?25:35,y=75,cw=compact?350:570,ch=330;
  b+=box(x,y,cw,ch,'بلورة سيليكون — مكبر مجهري تعليمي',uid)+`<rect x="${x+25}" y="${y+50}" width="${cw-50}" height="220" rx="9" fill="url(#${uid}-crystal)"/>`;
  const dx=(cw-96)/5,dy=66;
  for(let row=0;row<3;row++)for(let col=0;col<6;col++){
   const xx=x+48+col*dx,yy=y+90+row*dy,dop=mode==='doping'&&row===1&&col===2;
   if(col<5)b+=mp(`M${xx+14} ${yy}H${xx+dx-14}`,'eb-bond');if(row<2)b+=mp(`M${xx} ${yy+14}V${yy+dy-14}`,'eb-bond');
   b+=`<circle cx="${xx}" cy="${yy}" r="15" class="${dop?'eb-ion':'eb-atom'}"/>${text(xx,yy+5,dop?(s.type==='n'?'D⁺':'A⁻'):'Si',12)}`;
  }
  const n=mode==='intrinsic'?s.pairs:5;
  for(let i=0;i<6;i++){
   const xx=x+48+i*dx,yy=y+125+(i%2)*dy,jitter=Math.sin(s.phase*2*Math.PI+i)*9;
   b+=`<circle cx="${xx+jitter}" cy="${yy}" r="7" class="eb-electron" opacity="${i<n&&!(mode==='doping'&&s.type==='p'&&i>0)?1:0}"/><circle cx="${xx+dx*.27-jitter}" cy="${yy+16}" r="8" class="eb-hole" opacity="${i<n&&!(mode==='doping'&&s.type==='n'&&i>0)?1:0}"/>`;
  }
  b+=text(x+cw/2,y+300,mode==='doping'?'الأيونات ثابتة — الحوامل حرة الحركة':'تولد زوج ↔ إعادة اتحاد زوج',15);
  const px=compact?35:670,py=compact?450:95,pw=compact?330:290;
  b+=box(px,py,pw,compact?280:365,mode==='doping'?'محطة التطعيم والقياس':'تتبع إلكترون وفجوة',uid)+screen(px+20,py+53,pw-40,72,mode==='doping'?`${s.type==='n'?'n-type':'p-type'}`:`${s.pairs} أزواج مرسومة`,mode==='doping'?`${num(10**s.exponent)} cm⁻³`:'عدد توضيحي وليس تركيزًا');
  if(mode==='doping')b+=mk(px+pw/2,py+175,'exponent','تركيز الشائبة',s.exponent,10,16,1,'')+text(px+pw/2,py+226,'تركيز الشائبة · 10ⁿ',16);
  else b+=toggle(px+pw*.3,py+180,'pair-add','توليد زوج',false)+toggle(px+pw*.7,py+180,'pair-remove','إعادة اتحاد',false);
  b+=text(compact?200:330,compact?780:510,'● إلكترون سالب    ○ فجوة: موضع إلكترون مفقود',compact?13:18,'eb-caption')+text(compact?200:330,compact?801:541,'حركة مجهرية مبطأة؛ لا سرعة أو حرارة محسوبة',compact?12:15,'eb-caption');
 }else if(mode==='junction'||mode==='rectifier'){
  const bx=compact?30:45,by=compact?80:100,bw=compact?340:555,bh=compact?260:300;
  b+=box(bx,by,bw,bh,mode==='junction'?'وصلة مكبرة داخل غلاف كاشف':'دايود التقويم — غلاف كاشف',uid);
  const cx=bx+bw/2,dw=(r.bias==='forward'?36:r.bias==='reverse'?105:68)*(compact?.8:1);
  b+=`<rect x="${bx+30}" y="${by+74}" width="${bw/2-30}" height="140" fill="#4e7790"/><rect x="${cx}" y="${by+74}" width="${bw/2-30}" height="140" fill="#90705f"/><rect x="${cx-dw/2}" y="${by+74}" width="${dw}" height="140" fill="#d5dbcb" opacity=".8"/>${text(bx+bw*.24,by+63,'p',21)}${text(bx+bw*.76,by+63,'n',21)}`;
  for(let j=0;j<3;j++)b+=text(cx-dw*.24,by+103+j*43,'−',17)+text(cx+dw*.24,by+103+j*43,'+',17);
  for(let j=0;j<4;j++)b+=`<circle cx="${bx+48+j*22}" cy="${by+105+(j%2)*65}" r="6" class="eb-hole"/><circle cx="${bx+bw-50-j*22}" cy="${by+105+(j%2)*65}" r="5" class="eb-electron"/>`;
  b+=ma(cx+45,by+236,cx-45,by+236,'eb-field')+text(cx,by+247,'المجال الداخلي من n إلى p',compact?12:15);
  const px=compact?35:670,py=compact?405:75,pw=compact?330:285,ph=compact?300:395;
  b+=box(px,py,pw,ph,mode==='junction'?'مصدر مستمر قابل للعكس':'مولد متردد وحمل قياس',uid)+screen(px+20,py+49,pw-40,68,`${num(r.voltage)} V`,`${num(r.current*1000)} mA`);
  const ky=py+180;b+=mk(px+85,ky,mode==='junction'?'voltage':'phase',mode==='junction'?'جهد p بالنسبة إلى n':'طور المصدر',mode==='junction'?s.voltage:s.phase*360,mode==='junction'?-5:0,mode==='junction'?5:360,mode==='junction'?.5:1,mode==='junction'?'V':'°')+toggle(px+pw-70,ky,'power','المفتاح',s.on)+text(px+85,ky+47,mode==='junction'?'جهد المصدر':'الطور',14);
  const sy=compact?365:460;
  b+=wire(`M${bx+10} ${by+175}C${bx-20} ${sy} ${px+25} ${sy+20} ${px+25} ${py+ph-20}`,r.current>0)+wire(`M${bx+bw-10} ${by+175}C${bx+bw+15} ${sy-15} ${px+pw-25} ${sy-15} ${px+pw-25} ${py+ph-20}`,r.current>0)+terminal(bx+10,by+175)+terminal(bx+bw-10,by+175)+terminal(px+25,py+ph-20)+terminal(px+pw-25,py+ph-20)+resistor(px+pw/2,py+ph-35)+text(px+pw/2,py+ph-55,mode==='junction'?'R أمامي = 100 Ω':'حمل قياس مثالي',12);
  b+=wire(`M${px+25} ${py+ph-20}V${py+ph-35}H${px+pw/2-42}M${px+pw/2+42} ${py+ph-35}H${px+pw-25}V${py+ph-20}`,r.current>0)+text(px+25,py+ph-47,r.voltage>=0?'+':'−',18)+text(px+pw-25,py+ph-47,r.voltage>=0?'−':'+',18);
  b+=dots(bx+40,by+145,bx+bw-40,by+145,s.phase,r.current>0)+text(compact?200:360,compact?766:535,r.bias==='forward'?'أمامي: مرور التيار الاصطلاحي p → n':r.bias==='reverse'?'عكسي: حجب التيار في النموذج':'لا تيار خارجي',compact?13:18,'eb-caption');
 }else if(mode==='transistor'||mode==='switch'){
  const bx=compact?25:40,by=80,bw=compact?350:550,bh=compact?300:350;
  b+=box(bx,by,bw,bh,'ترانزستور داخل غلاف كاشف',uid);
  const cx=bx+bw/2,cy=by+155,npn=mode==='switch'||s.type==='npn';
  b+=`<rect x="${cx-105}" y="${cy-72}" width="78" height="145" fill="#5b8390"/><rect x="${cx-27}" y="${cy-72}" width="37" height="145" fill="#cb9b84"/><rect x="${cx+10}" y="${cy-72}" width="112" height="145" fill="#5b8390"/>${text(cx-70,cy-38,npn?'n':'p',23)}${text(cx-9,cy-38,npn?'p':'n',21)}${text(cx+64,cy-38,npn?'n':'p',23)}${text(cx-70,cy+105,'E باعث',14)}${text(cx-9,cy-96,'B قاعدة رقيقة',13)}${text(cx+65,cy+105,'C مجمع',14)}`;
  b+=wire(`M${cx-70} ${cy+73}V${by+bh-15}`)+wire(`M${cx+65} ${cy+73}V${by+bh-15}`)+wire(`M${cx-9} ${cy-72}V${by+43}`);
  if(r.collectorA>0)b+=dots(cx-90,cy+12,cx+95,cy+12,s.phase,true,npn);
  b+=terminal(cx-70,by+bh-15)+terminal(cx+65,by+bh-15)+terminal(cx-9,by+43)+ma(cx-65,cy+42,npn?cx-95:cx-35,cy+42,'eb-field')+text(cx,by+bh-35,compact?(npn?'npn':'pnp'):(npn?'npn · سهم الباعث للخارج':'pnp · سهم الباعث للداخل'),compact?13:17);
  const px=compact?35:665,py=compact?445:80,pw=compact?330:290;
  b+=box(px,py,pw,compact?280:370,'مصدر ومقياس تيارات',uid)+screen(px+20,py+49,pw-40,65,`I_C = ${num(r.collectorA*1000)} mA`,mode==='switch'?`V_CE = ${num(r.collectorVoltageV)} V`:`I_E = ${num(r.emitterA*1000)} mA`)+mk(px+85,py+170,'base','تيار القاعدة',s.base,0,200,5,'µA')+text(px+85,py+215,'اضبط I_B',14)+toggle(px+pw-70,py+170,'power','التغذية',s.on)+resistor(px+pw/2,py+(compact?240:290))+text(px+pw/2,py+(compact?265:320),mode==='switch'?'R_C = 1000 Ω · V_CC = 6 V':'منطقة التكبير؛ مصدر مثالي',12);
  b+=wire(`M${cx-9} ${by+43}C${cx-9} 30 ${px+30} 30 ${px+30} ${py+245}`,r.baseA>0)+wire(`M${cx-70} ${by+bh-15}C${cx-70} ${compact?410:500} ${px+pw-20} ${compact?410:500} ${px+pw-20} ${py+245}`,r.emitterA>0)+wire(`M${cx+65} ${by+bh-15}C${cx+80} ${compact?425:465} ${px+pw/2} ${compact?425:465} ${px+pw/2} ${py+245}`,r.collectorA>0)+text(compact?200:340,compact?780:545,'النقاط تيار اصطلاحي؛ الإلكترونات عكس اتجاهه',compact?12:16,'eb-caption');
  b+=terminal(px+30,py+245)+terminal(px+pw/2,py+245)+terminal(px+pw-20,py+245)+text(px+30,py+230,'B',15)+text(px+pw/2,py+230,'C',15)+text(px+pw-20,py+230,'E',15);
 }else if(mode==='digital'){
  const x=compact?20:35,y=70,bw=compact?360:930;b+=box(x,y,bw,compact?640:405,'لوحة ترميز رقمي — أربع خانات',uid);
  for(let i=0;i<4;i++){const col=compact?i%2:i,row=compact?Math.floor(i/2):0,xx=x+(compact?90:125)+col*(compact?175:225),yy=y+135+row*190,n=Number(r.bits[i]);b+=`<g data-eb-action="bit-${i}" role="button" tabindex="0" aria-label="خانة وزن ${2**(3-i)}" aria-pressed="${!!n}"><rect x="${xx-52}" y="${yy-60}" width="104" height="115" rx="12" class="eb-switch-base"/><rect x="${xx-39}" y="${yy-44}" width="78" height="71" rx="6" fill="${n?'#6cddba':'#435b64'}"/>${text(xx,yy+9,String(n),42)}${text(xx,yy+45,`وزن ${2**(3-i)}`,16)}<rect x="${xx-55}" y="${yy-64}" width="110" height="123" class="mb-hit"/></g>`;}
  b+=screen(x+25,y+(compact?470:275),bw-50,100,`${r.bits}₂ = ${s.decimal}₁₀`,`${r.bits.split('').map((n,i)=>`${n}×${2**(3-i)}`).join(' + ')}`)+text(w/2,compact?760:530,'اضغط الخانات؛ كل خانة لها حالتان فقط',compact?15:19,'eb-caption');
 }else{
  const x=compact?25:35,y=70,bw=compact?350:930;b+=box(x,y,bw,compact?700:400,'لوحة بوابات ومفاتيح ومصباح خرج',uid);
  const ax=compact?105:145,bx=compact?295:310,sy=compact?195:210,gx=compact?200:580,gy=compact?405:210,lx=compact?200:850,ly=compact?610:220;
  b+=toggle(ax,sy,'a','المدخل A',!!s.a);if(s.gate!=='NOT')b+=toggle(bx,sy,'b','المدخل B',!!s.b);
  b+=`<rect x="${gx-80}" y="${gy-70}" width="160" height="135" rx="14" fill="#1f3842" stroke="#a1b7b1"/>`;
  const not=s.gate==='NOT',and=s.gate.startsWith('AND'),compound=s.gate.includes('-NOT');
  b+=not?`<path d="M${gx-48} ${gy-35}L${gx+35} ${gy}L${gx-48} ${gy+35}Z" class="eb-gate"/><circle cx="${gx+42}" cy="${gy}" r="7" class="eb-gate"/>`:and?`<path d="M${gx-53} ${gy-36}H${gx-12}A36 36 0 0 1 ${gx-12} ${gy+36}H${gx-53}Z" class="eb-gate"/>`:`<path d="M${gx-55} ${gy-36}Q${gx-25} ${gy} ${gx-55} ${gy+36}Q${gx+10} ${gy+36} ${gx+48} ${gy}Q${gx+10} ${gy-36} ${gx-55} ${gy-36}Z" class="eb-gate"/>`;
  const tip=not?49:and?24:48,end=compound?tip+14:tip,input=not?-48:and?-53:-46;
  b+=text(gx,gy+55,not?'NOT':`${and?'AND':'OR'}${compound?' ثم NOT':''}`,15,'eb-gate-name');if(compound)b+=`<circle cx="${gx+tip+7}" cy="${gy}" r="7" class="eb-gate"/>`;
  b+=compact?wire(`M${ax} ${sy+29}V${gy-110}H${gx-40}V${gy-35}`,!!s.a):wire(`M${ax+30} ${sy}H${gx-80}`,!!s.a);
  if(!not)b+=compact?wire(`M${bx} ${sy+29}V${gy-100}H${gx+40}V${gy-35}`,!!s.b):wire(`M${bx+30} ${sy}H${gx-110}V${gy+28}H${gx-80}`,!!s.b);
  b+=compact?wire(`M${gx} ${gy+70}V${ly-50}`,!!r.output):wire(`M${gx+80} ${gy}H${lx-20}`,!!r.output);
  if(compact){
   b+=wire(`M${gx-40} ${gy-35}V${gy-52}H${gx-65}V${not?gy:gy-18}H${gx+input}`,!!s.a);
   if(!not)b+=wire(`M${gx+40} ${gy-35}V${gy-59}H${gx-72}V${gy+18}H${gx+input}`,!!s.b);
   b+=wire(`M${gx+end} ${gy}H${gx+69}V${gy+70}H${gx}`,!!r.output);
  }else{
   b+=wire(`M${gx-80} ${gy}H${gx-66}V${not?gy:gy-18}H${gx+input}`,!!s.a);
   if(!not)b+=wire(`M${gx-80} ${gy+28}H${gx-64}V${gy+18}H${gx+input}`,!!s.b);
   b+=wire(`M${gx+end} ${gy}H${gx+80}`,!!r.output);
  }
  b+=lamp(lx,ly,!!r.output)+text(lx,ly+72,`Y = ${r.output}`,25)+screen(x+25,y+(compact?630:305),compact?300:350,55,s.gate.replace('-',' ثم '),`A=${s.a}${not?'':` · B=${s.b}`} → Y=${r.output}`)+text(w/2,compact?808:535,'توصيلات اللوحة إشارات منطقية؛ المكافئ بمفاتيح موضح أسفلها',compact?12:17,'eb-caption');
 }
 let viewbox=[0,0,w,h];if(view==='device')viewbox=mode==='digital'||mode==='logic'?(compact?[25,100,350,680]:[100,90,800,360]):compact?[12,50,376,365]:[15,45,600,430];
 return `<svg viewBox="${viewbox.join(' ')}" role="group" aria-label="معمل إلكترونيات حي؛ أجزاء ومقابض قابلة للتحكم">${b}</svg>`;
}

export function electronicsGraph(mode,s,r){
 let b=mp('M65 30V240H560','eb-axis'),label='',path='';
 if(mode==='rectifier'){
  const energized=s.on&&s.peak>0;
  let inp='',out='';for(let i=0;i<=360;i++){const x=65+i*1.35,value=energized?Math.sin(i*Math.PI/180):0;inp+=`${i?'L':'M'}${x} ${135-85*value}`;out+=`${i?'L':'M'}${x} ${135-85*Math.max(0,value)}`;}
  b+=mp(inp,'eb-input')+mp(out,'eb-output')+mp(`M${65+s.phase*486} 35V240`,'eb-axis')+text(295,280,'الطور: 0°              180°              360°',16);label=energized?'الدخل متقطع والخرج متصل؛ القيم الرأسية نسبة إلى القمة':'المصدر مفصول أو قمته صفر: الدخل والخرج صفريان خلال الدورة كلها';
 }else if(mode==='junction'){
  // The junction uses the declared finite 100-ohm forward model, not a transistor symbol.
  const xx=v=>65+(v+5)*49,yy=i=>235-i*3.5;
  b=mp(`M65 235H555M${xx(0)} 35V240`,'eb-axis')+mp(`M${xx(-5)} ${yy(0)}H${xx(0)}L${xx(5)} ${yy(50)}`,'eb-output')+`<circle data-eb-junction-operating-point cx="${xx(r.voltage)}" cy="${yy(r.current*1000)}" r="6" fill="#e4b777"/>`+text(305,280,'جهد p بالنسبة إلى n (V): −5       0       +5',16)+text(142,26,'I (mA)',16);
  label='منحنى الوصلة في النموذج المقاومي: أمامي 100 Ω، وعكسي يحجب التيار؛ النقطة حالة الجهاز الحالية';
 }else if(mode==='switch'){
  for(let k=0;k<=200;k++){const a=s.on?k*1e-6:0,v=6-Math.min(.0058,a*s.beta)*1000;path+=`${k?'L':'M'}${65+k*2.4} ${240-v/6*190}`;}
  b+=mp(path,'eb-output')+`<circle cx="${65+s.base*2.4}" cy="${240-r.collectorVoltageV/6*190}" r="6" fill="#e4b777"/>`+text(305,280,'I_B (µA): 0                          200',17)+text(130,26,'V_CE (V)',16);label='منحنى من معادلة دائرة المجمع؛ يحد التشبع من التيار';
 }else if(mode==='digital'){
  b+=mp('M65 175H150V75H235V175H320V75H405V175H550','eb-output')+mp('M65 130Q105 25 145 130T225 130T305 130T385 130T465 130T545 130','eb-input')+text(300,280,'متصل: حالتان رقميتان · متقطع: إشارة تناظرية',16);label='مقارنة نوعية؛ لا تحويل رقمي عددي أو مستويات فولتية مفترضة';
 }else if(mode==='intrinsic'||mode==='doping'){
  b='';for(let i=0;i<5;i++){const xx=90+i*105;b+=`<circle cx="${xx}" cy="100" r="17" class="eb-atom"/>${text(xx,106,'Si',14)}`;if(i<4)b+=mp(`M${xx+17} 100H${xx+88}`,'eb-bond');}
  b+=`<circle cx="${195+105*s.phase}" cy="100" r="7" class="eb-electron"/><circle cx="${300-105*s.phase}" cy="100" r="11" class="eb-hole"/>`+ma(205,55,285,55,'eb-field')+ma(285,155,205,155,'eb-field')+text(300,205,'انتقال إلكترون →     انتقال موضع الفجوة ←',18);label='خطوة توضيحية على رابطتين؛ الفجوة موضع شاغر وليست ذرة متحركة';
 }else if(mode==='logic'){
  const and=s.gate.startsWith('AND'),not=s.gate==='NOT',compound=s.gate.includes('-NOT');
  b=wire('M80 80H520V95M520 179V240H80V187M80 103V80');
  if(not)b+=resistor(80,145,true)+wire('M80 103V80M80 187V240M300 80V145H281M319 145H350V240')+toggle(300,145,'a','A',!!s.a)+lamp(520,145,!!r.output);
  else if(and)b=wire('M80 80H201M239 80H361M399 80H520V100M520 184V240H80V80')+toggle(220,80,'a','A',!!s.a)+toggle(380,80,'b','B',!!s.b)+lamp(520,150,!!(s.a&&s.b));
  else b=wire('M80 140H160V80H261M299 80H400V140H520V120M520 204V250H80V140M160 140V195H261M299 195H400V140')+toggle(280,80,'a','A',!!s.a)+toggle(280,195,'b','B',!!s.b)+lamp(520,170,!!(s.a||s.b));
  b+=`<circle cx="80" cy="240" r="18" fill="var(--surface)" stroke="var(--muted)" stroke-width="2"/>${text(80,246,'±',17)}`;
  label=not?'مكافئ NOT: المفتاح يقصر على المصباح عند الغلق، والمقاومة تحد التيار':compound?'المفاتيح تبين المرحلة الأولى؛ العاكس بعدها يقلب الخرج النهائي':'مكافئ المفاتيح: AND على التوالي وOR على التوازي';
 }else{
  const npn=s.type!=='pnp';b=wire('M260 65V210M100 140H260M260 100L380 40M260 180L380 245')+text(80,130,'B',22)+text(410,40,'C',22)+text(415,250,'E',22)+ma(npn?316:365,npn?210:236,npn?365:316,npn?236:210,'eb-field');label='رمز الترانزستور؛ سهم الباعث للخارج في npn وللداخل في pnp';
 }
 return `<svg viewBox="0 0 600 305" role="group" aria-label="تحليل مرتبط بالمشهد">${b}</svg><p>${label}</p>`;
}
