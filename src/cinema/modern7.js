import {tau,sin,cos,min,max,abs,sqrt,ice,warm,rose,mint,white,slate,lilac,clamp,mod,mix,ease} from './modernInk.js';
const ruby='#ff536a';
function interactions({s,p,k,t,alpha,line,dashed,arrow,oval,label,glow,orb,packet}){
  const v=s.live?k:/مستحث|استحث|متطابق/.test(t)?2:/تلقائي/.test(t)?1:/امتص|يمتص/.test(t)?0:k;
  if(!s.live){
    for(let i=0;i<3;i++){
      const x=151+i*288,ex=(p<.46)===(i!==0);
      label(['امتصاص','انبعاث تلقائي','انبعاث مستحث'][i],x,63,white);
      line(x-97,156,x+97,156,rose);line(x-97,309,x+97,309,ice);
      if(i===v)dashed([x-129,389,x+129,389],warm);
      const y=ex?156:309;glow(x,y,50,ex?rose:ice);orb(x,y,13,ex?rose:ice);
      arrow(x,i?177:288,x,i?288:177,slate);
      if(i!==1&&p<.46)packet(x-110+226*p,223,0,ruby,62,3,12);
      if(i&&p>=.46)for(let j=0;j<i;j++)packet(x+191*(p-.46),218+31*j,0,ruby,62,3,12);
      label('عدد الفوتونات',x,360,slate,18);label(p<.46?Number(i!==1):i,x,423,warm,27)
    }return
  }
  const before=p<.46,ex=before===(v!==0),a=tau*p*1.2;
  const x=418,y=221,r=ex?134:73;
  for(let i of [73,134])oval(x,y,i,i,null,i===r?ice:slate+'65',2);
  glow(x,y,79,warm);orb(x,y,22,warm);label('+',x,y);
  const exx=x+r*cos(a),ey=y+r*sin(a);
  glow(exx,ey,50,ice);orb(exx,ey,13,ice);label('−',exx,ey,white,16);
  glow(x,y,164,ruby,max(0,1-abs(p-.46)*14));
  if(before&&v!==1){
    const fx=95+323*p/.46;
    packet(fx,y,0,ruby,128,4,22);label('فوتون وارد',159,156,rose)
  } else if(!before&&v!==0){
    for(let i=0;i<v;i++){
      const dx=(p-.46)*674;
      packet(x+dx,y+(i-.5)*42-(v===1?dx*.26:0),v===1?-.26:0,ruby,128,4,22)
    }
    label(v===2?'طور واتجاه متطابقان':'انبعاث تلقائي',715,311,rose)
  }
  label(ex?'ذرة مثارة':'حالة أدنى',415,39,ex?warm:ice,25);
  label('الفوتونات',369,427);label(before?Number(v!==1):v,488,427,rose,29)
}
function properties({s,k,p,t,grad,box,line,trace,label,wave,sleeve,glow,spark,beam,spectrum}){
  const v=s.live?k:/نقاء|طيف|لون|تردد/.test(t)?1:/انفراج|تواز|توج|بعيد|تركيز/.test(t)?2:0;
  for(let i=0;i<2;i++){
    const y=132+217*i,b=i?ruby:ice;
    sleeve(47,y,106,82);sleeve(127,y,48,102,true);
    label(i?'ليزر':'مصدر عادي',111,y+72,i?rose:white);
    glow(176,y,48,b);
    if(v===0){
      for(let j=-1;j<=1;j++){
        const f=i?3*p:p*3+j*.35*sin(p*12+j);
        wave(186,y+46*j,806,y+46*j,i?ruby:[lilac,ice,warm][j+1],19,i?83:83+j*9,f);
      }
      const x=186+83*(mod(3*p)+3.25);
      line(x,y-84,x,y+84,white,1.6)
    }
    if(v===1){
      box(207,y-70,593,140,8,'#041120',slate+'79');
      if(!i)spectrum(219,y-59,569,118);
      else{beam(687,y-57,687,y+57,ruby,6);glow(687,y,51,ruby,.56)}
      line(219+569*p,y-64,219+569*p,y+64,white,2)
    }
    if(v===2){
      for(let j=-4;j<=4;j++){
        const y1=y+j*2,y2=y+j*(i?3.5:23);
        line(179,y1,805,y2,i?ruby+'bd':ice+'84',2.5);
        const a=mod(p*3+j*.13);
        spark(mix(179,805,a),mix(y1,y2,a),b,3)
      }
      line(805,y-102,805,y+102,white,4)
    }
  }
}
function elements({s,p,k,t,u,box,line,trace,label,glow,orb,spark,beam,glass,sleeve,rail,lamp,alpha}){
  const on=s.live?(k===0?u:k===1?1-u:u):/مفصول|فصل|ينقطع/.test(t)?1-ease(p,.2,.45):ease(p,.24,.46);
  rail(78,342,610);
  for(const x of [126,638]){sleeve(x,297,40,84);sleeve(x-1,204,40,174);box(x+13,121,8,165,3,ice,white)}
  glass(173,144,454,124,44,rose);
  for(let i=0;i<15;i++){
    const x=222+i%5*91,y=166+36*Math.floor(i/5);
    orb(x,y,10.4,i/15<on?rose:slate);
    if(i/15<on)glow(x,y,36,ruby,.55+.18*sin(p*14+i))
  }
  sleeve(245,90,312,48,true);
  for(let j=0;j<9;j++){
    alpha(on,()=>{const a=mod(p*3+j*.1);spark(257+j*36,109+a*47,warm,4)})
  }
  alpha(on,()=>{
    beam(149,203,653,203,ruby,4);
    for(let i=0;i<4;i++){
      const q=mod(p*2+i*.25);spark(150+503*(1-abs(q*2-1)),203,ruby,6)
    }
    if(p>.3||k===1){beam(653,203,843,203,ruby,4);spark(653+179*mod(p*4),203,rose,5)}
  });
  lamp(87,96,mint,on,15);label('الضخ',390,31,warm);label('الوسط الفعّال',399,306,rose);
  label('مرآة عاكسة',151,399,ice);label('مرآة الخرج',652,399,ice);
  label(on>.5?'الخرج':'الضخ مفصول',759,154,white,19);
  if(!s.live){
    trace(83,a=>[249+313*a,423-39*on*sin(a*31-p*20)],ruby,2)
  }
}
function inversion({s,k,p,t,exam,line,label,glow,orb,packet,arrow}){
  if(!s.live&&(s.quiz&&/24/.test(t)||exam&&/13|البذري/.test(t))){
    const total=s.quiz?24:20,remaining=s.quiz?12+Number(p>.58):/13/.test(t)?max(0,12-Math.floor(p*15)):12;
    for(let i=0;i<total;i++)orb(74+31*i,i<remaining?122:334,12,i<remaining?rose:ice);
    label('N₂ = '+remaining,426,60,rose,25);label('N₁ = '+(total-remaining),426,403,ice,25);
    if(s.quiz)arrow(446,309,446,151,warm,4);
    else {
      for(let i=0;i<=12-remaining;i++)packet(82+687*mod(p*1.5+i/13),225,0,ruby,57,3,19);
      label('عدد الفوتونات  '+(13-remaining),428,276,warm)
    }return
  }
  const v=s.live?k:exam?1:/فوتون|انبعاث|هبط|استحث/.test(t)?2:1,
    count=v===0?5:exam?12:7,base=v===0||exam?0:5,
    excited=v===2?(p<.46?12:11):base+Math.floor(count*clamp((p-.13)/.64)+1e-7);
  line(89,164,806,164,rose,3);line(89,370,806,370,ice,3);
  label('المستوى الأعلى',188,65,rose);label('المستوى الأدنى',193,424,ice);
  label(excited,817,65,rose,31);label(20-excited,758,424,ice,31);
  for(let i=0;i<20;i++){
    const y=i<excited?141:347,x=111+35*i;
    const change=v===2?.46:.13+.64*(i-base+1)/count;
    if((v===2?i===11:i>=base&&i<base+count))glow(x,y,57,warm,1-abs(p-change)*14);
    orb(x,y,14,i<excited?rose:ice)
  }
  if(v!==2&&excited<base+count){
    const x=111+35*excited;arrow(x,318,x,191,warm);
    packet(x,289-mod(clamp((p-.13)/.64)*count)*85,-Math.PI/2,warm,65,3,14)
  }
  if(v===2){
    const x=p<.46?90+406*p/.46:496+248*(p-.46)/.54;
    packet(x,98,0,ruby,94,4,15);if(p>=.46)packet(x,64,0,ruby,94,4,15);
    label(p<.46?'فوتون وارد':'فوتونان',437,232,white)
  }
  label(excited>10?'إسكان معكوس':'عدد الذرات ثابت',300,264,excited>10?rose:white,21,225)
}
function cavity({s,p,k,t,exam,metal,box,line,arrow,label,glow,packet,sleeve,rail,dashed}){
  if(!s.live&&/100%/.test(t)){
    for(let i=0;i<2;i++){
      const y=152+200*i;
      sleeve(425,y,19,130);dashed([75,y,808,y],slate);
      packet(i?101+663*p:101+317*(1-abs(2*p-1)),y,i||p<.5?0:Math.PI,ruby,112,4,20);
      label(i?'R = 0%':'R = 100%',194,y-69,white,22)
    }return
  }
  if(!s.live&&/أزيلت|انعكست الحزمة كلها|كامل الانعكاس/.test(t)){
    const missing=/أزيلت/.test(t);
    if(!missing)sleeve(447,230,27,251);
    dashed([57,229,819,229],slate);
    packet(missing?101+674*p:101+345*(1-abs(2*p-1)),229,!missing&&p>.5?Math.PI:0,ruby,131,4,23);
    label(missing?'بدون مرآة':'انعكاس كلي',442,60,ice);return
  }
  const v=s.live?k:exam?/الوصول الثاني وارده|المتراكم|81/.test(t)?2:1:/98/.test(t)?0:1,
    a=v===2?90:100,b=[98,90,81][v],f=p<.46;
  rail(356,358,199);sleeve(425,321,44,64);sleeve(437,202,31,236);
  box(433,82,11,241,4,ice+'bb',white);
  const x=f?85+348*p/.46:433+(p-.46)*632;
  if(f)packet(x,187,0,ruby,121,4,26);
  if(!f){
    packet(866-x,238,Math.PI,ruby,121,4,23);
    packet(x,187,0,ruby,121,4,v===0?6:10)
  }
  glow(434,187,65,rose,1-abs(p-.46)*11);
  label('مرآة شبه منفذة',445,39,ice);label('الضوء الوارد',213,65);label(a,213,103,rose,26);
  label('المنعكس',212,307);label('النافذ',663,102);
  arrow(113,145,358,145,rose);arrow(365,274,106,274,ice);arrow(508,145,750,145,warm);
  if(!f){label(b,209,353,ice,30);label(a-b,660,238,warm,30)}
  box(89,409,716,21,8,metal(409,21));
  if(!f){box(89,409,716*b/a,21,5,ice);box(89+716*b/a,409,716*(a-b)/a,21,4,warm)}
  label('وحدات ضوئية تمثيلية',446,453,slate,17)
}
function hene({s,p,k,t,grad,line,path,trace,label,glow,orb,spark,beam,glass,sleeve,rail,alpha,wave}){
  const v=s.live?k:/نقل الطاقة تصادمي/.test(t)?1:/632|ضوء|شعاع|ليزر|فوتون|الفوتون/.test(t)?2:/تصادم|شبه|نقل/.test(t)?1:0;
  if(v===1){
    const z=clamp(p/.46),x=131+248*z-210*max(0,p-.46),y=739-246*z+248*max(0,p-.46);
    for(const [a,b,f] of [[x,ice,p<.46],[y,rose,p>=.46]]){
      glow(a,203,126,f?warm:b,f?.9:.3);
      orb(a,203,56,b);label(a===x?'He':'Ne',a,203,white,26);
      if(f)label('مثارة',a,102,warm);
      for(let j=0;j<2;j++){
        const r=73+Number(f)*9;
        spark(a+cos(p*23+j*3.14)*r,203+sin(p*23+j*3.14)*r,white,4)
      }
    }
    glow(437,202,164,warm,max(0,1-abs(p-.46)*10));
    line(91,369,364,369,ice,3);line(505,375,777,375,rose,3);
    label('الهيليوم',223,420,ice);label('النيون',647,420,rose);
    label('انتقال طاقة الإثارة بالتصادم',439,321,warm);return
  }
  rail(67,310,606);glass(98,114,553,148,56,rose);
  sleeve(73,188,64,180);sleeve(619,188,48,180,true);
  for(let j=0;j<12;j++){
    const x=177+(j%6)*78+15*sin(j+17*p),y=152+Math.floor(j/6)*71+7*cos(p*15+j);
    const neon=j%3===1;bubble(x,y,neon,v===2?neon:!neon&&p>j*.055)
  }
  function bubble(x,y,n,hot){
    if(hot)glow(x,y,53,warm,.75);
    orb(x,y,18,n?rose:ice);label(n?'Ne':'He',x,y,white,16)
  }
  if(!v){
    label('تفريغ كهربي',390,61,white);label('−',111,59,ice,33);label('+',652,59,warm,32);
    for(let j=0;j<6;j++)spark(136+483*mod(p*4+j/6),187+24*sin(j*21+p*19),white,4);
    label('إثارة ذرات الهيليوم',397,400,ice,23)
  }else{
    beam(130,187,842,187,ruby,4);
    for(let i=0;i<5;i++)spark(145+686*mod(p*2.3+i/5),187,ruby,5);
    label('تضخيم داخل التجويف',380,55,rose,24);label('632.8 nm',761,135,rose,22);
    wave(201,405,673,405,ruby,19,63,5*p)
  }
}
function holography({s,k,p,t,exam,alpha,grad,metal,box,line,path,dashed,arrow,label,oval,glow,spark,beam,sleeve,orb,wave}){
  const v=s.live?k:/بناء|صورة/.test(t)?2:/نصف/.test(t)?1:0,
    diff=!s.live&&exam?(/دورة كاملة|Δx=600/.test(t)?1:.75):v===1?.5:0;
  sleeve(54,118,86,64);sleeve(117,118,42,84,true);
  const light=(x,y,X,Y,b)=>{beam(x,y,X,Y,b,2.1);const f=mod(4*p);spark(mix(x,X,f),mix(y,Y,f),b,4)};
  light(159,118,252,118,ruby);light(252,118,513,118,ruby);
  path([218,85,285,154],ice,10);
  path([479,82,554,143],white,11);
  light(513,118,635,235,ruby);
  box(630,134,20,211,4,metal(134,211),ice);
  for(let i=0;i<29;i++)line(632,144+i*6.7,646,144+i*6.7,i%2?white:ruby,2);
  label('الشعاع المرجعي',385,70,rose);label(v===2?'الهولوجرام':'لوح التسجيل',661,379,ice,20);
  if(v!==2){
    light(252,118,252,270,ruby);orb(252,309,39,mint);
    for(let i=-1;i<=1;i++)light(277,298,634,235+i*36,ruby);
    label('شعاع الجسم',401,327,mint);
    wave(73,385,505,385,rose,17,77,p*4);wave(73,435,505,435,mint,17,77,p*4-diff);
    label(diff===.75?'3π / 2':diff===1?'2π':diff?'π':'0',692,427,warm,28)
  }else{
    alpha(.69,()=>orb(252,309,39,mint));
    for(let j=-1;j<=1;j++){
      const y=235+j*38;
      dashed([252,309,635,y],mint);light(648,y,812,y+(y-309)*.43,mint)
    }
    label('صورة تقديرية',255,392,mint);label('الموجة المعاد بناؤها',750,75,mint,19)
  }
}
function applications(scene){
  const {p,s,k,t,grad,metal,box,oval,line,curve,trace,arrow,label,spark,glow,beam,sleeve,rail,dashed,wave}=scene;
  if(!s.live&&/طابعة/.test(t)){
    sleeve(144,74,89,60);sleeve(123,258,449,126);oval(570,258,27,63,slate,white);
    const x=152+384*mod(2*p);
    beam(178,102,x,198,ruby,2);spark(x,202,ruby,5);
    for(let i=0;i<6;i++)for(let j=0;j<12;j++){
      if((j*7+i)%3===0)box(161+31*j,217+87*mod(p*2+i/6),20,7,1,'#132a44')
    }
    box(206,325,336,109,4,'#dfebf7');
    for(let i=0;i<6;i++)line(254,342+14*i,254+226*clamp(6*p-i),342+14*i,'#132a44',3);
    label('أسطوانة حساسة للضوء',696,146,ice,19);label('طباعة بالحبر',654,375,white);return
  }
  if(!s.live&&/هولوجرافيا|هولوجرام/.test(t))return holography(scene);
  const v=s.live?k:/قرص|تركيز/.test(t)?1:/مساح|مساف/.test(t)?2:0;
  if(v===0){
    const xy=a=>[152+574*a,217+66*sin(tau*a)];
    trace(145,xy,'#13202e',62);trace(145,xy,'#5488a588',52);
    trace(145,xy,ice+'88',30);trace(145,xy,'#19344e',23);
    const f=a=>[xy(a)[0],xy(a)[1]+11*(1-abs(mod(9*a)*2-1))*2-11];
    trace(180,f,ruby,2.4);
    for(const i of [0,.065,.14,.4,.51,.57,.76])spark(...f(mod(2*p+i)),rose,5);
    sleeve(51,217,113,136);sleeve(712,217,118,136);
    label('المرسل',113,99);label('المستقبل',762,99);
    label('انتقال نبضات الضوء داخل الليف',443,372,ice,25);
    for(let j=0;j<9;j++)box(297+j*34,407,21,30,4,j%3===1?rose:'#3b4b64',slate);
  }else if(v===1){
    oval(430,327,310,85,metal(241,170),ice);
    for(let i=0;i<43;i++)oval(430,327,84+i*5,19+i*1.44,null,'#a1ddf55a',1.1);
    oval(430,327,76,22,'#172333',white);
    for(let j=0;j<30;j++){
      const a=tau*(j/30+p*.6);oval(430+197*cos(a),327+51*sin(a),6,2.7,ice)
    }
    sleeve(205,81,76,74);oval(242,186,62,11,ice+'66',white,2);
    for(let j of [-1,1]){
      beam(242+39*j,118,242+39*j,186,ruby);
      beam(242+39*j,186,239,341,ruby)
    }
    glow(238,341,35,ruby,.7+.2*sin(p*41));label('عدسة تجميع',430,175,ice);
    label('بقعة القراءة',150,400,rose)
  }else{
    sleeve(59,208,139,92);sleeve(173,208,41,129,true);
    for(let i of [-1,1])line(112,254,112+i*73,391,slate,9);
    sleeve(746,211,42,263);
    beam(215,208,748,208,ruby,2.5);glow(741,208,49,ruby,.7);
    for(let j of [-1,1])dashed([215,208+j*4,748,208+j*11],rose);
    spark(215+531*mod(p*3),208,ruby);
    arrow(225,352,745,352,white);label('توجيه الحزمة لمسافة بعيدة',478,306,rose,22)
  }
}
export const scenes7={interactions,properties,elements,inversion,cavity,hene,holography,applications};
