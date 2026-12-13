import {tau,sin,cos,min,max,abs,sqrt,ice,warm,rose,mint,white,slate,lilac,clamp,mod,mix,ease} from './modernInk.js';
function bohr({s,k,p,t,u,exam,line,trace,label,glow,orb,oval,arrow,dashed}){
  const n=s.live?(k===0?3:k===1?3+Math.round(u*2):5):(exam&&p>.47?6:3),
    lambda=s.live?(k===2?1-.5*u:1):.8,r=n*lambda*33,amp=25*cos(tau*p*3.75);
  const x=270,y=234;
  glow(x,y,87,warm);orb(x,y,21,warm);label('+',x,y);
  oval(x,y,r,r,null,ice+'a8',1);
  const xy=(a,j)=>[x+cos(tau*a)*(r+j*sin(tau*a*n)),y+sin(tau*a)*(r+j*sin(tau*a*n))];
  for(const d of [-25,25])trace(210,a=>xy(a,d),ice+'36',1);
  trace(210,a=>xy(a,amp),ice+'37',10);trace(210,a=>xy(a,amp),ice,3.4);
  for(let i=0;i<2*n;i++){
    const a=i/(n*2);
    oval(...xy(a,0),3,3,white);
    if(!(i%2))label(i/2+1,x+cos(a*tau)*(r+39),y+sin(a*tau)*(r+39),warm,19)
  }
  arrow(x+25,y,x+r,y,warm,2,10);label('r',x+r*.55,y-20,warm,19);
  label('موجة موقوفة',680,62,ice,27);
  label('n = '+n,671,122,warm,25);
  const w=53*n*lambda;
  dashed([516,225,516+w,225],slate);
  trace(142,a=>[516+w*a,225+amp*sin(tau*n*a)],ice,3.2);
  for(let i=0;i<=n;i++)line(516+53*lambda*i,218,516+53*lambda*i,234,white);
  label('المحيط عند فرد المسار',673,307);
  label(s.live?'مقياس هندسي نسبي':'شرط الاستقرار',678,369,slate);
  if(exam)label((n*lambda).toFixed(1)+' nm',672,420,warm)
}
function transition({s,k,p,t,exam,line,trace,arrow,label,glow,spark,orb,oval,packet}){
  if(!s.live&&!s.quiz&&/مقياسه/.test(s.topic)){
    const y=n=>49+359/n**2;
    for(let n=1;n<=5;n++){
      const tx=n===1?y(n):218-(n-2)*43;
      line(111,y(n),509,y(n),ice,2.5);
      if(n<3)label('n = '+n,67,y(n),ice,19);
      line(509,y(n),566,tx,slate,1);
      label('E'+n+' = '+(-13.6/n**2).toFixed(3)+' eV',669,tx,white,20)
    }
    line(111,49,509,49,slate,1);label('0 eV',65,49,slate,19);
    for(const [i,n] of [1,2].entries()){
      const x=211+i*166;arrow(x,y(n)-6,x,y(n*2)+3,i?warm:mint,3,11);
      spark(x,mix(y(n),y(n*2),mod(p*2)),i?warm:mint,4)
    }
    label('الفواصل تصغر كلما صعدنا',647,294,ice,20);return
  }
  const first=s.quiz&&/2→1|n=٢/.test(t),low=first?1:2,
    up=s.live?k>0:s.quiz?false:/عكس|يمتص|امتصاص|صعود/.test(t),
    high=first?2:s.quiz&&/4→2/.test(t)?4:s.live&&k===2?5:3,
    n=p<.46?(up?low:high):(up?high:low),d=13.6*(1/low**2-1/high**2),
    b=high===3?rose:lilac,yy=j=>382-(j-1)*78,x=278;
  for(let j=1;j<=5;j++){
    const y=yy(j),on=n===j;
    line(106,y,430,y,on?ice:slate+'b5',on?4:1.5);label('n = '+j,63,y,on?ice:slate,19)
  }
  arrow(351,yy(up?low:high)+(up?-8:8),351,yy(up?high:low)+(up?8:-8),b,4,14);
  const y=yy(n);
  glow(x,y,69,ice,.73);orb(x,y,17,ice);label('−',x,y);
  const yf=yy(low);
  if((p<.46)===up){
    const xf=up?800-522*p/.46:278+522*(p-.46)/.54;
    packet(xf,yf,up?Math.PI:0,b,130,high===3?3.7:5.6,25)
  }
  glow(x,yf,93,b,max(0,1-abs(p-.46)*15));
  if(s.quiz&&p<.5)return;
  label(up?'امتصاص':'انبعاث',663,81,b,29);
  label(d.toFixed(3)+' eV',664,155,white,25);
  label((1242.1875/d).toFixed(1)+' nm',664,203,b,23);
  label('ترتيب المستويات للتوضيح',280,444,slate,18)
}
function series({s,k,p,t,u,exam,box,line,dashed,arrow,label,spark,glow,spectrum}){
  if(s.quiz&&/6→5/.test(t)){
    for(let j=1;j<=6;j++){
      const y=415-66*(j-1);
      line(159,y,727,y,slate,2);label('n = '+j,107,y,white,20)
    }
    for(let j of [1,5]){
      const x=j===1?316:563,y=j===1?415:151;
      arrow(x,85,x,y,j===1?lilac:warm,4,16);spark(x,mix(85,y,mod(p*2)),white,6)
    }
    label('مقارنة بين نهايتين',413,37,ice);return
  }
  const f=s.live?(k===2&&u>.5?1:2):/ليمان/.test(t)?1:2,
    n=s.live?(k===0?8:k===1?8+Math.round(u*4):12):exam?5:10,
    a=f===1?90:350,b=f===1?125:680,xx=w=>80+(w-a)/(b-a)*726,
    y=i=>65+145*(f/i)**2;
  const active=f+1+min(n-f-1,Math.floor(p*(n-f)));
  for(let i=f;i<=n;i++){
    line(112,y(i),771,y(i),i===active?warm:slate+'99',i===active?3:1);
    if(i<=f+1)label('n = '+i,57,y(i),ice,18);
    if(i===f)continue;
    const x=110+631*(i-f)/(n-f+1),wl=1242.1875/(13.6*(1/f**2-1/i**2)),c=f===1?lilac:wl>600?rose:wl>473?ice:lilac;
    arrow(x,y(i),x,y(f),i===active?warm:slate,i===active?4:1.5,11);
    line(xx(wl),287,xx(wl),361,c,i===active?5:2);
    if(i===active){
      spark(x,mix(y(i),y(f),mod(p*(n-f))),warm);
      glow(xx(wl),326,56,c,.48);
      label(i+' → '+f+'      '+wl.toFixed(1)+' nm',432,255,warm,21)
    }
  }
  label(f===1?'ليمان   ·   فوق بنفسجي':'بالمر   ·   نهاية عند المستوى الثاني',434,31,white,23);
  line(80,366,806,366,slate);
  for(let j=0;j<=5;j++)label(a+(b-a)*j/5,80+726*j/5,395,white,18);
  label('λ  (nm)',437,437,ice,21);
  if(f===1)label('لون تمثيلي',716,440,lilac,18)
}
function spectrometer({s,k,p,t,exam,grad,metal,local,box,line,path,oval,label,glow,spark,beam,sleeve,rail,spectrum}){
  const v=s.live?k:/امتصاص|بارد|فراونهوفر|أبرد/.test(t)?2:/متصل/.test(t)?1:0,
    colors=[lilac,'#817cff',ice,rose],wavelengths=[410,434,486,656],xp=w=>106+(w-400)*2.2;
  if(s.live||s.intro||/عدسة|شق|منشور/.test(t)){
    rail(48,255,741);sleeve(71,152,71,83);glow(142,151,61,v?white:lilac,.82);
    for(let j of [-1,1])sleeve(181,152+j*25,13,43);
    oval(263,152,13,56,ice+'55',white);
    for(const d of [-1,0,1]){
      beam(149,152,186,152,v?white:lilac,2);beam(186,152,263,152+d*20,v?white:lilac,1.3);
      beam(263,152+d*20,396,152+d*20,v?white:lilac,1.4);
      spark(264+127*mod(4*p+d*.05),152+d*20,v?white:lilac,2.5)
    }
    const g=grad(336,87,521,211,white+'a0','#627cce30',ice+'8a');
    path([328,220,415,64,500,220],ice,2,g);
    path([415,64,453,48,538,206,500,220],white+'95',1.6,g);
    for(let i=0;i<4;i++){
      const y=197-15*i;
      beam(394,152,468,184-i*7,colors[i],1.7);
      beam(468,184-i*7,593,y,colors[i],2);
      spark(mix(468,593,mod(4*p+i*.06)),mix(184-i*7,y,mod(4*p+i*.06)),colors[i],3)
    }
    sleeve(595,153,163,113);sleeve(758,153,46,72,true);oval(596,153,14,56,ice+'60',white);
    label('المصدر',105,64,white,19);label('الشق',189,73,ice,18);label('منشور',414,236);label('التلسكوب',701,58,ice);
    if(v===2){box(151,116,21,73,5,ice+'33',ice);label('غاز أبرد',166,228,ice,18)}
  }else{
    for(let j=0;j<2;j++){
      const y=61+128*j;
      label(j?'امتصاص':'انبعاث',440,y-29,white,20);
      box(106,y,660,63,4,'#030612',slate);
      if(j)spectrum(106,y,660,63);
      wavelengths.forEach((w,i)=>line(xp(w),y,xp(w),y+63,j?'#020816':colors[i],7));
    }
    line(106+660*p,61,106+660*p,252,white,1.5)
  }
  box(106,317,660,66,5,'#030612',slate);
  if(v)spectrum(106,317,660,66);
  if(v!==1)wavelengths.forEach((w,i)=>{line(xp(w),317,xp(w),383,v?'#020816':colors[i],6);label(w,xp(w),409,white,17)});
  line(106+660*p,308,106+660*p,390,white,2);
  label(['خطوط انبعاث','طيف متصل','خطوط امتصاص'][v],420,446,white);
  label('nm',790,402,slate,17)
}
function xray({s,k,p,u,t,grad,metal,line,trace,label,glow,orb,spark,arrow,packet,oval,glass,sleeve,rail,path,graph}){
  if(!s.live&&(/مستوي|داخلي|keV|فجوة/.test(t))){
    for(let i=0;i<3;i++)oval(284,235,82+i*51,82+i*51,null,ice+'8a',2);
    orb(284,235,29,warm);label('+',284,235);
    if(p<.45)oval(366,235,12,12,null,rose,2.5);
    orb(p<.45?417:366,235,11,ice);
    if(p>=.45)packet(366+716*(p-.45),235,0,lilac,126,6,27);
    glow(366,235,81,white,max(0,1-abs(p-.45)*8));
    label('فجوة في مستوى داخلي',664,112,rose);label('إصدار أشعة مميزة',660,365,lilac,23);
    arrow(417,195,366,195,white);return
  }
  const low=s.live?k===1&&u>.5||k===2&&u<.5:/منخفض|قليل/.test(t),target=s.live&&k===2&&u>.5,
    off=!s.live&&/فصل|بدون تعجيل/.test(t);
  rail(53,391,343);glass(36,96,386,188,72);sleeve(39,188,60,103);sleeve(313,188,116,76,true);
  for(let i=0;i<5;i++)sleeve(337+i*16,188,9,114,true);
  path([268,127,316,127,316,245,290,245],white,2,metal(127,119,target));
  trace(75,v=>[98+37*v,189+21*sin(35*v)],warm,4);
  glow(121,189,62,warm,.6);
  if(off){for(let i=0;i<6;i++){const f=mod(p*2+i/6);spark(134+39*sin(Math.PI*f),189+46*(f-.5),ice,3)}}
  if(!off){
    for(let j=0;j<7;j++){
      const z=mod(p*(low?3:5)+j/7);
      spark(135+141*z**1.6,187+12*sin(j)*(1-z),ice,3)
    }
    for(let i=-1;i<=1;i++){
      const a=mod(3*p+i*.31);
      packet(276-a*(55+i*37),188+a*168,Math.PI*.5+.3+i*.19,lilac,55,4,8)
    }
    glow(278,188,39,white,.74)
  }
  label('−',77,118,white,24);label('+',323,101,warm,24);
  label('فتيلة ساخنة',114,54,warm,20);label(target?'هدف B':'هدف A',305,53,ice);
  label('التبريد',369,295,ice,18);label(off?'التعجيل مفصول':'أشعة سينية',179,437,lilac);
  graph(487,101,316,250);label('طيف توضيحي',642,49);label('الطول الموجي',709,395);
  const f=low?.37:.1;
  if(!off)trace(290,v=>{
    v*=min(1,1.7*p);
    const z=max(0,v-f),a=target?.55:.42;
    return [487+316*v,351-z*Math.exp(-4*z)*(low?598:1060)-(low?0:122*Math.exp(-((v-a)**2)*18038)+70*Math.exp(-((v-a-.11)**2)*17544))]
  },lilac,3);
  label(low?'متصل':off?'لا أشعة في النموذج':'متصل ومميز',644,441,warm,19)
}
function applications({s,k,p,t,grad,metal,local,box,line,path,curve,alpha,oval,label,glow,orb,spark,beam,sleeve}){
  const v=s.live?k:/حيود|بلور/.test(t)?2:/عيب|معدن|صناعي/.test(t)?1:0;
  sleeve(43,229,103,109);sleeve(141,229,36,64,true);
  box(559,62,256,337,16,metal(62,337),slate);
  box(574,77,226,308,12,'#071524',ice+'5a');
  const moving=mod(p*3.16),closed=s.quiz&&/إغلاق/.test(t)&&p>.41;
  for(let i=-3;i<=3&&!closed;i++){
    const X=v===2?350:537,Y=229+i*(v===2?0:34);
    line(176,229,X,Y,lilac+'5b',1.7);
    spark(mix(176,X,moving),mix(229,Y,moving),lilac,3)
  }
  const bone=(x,y,tint)=>{
    local(x,y,.19,()=>{
      box(-36,-118,72,240,34,tint?'#ccc7d533':'#976e62ab','#fed0ab5c');
      for(let j of [-1,1]){
        const h=j<0?-95:6;
        box(-11,h,22,89,10,tint?'#cad6df':'#eddfc8');
        for(let i of [-1,1])oval(i*9,21*j,12,15,tint?'#eaf7fc':'#ffeed5');
        line(0,h+17,0,h+72,'#6a675c91',5)
      }
    })
  };
  if(v===0)bone(351,228,false);
  if(v===1){
    path([290,148,373,106,435,143,435,289,373,334,290,298],slate,2,metal(106,240));
    path([290,148,373,186,435,143,373,106],white+'9a',2,'#869aac');line(373,186,373,334,slate)
  }
  if(v===2){
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)orb(345+22*i+6*j,228+23*j,8,ice);
    for(let i=-3;i<=3;i++)line(396,228,549,228+i*42,lilac+'ab',2)
  }
  alpha(closed?0:ease(p,.18,.5),()=>{
    if(v===0)bone(689,229,true);
    if(v===1){box(604,128,164,204,7,'#afbecb');path([655,128,674,196,656,203,703,264,678,206,689,194,661,128],null,0,'#06111d')}
    if(v===2)for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      if(i*i+j*j<11)spark(688+31*i+8*j,230+34*j-7*i,white,6/(1+.13*(i*i+j*j)))
    }
  });
  label(['عظم ونسيج','قطعة معدنية','بلورة'][v],355,44);
  label('مصدر الأشعة',114,130,lilac);label(closed?'لا إشارة':['تباين الامتصاص','عيب داخلي','بقع الحيود'][v],691,442,ice)
}
export const scenes6={bohr,transition,series,spectrometer,xray,applications};
