import {tau,sin,cos,min,max,abs,sqrt,ice,warm,rose,mint,white,slate,lilac,clamp,mod,mix,ease} from './modernInk.js';
// A cut through a Si lattice. A hole is a vacant bond position, not a moving ion.
function crystal({s,p,k,t,exam,box,oval,line,dashed,arrow,label,glow,orb,spark},doped){
  if(!s.live&&!doped&&/تنتقل الفجوة|الفجوة تصف|مكانها|تتجه حركة/.test(t)){
    const v=clamp(p)*3,now=min(2,Math.floor(v)),progress=ease(v-now,.12,.7);
    for(let j=0;j<5;j++){
      const x=114+159*j;
      if(j<4){
        line(x,227,x+159,227,slate,5);
        orb(x+79,214,8,ice);
        if(j!==now&&j!==now+1)orb(x+79,240,8,ice)
      }
      orb(x,227,38,'#527da1');label('Si',x,227,white,20)
    }
    const x=193+159*now;
    hole(x+Number(progress>=.5)*159,240);electron(x+159*(1-progress),240-75*sin(progress*Math.PI));
    arrow(670,96,193,96,ice,4,15);arrow(193,325,670,325,warm,4,15);
    label('حركة إلكترونات الروابط',430,48,ice);label('انتقال الفجوة',430,371,warm);return
  }
  const v=s.live?k:doped?(exam||/مانح|خماسي/.test(t)?0:1):/اتحاد/.test(t)?2:/فجوة|تول/.test(t)?1:0,
    donor=doped&&v===0,impurities=v===2&&p>.23?3:1,
    impurity=[7,3,11],stages=v===2?(p<.46?3:2):v===1?(p<.46?2:3):p<.46?1:2;
  function hole(x,y){glow(x,y,21,warm,.5);oval(x,y,8,8,'#1d1820',warm,2)}
  function electron(x,y){spark(x,y,ice,5.6)}
  const atom=(i,j)=>[114+i*118+j*26,113+j*114];
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const [x,y]=atom(i,j);
    if(j<2){
      line(x,y,x+26,y+114,slate+'95',4);
      for(const q of [-8,8])orb(x+13+q,y+57,5.1,ice)
    }
    if(i<4){
      line(x,y,x+118,y,slate+'95',4);orb(x+59,y-7.6,5.1,ice);
      const index=doped?impurity.slice(0,impurities).indexOf(j*5+i):[0,6,12].slice(0,stages).indexOf(j*5+i);
      if(index<0||donor)orb(x+59,y+8,5.1,ice);else hole(x+59,y+8)
    }
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const [x,y]=atom(i,j),a=doped&&impurity.slice(0,impurities).includes(j*5+i);
    orb(x,y,26,a?(donor?warm:rose):'#587289');
    label(a?(donor?'P⁺':'B⁻'):'Si',x,y,white,18)
  }
  const count=doped?impurities:stages;
  if(!doped||donor)for(let j=0;j<count;j++){
    const [x,y]=doped?atom(2,1):atom(j,j);
    const generated=!doped&&j===count-1&&(v!==0||j===1);
    const q=generated?ease(v===2?.46-p:p-.46,0,.15):1;
    const z=mod(p*1.36+j*.19);
    electron(x+59+q*(89*sin(tau*z)+23),y+8+q*((j===2?-1:1)*53+13*cos(11*z)))
  }
  if(!doped){
    label('إلكترونات حرة',720,145,ice,19);label(count,721,191,ice,30);
    label('فجوات',720,269,warm);label(count,721,312,warm,30);
    label('عدد الأزواج في الجزء المرسوم',431,436,slate,20)
  }else{
    label(donor?'مانح':'مستقبل',756,143,donor?warm:rose,23);
    label(donor?'n-type':'p-type',749,191,white,20);
    label('الأغلبية',751,254,slate);label(donor?'إلكترونات':'فجوات',751,307,donor?ice:warm);
    if(v===2)label('تركيز الشوائب × '+(p<.23?'1':'100')+'   ·   الرسم نوعي',437,430,warm);
    else label('الأيونات ثابتة في البلورة',432,434,slate);
    if(!donor){
      // An electron on the neighboring bond moves into the vacancy.
      const f=mod(2*p),y=atom(2,1)[1]+8;
      dashed([392,y+43,503,y+43],slate);
      arrow(514,y+60,363,y+60,warm);label('حركة الفجوة',435,35,warm,18);
      electron(365+129*f,y+40)
    }
  }
}
function junction({s,k,p,u,t,exam,grad,metal,box,oval,line,path,arrow,label,glow,orb,spark,sleeve}){
  const v=s.live?k:/اتزان|غير المنحاز|غياب|فصل مصدر/.test(t)?1:/عكسي|اتساع/.test(t)&&(!/أمام/.test(t)||p>.55)?2:0,
    inverse=v===2,zero=v===1,on=v===0,
    half=s.live?[73-48*u,25+48*u,73+62*u][k]:[25,73,135][v],
    x=439;
  path([136,182,80,182,80,370,369,370],slate,6);
  path([737,182,795,182,795,370,503,370],slate,6);
  if(zero)line(369,370,503,370,slate,6);
  else{
    sleeve(361,370,147,47);sleeve(inverse?504:352,370,13,24,true);
    label(inverse?'−':'+',384,370,warm,26);label(inverse?'+':'−',487,370,warm,26);
  }
  box(117,85,325,198,13,grad(117,85,439,285,'#883d43','#411f36'),rose);
  box(439,85,325,198,13,grad(439,89,764,285,'#0c2e50','#18587b'),ice);
  box(x-half,86,2*half,197,3,'#202d3d',slate);
  for(let i=0;i<4;i++){
    const y=109+i*48;
    for(let j=0;j<Math.ceil(half/55);j++){
      const m=(j+.5)*half/Math.ceil(half/55);
      label('−',x-m,y,rose,21);label('+',x+m,y,ice,20)
    }
    for(let j=0;j<5;j++){
      const f=mod(p*(on?2:inverse?-.27:.09)+j/5+i*.04);
      const z=(302-half)*(1-f);
      oval(x-half-z,y,8,8,'#372733',warm,2);
      spark(x+half+z,y,ice,4.5)
    }
  }
  label('p',194,44,rose,27);label('n',687,44,ice,27);
  label('المنطقة الفاصلة',439,41,slate);
  arrow(x+half,301,x-half,301,warm,2,10);
  label('المجال الداخلي',439,328,warm,18);
  if(on){
    for(let j=0;j<6;j++){
      const f=mod(p*2+j/6);
      spark(133+611*f,180,mint,4)
    }
    arrow(133,401,241,401,mint,4,15);
    label('التيار الاصطلاحي',191,437,mint,18)
  }
  label(['توصيل أمامي','دون انحياز','توصيل عكسي'][v],433,439,white,22);
  label(zero?'I = 0':inverse?'I ≈ 0':exam?'40 mA':'يمر تيار',694,434,on?mint:slate,22)
}
function rectifier({s,k,p,t,exam,metal,box,line,path,oval,trace,label,glow,spark,arrow,graph}){
  const target=s.live?k:/السالبة/.test(t)?2:/الموجبة/.test(t)?1:0,
    a=target?mix(target===1?0:.25,target===1?.25:.75,ease(p,.12,.38)):p,
    voltage=sin(tau*a),cur=abs(voltage)<1e-6?0:max(0,voltage),
    hue=cur>0?mint:slate;
  path([88,185,88,111,324,111,324,341,88,341,88,265],hue,5);
  oval(88,225,43,43,'#0c1f32',white,2);
  trace(41,q=>[61+q*54,225-13*sin(q*tau)],ice,3);
  path([167,82,167,140,213,111],hue,3,hue);line(215,81,215,141,hue,5);
  box(300,183,48,107,6,metal(183,107,true),warm);
  for(let i=0;i<6;i++)line(305,195+i*16,343,195+i*16,'#391917',4);
  glow(323,225,97,warm,cur*.66);
  for(let i=0;i<9&&cur;i++){
    const f=mod(2*p+i/9)*4;
    const [x,y]=f<1?[88+236*f,111]:f<2?[324,111+(f-1)*230]:f<3?[324-236*(f-2),341]:[88,341-230*(f-3)];
    if(x>91||y<181||y>269)spark(x,y,mint,4)
  }
  label(cur?'أمامي':voltage<-.0001?'عكسي':'صفر',196,46,hue);
  label(voltage>0?'+':'−',51,155,ice,24);label(voltage>0?'−':'+',51,300,ice,24);
  label('الحمل',256,232,warm,18);
  for(let j=0;j<2;j++){
    const y=136+j*192,b=j?mint:ice;
    graph(438,y-68,365,137,4);line(438,y,803,y,slate,1);
    trace(96,f=>[438+365*f,y-60*(j?max(0,sin(f*tau)):sin(f*tau))],b,3.6);
    line(438+365*a,y-64,438+365*a,y+64,white,1.3);
    spark(438+365*a,y-60*(j?cur:voltage),b,6);
    label(j?'خرج الحمل':'الدخل',616,y-103,b,19)
  }
  label(Math.round(a*360)+'°',619,440,white,25);
  label(exam?(40*cur).toFixed(1)+' mA':cur?'يمر تيار':'لا تيار',216,415,hue);
  // Show the generator rotor even when the waveform is frozen.
  oval(99,414,27,27,null,slate,1.5);
  arrow(99,414,99+21*cos(a*tau),414-21*sin(a*tau),ice,3,9)
}
function transistor({s,p,k,u,t,exam,grad,metal,path,box,oval,line,dashed,arrow,label,glow,spark,bolt,sleeve,lamp},sw){
  const q=sw&&exam?(s.example?min(2,Math.floor(3*p)):/20 µA/.test(t)?1:/100 µA|تشبع/.test(t)?2:0):k;
  const cut=/القطع|قطع،|فصل/.test(t)&&!/الغلق|جعلنا|حد المجمع/.test(t);
  const base=sw?(exam?[100*(1-u),20,100][q]:s.live?[120,120*(1-u),120*u][q]:cut?100*(1-u):/العاكس|عاكس|الغلق|القطع/.test(t)?100*ease(p,.24,.57):100):
    exam?40:s.live?[100,100-50*u,50][k]:s.quiz&&/200/.test(t)?200:100;
  const beta=sw?100:exam?49:s.live&&k===2?99+u:s.quiz?/79/.test(t)?79:50:99;
  const collect=min(sw?5.8:Infinity,base*beta/1000),emitter=collect+base*.001;
  const voltage=6-collect,b=collect?mint:slate;
  const rev=!sw&&!s.live&&(/pnp/.test(t)&&(!/npn/.test(t)||p>.5)||/سهم الباعث يخرج/.test(t)&&p>.5);
  // Positive conventional current is directed into C and B for the npn symbol.
  function flow(x,y,X,Y,hue,rate,dots){
    line(x,y,X,Y,hue,4);
    if(rate>0)for(let i=0;i<dots;i++){
      const z=mod(i/dots+p*rate),f=rev?1-z:z;
      spark(mix(x,X,f),mix(y,Y,f),hue,3.7)
    }
  }
  oval(319,237,125,125,grad(180,113,419,372,'#203654','#112239','#071120'),slate,3);
  line(285,161,285,316,white,11);
  flow(63,237,284,237,base?warm:slate,base/70,4);
  flow(378,140,285,200,b,collect/3,5);flow(378,63,378,140,b,collect/3,4);
  flow(285,277,378,336,b,emitter/3,5);flow(378,336,378,416,b,emitter/3,4);
  if(rev)arrow(362,326,329,305,b,4,19);else arrow(331,306,366,329,b,4,20);
  if(base)arrow(rev?179:120,218,rev?120:179,218,warm,2.6,12);
  if(collect)arrow(403,rev?138:86,403,rev?86:138,b,2.6,12);
  label('B',255,206,warm,22);label('C',336,117,ice,22);label('E',334,361,mint,22);
  label(rev?'pnp':'npn',174,122,white,25);
  if(!sw)label(s.quiz&&p<.5?'β = ?':'β = '+beta.toFixed(0),164,367,slate);
  label('القاعدة',125,274,warm,20);label(s.quiz&&p<.5?'Iʙ':base.toFixed(0)+' µA',123,313,warm,24);
  const panel=(y,name,v,hue)=>{
    box(510,y,297,106,14,metal(y,106),'#546779',1.4);
    box(517,y+6,283,94,10,'#061820','#133f4c');
    for(let i of [530,787])bolt(i,y+20);
    label(name,659,y+28,slate,19);label(s.quiz&&p<.5?'؟':v,660,y+69,hue,25)
  };
  panel(81,'تيار المجمع',collect.toFixed(2)+' mA',b);
  if(sw){
    panel(231,'جهد الخرج',voltage.toFixed(1)+' V',warm);
    label(!collect?'قطع':collect>=5.8?'تشبع':'تكبير',657,413,b,24);
    label('+6 V',383,34,white,21);
    sleeve(361,95,31,65,true);label('1 kΩ',480,52,slate,18);
    line(359,418,397,418,slate,4);line(366,426,390,426,slate,3);line(372,433,384,433,slate,2)
  }else{
    panel(254,'تيار الباعث',emitter.toFixed(2)+' mA',mint);
    label('اتجاه التيار الاصطلاحي',658,420,white,19)
  }
}
function digital({s,k,p,t,exam,grad,metal,box,line,path,trace,arrow,label,glow,spark,bolt,lamp}){
  const a=s.live?[0,3,8][k]:/0011/.test(t)?3:0,b=s.live?[3,8,13][k]:/0011/.test(t)?7:/مثل 5/.test(t)?5:/1010|10=8/.test(t)?10:/11₂|الخانتان 11|الثنائي 11/.test(t)?3:13;
  if(!s.live&&/تناظري|تماثلي|ضوضاء/.test(t)){
    for(let i=0;i<2;i++){
      const y=144+i*203;
      line(73,y+72,808,y+72,slate,1.6);
      const val=q=>sin(14*q-8*p);
      trace(312,q=>[73+735*q,y-55*(i?Math.sign(val(q)):val(q))],i?mint:ice,3);
      label(i?'إشارة رقمية':'إشارة تناظرية',441,y-99,i?mint:ice)
    }return
  }
  let total=0;
  box(59,70,761,278,27,grad(0,70,0,348,'#4f6a79','#243447','#0b1525','#172536'),slate,2);
  for(const x of [79,798])for(const y of [91,326])bolt(x,y,7);
  for(let j=0;j<4;j++){
    const x=174+j*176,w=2**(3-j),selected=Boolean((p<.12+.068*j?a:b)&w);
    if(selected)total+=w;
    box(x-65,97,130,149,15,metal(97,149),'#172b39',2);
    box(x-58,103,116,137,12,grad(0,103,0,240,'#0b1121','#102a33','#081d23'));
    const hue=selected?mint:slate;
    if(selected)glow(x,169,74,mint,.48);
    label(Number(selected),x,165,hue,71);
    lamp(x-33,287,mint,Number(selected),13);label(w,x+21,287,hue,26);
    if(selected){
      const z=mod(p*2+j*.22);
      path([x,348,x,378,444,378,444,416],mint+'78',2);
      spark(mix(x,444,z),378,mint,3)
    }
  }
  label('أوزان الخانات',433,36,white);
  label(total,444,438,mint,36);
  label('القيمة العشرية',629,437,slate,19)
}
function logic({s,k,p,t,exam,grad,metal,box,line,path,oval,curve,label,glow,orb,spark,sleeve,lamp}){
  if(!s.live&&/التوالي|التوازي/.test(t)){
    const a=p>.16&&p<.78,b=p>.38;
    for(let i=0;i<2;i++){
      const x=87+421*i,active=i?a||b:a&&b,z=active?mint:slate;
      path([x+84,211,x,211,x,377,x+293,377,x+293,211,x+209,211],z,5);
      if(i){path([x+84,147,x+84,276],z,5);path([x+209,147,x+209,276],z,5)}
      lamp(x+150,377,warm,+active,24);
      for(let j=0;j<2;j++){
        const X=x+84+(i?0:j*62),Y=i?147+129*j:211,on=j?b:a,w=i?125:63;
        line(X,Y,X+w*(on?1:.76),Y-(on?0:47),on?mint:rose,5);
        orb(X,Y,6,white);orb(X+w,Y,6,white);label(j?'B':'A',X+w/2,Y-64,white,18)
      }
      label(i?'OR':'AND',x+149,42,white,24);
      box(x+20,350,8,54,2,white);box(x+35,360,5,34,2,white);line(x+29,377,x+35,377,'#111f31',7)
    }return
  }
  const bits=s.quiz?/معًا/.test(t)?3:1:min(3,Math.floor(p*4));
  const not=!s.live&&!exam&&/NOT/.test(t)&&!/AND|OR/.test(t);
  const or=s.live?k===2:exam&&!/AND|OR/.test(t)?true:/OR/.test(t)&&!/AND.*OR/.test(t)||/OR/.test(t)&&p>.5;
  const a=s.live?(k!==0||p>.12):Boolean(bits&2),
    b=s.live?(k===1?p>.12:k===2&&p<.12):Boolean(bits&1);
  const y=not?!a:or?a||b:a&&b,invert=!s.live&&!not&&(exam||/يتبع|ثم|بعد العاكس/.test(t));
  function wire(x,X,h,on){
    line(x,h,X,h,'#0e1b2b',12);line(x,h,X,h,on?mint:slate,4);
    if(on)for(let j=0;j<3;j++)spark(mix(x,X,mod(3*p+j/3)),h,mint,3)
  }
  for(let i=0;i<(not?1:2);i++){
    const h=not?231:i?288:177,on=i?b:a;
    wire(161,327,h,on);sleeve(65,h,104,67);lamp(118,h,mint,+on,22);label(Number(on),118,h,white,19);label(i?'B':'A',41,h,white,21)
  }
  const fill=grad(0,118,0,341,'#4e6b83','#1b364d','#102235');
  function triangle(x,h,w){
    path([x,h-w*.61,x,h+w*.61,x+w,h],white,3,fill);
    oval(x+w+11,h,11,11,'#0b1c30',white,3)
  }
  if(not)triangle(301,231,188);
  else if(or){
    path([287,123,372,126,435,142,485,174,529,231,485,290,435,322,372,339,287,339,315,288,325,231,315,174],ice,3,fill)
  }else{
    oval(408,231,109,109,fill,ice,3);box(298,122,112,218,2,fill);
    path([410,122,298,122,298,340,410,340],ice,3)
  }
  label(not?'NOT':or?'OR':'AND',not?369:408,231,white,27);
  if(invert){wire(or?530:517,575,231,y);triangle(575,231,78);wire(675,746,231,!y)}
  else wire(not?511:or?530:517,743,231,y);
  const out=invert?!y:y;
  lamp(766,231,warm,Number(out),47);label('Y = '+Number(out),767,318,out?warm:slate,25);
  label('المدخلات',118,69);label('الخرج',763,96);
  if(!s.live){
    for(let j=0;j<4;j++){
      const x=245+j*133;box(x-49,384,98,54,9,j===bits?'#287661':'#101f33',slate);
      label(not?Number(!!(j&2)):j.toString(2).padStart(2,'0'),x,411,white,21)
    }
  }
}
export const scenes8={intrinsic:v=>crystal(v,false),doping:v=>crystal(v,true),junction,rectifier,transistor:v=>transistor(v,false),switch:v=>transistor(v,true),digital,logic};
