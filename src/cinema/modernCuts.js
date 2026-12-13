import {tau,sin,cos,min,max,abs,sqrt,ice,warm,rose,mint,white,slate,lilac,clamp,mod,mix,ease} from './modernInk.js';
// Additional angles for explanations and applications. These are drawn from
// first principles alongside (never captured from) the main apparatus scenes.
function radiation({s,t,p,k,metal,sleeve,box,oval,line,label,glow,orb,packet,trace,graph,arrow,spark,wave}){
  if(/حرار[ية]|مرئي/.test(t)&&/تصوير|رؤية|صورة|جزء/.test(t))return false;
  if(/تجويف|ثقب|امتصاص|يمتص الإشعاع/.test(t)){
    // Ray enters obliquely. Specular bounces on a circular inner wall.
    const x=287,y=238,r=159;
    oval(x,y,r+20,r+20,metal(59,358,true),warm);
    oval(x,y,r,r,'#18111f',rose,2);
    box(431,223,44,31,2,'#18111f');
    let a=0;
    const v=p*10;
    for(let i=0;i<10&&v>=i;i++){
      let X=x+r*cos(a),Y=y+r*sin(a),b=a+2.55;
      if(i===0){X=765;Y=142;b=0}
      const q=clamp(v-i),xx=mix(X,x+r*cos(b),q),yy=mix(Y,y+r*sin(b),q);
      line(X,Y,xx,yy,'rgba(250,165,110,'+(.84**i)+')',4);
      if(v<i+1)spark(xx,yy,warm,7-i*.42);
      if(v>i+1&&i>0)glow(xx,yy,44,warm,.66*.86**i);
      a=b
    }
    label('ضوء ساقط',693,89,warm);label('فتحة التجويف',622,277);label('يتناقص الجزء المنعكس',659,363,rose);return true
  }
  if(/بلانك/.test(s.topic)){
    if(!k||/مهتز|تكميم|مستوى ثابت/.test(t))return false;
    const n=/2.5/.test(t)?2.5:4;
    for(let j=0;j<4;j++){
      const x=144+j*159,y=247;
      if(p>.16*j){
        glow(x,y,73,warm,.5);packet(x,y+13*sin((p*3-j*.16)*tau),0,warm,109,4,21);
        label('hν',x,333,white,22)
      }
      label(j+1,x,150,ice,21);line(x-65,176,x+65,176,ice,2)
    }
    label(n===2.5?'لا يوجد نصف كمّ في هذا التمثيل':'كمّات متساوية عند ثبات التردد',405,63,white,23);return true
  }
  if(!k||/الرسم|المنحنى/.test(t)&&!s.prior)return false;
  if(k===1){
    for(let i=0;i<2;i++){
      const y=i*187+128,b=i?warm:ice;
      glow(123,y,i?70:89,b);orb(123,y,i?37:54,b);
      wave(242,y,773,y,b,22,i?103:69,p*(i?4:6));
      label(s.context||s.example?(i?'4000 K':'6000 K'):i?'أبرد':'أسخن',119,y+85,b);
      label(i?'طول أكبر عند القمة':'طول أصغر عند القمة',493,y+77,b)
    }
  }else{
    graph(95,80,660,278);
    for(let i=0;i<3;i++){
      const rate=6000/(4000+i*1000),b=[rose,warm,ice][i],q=clamp(p*2-i*.39);
      trace(126,z=>{let v=z*q*3.3/rate;return [95+660*z*q,358-242*v**3*Math.exp(3-3*v)/rate**2]},b,3);
      label((4000+1000*i)+' K',227+i*187,414,b);
    }
    label('الشدة النسبية',169,38);label('λ',796,353,white,26)
  }
  return true
}
function cathode({s,k,t,p,exam,grad,metal,sleeve,glow,trace,line,arrow,spark,label,orb,oval}){
  if(s.quiz||(!exam&&(/موضع|توجيه|شاشة|بقعة/.test(t)||k===0)))return false;
  if(exam&&/25|100|سرعة/.test(t)){
    for(let j=0;j<2;j++){
      const y=135+j*199;
      for(let i=0;i<2;i++){sleeve(122+608*i,y,31,132);label(i?'+':'−',137+608*i,y-91,i?warm:ice,25)}
      const q=mod(p*1.8),x=163+540*q*q;
      orb(x,y,10,ice);arrow(x,y,x+15+q*(30+j*30),y,ice,3,10);
      label(j?'100 V':'25 V',433,y-57,warm,23);
      label(j?'السرعة النهائية ضعف الأولى':'السرعة النهائية الأولى',437,y+67,ice,20)
    }
  }else{
    const grid=/شبكة/.test(t);
    sleeve(99,222,98,183,true);
    trace(164,a=>[87+76*a,222+59*sin(a*tau*7)],warm,5);
    glow(134,222,111,warm,.58);
    for(let j=0;j<3;j++){
      const x=336+16*j;
      line(x,108,x,332,slate,3)
    }
    for(let y of [146,299])sleeve(663,y,56,110);
    for(let j=0;j<21;j++){
      const a=mod(3*p+j*.23),x=207+(grid&&j%2===0?132:580)*a**1.7;
      spark(x,223+sin(34*j)*68*(1-min(x/681,1))*(1+.16*cos(p*32)),ice,4)
    }
    label('تحرير إلكترونات',150,63,warm);label('شبكة التحكم',352,66,white);label('تسريع',677,63,mint);
    arrow(367,387,696,387,ice,3);label('نحو الأنود الموجب',525,436,ice)
  }
  return true
}
function photoCut({s,t,p,k,exam,label,glow,orb,line,arrow,box,graph,spark,trace,metal,packet}){
  if(/ميل|KE|ν|مقطع|عتبة/.test(t)&&/تحليل/.test(s.topic)&&k!==0){
    const left=/مقطع/.test(t);
    graph(100,60,632,335,6);
    const axis=left?248:367,h=left?130:235;
    line(100,axis,733,axis,slate,2);
    const progress=clamp(p*1.7);
    line(353,axis,353+341*progress,axis-h*progress,ice,4);
    const scan=clamp((p-.12)/.87);
    const scanX=353+341*scan,scanY=axis-h*scan;
    line(scanX,scanY,scanX,axis,ice+'a0',1.4);
    line(100,scanY,scanX,scanY,ice+'a0',1.4);
    spark(scanX,scanY,white,5);
    if(left){
      for(let i=0;i<15;i++)line(353-i*17,axis+i*6.48,344-i*17,axis+i*6.48,rose,2.5);
      label('−Ew',61,348,rose,20);label('امتداد رياضي فقط',281,385,rose,17)
    }
    label('νc',353,axis+22,ice);label('ν',773,axis,white,23);label('KE',68,69,warm);
    for(let j=0;j<2;j++){
      const x=353+135*(1+j),y=axis-h*(x-353)/341;
      line(x,y,x,axis,slate+'7d',1.6);spark(x,y,warm,5);
      if(exam)label((j?8:6)+' × 10¹⁴',x,axis+32,warm,17)
    }
    return true
  }
  if(/تحت العتبة|ν<|سطح|شغل|يتحرر|فوتون|عتبة|الخلية/.test(t)&&!s.prior){
    const high=!/تحت العتبة|ν<|أقل من/.test(t),threshold=/عند العتبة|ν=ν_c/.test(t);
    const y=309,x=398;
    box(112,y,615,94,13,metal(y,94,true),warm);
    for(let j=0;j<9;j++)orb(145+68*j,353,16,'#ea976a');
    for(let j=0;j<8;j++)if(j!==3)orb(183+68*j,315,6,ice);
    if(p<.46)packet(154+244*p/.46,82+218*p/.46,.7,high?lilac:rose,115,high?6:3,20);
    const a=high&&!threshold?clamp((p-.46)/.54):0;
    glow(x,y,93,warm,max(0,1-abs(p-.46)*10));
    orb(x+204*a,y-203*a,12,ice);
    if(high&&!threshold)arrow(434,277,578,133,ice,3);
    label(high?threshold?'عند العتبة':'فوق العتبة':'دون العتبة',670,50,white,24);
    label('سطح حساس',417,441,warm);return true
  }
  return false
}
function recoil({s,t,p,k,exam,graph,label,glow,packet,orb,arrow,line,box,spark,wave}){
  if(k===0&&!/طاقة|سرعة/.test(t))return false;
  if(/طول|تردد|سرعة|تباط|λ/.test(t)){
    for(let i=0;i<2;i++){
      const y=133+198*i,b=i?warm:lilac;
      label(i?'بعد':'قبل',86,y,b);
      wave(164,y,782,y,b,24,i?78:45,227*p/(i?78:45));
      arrow(171,y-54,740,y-54,slate,2);
      spark(174+561*p,y-54,b,6)
    }
    label('سرعة الانتشار في الفراغ ثابتة',430,419,white);return true
  }
  if(/طاقة|E_|KE|كومبتون/.test(t)){
    const q=ease(p,.35,.48);
    label('توزيع الطاقة',439,63,white,26);
    for(let i=0;i<2;i++){
      const y=i?298:137;
      box(136,y,592,57,8,'#081725',slate);
      const w=i?174*q:0;
      if(w>0)box(728-w,y,w,57,7,ice);
      box(136,y,592-w,57,7,i?warm:lilac);
      label(i?'بعد':'قبل',86,y);
      label('فوتون',269,y+29);
      if(i&&q>.72)label('إلكترون',640,y+29)
    }
    label('الأجزاء توضيحية ولا تمثل نسب القياس',436,423,slate,19);return true
  }
  if(k===1)return false;
  const a=clamp(p*1.7);
  arrow(103,222,746,222,white,3);
  arrow(103,222,103+334*a,222-130*a,lilac,4);
  arrow(103+334*a,222-130*a,746,222,ice,4);
  label('محصلة كمية الحركة',412,295,white,23);
  label('الفوتون المتشتت',202,98,lilac,19);label('الإلكترون',635,97,ice,19);return true
}
function beamCut({s,t,p,k,exam,packet,line,label,sleeve,arrow,glow,spark,wave}){
  if(!/قدرة|الحزمة|حزمة|كمية حركة|P_|عدد|فوتون/.test(t)&&k!==1)return false;
  if(k===2&&/طول|تردد|قدر/.test(t))return false;
  if(/انعكاس|سطح|قوة/.test(t)){
    if(k===0)return false;
    sleeve(657,227,29,312);
    for(let j=0;j<2;j++){
      const y=149+j*172,dx=mod(2.3*p);
      packet(180+443*(j?1-dx:dx),y,j?Math.PI:0,warm,103,4,17);
      arrow(j?602:187,y-52,j?187:602,y-52,j?ice:warm,4);
      label(j?'كمية الحركة بعد الانعكاس':'كمية الحركة قبل الانعكاس',386,y+58,j?ice:warm)
    }
    return true
  }
  if(k!==0){
    const fixed=/ثبات القدرة|تضاعف التردد/.test(t);
    for(let i=0;i<2;i++){
      const n=fixed?4-i*2:2+i*2,y=144+i*195;
      for(let j=0;j<n;j++)packet(152+566*mod(2*p+j/n),y,0,i?ice:warm,97,fixed&&i?6:3,18);
      label(fixed?(i?'تردد أكبر وعدد أقل':'عدد أكبر عند تردد أقل'):(i?'قدرة أعلى':'تردد ثابت'),438,y+65,i?ice:warm);
      line(763,y-71,763,y+72,white,5)
    }
    return true
  }
  return false
}
function microscope({s,k,p,t,exam,label,line,spark,orb,trace,oval,grad,glow,wave}){
  if(k===0)return false;
  if(/عدس|مجهر|دقة|تفاصيل/.test(t)){
    for(const j of [0,1]){
      const x=244+j*376;
      oval(x,225,147,147,'#102233',j?mint:slate,4);
      for(let i=-2;i<=2;i++){
        const y=226+39*i;
        if(j){
          for(let j=-1;j<=1;j++)orb(x+65*j,y,12,mint)
        }else{
          for(let j=-1;j<=1;j++)glow(x+65*j,y,51,ice,.58)
        }
      }
      const h=120*sin(p*3.14*1.5);
      line(x-sqrt(146**2-h**2),225+h,x+sqrt(146**2-h**2),225+h,ice,1.5);
      label(j?'تفاصيل مميزة':'تفاصيل متداخلة',x,421,j?mint:slate)
    }
    return true
  }
  if(!/شق|تعجيل صفر|مجهر|كرة|الكتلة/.test(t)){
    for(let j=0;j<2;j++){
      const y=137+j*191,b=j?warm:ice;
      wave(117,y,791,y,b,27,j?49:98,p*(j?8:4));
      label(j?'كمية حركة أكبر':'كمية حركة أصغر',440,y+69,b,20)
    }
    return true
  }
  return false
}
function bohrCut({s,t,p,k,exam,oval,label,trace,line,glow,spark,orb,arrow}){
  if(/نواة|إشعاع|يشع|الذرة المتعادلة/.test(t)){
    const a=p*tau*1.4;
    oval(412,240,167,167,null,ice,2);
    glow(412,240,81,warm);orb(412,240,28,warm);label('+',412,240,white,27);
    orb(412+167*cos(a),240+167*sin(a),16,ice);label('−',412+167*cos(a),240+167*sin(a));
    label('النواة',412,299,warm,20);label('إلكترون',726,195,ice);label('مدار مستقر',724,253,white);
    return true
  }
  if(k!==1)return false;
  for(let i=0;i<2;i++){
    const x=234+i*387,n=i?6:3,y=228,r=n*24;
    oval(x,y,r,r,null,slate);
    trace(145,f=>{
      const a=tau*f,q=r+19*sin(a*n)*cos(p*tau*3);
      return [x+cos(a)*q,y+sin(a)*q]
    },i?ice:warm,3);
    arrow(x,y,x+r,y,white,2);
    label('n = '+n,x,42,i?ice:warm,23);
    label(exam?(i?'4.80 nm':'2.40 nm'):(i?'محيط مضاعف':'المحيط الأول'),x,432,i?ice:warm)
  }
  return true
}
function levels({s,t,p,k,exam,line,arrow,glow,orb,spark,label,packet,wave,oval}){
  if(/لا انتقال|لا ينتج فوتون/.test(t)){
    for(let i=0;i<4;i++)line(113,80+i*92,766,80+i*92,slate,2);
    const x=423+89*sin(p*tau);
    glow(x,264,73,ice);orb(x,264,17,ice);label('لا تغيّر في الطاقة',429,429,ice);return true
  }
  if(/مقياسه/.test(s.topic)&&!s.intro){
    if(k===0||/تناقص|الفواصل|تقارب|تقار|السالبة/.test(t))return false;
    for(let i=0;i<2;i++){
      const x=258+i*359,y=i?303:93,b=i?warm:ice;
      line(x-109,373,x+109,373,b,3);line(x-109,y,x+109,y,b,3);
      arrow(x,369,x,y+2,b,3);spark(x,mix(370,y,mod(p*1.8)),b,5);
      label(i?'2 → 4':'1 → 2',x,431,b);
      label(i?'2.55 eV':'10.2 eV',x,y-35,b,24)
    }
    return true
  }
  if(k===2||s.intro){
    for(let i=0;i<2;i++){
      const x=199+i*429,em=!i;
      line(x-127,126,x+128,126,rose,2);line(x-127,351,x+128,351,ice,2);
      arrow(x+66,em?128:349,x+66,em?348:129,slate);
      orb(x,(p<.46)===em?126:351,16,ice);
      if((p>=.46)===em)packet(em?x+264*(p-.46):x+260*(.46-p),351,em?0:Math.PI,rose,93,3,15);
      label(i?'امتصاص':'انبعاث',x,58,white);
      label(i?'2 → 3':'3 → 2',x,417,ice)
    }return true
  }
  return false
}
function spectra({s,t,p,k,exam,line,dashed,arrow,glow,label,spectrum,wave,spark,packet,box,orb,trace,graph}){
  if(s.key==='6-series'&&k&&(!/متسلسلة|ليمان|بالم/.test(t)||exam)){
    for(let j=0;j<3;j++){
      const y=100+137*j,b=[rose,ice,lilac][j],w=[657.6,487.1,434.9][j];
      wave(203,y,711,y,b,26,w*.17,370*p/(w*.17));
      label((3+j)+' → 2',119,y,b,22);
      label(w+' nm',787,y,b,18)
    }
    label('بالمر',436,437,white,24);return true
  }
  if(s.key==='6-spectrometer'&&k===2){
    if(/شق|تلسكوب/.test(t))return false;
    for(let j=0;j<2;j++){
      const b=j?rose:ice,y=159+154*j;
      wave(99,y,779,y,b,32,j?98.4:72.9,p*318/(j?98.4:72.9));
      label(j?'656 nm':'486 nm',441,y-72,b,22)
    }
    return true
  }
  if(s.key==='6-xray'&&k===1&&!/تسخين|فتيلة|فصل|keV|ذرة|فجوة/.test(t)){
    for(let i=0;i<2;i++){
      const x=75+i*401,b=i?warm:ice;
      graph(x,119,313,231);
      trace(167,f=>{
        const q=f*clamp(p*1.58),z=max(0,q-.1),peak=.38+.17*i;
        return [x+q*313,350-z*Math.exp(-4*z)*1050-126*Math.exp(-((q-peak)**2)*10420)]
      },b,3.5);
      label(i?'هدف B':'هدف A',x+157,57,b);label('λ',x+315,384,white)
    }
    label('موضع الخط يميّز المادة',432,439,slate);return true
  }
  if(s.key==='6-applications'&&k===2&&!/بلور|حيود/.test(t)){
    for(let i=0;i<2;i++){
      const x=270+i*350;
      box(x-116,165,231,96,15,i?'#cfbca1':'#855b4b');
      label(i?'عظم':'نسيج',x,217,white);
      for(let j=-2;j<=2;j++){
        const q=mod(1.5*p+j*.13);
        const end=i&&j!==0?192:365;
        line(x+41*j,61,x+41*j,end,lilac+'8a',1.6);
        spark(x+41*j,61+(end-61)*q,lilac,4)
      }
      box(x-116,376,231,38,4,i?'#d6dde2':'#607081');label(i?'أفتح':'أغمق',x,442,white)
    }
    return true
  }
  return false
}
function laserCut({s,t,p,k,exam,line,label,glow,orb,oval,arrow,spark,beam,wave,packet,box,sleeve,trace,graph}){
  if(s.key==='7-interactions'){
    if(!k)return false;
    const type=/مستحث|استحث|بالطور/.test(t)?2:/تلقائي/.test(t)?1:/امتصاص|يمتص/.test(t)?0:k;
    const excited=(p<.46)===(type!==0);
    line(249,117,619,117,rose,3);line(249,342,619,342,ice,3);
    const y=excited?117:342;
    glow(434,y,67,excited?rose:ice);orb(434,y,18,excited?rose:ice);
    arrow(519,type?138:323,519,type?321:136,warm,3,13);
    if(p<.46&&type!==1)packet(89+343*p/.46,246,0,rose,126,4,20);
    if(p>.46&&type)for(let i=0;i<type;i++)packet(431+637*(p-.46),207+57*i+(!i&&type===1?184*(p-.46):0),type===1?.28:0,rose,117,4,22);
    label(['امتصاص','انبعاث تلقائي','انبعاث مستحث'][type],434,40,white,24);
    label(excited?'ذرة مثارة':'المستوى الأدنى',437,422,excited?rose:ice);
    return true
  }
  if(s.key==='7-elements'&&k){
    if(k===2){
      for(let i=0;i<2;i++)sleeve(106+617*i,229,33,255);
      const q=mod(p*2),x=170+(1-abs(2*q-1))*504;
      packet(x,221,q<.5?0:Math.PI,rose,88,3,17);
      arrow(154,132,695,132,rose);arrow(695,316,154,316,ice);
      label('المرآتان تعيدان توجيه الضوء',422,61,white);
      label('الانعكاس لا يضيف طاقة',422,414,warm);return true
    }
    const stop=/مفصول|دون ضخ|ينفد/.test(t);
    for(let j=0;j<7;j++)for(let i=0;i<3;i++){
      const x=154+j*92,y=133+i*104,charge=(j+7*i)/21<(stop?1-p:p);
      glow(x,y,52,charge?rose:ice,.48);orb(x,y,17,charge?rose:ice)
    }
    label('الوسط الفعال',434,44,white);label(stop?'نفاد الإثارة مع فصل الضخ':'إمداد الوسط بالطاقة',431,420,rose);return true
  }
  if(s.key==='7-inversion'&&k&&!exam){
    const n=/Nupper=Nlower/.test(t)?10:Math.floor(14*ease(p,.04,.8));
    for(let i=0;i<2;i++){
      const x=253+i*361,b=i?rose:ice,h=14*(i?n:20-n);
      box(x-60,366-h,120,h,5,b);
      label(i?n:20-n,x,338-h,white,24);
      label(i?'المستوى الأعلى':'المستوى الأدنى',x,413,b);
      for(let j=0;j<(i?n:20-n);j++)line(x-56,366-14*j,x+56,366-14*j,'#0d122a',1)
    }
    line(90,366,772,366,white,2);
    arrow(337,193,528,193,warm);spark(344+177*mod(p*2),193,warm);return true
  }
  if(s.key==='7-cavity'&&k===1&&!/100%|أزيلت|انعكست الحزمة/.test(t)){
    const total=exam&&/الثاني وارده|المتراكم/.test(t)?90:100,
      out=/98/.test(t)?2:total/10;
    label('الضوء الوارد',445,43,white);label(total,445,84,white,25);
    for(let i=0;i<total;i++){
      const transmitted=i<out;
      const x=240+(i%20)*21,y=124+Math.floor(i/20)*22;
      const X=transmitted?660+21*(i%5):96+21*((i-out)%20);
      const Y=transmitted?332+26*Math.floor(i/5):302+21*Math.floor((i-out)/20);
      const q=ease(p,.2,.78);
      oval(mix(x,X,q),mix(y,Y,q),6,6,q<.2?white:transmitted?warm:ice)
    }
    label('ينعكس  '+(total-out),287,445,ice);label('ينفذ  '+out,698,445,warm);return true
  }
  if(s.key==='7-hene'&&k===1){
    for(let i=0;i<2;i++){
      const x=110+i*385;
      line(x,351,x+250,351,slate,2);line(x,108+9*i,x+250,108+9*i,i?rose:ice,3);
      label(i?'Ne':'He',x+125,54,i?rose:ice,26);
      orb(x+125,(p<.46)===(i===0)?108+9*i:351,14,i?rose:ice)
    }
    arrow(261,171,596,171,warm);label('نقل الطاقة بالتصادم',424,218,warm);
    label('مستويات متقاربة في الطاقة',428,430,white);return true
  }
  if(s.key==='7-holography'&&k===1&&!/إعادة البناء|تقديري/.test(t)){
    const offset=/600 nm/.test(t)&&/Δx=600/.test(t)?1:exam&&!/دورة كاملة/.test(t)?.75:/نصف|λ\/2/.test(t)?.5:0;
    for(let i=0;i<2;i++){
      const y=i*164+145;
      line(93,y,791,y,slate);
      wave(93,y,791,y,i?mint:rose,36,117,4*p-i*offset);
      label(i?'ضوء الجسم':'الشعاع المرجعي',432,y-81,i?mint:rose)
    }
    line(369,87,369,367,white,1.6);
    label(offset===.5?'π':offset===.75?'1.5π':offset===1?'2π':'0',433,424,warm,25);return true
  }
  return false
}
function circuits({s,k,p,t,exam,grad,line,box,orb,spark,arrow,label,graph,trace,oval}){
  if(k===0)return false;
  if(s.key==='8-intrinsic'&&k===2&&!/فجوة|رباعية/.test(t)){
    for(let i=0;i<4;i++){
      const x=147+i*191,r=mod(1.5*p+i*.19);
      glowPair(x,226,117*sin(Math.PI*r))
    }
    function glowPair(x,y,r){
      line(x-55,y,x+55,y,slate,5);
      orb(x-57,y,22,slate);orb(x+57,y,22,slate);
      if(r>17)oval(x,y,10,10,null,warm,3);
      spark(x,y-r,ice,8)
    }
    label('تولّد أزواج من الحوامل وإعادة اتحادها',421,417,ice);return true
  }
  if(s.key==='8-doping'&&k===1){
    const donor=exam||/مانح|خماسي/.test(t);
    for(let i=0;i<7;i++){
      const y=212,x=145+i*97;
      orb(x,y,23,donor?warm:rose);label(donor?'+':'−',x,y,white);
      if(donor)spark(x+35*sin(p*17+i),y-71-17*sin(p*9+i),ice,8);
      else oval(x+29*sin(p*9+i),299,10,10,null,warm,3)
    }
    label('أيونات ثابتة',441,388,white);label(donor?'إلكترونات حرة':'فجوات',441,66,donor?ice:warm);return true
  }
  if(s.key==='8-junction'&&k===1&&!exam){
    for(let i=0;i<2;i++){
      const y=129+i*204,w=i?109:23;
      box(139,y-55,299,110,8,rose+'55',rose);box(438,y-55,299,110,8,ice+'55',ice);
      box(438-w,y-55,2*w,110,3,'#152235',slate);
      label(i?'−':'+',96,y,warm,26);label(i?'+':'−',783,y,warm,26);
      for(let j=0;j<5;j++){
        const z=w+(265-w)*mod((i?-.33:2.6)*p+j/5);
        oval(438-z,y,8,8,null,warm,2);spark(438+z,y,ice,5)
      }
      label(i?'عكسي':'أمامي',434,y+89,i?rose:mint);
    }
    return true
  }
  if(s.key==='8-rectifier'&&k===1&&!exam){
    graph(110,107,665,254);
    const q=clamp(p*1.23);
    trace(181,v=>[110+665*v*q,233-101*sin(tau*2*v*q)],ice,2.5);
    trace(181,v=>[110+665*v*q,233-101*max(0,sin(tau*2*v*q))],mint,5);
    label('دخل متردد',217,56,ice);label('خرج أحادي الاتجاه',659,56,mint);
    label('تتابع نبضات الخرج',435,421);return true
  }
  if(s.key==='8-transistor'&&k===1&&(!exam||/I_E|0.98/.test(t))){
    const B=exam?'40 µA':'B',C=exam?'1.96 mA':'C',E=exam?'2.00 mA':'E';
    arrow(119,241,419,241,warm,3);arrow(427,74,427,233,ice,5);arrow(437,249,725,402,mint,6);
    for(let i=0;i<7;i++){
      const v=mod(2.6*p+i/7);spark(427,74+159*v,ice,4);
      spark(437+282*v,249+149*v,mint,4)
    }
    spark(119+295*mod(2*p),241,warm,4);orb(427,241,12,white);
    label('القاعدة',217,198,warm);label(B,215,284,warm);
    label('المجمع',535,86,ice);label(C,534,132,ice);
    label('الباعث',714,307,mint);label(E,716,349,mint);
    label('اتجاه التيار في  npn',263,397,white);return true
  }
  if(s.key==='8-switch'&&k===1&&!exam){
    graph(125,84,639,274);
    trace(100,v=>[125+632*v*p,102+227*min(1,v*p/.57)],mint,4);
    label('جهد الخرج',142,46,mint);label('تيار القاعدة',716,412,white);
    label('تشبع',622,253,warm);label('قطع',204,119,ice);
    spark(125+632*p,102+227*min(1,p/.57),mint,6);return true
  }
  return false
}
const approaches={
  '5-thermal':radiation,'5-crt':cathode,'5-photoelectric':photoCut,
  '5-compton':recoil,'5-photon':beamCut,'5-matter':microscope,
  '6-bohr':bohrCut,'6-transition':levels,'6-series':spectra,
  '6-spectrometer':spectra,'6-applications':spectra,'6-xray':spectra
};
export function cut(v){
  const movie=v.s.key[0],fn=movie==='7'?laserCut:movie==='8'?circuits:approaches[v.s.key];
  return fn?.(v)
}
