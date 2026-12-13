import {tau,sin,cos,min,max,abs,sqrt,ice,warm,rose,mint,white,slate,lilac,clamp,mod,mix,ease} from './modernInk.js';
// The detector uses relative axes. The curve only illustrates the peak shift.
function thermal({s,k,p,t,u,exam,spectrum,wave,alpha,grad,metal,box,oval,line,path,trace,dashed,arrow,label,glow,orb,spark,packet,sleeve,rail,graph}){
  if(!s.live&&/التصوير الحراري|الصورة الحرارية|الرؤية الليلية/.test(t)){
    for(let i=0;i<2;i++){
      const x=58+414*i;
      box(x,73,353,301,14,grad(x,80,x,369,'#152548','#111532','#1b2e45'),slate);
      for(let j=0;j<4;j++){
        const X=x+18+80*j,y=180+42*sin(11*j);
        box(X,y,73,324-y,3,i?'#254adb':'#24344b');
        for(let r=0;r<3;r++)for(let h=0;h<2;h++){
          const hot=(j+r+h)%3===0,c=i?(hot?'#ff6433':'#5142bd'):'#44526a';
          box(X+11+h*33,y+11+r*27,17,16,2,c);
          if(i&&hot)glow(X+19+h*33,y+19+r*27,24,warm,.56)
        }
      }
      line(x+11,325,x+342,325,i?'#6052ce':slate,4);
      for(const f of [0,.23,.46,.69]){
        const X=x+71+201*mod(p+f);
        oval(X,314,8,8,i?warm:'#475665');
        if(i)glow(X,314,21,warm,.72)
      }
      label(i?'تمثيل حراري':'الضوء المرئي',x+172,40,i?warm:white)
    }
    line(487+317*p,84,487+317*p,357,white,2);
    label('الألوان ترمز إلى الاختلاف في الإشعاع',443,428,white);return
  }
  if(!s.live&&/المرئي جزء|ترددات أعلى/.test(t)){
    spectrum(347,127,174,142);
    for(const [x,y,X,b,w,txt] of [[62,194,338,lilac,15,'فوق البنفسجي'],[530,194,811,rose,63,'تحت الأحمر']]){
      wave(x,y,X,y,b,27,w,p*215/w);
      label(txt,(x+X)*.5,318,b)
    }
    label('المرئي',433,85,white);arrow(107,389,770,389,white);label('الطول الموجي',431,428);return
  }
  if(!s.live&&/فوتونان/.test(t)){
    for(let i=1;i<=2;i++){
      const y=i*169-10,b=i===1?warm:ice;
      packet(230+p*450,y,0,b,295,i===1?3:9,46);
      label(i===1?'ν':'3ν',93,y,b,30)
    }return
  }
  if(!s.live&&/مستوى طاقة ثابت/.test(t)){
    for(let i=0;i<4;i++)line(119,104+i*81,719,104+i*81,i===2?ice:slate,2);
    glow(364,266,86,ice,.6);orb(364+42*sin(p*32),266,15,ice);label('لا انبعاث',471,406,ice,23);return
  }
  if(!s.live&&(/بلانك/.test(s.topic)||/مهتز|تكميم|كمات/.test(t))){
    const drop=exam||/انبع|يبعث|ينتقل/.test(t),jump=p>.46,j=3+Number(jump!==drop);
    label('مستويات الطاقة المسموح بها',260,40,warm);
    for(let i=0;i<6;i++){
      const y=409-i*60;line(123,y,407,y,i===j?warm:slate,3);
      label('n = '+i,79,y,i===j?warm:slate,19);
      if(i===j){
        glow(244,y,70,warm,.65);orb(244+36*sin(p*30),y,14,warm);
        label(i+' hν',457,y,white)
      }
    }
    arrow(357,drop?162:216,357,drop?216:162,white);
    if(drop===jump){
      const x=drop?280+498*(p-.46)/.54:775-495*p/.46;
      packet(x,151,drop?0:Math.PI,warm,122,4,27);label('hν',x,102,warm)
    }
    label(drop?'انبعاث كمّ':'امتصاص كمّ',657,273,ice,25);
    dashed([125,259,406,259],rose);label('بين المستويين لا توجد حالة مسموح بها',633,372,rose,20,377);return
  }
  if(!s.live){
    const a=exam?1.5:1.2,b=exam?1:2;
    graph(93,72,675,305);label('الشدة النسبية',145,36,white);label('الطول الموجي',716,428);
    for(const [i,q] of [a,b].entries()){
      const x=93+193*q,d=i?ice:warm,r=clamp(p*1.5);
      trace(160,v=>{const z=v*3.5*r/q;return [93+675*v*r,377-275/q**2*z**3*Math.exp(3-3*z)]},d,4);
      dashed([x,377,x,377-275/q**2],d);
      label(exam?(i?'6000 K':'4000 K'):(i?'أبرد':'أسخن'),x,343-275/q**2,d,19);
      spark(x,377-275/q**2,d,5);
      label(exam?(i?'500 nm':'750 nm'):(i?'أطول':'أقصر'),x,411,d,18)
    }
    return
  }
  const temp=6000-3000*(k===0?0:k===1?u:1),q=6000/temp,loc=k===2?1+u:1;
  rail(47,380,305);
  sleeve(159,342,68,74);
  oval(181,224,153,153,metal(71,306,true),warm);
  oval(181,224,132,132,grad(0,94,0,355,'#e28a45','#2a0f10','#43151b','#f88644'),'#4a1319',6);
  glow(183,224,183,'#ff6130',.85/q);
  box(289,215,52,20,4,'#11121e');
  const a=[[415,225],[66,225],[269,131],[165,349],[118,116],[302,253],[78,298]];
  for(let i=1;i<a.length;i++){
    const [x,y]=a[i-1],[X,Y]=a[i],v=mod(2*p)*6;
    if(v>=i-1){
      const xx=mix(x,X,min(1,v-i+1)),yy=mix(y,Y,min(1,v-i+1));
      line(x,y,xx,yy,'rgba(255,223,150,'+(.92**(2*i))+')',3);
      if(v<i)spark(xx,yy,warm,7-i*.64)
    }
  }
  label('امتصاص داخل التجويف',184,36,warm);label(Math.round(temp)+' K',194,438,warm,26);
  graph(455,95,360,250);label('المسح الطيفي النسبي',635,44,white);
  const height=z=>216/q**2*z**3*Math.exp(3-3*z);
  trace(120,f=>[455+360*f,345-height(3*f/q)],warm,3);
  const x=455+120*loc,y=345-height(loc/q);
  line(x,87,x,349,ice,2);sleeve(x-13,88,26,30);spark(x,y,ice,5+sin(32*p));
  line(430,384,430,384-height(loc/q),ice,10);
  label('الكاشف',x,378,ice);
  label('موضع القمة النسبي',577,439);label(q.toFixed(2),749,439,warm,24)
}
function crt({s,k,p,u,grad,metal,path,box,oval,line,trace,dashed,arrow,label,glow,spark,glass,sleeve,rail}){
  const on=s.live&&k===0?u:s.quiz&&/أوقفت/.test(s.text)?1-ease(p,.34,.56):1,dx=s.live?(k===0?0:k===1?u:1)*43:46*sin(tau*2*p),dy=s.live?(k===2?u:0)*67:64*cos(tau*2*p);
  rail(74,385,676);for(const x of [153,551])sleeve(x,332,40,106);
  path([120,163,435,163,637,80,637,380,435,297,120,297],ice+'aa',2,grad(0,86,0,375,'#bce9f341','#bef2ff08','#25588145'));
  path([145,175,448,169,626,98],white+'6d',4);glass(63,174,95,112,12);
  sleeve(60,230,33,120);sleeve(166,230,19,84,true);
  glow(149,230,81,'#ff7633',on);
  trace(50,a=>[105+a*58,230+23*sin(a*37.7)],on>.25?warm:slate,4);
  for(let i=0;i<7;i++)line(205+i*3,185,205+i*3,274,slate,1);
  for(const x of [251,316]){
    sleeve(x,204,29,40);sleeve(x,256,29,40);label('+',x+14,177,warm)
  }
  for(const x of [383,472])for(const h of [-1,1]){
    const y=230+46*h;
    path([x,y,x+54,y,x+69,y-13,x+15,y-13],ice,1.5,metal(y-13,13));
  }
  oval(671,230,112,175,metal(55,350),'#93b6cc',2);
  oval(683,230,102,158,grad(0,75,0,389,'#174a48','#122c33','#133b35'),mint+'80',2);
  for(let i=-3;i<4;i++){
    let d=sqrt(1-.056*i*i);
    line(683-100*d,230+i*37,683+100*d,230+i*37,mint+'30',1);
    line(683+i*24,230-153*d,683+i*24,230+153*d,mint+'30',1)
  }
  const xy=f=>[184+f*391+max(0,f-.63)/.37*(108+dx),230+dy*max(0,f-.63)/.37];
  if(on>.12){
    trace(60,xy,ice+'99',2);
    for(let i=0;i<16;i++){const v=mod(p*5+i/16);spark(...xy(v**1.45),ice,3)}
    glow(683+dx,230+dy,56,mint,.85);spark(683+dx,230+dy,mint,7)
  }
  label('فتيلة التسخين',119,112,warm,19);label('الأنودان',290,119,ice,19);
  label('توجيه الحزمة',462,47);label('X',412,291,warm);label('Y',504,291,warm);
  label('شاشة فلورية',698,432,mint);
  if(s.quiz&&/أوقفت/.test(s.text))label(on>.5?'التسخين موصول':'التسخين مفصول',276,342,warm);
  else if(!s.live){
    dashed([185,326,454,326],ice);
    for(let j=0;j<4;j++){const x=173+240*mod(j/4+p)**2;arrow(x,326,x+8+(x-173)*.15,326,warm,3,9)}
    label('تسارع الإلكترونات',286,353,warm,19)
  } else label('الكاثود السالب',155,338,white)
}
function photo({s,k,p,u,t,grad,metal,path,box,oval,line,arrow,label,glow,spark,packet,glass,sleeve,rail,graph}){
  if(!s.live){
    const energy=/ميل|حركة|دالة|طاقة|جهد|التردد|عتبة|KE|ν/.test(t)&&!/التيار مقابل|مضاعفة الشدة/.test(t);
    graph(104,77,631,289);label(energy?'طاقة الحركة القصوى':'تيار الجمع',191,38);
    label(energy?'التردد':'الشدة',712,418);
    const f=clamp(1.47*p);
    if(energy){
      line(326,366,326+370*f,366-244*f,ice,4);spark(326+370*f,366-244*f,ice,6);
      if(/سطحين/.test(t)){line(436,366,436+296*f,366-195.2*f,warm,4);label('νc₂',436,402,warm,22)}
      label('νc',326,402,warm,25);label('لا انبعاث',201,299,rose);
      label('الميل ثابت',477,127,ice)
    }else{
      line(104,366,104+591*f,366-249*f,mint,4);
      line(104,366,104+591*f,366,rose,5);
      spark(104+591*f,366-249*f,mint,6);spark(104+591*f,366,rose,6);
      label('فوق العتبة',484,148,mint);label('تحت العتبة',512,324,rose)
    }
    return
  }
  const high=k===0||k===1&&u<.5,b=high?lilac:rose,n=k===2&&u>.5?6:3;
  rail(58,397,740);glass(223,79,527,228,85);
  sleeve(303,202,26,171,true);sleeve(649,202,24,153);
  path([313,287,313,351,661,351,661,279],slate,5);
  box(561,338,7,26,2,slate);box(575,325,5,52,2,warm);label('+',597,329,warm);
  path([62,239,214,239,214,178,62,178],slate,1,metal(178,61));sleeve(156,209,45,83);
  glow(215,209,57,b,.8);
  for(let i=0;i<n;i++){
    const f=mod(i*.37+p*5.2),y=139+122*(i+.5)/n;
    packet(234+69*f,y,0,b,50,high?4:2,9);
    if(high){
      const x=332+314*f;line(x-20,y,x,y,ice+'55',3);spark(x,y,ice,5);
    }
  }
  oval(440,339,64,63,metal(276,126),'#061929',3);oval(440,339,54,54,'#dde4d8');
  for(let j=0;j<=10;j++){const a=-2.49+1.83*j/10;line(440+36*cos(a),353+36*sin(a),440+43*cos(a),353+43*sin(a),'#31414a',2)}
  const a=-2.49+1.48*(k===0?1:k===1?1-u:0);line(440,353,440+44*cos(a),353+44*sin(a),'#971c27',3);
  label('µA',440,370,white,16);
  label(high?'فوق العتبة':'تحت العتبة',119,116,b);label('السطح الباعث',316,44);label('المجمّع',663,44);label(high?'تيار جمع':'التيار صفر',439,447,high?ice:rose)
}
function compton({s,k,p,line,dashed,arrow,label,orb,glow,packet,wave}){
  const stop=s.live&&k<2,h=stop?(k?.72:1.35):.46,
    q=min(1,p/h),r=stop?0:max(0,(p-h)/(1-h)),x=416+278*r,y=227+170*r;
  dashed([65,227,816,227],slate);label('الفوتون الساقط',184,141,lilac);
  if(!stop){
    dashed([416,227,756,56],warm);dashed([416,227,715,411],ice);
    label('فوتون متشتت',540,48,warm);label('إلكترون مرتد',494,387,ice)
  }
  if(q<1){
    packet(116+292*q,227,0,lilac,123,5,22);arrow(128,182,294,182,lilac)
  }
  if(r>0){
    packet(416+313*r,227-157*r,-.465,warm,133,3.1,23);
    line(416,227,x,y,ice+'90',3)
  }
  if(s.live&&k===1)label('انتقال طاقة وكمية حركة',421,343,warm);
  glow(416,227,127,warm,max(0,1-abs(p-h)*10));glow(x,y,62,ice,.6);
  orb(x,y,16,ice);label('−',x,y,white,24);
  if(q<.72)label('إلكترون ساكن',416,279,white);
  if(!s.live){
    wave(88,332,290,332,lilac,13,29,3*p);wave(88,395,290,395,warm,13,54,2*p);
    label('قبل',324,332,lilac,18);label('بعد',324,395,warm,18)
  }
  label('مقارنة نوعية',769,444,slate,17)
}
function photon({s,k,p,u,t,grad,metal,box,oval,line,trace,arrow,label,glow,spark,beam,wave,packet,sleeve,rail}){
  if(!s.live&&!/قوة|قدرة|عدد الفوتونات|انعكاس|ينعكس|تنعكس/.test(t)&&(/خواص/.test(s.topic)||/طول موج|التردد/.test(t))){
    for(let i=0;i<2;i++){
      const y=143+196*i,b=i?warm:ice;
      wave(93,y,778,y,b,32,i?133:66.5,p*(i?3:6));
      const x=108+635*mod(p);arrow(x,y-45,x+57,y-45,b);
      label(i?'طول موجي أكبر':'طول موجي أصغر',242,y+75,b);
      label(i?'كمية حركة أقل':'كمية حركة أكبر',627,y+75,b);
    }return
  }
  const power=s.live?(k===0?1:k===1?1+u:2):/خفض/.test(t)?2-ease(p,.3,.7):1,
    long=s.live&&k===2?u:0, hue=long>.5?rose:mint;
  rail(48,371,697);sleeve(117,321,41,101);sleeve(578,320,40,103);
  sleeve(54,209,142,140);sleeve(164,209,62,101);
  box(566,69,32,281,8,metal(71,279),slate,1.8);
  box(556,75,14,269,5,grad(0,75,0,344,white,ice,'#2778ab',white,ice),white);
  for(let i=0;i<13;i++)line(568,88+19*i,559,97+i*19,white+'88',1);
  const n=Math.round(3*power*(1+long*.4));
  for(let j=0;j<n;j++){
    let z=mod(2.3*p+j/n),a=z>.5?2-2*z:2*z;
    packet(249+279*a,172+(j%3)*35,z>.5?Math.PI:0,hue,58,3-long,9)
  }
  glow(552,208,57,hue,.4+.12*power);
  label('انعكاس عمودي',429,59);label('السطح العاكس',599,29,ice);
  arrow(609,210,610+109*power,210,warm,6,23);label('القوة',701,161,warm,24);
  if(s.live){
    label(power.toFixed(1)+' W',133,87,mint,23);
    label('القوة بالنيوتن',305,433);label((2*power/.3).toFixed(2)+' × 10⁻⁹',498,433,warm,24)
  }else label('تنعكس كمية حركة الفوتون',422,440,white)
}
function matter({s,k,p,u,t,exam,grad,metal,line,path,oval,box,trace,label,glow,orb,spark,wave,sleeve,rail,glass}){
  if(!s.live&&((exam&&/دي برولي/.test(s.topic))||/جسيمان|الكرة|الكتلة نفسها/.test(t))){
    const equal=/جسيمان/.test(t);
    for(let j=0;j<2;j++){
      const x=150+p*545,y=130+204*j,b=j?ice:warm;
      wave(87,y,771,y,b,23,equal?66:j?112:19,p*5);
      glow(x,y,68,b);orb(x,y,j?14:34,b);
      label(equal?'كمية الحركة نفسها':j?'إلكترون':'كرة',405,y+74,b)
    }
    label('الأطوال للتوضيح',721,441,slate,17);return
  }
  if(!s.live&&/جهد تعجيل صفر/.test(t)){
    sleeve(86,215,35,180);sleeve(725,215,35,180);
    glow(177,221,81,ice,.63+.18*cos(17*p));orb(177,221,16,ice);label('−',177,221);
    label('0 V',422,121,warm,28);label('إلكترون ساكن',418,331,ice,22);return
  }
  if(!s.live&&(/شق/.test(t)||/دي برولي/.test(s.topic)&&!/عدسات|المجهر/.test(t))){
    for(const [y,h] of [[66,114],[196,85],[297,111]])sleeve(292,y+h/2,16,h);
    for(let j=0;j<5;j++){
      const x=66+207*mod(p*4+j/5);line(x,74,x,395,ice,1.8)
    }
    for(let j=0;j<9;j++)for(const y of [188,289]){
      const r=424*mod(p*1.7+j/9),w=min(1.4,Math.asin(min(1,107/r)));
      trace(64,q=>[309+r*cos(q*w*2-w),y+r*sin(q*w*2-w)],ice+'84',1.6)
    }
    for(let j=0;j<53;j++)for(let b=-3;b<4;b++){
      const f=mod(j*.67+b*.17);if(f>p+.08)continue;
      const x=760+cos(j*71+b)*16,y=238+b*49+sin(j*24+b)*7;
      oval(x,y,2,2,mint)
    }
    label('حزمة إلكترونات',163,36,ice);label('تراكم آثار الإلكترونات',734,434,mint);return
  }
  const v=s.live?(k===0?100:k===1?100+300*u:400):100+300*ease(p,.3,.68),focus=s.live&&k===2?1-u:1;
  rail(50,368,696);glass(60,117,668,201,45);
  for(const x of [203,394,527]){
    sleeve(x,337,24,60);for(let i=0;i<7;i++){
      const xx=x-14+i*8;for(const y of [137,297])sleeve(xx,y,8,63,focus>.5);
    }
    glow(x+11,217,67,ice,focus*.48)
  }
  sleeve(69,217,62,122);sleeve(302,217,9,88,true);
  for(let j=-3;j<=3;j++){
    const f=a=>[132+587*a,217+j*mix(2+39*a,2+9*abs(sin(a*10)),focus)];
    trace(63,f,ice+'86',1.25);spark(...f(mod(p*(k===0?2:4)+j*.24)),ice,3.5)
  }
  oval(725,217,69,131,metal(86,262),'#96bccd');
  oval(732,217,63,121,'#0d2828',mint,2);glow(730,217,90,mint,.37);
  for(let i=0;i<7;i++){
    const x=732+cos(i*5.3)*30,y=217+sin(i*4.8)*60;
    if(focus>.4){oval(x,y,10,18,'#6cf0be43',mint,1.5);oval(x+2,y-5,5,7,mint)}
    glow(x,y,16+25*(1-focus),mint,.3)
  }
  label('عدسات مغناطيسية',424,54,focus>.5?warm:slate);label('العينة',304,145,white,18);label(s.quiz?'تعجيل':Math.round(v)+' V',99,76,ice);
  label(focus>.5?'حزمة مركزة':'فقد التركيز',724,49,mint);
  wave(141,433,447,433,ice,12,72/sqrt(v/100),p*3);label('موجة دي برولي',582,434,ice)
}
export const scenes5={thermal,crt,photoelectric:photo,compton,photon,matter};
