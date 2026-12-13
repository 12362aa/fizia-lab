// Original camera plates for chapters 1 and 2. All positions, including the
// instrument transients, are functions of shot time so scrubbing is reversible.
// Distances in the close-ups and the speeds of tracers are illustrative.
const {PI, sin, cos, sqrt, abs, round, min, max, hypot} = Math;
const tau = 2*PI, deg=PI/180, mod=x=>x-Math.floor(x), clamp=x=>max(0,min(x,1));
const mix=(a,b,u)=>a+(b-a)*u, fmt=(x,n=2)=>String(+x.toFixed(n)).replace('-','−');
const chalk='#f5f5ed', ice='#79e8ff', pale='#b8cbd3', volt='#fadb88', field='#65e8be', red='#fc7665', violet='#cfb6ff';
const brass=['#5a361e','#ffd486','#fff5cc','#b97329','#754524','#e6b874'];
const metal=['#354653','#b4c7cf','#fafcfa','#6e8b98','#283a48','#9aaab3'];
const cu=['#562113','#d57e45','#fff0bb','#e99657','#aa4525','#632419','#bb6834'];
const black=['#202e3b','#52616a','#253d4b','#12212d','#071321','#344752'];
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function damp(t){return 1-Math.exp(-7*max(0,t))*cos(8*max(0,t))}
function vector(a,r){return [cos(a)*r,sin(a)*r]}

export function draw(c,s,p) {
  c.save();
  c.beginPath(); c.rect(0,0,880,480); c.clip();
  c.lineCap='round'; c.lineJoin='round'; c.textAlign='center'; c.textBaseline='middle';
  const live=s.live||Number.isInteger(s.step), j=live?s.step:(s.shot||0);
  const ex=!!(s.example||s.context&&!s.intro), txt=s.text||'', ask=!!s.quiz;
  const clock=p*s.d, move=(a=.12,b=.4)=>smooth((p-a)/(b-a)), u=move(), sweep=move(.05,.90);
  const cycle=(1-cos(tau*p))/2, flick=.5+.5*sin(2.5*clock);
  function local(x,y,a,fn,scale=1) {
    c.save();c.translate(x,y);if(a)c.rotate(a);if(scale!==1)c.scale(scale,scale);fn();c.restore();
  }
  function ink(fill,stroke,w){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w||1;c.stroke()}
  }
  function rect(x,y,w,h,r,fill,stroke,l) {
    c.beginPath();c.roundRect(x,y,w,h,r);ink(fill,stroke,l)
  }
  function oval(x,y,r,h,fill,stroke,l,a=0,b=tau){
    c.beginPath();c.ellipse(x,y,r,h,0,a,b);ink(fill,stroke,l)
  }
  function disc(x,y,r,f,b,w){oval(x,y,r,r,f,b,w)}
  function path(pts,col,w=2,fill){
    c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    if(fill)c.closePath();ink(fill,col,w);
  }
  function line(x,y,tx,ty,col,w=2){path([[x,y],[tx,ty]],col,w)}
  function grad(x,y,X,Y,stops) {
    const g=c.createLinearGradient(x,y,X,Y);
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
    return g;
  }
  function shine(y,r,palette=cu){return grad(0,y-r,0,y+r,palette)}
  function pool(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g);
  }
  function label(t,x,y,color=chalk,size=21,maxWidth=830) {
    c.font='bold '+size+'px "Segoe UI", Tahoma, Arial, sans-serif';
    c.direction=/[ء-ي]/.test(t)?'rtl':'ltr';
    c.fillStyle=color;c.fillText(String(t),x,y,maxWidth);
  }
  function mark(t,x,y,color=ice,size=21,limit=280){
    c.font='bold '+size+'px "Segoe UI", Tahoma, Arial, sans-serif';
    const w=min(limit,c.measureText(t).width+24);
    rect(x-w/2,y-size*.85,w,size*1.7,8,'#06131dee',color+'68',1.2);
    label(t,x,y-1,color,size,w-15);
  }
  function note(t,col=pale) {label(t,440,451,col,20,815)}
  function tag(t,x,y,w,col=ice){
    rect(x-w/2,y-23,w,49,9,shine(y,25,black),'#030912',3);
    rect(x-w/2+5,y-18,w-10,37,6,'#08141d','#47616e');
    label(t,x,y-1,col,24,w-16);
  }
  function arrow(x,y,tx,ty,color=ice,w=3,head=11) {
    const d=hypot(tx-x,ty-y), h=min(d*.64,head);
    if(d<1)return;
    local(x,y,Math.atan2(ty-y,tx-x),()=>{
      line(0,0,d-h*.5,0,color,w);
      path([[d,0],[d-h,-.55*h],[d-.81*h,0],[d-h,.55*h]],null,0,color);
    });
  }
  function rule(x1,x2,y,text,col=chalk) {
    line(x1,y-8,x1,y+8,col);line(x2,y-8,x2,y+8,col);
    arrow((x1+x2)/2,y,x1,y,col,1.5,9);arrow((x1+x2)/2,y,x2,y,col,1.5,9);
    if(text)mark(text,(x1+x2)/2,y,col,19);
  }
  function terminal(x,y,r=10,mat=brass){
    disc(x,y+3,r+2,'#000713a0');disc(x,y,r,shine(y,r,mat),'#0e1c24',1.5);
    disc(x,y,r*.58,shine(y,r,[...mat].reverse()));
    line(x-r*.43,y+r*.15,x+r*.43,y-r*.15,'#1d2024',max(1,r*.2));
  }
  function barrel(x,y,w,h,mat=metal,rounding=5){
    rect(x,y-h/2,w,h,rounding,shine(y,h/2,mat),'#161823',1.25)
  }
  function wire(pts,weight=10,mat='#d39461'){
    path(pts,'#010a10',weight+3);path(pts,'#603c2e',weight);path(pts,mat,weight*.68);
    c.save();c.translate(-.8,-1.15);path(pts,'#fff9d780',1.2);c.restore();
  }
  // Travelling reflections indicate the sense of a vector, never carrier count.
  function trail(pts,speed=1,co=ice,gap=76,phase=0,size=4) {
    if(!speed)return;
    let offset=0;
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i-1],[X,Y]=pts[i],dx=X-x,dy=Y-y,len=hypot(dx,dy);
      if(!len)continue;
      const step=mod(clock*speed+phase-offset/gap)*gap;
      for(let q=step;q<len;q+=gap) {
        const a=max(0,min(len,q-16*Math.sign(speed)));
        line(x+dx*a/len,y+dy*a/len,x+dx*q/len,y+dy*q/len,co+'60',size+1);
        disc(x+dx*q/len,y+dy*q/len,size,co,'#fbffff',.9);
      }
      offset+=len;
    }
  }
  function lead(pts,speed=1,co=ice,width=10){
    wire(pts,width);trail(pts,speed,co);
  }
  function resistor(x,y,name='',angle=0,w=115,h=32,col=volt) {
    local(x,y,angle,()=>{
      barrel(-w/2,0,w,h,['#795437','#edc99e','#fff2c7','#cfaa74','#8a572c'],h*.32);
      for(let i of [-1,1]){
        barrel(i*w*.40-w*.08,0,w*.16,h+6,['#a46e40','#fee3a8','#fff1bc','#c69461','#724426'],5)
      }
      for(let k=0;k<7;k++)line(-w*.28+k*w*.088,-h*.42,-w*.24+k*w*.088,h*.4,'#68462574',1.7);
      for(let i of [-1,1])barrel(i*w*.5-4,0,8,h-2,metal,2);
    });
    if(name)mark(name,x+(angle?62:0),y+(angle?0:-39),col,19,130);
  }
  function cell(x,y,w,name,rot=0){
    local(x,y,rot,()=>{
      barrel(-w/2+8,0,w-10,54,black,7);
      barrel(-w/2+7,0,w*.31,54,cu);barrel(-w/2-2,0,11,26);
      barrel(w/2-8,0,9,49);label('+',-w/2+28,-1,'#fff9cc',23);
      label('−',w/2-20,0,chalk,23);
      if(name)local(5,0,abs(rot)>1.59?-PI:0,()=>label(name,0,0,chalk,20,w*.48));
    });
  }
  function blade(x,y,lift,len=96) {
    rect(x-20,y-11,len+40,28,8,'#293541','#677c84',1.5);
    terminal(x+len,y,11);
    local(x,y,-lift*.63,()=>{
      barrel(0,0,len,13,brass,2);barrel(len*.71,0,len*.27,19,black,4);
    });terminal(x,y,12);
  }
  function dial(x,y,r,ratio,unit,txt,color=ice,center=false,ohmic=false,range=1) {
    const rim=grad(x-r,y-r,x+r,y+r,metal);
    disc(x+4,y+7,r+3,'#00081799');disc(x,y,r,rim,'#17212a',2);
    disc(x,y,r*.93,'#0d1923');disc(x,y,r*.88,shine(y,r,['#93856c','#f5edd3','#fffce8','#d6c391']));
    local(x,y+.25*r,0,()=>{
      const a=1.05;
      function point(t,d){return [sin((2*t-1)*a)*d*r,-cos((2*t-1)*a)*d*r]}
      for(let i=0;i<=40;i++){
        const t=i/40;
        line(...point(t,i%5?.82:.76),...point(t,.90),i>37?'#ae3a26':'#243541',i%5?1:2.1);
        if(r>=105&&i%10===0){
          const value=ohmic?['∞','11250','3750','1250','0'][i/10]:fmt(range*(center?2*t-1:t));
          label(value,...point(t,.63),'#243341',ohmic?16:18,r*.32)
        }
      }
      if(r>95)label(unit,0,-r*.30,'#162936',24);
      const end=point(clamp(ratio),.94);
      line(4,4,end[0]+4,end[1]+4,'#24242938',4);
      line(0,0,...end,'#9c2017',max(2,r*.024));
      terminal(0,0,r*.095,metal);
    });
    c.save(); c.globalAlpha *=.14;
    oval(x,y-r*.38,r*.61,r*.29,'#ffffff'); c.restore();
    if(r<=95)label(unit,x,y-r*.06,'#223841',20);
    if(txt)tag(txt,x,y+r*.68,r*1.43,color);
  }
  function knob(x,y,r,t) {
    disc(x,y,r+7,'#050912','#626e77',2);
    disc(x,y,r,grad(x-r,y-r,x+r,y+r,metal));
    local(x,y,t,()=>{
      for(let i=0;i<24;i++){
        const a=i*tau/24;line(...vector(a,r*.76),...vector(a,r*.96),'#132339a6',1.8);
      }
      disc(0,0,r*.78,'#253748','#09192d');
      line(0,-r*.45,0,-r*.89,volt,4);
    })
  }
  function sign(x,y,r,out,col=ice){
    disc(x,y,r,'#091b26',col,2.8);
    if(out)disc(x,y,r*.37,col);else for(const d of [-1,1])line(x-r*.5,y-d*r*.5,x+r*.5,y+d*r*.5,col,3);
  }
  // Orthogonal graph, with a moving reading projected on both axes.
  function graph(X,Y,fx,xmax,ymax,xtitle,ytitle,points=[],mode=0){
    const w=465,h=267;
    for(let i=0;i<=10;i++){
      line(X+i*w/10,Y,X+i*w/10,Y-h,'#a2d5ea2f',1);
      line(X,Y-i*h/10,X+w,Y-i*h/10,'#a2d5ea2f',1);
    }
    arrow(X,Y,X+w+23,Y,pale);arrow(X,Y,X,Y-h-19,pale);
    label(ytitle,X,Y-h-43,volt);label(xtitle,X+w+10,Y+30,ice);
    const loc=x=>[X+x/xmax*w,Y-fx(x)/ymax*h];
    const pts=Array.from({length:91},(_,i)=>loc(xmax*i/90));
    path(pts,field+'50',2);path(pts.slice(0,2+Math.ceil(89*sweep)),field,3.5);
    const probe=ex?mix(points[0],points[1],sweep):xmax*sweep;
    const [x,y]=loc(probe);
    path([[X,y],[x,y],[x,Y]],volt+'90',2);
    for(let i=0;i<points.length;i++){
      const v=points[i],[a,b]=loc(v);
      path([[X,b],[a,b],[a,Y]],pale+'7a',1.5);
      disc(a,b,6,volt);label(fmt(v),a,Y+22,ice,18);
      label(fmt(fx(v)),X-29,b,volt,18,50);
    }
    pool(x,y,24,field+'88');disc(x,y,6,chalk);
    const n=mode?2:3;
    tag(fmt(probe,n)+' '+xtitle,710,185,221,ice);
    tag(fmt(fx(probe),n)+' '+ytitle,710,260,221,volt);
  }

  function charge(){
    const work=!live&&(ex?/W|الجول|4 V/.test(txt):/الشغل|نقطتين|الفولت/.test(txt));
    const test=ask&&/12 s/.test(txt);
    const duration=test?12:ex?6:live&&!j?3:6;
    const amount=test||ex?18:live&&j===2?24:12, rate=amount/duration, elapsed=min(duration,max(0,clock-.42));
    if(!live&&!ex&&!test&&/ثبوت|ضعف|الزمن|زمن أقصر/.test(txt)) {
      const sameQ=/ثبوت الشحنة|الزمن|ضعف|زمن أقصر/.test(txt)&&(!/ثبوت الزمن/.test(txt)||p>=.5);
      const progress=/ثبوت الزمن/.test(txt)&&/ثبوت الشحنة/.test(txt)?mod(min(.9999,p)*2):sweep;
      for(let k=0;k<2;k++){
        const y=145+183*k,Q=sameQ?12:12*(1+k),t=sameQ?3*(1+k):6;
        const f=min(1,6*progress/t);
        label(Q+' C  /  '+t+' s',167,y-64,volt,25);
        barrel(67,y,540,78,cu);
        for(let i=0;i<3;i++)trail([[587,y-24+i*24],[93,y-24+i*24]],Q/t*.34,ice,78,i/3);
        rect(66,y+53,540,10,4,'#263946');
        if(f)rect(66,y+53,540*f*Q/24,10,4,ice);
        tag(fmt(Q*f,1)+' C',722,y-24,174);
        label(ask?'I = ?':fmt(Q/t)+' A',722,y+27,volt,24);
      }
      note(sameQ?'نفس الشحنة خلال زمنين مختلفين':'نفس الفترة وكمّيتان مختلفتان من الشحنة');
      return;
    }
    // Travelling through a cutaway conductor, viewed nearly side-on.
    const y=194;
    oval(445,y+81,380,29,'#02060c50');
    barrel(62,y,758,152,cu,23);
    rect(85,y-59,704,118,13,shine(y,59,['#633423','#1d1c22','#16232b','#562518']),'#f2b26e',2);
    for(let k=0;k<3;k++) for(let i=0;i<15;i++){
      const x=104+46*i+16*(k%2),Y=y-37+37*k;
      disc(x,Y,13,shine(Y,14,['#d49367','#854838','#281b1b']));
      label('+',x,Y,'#efaf7b',14)
    }
    oval(440,y,24,78,ice+'18',ice+'55',2);
    for(let k=0;k<3;k++)for(let i=0;i<7;i++){
      const x=110+640*mod((i+.3*k)/7-rate*clock/25);
      const Y=y-38+38*k+10*sin(i*8+k*1.2+clock*3.2);
      pool(x,Y,22,ice+'7a');disc(x,Y,10,shine(Y,12,['#f4ffff','#7ac9ef','#156d96']),ice,1.2);
      line(x-4,Y,x+4,Y,'#12384b',2)
    }
    oval(440,y,24,78,null,ice,3,-PI/2,PI/2);
    oval(807,y,22,73,shine(y,73,cu),'#f7be78',2);
    for(let i=0;i<2;i++){
      const x=i?759:115;
      terminal(x,y-76,12);label(i?'−':'+',x,y-104,volt,27);
    }
    arrow(158,79,707,79,volt,5,16);label('التيار الاصطلاحي',440,46,volt,23);
    arrow(707,299,158,299,ice,5,16);mark('إلكترونات',440,299,ice);
    const q=elapsed*rate;
    tag(work?'W = '+fmt(q*4,1)+' J':'t = '+elapsed.toFixed(1)+' s',164,377,222,volt);
    tag('Q = '+q.toFixed(1)+' C',440,377,224);
    tag(ask?'?':work?'V = 4 V':'I = '+rate+' A',716,377,215,field);
    note(work?'نموذج عند فرق جهد ثابت بين طرفي الموصل':'مقطع القياس باللون الأزرق • حركة الإلكترونات تمثيلية');
  }
  function ohm(){
    if(!live&&(ex||/الميل|الحرارة|المحور|ميله|قراءة النقطتين/.test(txt))){
      const inv=/عكست المحورين/.test(txt);
      graph(104,373,x=>inv?x/12:12*x,inv?12:1,inv?1:12,inv?'V':'A',inv?'A':'V',inv?[3,9]:[.25,.75]);
      if(ask)line(104,373,104+232.5,373-267,violet,3);
      note(inv?'التيار على الرأسي • الجهد على الأفقي':'الجهد على الرأسي • التيار على الأفقي');
      return;
    }
    const onSwitch=!live&&/المفتاح/.test(txt);
    const src=live?(j===0?6:j===1?6+6*u:12):s.intro?6+6*cycle:6;
    const lift=(live?j===2:onSwitch)?move(.19,.25):0;
    const on=!lift,I=on?src/12:0,V=onSwitch?src-I*12:I*12;
    const left=onSwitch?85:454,right=onSwitch?223:751;
    lead([[334,372],[67,372],[67,243],[85,243]],I*1.6);
    lead([[223,243],[810,243],[810,372],[532,372]],I*1.6);
    cell(433,372,198,fmt(src,1)+' V');blade(85,243,lift,138);
    if(on)trail([[85,243],[223,243]],I*1.6);
    wire([[left,243],[left,101],[right,101],[right,243]],7,'#b97368');
    terminal(left,243);terminal(right,243);
    resistor(601,243,'12 Ω',0,154);
    const ratio=clamp((live&&!j?damp((p-.07)*4):1)*I);
    dial(335,243,84,ratio,'A',fmt(I,2)+' A');
    dial((left+right)/2,101,84,V/12,'V',fmt(V,1)+' V',volt);
    if(on)arrow(77,315,77,272,ice,3);
    mark(onSwitch?'جهد المفتاح':'جهد المقاومة',(left+right)/2+(onSwitch?197:-225),94,volt,21);
    knob(661,372,27,src/4-2);
    note(onSwitch?'طرفا الفولتميتر على جانبي المفتاح':'الأميتر في مسار التيار • الفولتميتر بين طرفي المقاومة');
  }
  function wires(){
    const radius=!live&&/نصف القطر/.test(txt);
    const cut=ask&&/قُسم|قطع/.test(txt);
    const L=s.reference?8-4*u:live?(j===0?5:j===1?5+5*u:10):ex?8:cut?5-2.5*u:radius?5:5+5*cycle;
    const A=s.reference?.4:live?(j===2?1+u:1):ex?.4:radius?(1+u)**2:1;
    for(let k=0;k<(ex?1:2);k++){
      const y=ex?228:134+200*k,l=k?(s.reference?8:5):L,a=k?(s.reference?.4:1):A;
      const r=20*sqrt(a),end=89+l*44,ratio=l/a/5;
      rule(89,end,y-63,fmt(l,1)+' m');
      barrel(89,y,end-89,2*r,cu);
      oval(end,y,r*.36,r,shine(y,r,cu),'#f7d494',1.4);
      for(let row=0;row<=2;row++)trail([[98,y+(row-1)*r*.58],[end-6,y+(row-1)*r*.58]],.95*5/l,ice,56,.25*row,2.9);
      path([[end+16,y],[577,y]],pale+'80',1.3);
      disc(615,y,r*1.5,grad(584,y-33,656,y+30,cu),'#ffe0a6',2);
      line(615,y,615+r*1.5,y,ice,2);
      if(radius)label(k?'r':fmt(sqrt(a),1)+'r',615,y+70,ice,18);
      label(fmt(a,2)+' mm²',240,y+62,volt,21);
      tag(ex?'ρₑ = 5×10⁻⁸ Ω·m':(ask?'R = ?':fmt(ratio,2)+' R₀'),774,y-20,188,volt);
      if(ex)label(/R =/.test(txt)?'R = 1 Ω':'A = 4×10⁻⁷ m²',770,y+34,ice,20);
      else if(!ask)label(fmt(1/ratio,2)+' I₀',775,y+29,ice,22);
    }
    note(ex?'مساحة المقطع بالمتر المربع قبل التعويض':'السلك السفلي مرجع المقارنة • نفس المادة والحرارة وفرق الجهد');
  }
  function network(){
    const combo=!live&&(ex||/المركبة|6 Ω|6Ω|2\+1|R₃|المقاومة 4Ω|فرع 6Ω/.test(txt));
    const four=!live&&/أربع مقاومات|توازيًا|تواليًا/.test(txt);
    const series=live?!j:!s.intro&&!combo&&(/توال|مقاومات ٢٥/.test(txt)&&!/التوازي|توازيًا/.test(txt)||!four&&!/فرع|الأقل|أصغر|التوازي/.test(txt)&&j===0);
    const V=combo?(ex||ask?16:24):four?16:45;
    const values=combo?[6,12]:four?[8,8,8,8]:ask&&series?[25,70,85]:[15,15,15];
    const n=values.length;
    const opened=combo&&ask&&p>.32;
    const I=opened?V/10:combo?V/8:V/(series?values.reduce((a,b)=>a+b):values[0]/n);
    if((live&&j===1||s.intro)&&p<.39){
      // A disconnected interval exposes the change from one path to three.
      const part=move(.08,.36);
      const y=392;
      cell(445,y,154,'45 V');
      wire([[368,y],[72,y],[72,208],[150,208]]);wire([[522,y],[817,y],[817,208],[796,208]]);
      for(let i=0;i<3;i++){
        const x=mix(211+271*i,489,part),Y=208+(i-1)*109*part;
        wire([[x-70,Y],[x+70,Y]],8);resistor(x,Y,'15 Ω',0,112);
      }
      mark('فصل المصدر لإعادة التوصيل',440,22,volt,21);
      note('ثلاث مقاومات منفصلة تُنقل إلى أفرع مستقلة');
      return;
    }
    const split=combo?299:177;
    const branch=(live&&j===2)?u:0;
    const rows=series?[208]:values.map((v,k)=>208+(k-(n-1)/2)*(n===4?83:109));
    const base=[[368,392],[72,392],[72,208],[split,208]];
    lead(base,1.6);lead([[774,208],[817,208],[817,392],[522,392]],1.6);
    cell(445,392,154,V+' V');
    if(combo){
      resistor(209,208,'4 Ω',0,103);
      if(!ask){
        wire([[133,208],[133,88],[286,88],[286,208]],6);
        dial(205,88,60,V/30,'V','');
        mark(V/2+' V',315,89,volt,18);
      }
    }
    if(series){
      lead([[split,208],[774,208]],1.6);
      values.forEach((R,k)=>resistor(211+(542/(n-1))*k,208,R+' Ω',0,112));
      arrow(294,269,654,269,ice,4);label('مسار واحد',475,301,ice);
    }else{
      for(let k=0;k<n;k++){
        const y=rows[k],i=(combo?V/2:V)/values[k];
        const broken=opened&&k===1;
        lead([[split,208],[split,y],[774,y],[774,208]],broken?0:combo?i*.86:1);
        if(broken)blade(339,y,move(.32,.4),52);
        resistor(489,y,'',0,126);
        mark(values[k]+' Ω',489,y, '#fff4bd',19);
        if(!broken)arrow(565,y-22,644,y-22,ice,3);
        if(!ask)mark(fmt(i,3)+' A',681,y,ice,19);
      }
      [split,774].forEach(x=>rows.concat(208).forEach(y=>terminal(x,y,9)));
    }
    if(live&&j===2||!combo){
      const x=mix(72,297,branch),y=mix(315,rows[0],branch)-50*sin(branch*PI);
      const moving=branch>0&&branch<1;
      dial(x,y,58,(branch===1?I/n:I)/10,'A','');
      if(!moving&&!ask)tag(fmt(branch===1?I/n:I,2)+' A',x+12,y-78,113);
    }else if(!ask)tag(fmt(I)+' A',116,307,127);
    note(combo?'مسار مشترك ثم فرعان بين نفس العقدتين':series?'التوالي • نتابع التيار نفسه خلال كل مقاومة':'التوازي • الفروع بين نفس العقدتين');
  }
  function battery(){
    const plot=ex||!live&&/الرأسي|الميل/.test(txt);
    if(plot){graph(94,376,x=>6-x,1.2,6,'A','V',[.4,.8]);note('جهد الطرفين أثناء التفريغ');return}
    const follow=!!s.reference;
    const first=live?j===0:/فتح/.test(txt),last=live&&j===2;
    const lift=first?move(.19,.24):live&&j===1?1-move(.15,.20):0;
    const R=follow?6.5:last?3.9-3*u:live||ask||first?3.9:3.9+2*cycle;
    const E=follow?6:2,internal=follow?1:.1;
    const I=lift?0:E/(R+internal),loss=I*internal;
    rect(222,265,447,149,20,'#c3975820','#d0a367',1.7);
    label('داخل العمود',445,389,volt,21);
    lead([[220,330],[86,330],[86,113],[158,113]],I);
    lead([[270,113],[804,113],[804,330],[670,330]],I);
    lead([[670,330],[220,330]],I);
    blade(158,113,lift,112);
    cell(343,330,152,E+' V');resistor(546,330,internal+' Ω',0,111);
    resistor(569,113,fmt(R)+' Ω',0,163);
    wire([[220,330],[170,330],[170,224],[716,224],[716,330],[670,330]],7,'#b37665');
    terminal(220,330,14);terminal(670,330,14);
    dial(443,211,84,(E-loss)/E,'V',ask?'?':fmt(E-loss,3)+' V',volt);
    tag(ask?'I = ?':'I = '+fmt(I,2)+' A',347,61,143);
    tag(ask?'?':fmt(loss,3)+' V',771,389,145,red);
    label('فقد داخلي',773,351,red,17);
    knob(717,80,27,-R*.55);
    note('الجهد بين الطرفين + الهبوط الداخلي = القوة الدافعة');
  }
  function kirchhoff(){
    const inv=!live&&/العكسية|1\.5 A|0\.5 A|14 V/.test(txt);
    const pair=!live&&/مصدرين في مسار|المكافئ|ساعد المصدران|معارضًا/.test(txt);
    if(pair){
      const flip=/ساعد|معارضًا/.test(txt)?move(.34,.6):0;
      const pts=[[280,354],[87,354],[87,132],[776,132],[776,354],[608,354]];
      lead(pts,flip===1?.4:flip?0:1.6);
      resistor(265,132,'4 Ω');resistor(542,132,'2 Ω');
      wire([[267,354],[628,354]]);cell(349,354,165,'10 V');cell(548,354,160,'6 V',flip*PI);
      tag(flip===1?'0.5 A':flip?'…':'2 A',440,226,135);
      note('مقاومة داخلية لكل مصدر 1 Ω • الفرعان 6 Ω و3 Ω استُبدلا بمكافئهما');
      return;
    }
    const [E1,E2,R1,R2,R3]=ex||s.reference?[9,3,3,3,6]:inv?[14,5.5,4,5,8]:[6,live&&j===2?2+4*u:2,2,3,5];
    const V=(E1/R1+E2/R2)/(1/R1+1/R2+1/R3);
    const currents=[(E1-V)/R1,(E2-V)/R2,V/R3];
    const swapped=live&&((j===1&&p>=.2)||j===2);
    const xs=[144,738,440];
    for(let k=0;k<3;k++){
      const x=xs[k],I=currents[k],flow=k===2?-I:I;
      const pts=[[440,394],[x,394],[x,74],[440,74]];
      lead(pts,flow*1.25);
      resistor(x,k===2?234:163,[R1,R2,R3][k]+' Ω',PI/2,89,29);
      if(k<2)cell(x,294,121,fmt(k?E2:E1,1)+' V',PI/2);
      const a=x-(k===1?-1:1)*(k===1?109:51);
      if(abs(flow)>.001)arrow(a,231+Math.sign(flow)*52,a,231-Math.sign(flow)*52,ice,4,14);
      const ref=(k===0&&swapped)?-1:1;
      const names=['I₁','I₂','I₃'];
      tag(names[k]+' = '+fmt(I*ref,3)+' A',x,33,200,k===0?volt:ice);
    }
    terminal(440,74,13);terminal(440,394,12);
    const ref=swapped?-1:1;
    arrow(253,241+46*ref,253,241-46*ref,volt,3,12);
    label('فرض ١',260,315,volt,18);
    if(!live&&/حلقة|المسار|المرور|الحلقتين/.test(txt)){
      const x=j===1||s.reference?590:319;
      oval(x,232,69,119,null,violet,1.7);
      const a=tau*sweep*(s.reference?-1:1);disc(x+69*cos(a),232+119*sin(a),7,violet);
    }
    note('السهم الذهبي فرض الفرع الأول • الأسهم الزرقاء للتيار الفعلي');
  }

  switch(s.key){
    case '1-charge':charge();break;
    case '1-ohm':ohm();break;
    case '1-wire':wires();break;
    case '1-connections':network();break;
    case '1-battery':battery();break;
    case '1-kirchhoff':kirchhoff();break;
    default:magnetic();
  }
  c.restore();


  function magnetic(){
    switch(s.key){
      case '2-straight':straight();break;
      case '2-circular':coil(false);break;
      case '2-solenoid':coil(true);break;
      case '2-force':force();break;
      case '2-parallel':parallel();break;
      case '2-torque':torque();break;
      case '2-galvanometer':galvanometer();break;
      case '2-ammeter':case '2-voltmeter':conversion(s.key==='2-ammeter');break;
      case '2-ohmmeter':ohmmeter();break;
    }
  }
  function compass(x,y,r,angle){
    disc(x+3,y+7,r,'#000813af');
    disc(x,y,r,grad(x-r,y-r,x+r,y+r,brass),'#110c05',2);
    disc(x,y,r*.89,shine(y,r,['#253e49','#11212e','#365365']),'#0b141c',2);
    for(let k=0;k<36;k++){
      let d=k*tau/36;line(x+cos(d)*r*.84,y+sin(d)*r*.84,x+cos(d)*r*(k%3?.78:.72),y+sin(d)*r*(k%3?.78:.72),k%3?pale:volt,k%3?1:2)
    }
    local(x,y,angle,()=>{
      for(let dir of [-1,1]){
        path([[0,r*.125],[dir*r*.72,0],[0,-r*.125]],null,0,dir===1?red:chalk);
        path([[0,r*.125],[dir*r*.72,0],[0,0]],null,0,'#1326375c');
      }
      terminal(0,0,r*.115,metal);
    });
    oval(x-r*.17,y-r*.36,r*.5,r*.29,'#ffffff12');
    label('N',x+cos(angle)*r*.97,y+sin(angle)*r*.97,'#ffb8a6',18);
  }
  function circles(x,y,out,radii,alpha=1){
    c.save();c.globalAlpha*=alpha;
    for(let [i,r] of radii.entries()){
      const start=clock*(out?-.35:.35)+i*.34;
      disc(x,y,r,null,field+'64',1.5);
      for(let k=0;k<4;k++){
        const a=start+tau*k/4;
        const X=x+r*cos(a),Y=y+r*sin(a),dx=sin(a)*(out?1:-1),dy=-cos(a)*(out?1:-1);
        arrow(X-dx*12,Y-dy*12,X+dx*5,Y+dy*5,field,2.1,10);
      }
    }
    c.restore();
  }
  function straight(){
    if(!live&&!ex&&/المساحة|مساحة|Wb|cm²|المساح|الفيض والمساحة/.test(txt)){
      const second=/12 cm|6\.0×/.test(txt),single=!/ضوعفت/.test(txt);
      const w=240*(single?1:1+u),x=437-w/2;
      const B=second?.5:.4,A=second?12:w/240*25;
      for(let k=0;k<2;k++){
        for(let i=0;i<15;i++){
          const X=107+i*47,top=k?227:66,bot=k?386:227;
          const pts=[[X,top],[X,bot]];
          path(pts,field+'a0');trail(pts,.54,field,94,0,3.4);
          if(k)arrow(X,bot-26,X,bot,field,2);
        }
        if(k===0)path([[x-46,265],[x+46,189],[x+w+46,189],[x+w-46,265]],volt,2.5,'#efb8494d');
      }
      mark('A = '+fmt(A,1)+' cm²',438,227,volt);
      tag('B = '+fmt(B)+' T',188,38,180,field);
      tag('Φₘ = '+fmt(B*A/10,3)+' mWb',651,38,260,volt);
      note('الخطوط عمودية على السطح • تُمثّل كثافة المجال بصريًا');
      return;
    }
    if(!live&&/أورستد|انحرافها|المجال المحيط/.test(txt)){
      const closed=p>.18&&p<.73;
      const a=damp((p-.18)*7)-damp((p-.73)*7);
      lead([[105,213],[775,213]],closed?1:0);
      if(closed)arrow(133,170,249,170,ice,4);
      compass(440,213,143,-a*.75);
      mark(closed?'يمر تيار':'الدائرة مفتوحة',714,290,volt);
      note('اتجاه الانحراف تمثيلي ويعتمد على المجال المحيط');
      return;
    }
    const flip=live?j===2:!ex&&/عكس|عُكس/.test(txt);
    const out=!(flip&&p>.20);
    const rise=flip?damp((p-.20)*4.9):0;
    const rad=s.intro?20-10*u:s.reference?4+4*u:live?(j===0?10:j===1?10+10*u:20):ex?4:ask?10:/مضاعفة|بالابتعاد/.test(txt)?10+10*u:10;
    const travel=!live&&!ask&&!ex&&!s.intro&&/تحركت|المماس|نقطة|البوصلة/.test(txt);
    const x=305,y=227,r=ex?126:s.reference?rad*22.5:rad*9;
    const ang=travel?-sweep*tau:0;
    circles(x,y,out,[54,90,135,180]);
    for(let k=0;k<195;k++){
      const a=k*2.39996,m=56+((k*71)%136);
      const X=x+cos(a)*m,Y=y+sin(a)*m;
      line(X-4*sin(a),Y+4*cos(a),X+4*sin(a),Y-4*cos(a),'#cedbc162',1.4);
    }
    disc(x,y,37,shine(y,37,cu),'#f4c081');sign(x,y,21,out,ice);
    for(let n=0;n<(ex?2:1);n++){
      const a=ang+n*PI;
      const X=x+r*cos(a),Y=y+r*sin(a);
      line(x+40*cos(a),y+40*sin(a),X,Y,volt,2.5);
      compass(X,Y,ex?48:51,a-PI/2+rise*PI+(!flip&&!j?.9*(1-damp(p*4.5)):0));
    }
    const I=s.reference?6+6*u:ex?6:10;
    tag('I = '+fmt(I,1)+' A',696,100,208);
    tag('d = '+fmt(rad,1)+' cm',696,177,208,volt);
    tag(ask?'B = ?':'B = '+fmt(20*I/rad,1)+' μT',696,254,208,field);
    sign(629,341,17,out);label(out?'نحوك':'للداخل',727,341,ice,22);
    note('الطرف الأحمر شمالي • المنظر عمودي على السلك');
  }
  function magnetBlock(x,y,w,h,north){
    const palette=north?['#80181f','#ee8775','#df5144','#a32220','#5c1512']:['#123963','#87d8fa','#2c88b7','#245876','#0f2136'];
    rect(x+4,y+7,w,h,9,'#09142189');
    rect(x,y,w,h,9,shine(y+h/2,h/2,palette),'#000f16',2);
    rect(x+w*.11,y+8,w*.78,h-16,6,'#00091625','#ffffff44',1);
    label(north?'N':'S',x+w*.5,y+h*.5,chalk,30);
  }
  function fieldLines(left,right,y,r,n=6,dir=1){
    for(let i=0;i<n;i++){
      const Y=y-r+2*r*i/(n-1);
      const pts=[[left,Y],[right,Y]];
      path(pts,field+'86',1.5);
      for(let k=0;k<4;k++){
        const m=(k+.46+mod(clock*.21)*.36)/4;
        const X=mix(left,right,m);
        arrow(X-dir*22,Y,X,Y,field,2.25,10);
      }
    }
  }
  function coil(long){
    const dataN=long?800:20;
    const rev=live?!long&&j===2:ex?!long:/عكس التيار|عكس$|مع عقارب/.test(txt)&&!/عكس عقارب/.test(txt);
    const flip=rev&&(ex||p>=.2);
    const fix=!live&&/بنفس النسبة|بنفس النّسبة/.test(txt);
    let N=ex?(long?600:40):long?800:live?j===0?20:j===1?20+round(20*u):40:20;
    let I=long?(live&&j===2?.7-.35*u:.7):1.4;
    let size=long?(live?j===0?20:j===1?20+20*u:40:20):11;
    if(ex){
      if(long){
        const ext=/0\.75|0\.45|امتد/.test(txt)?u:0;
        size=30+15*ext;I=.5+.25*ext;
      }else {size=8;I=.80}
    }else if(!live){
      if(long&&/يمد|مُدّ|تقل|بنفس النسبة|زودت/.test(txt)){size=20+20*u;if(fix)N=round(800*size/20)}
      if(!long&&/ثلاثة|طرديًا|زيادة اللفات/.test(txt)){N=20+round((ask?40:20)*u);if(ask)size=11+11*u}
      if(long&&/1200/.test(txt)){N=1200;size=60;I=.5}
    }
    const core=!live&&long&&!ex&&/قلب حديدي|الحديد المعطاة/.test(txt);
    if(core){size=20;I=.0125}
    const B=.04*PI*N*I/(long?size:2*size);
    const y=237,x=420;
    const front=!long&&!live&&(!/خارجها|المحور/.test(txt)||ex);
    if(front){
      const r=ask&&s.reference?82+61*u:143,dir=flip?1:-1;
      const X=322;
      for(let i=0;i<min(22,N);i++){
        const rr=r+i*1.6;
        disc(X,y,rr,null,grad(X-rr,y-rr,X+rr,y+rr,cu),1.38)
      }
      for(let n=0;n<8;n++){
        const angle=dir*clock*.48+n*PI/4;
        const R=r+16;
        const xx=X+R*cos(angle),yy=y+R*sin(angle);
        arrow(xx+dir*sin(angle)*27,yy-dir*cos(angle)*27,xx,yy,ice,4,13)
      }
      rule(X,X+r-4,y-47,'r',volt);
      sign(X,y,27,!flip,field);
      label(flip?'S':'N',X,y+67,flip?ice:red,32);
      mark('r = '+fmt(size,1)+' cm',670,91,volt);
      tag('N = '+N,670,171,218);
      tag('I = '+fmt(I)+' A',670,243,218);
      tag(ask?'B = ?':'B ≈ '+fmt(B*1000,2)+' μT',670,320,238,field);
      note(flip?'تيار مع عقارب الساعة • وجه جنوبي':'تيار عكس عقارب الساعة • وجه شمالي');return;
    }
    const cnt=long?round(32*N/dataN):N;
    const w=long?min(540,size*12.2):N*3.5;
    const left=x-w/2,right=x+w/2,r=long?86:122,h=long?27:66,dir=flip?-1:1;
    // The front half of each winding passes downwards for B toward the right.
    function winding(frontSide){
      const gradient=shine(y,r,frontSide?cu:['#732c1e','#95613c','#793e27','#331c19']);
      for(let i=0;i<cnt;i++){
        const center=left+w*(i+.25+(frontSide?0:.5))/cnt;
        const wirePts=[];
        for(let m=0;m<=20;m++){
          const a=(m/20+(frontSide?0:1))*PI;
          wirePts.push([center+h*sin(a)+w*(m/20-.5)/(2*cnt),y-r*cos(a)])
        }
        path(wirePts,'#130d0ccc',long?7:4.2);
        path(wirePts,gradient,long?5.6:3.2);
        if(frontSide&&i%max(4,round(cnt/4))===0){
          const a=mod(.5+dir*clock*.3+i*.01);
          const k=round(2+15*a);
          arrow(...wirePts[k-(dir===1?2:-2)],...wirePts[k],ice,3,10);
        }
      }
    }
    oval(x,y+r+35,w*.5+h+29,15,'#00080f65');
    winding(false);
    for(const sgn of [-1,1]){
      const a=left-75,b=right+85;
      for(let k=0;k<2;k++){
        const rise=r+6+k*18;
        c.beginPath(); c.moveTo(a,y+sgn*15);
        c.bezierCurveTo(a-110,y+sgn*rise*1.29,b+145,y+sgn*rise*1.29,b,y+sgn*15);
        ink(null,field+'79',1.9);
        arrow(x+dir*17,y+sgn*rise,x-dir*23,y+sgn*rise,field,2.6,11)
      }
    }
    if(core) {
      const z=move(.14,.58);
      const xx=left-250*(1-z);
      barrel(xx,y,w,85,metal,16);
      oval(xx,y,18,42,shine(y,42,black),'#9ab4c3',2);
      mark(z===1?'قلب حديدي':'إدخال القلب',439,93,volt,19);
    }
    const n=core?round(3+7*move(.14,.58)):long?max(3,round(1+8*B/3.5186)):round(1+8*B/.32);
    fieldLines(left-66,right+91,y,r*.53,n,dir);
    winding(true);
    line(left-71,y,right+90,y,field,3.5);
    trail([[left-71,y],[right+90,y]],dir*.85,field,65,0,3.7);
    arrow(x-62*dir,y,x+62*dir,y,field,4,17);
    mark(flip?'N':'S',left-105,y,flip?red:ice,26);
    mark(flip?'S':'N',right+124,y,flip?ice:red,26);
    if(long)rule(left,right,387,fmt(size,1)+' cm',volt);
    tag('N = '+N,162,43,188,volt);
    tag('I = '+fmt(I,core?4:2)+' A',437,43,211);
    tag(ask?'B = ?':core?(p>=.58?'B = 0.815 T':'μ = 0.0163 Wb/(A·m)'):'B ≈ '+fmt(B,3)+' mT',699,43,241,field);
    note(core?'النفاذية المعطاة لهذا القلب فقط • القراءة بعد اكتمال إدخال القلب':long?'حزم لفات تمثيلية • الأخضر للفيض والأزرق للتيار':'المجال عند المركز على محور الملف • الأزرق للتيار');
  }


  function force(){
    const plot=!live&&!ex&&/المنحنى|الزاويتان|محور الزاوية|التوازي/.test(txt);
    if(plot){
      graph(96,382,a=>6*sin(a*deg),180,6,'°','N',[30,90,150]);
      note('شدة التيار وطول السلك وكثافة الفيض ثابتة');return;
    }
    if(ex||s.reference){
      const ang=/0\.15|30°/.test(txt)&&!s.example?90-60*u:90;
      const x=378,y=230;
      for(let row=0;row<5;row++)for(let i=0;i<7;i++){
        const xx=105+i*89,yy=87+row*71;
        sign(xx,yy,14+flick*1.7,s.reference&&p>.20,field)
      }
      local(x,y,0,()=>{
        const h=139*sin(ang*deg)*(s.reference?1-.5*u:1);
        local(0,0,-PI/2,()=>{
          barrel(-h,0,h*2,21,cu);
          arrow(-h,-22,h,-22,ice,3);
          trail([[-h,0],[h,0]],.82,ice)
        });
        if(ang<90)sign(0,0,20,false,ice);
        const dir=s.reference&&p>.20?-1:1;
        arrow(-22*dir,0,dir*(-22-198*h/139),0,red,6,17);
      });
      tag('B = 0.50 T',746,108,180,field);
      tag('θ = '+fmt(ang,1)+'°',746,206,180,volt);
      tag(ask?'F = ?':'F = '+fmt(.30*sin(ang*deg),2)+' N',746,304,180,red);
      note(ask?'الجزء الفعّال من السلك يتناقص إلى النصف':ang===90?'المجال للداخل • التيار لأعلى • القوة لليسار':'إمالة السلك للداخل تقلّل طول مسقطه العمودي على المجال');
      return;
    }
    const rev=live?(j===2&&p>=.20):/عكس/.test(txt)&&p>.35;
    const both=rev&&!live&&/معًا|عكس الاتجاهين/.test(txt)&&p>.64;
    const geo=ask?90:live?(j===0?90:j===1?90-60*u:30):90-60*cycle;
    const dir=rev?-1:1;
    const angle=(rev!==both)?180-geo:geo;
    const F=6*sin(geo*deg);
    magnetBlock(45,93,103,279,!both);magnetBlock(735,93,103,279,both);
    fieldLines(148,735,233,123,7,both?-1:1);
    local(440,230,0,()=>{
      const a=-geo*deg;
      oval(0,0,84,84,null,volt,2.7,both?-PI:rev?0:a,both?a-PI:rev?PI+a:0);
      local(0,0,a,()=>{
        barrel(-153,0,306,27,cu);
        barrel(-168,0,23,33);barrel(145,0,23,33);
        trail([[-145,0],[145,0]],dir*1.1,ice,62);
        arrow(-122*dir,-29,122*dir,-29,ice,4,14);
      });
      arrow(0,0,both?-143:143,0,field,4,14);
      pool(0,0,41,red+'55');
      sign(0,0,18+F*1.6,rev!==both,red);
    });
    tag('θ = '+fmt(angle,1)+'°',195,43,167,volt);
    tag(ask?'F = ?':'F = '+fmt(F,2)+' N',676,43,173,red);
    mark('B',194,383,field);mark('I',663,383,ice);
    note(ask?'اتجاه القوة عمودي على اتجاهي التيار والمجال':rev!==both?'النقطة الحمراء • القوة نحوك':'التقاطع الأحمر • القوة إلى داخل الصفحة',red);
  }
  function parallel(){
    const flip=s.reference?p<.32:live?(j>0&&(j===2||p>.20)):ex||/متضاد|تنافر/.test(txt)||/عكس/.test(txt)&&p>.35;
    const d=s.reference?5+5*u:ex?5:live?(j===2?10+10*u:10):/تتناسب|المسافة|مضاعفة|البعد/.test(txt)?10+10*sweep:10;
    if(!live&&!ex&&/المنحنى|التناسب|ثابتًا/.test(txt)){
      const x=113,y=363;
      const pts=Array.from({length:166},(_,i)=>[x+i*3.5,y-276/(1+i/55)]);
      arrow(x,y,723,y,pale);arrow(x,y,x,54,pale);
      path(pts,field+'88',2.2);path(pts.slice(0,2+round(sweep*164)),field,4);
      const [a,b]=pts[round(sweep*165)];disc(a,b,7,volt);
      path([[x,b],[a,b],[a,y]],volt,2);
      label('F  (μN)',99,35);label('d  (cm)',755,378);
      for(let i=0;i<4;i++)label((i+1)*5,x+192.5*i,y+25,ice,19);
      mark(fmt(400/(1+sweep*3),1)+' μN',672,83,field);
      note('يبدأ محور المسافة عند خمسة سنتيمترات • طول مشترك وتياران ثابتان');return;
    }
    const I1=ex||s.reference?3:10,I2=ex||s.reference?5:10,L=ex||s.reference?.5:1,F=20*I1*I2*L/d;
    const space=s.reference?217*d/5:ex?268:217*d/10;
    const dir=flip?-1:1;
    const y=236;
    const cut=!live&&(ex||/مجال السلك|عند السلك|محور/.test(txt));
    const [x1,x2]=[439-space/2,439+space/2];
    for(let k=0;k<2;k++){
      const x=k?x2:x1,t=k?dir:1;
      if(cut){circles(x,y,t===1,[72,116,155],.64);disc(x,y,31,shine(y,31,cu));sign(x,y,21,t===1)}
      else {
        local(x,y,-PI/2,()=>{
          barrel(-146,0,292,32,cu);
          for(let a of [-1,1])barrel(a*151-15,0,30,47);
          trail([[-128,0],[127,0]],t*.94,ice,62);arrow(-92*t,0,87*t,0,ice,4,15)
        });
      }
      mark((k?I2:I1)+' A',x,38,ice);
      const signDir=k?-dir:dir;
      const length=s.reference?72*5/d:ex?88:72*F/200;
      arrow(x+signDir*31,y,x+signDir*(31+length),y,red,6,16);
    }
    rule(x1,x2,403,fmt(d,1)+' cm');
    tag(ask?'F = ?':'F = '+fmt(F,2)+' μN',439,156,172,red);
    note(cut?'منظر مقطعي للسلكين • السهمان الأحمران للقوتين المتبادلتين':flip?'تياران متضادان • تنافر':'تياران متفقان • تجاذب');
  }
  function torque(){
    const example=!live&&!ex&&/16 N|0\.020|العمود مع المجال|اشتقاقي/.test(txt);
    const torqueMax=ex||s.reference?.48:example?1.6:250;
    const a=s.reference?90*(1-sweep):!live&&!ex&&/تطابقهما/.test(txt)?90*sweep:live?(j===0?30:j===1?30+60*u:90*(1-move(.12,.75))):ex?60:example?30:/ينعدم|الاتزان|يصطف/.test(txt)?90*(1-sweep):/عندما يوازي|أقصى|أكبر/.test(txt)?90*sweep:10+80*cycle;
    const th=a*deg,T=torqueMax*sin(th),w=109,X=362,Y=239;
    const x=w*sin(th),y=w*cos(th);
    magnetBlock(28,108,68,251,true);magnetBlock(620,108,68,251,false);
    fieldLines(96,620,Y,104,7);
    local(X,Y,0,()=>{
      disc(0,0,151,'#02141d30','#dce3df25');
      for(let k=0;k<=18;k++){
        let d=-PI*k/36;line(...vector(d,149),...vector(d,k%3?143:138),pale,1);
      }
      if(a>0)oval(0,0,65,65,null,volt,2.5,-th,0);
      local(0,0,PI/2-th,()=>{
        for(let i=-2;i<=2;i++)barrel(-w,i*5,w*2,5,cu,1);
      });
      for(let d of [-1,1]){
        const xx=d*x,yy=d*y;
        c.save();c.setLineDash([5,6]);line(xx,-157,xx,160,red+'a0',1.5);c.restore();
        // Right/lower side carries current inwards; B to right gives downwards force.
        sign(xx,yy,15,d<0,ice);
        arrow(xx,yy+d*18,xx,yy+d*73,red,5,13);
      }
      if(x>1)rule(-x,x,166,null,volt);
      arrow(0,0,143*cos(th),-143*sin(th),violet,4.7,16);
      terminal(0,0,11,brass);
    });
    tag('θ = '+fmt(a,1)+'°',770,143,156,volt);
    tag(ask?'τ = ?':fmt(T,3)+' N·m',770,220,186,violet);
    label('ذراع الازدواج',766,303,pale,19);
    tag(fmt(sin(th),3)+' w',769,354,136,red);
    label('B',127,85,field,23);
    note('منظر على محور الدوران • البنفسجي عمود الملف • الأحمر للقوتين');
  }


  function galvanometer(){
    if(!live&&!ex&&/الميل|صفر المنتصف|حساسية أكبر/.test(txt)){
      const x=411,y=217;
      arrow(114,y,700,y,pale,2);arrow(x,394,x,42,pale,2);
      label('I  (μA)',762,y,ice);label('θ  (°)',485,44,volt);
      for(let i=-2;i<=2;i++){
        if(!i)continue;
        label(i*200,x+i*127,y+19,pale,17);label(i*30,x-31,y-i*77,pale,17)
      }
      const v=2*sweep-1;
      const X=x+254*v,Y=y-154*v;
      path([[157,371],[665,63]],field+'7a',2);path([[157,371],[X,Y]],field,3);
      path([[X,y],[X,Y],[x,Y]],volt);disc(X,Y,7,chalk);
      note('يزداد مقدار الانحراف على جانبي الصفر بنفس الحساسية');return;
    }
    const rev=live?j===2:/عكس|المعاكس/.test(txt)&&!/قطع/.test(txt);
    const cut=!live&&!ex&&/قطع|يعود/.test(txt);
    const amp=live?(j?400:200):ex?(/30\/|200 μ/.test(txt)?200:80):200;
    const from=live&&j===1?200:rev||cut?amp:0;
    const towards=cut?0:rev?-amp:amp;
    const phase=rev?.20:cut?.32:.07;
    const side=!live&&!ex&&/الجانب/.test(txt);
    const steady=side?200*move(.03,.26)+200*move(.46,.76):rev||cut?(p<phase?from:towards):mix(from,towards,move(.07,.32));
    const needle=clamp(damp((p-phase)*3.5));
    const theta=(side?steady:mix(from,towards,needle))*.15;
    const a=theta*deg,x=244,y=225;
    local(x,y,0,()=>{
      disc(0,0,184,grad(-173,-173,173,173,black),'#46555c',2);
      for(let d of [-1,1]){
        local(0,0,d<0?PI:0,()=>{
          const mat=d<0?['#7c1e18','#f66c52','#ae3225']:['#123858','#52a8dc','#0d4a6e'];
          c.beginPath();c.arc(0,0,150,-1.27,1.27);c.arc(0,0,107,1.27,-1.27,true);c.closePath();ink(shine(0,130,mat),'#e4e9eb70',1.2);
          for(let n=-4;n<=4;n++){
            let angle=n*.264;
            const ri=d>0?70:106,rf=d>0?106:70;
            arrow(...vector(angle,ri),...vector(angle,rf),field,2,9)
          }
        });
        label(d<0?'N':'S',d*128,0,chalk,23);
      }
      disc(0,0,66,grad(-45,-30,65,65,metal),'#091219',3);
      disc(0,0,53,'#263440ae','#daeaf788',2);
      local(0,0,a,()=>{
        for(let k=-2;k<3;k++)barrel(-85,k*4,170,4,cu,1);
        for(let d of [-1,1]){
          if(steady)sign(86*d,0,14,(steady>0)!==(d>0),ice);
          else disc(86*d,0,13,shine(0,13,cu));
        }
        line(0,0,0,-165,'#061220',8);arrow(0,0,0,-165,volt,4,16);
      });
      let spring=[];
      for(let i=0;i<=90;i++){
        const ang=i/90*(4*tau+a)-a,rad=7+i/90*33;
        spring.push(vector(ang,rad))
      }
      path(spring,'#352416',4);path(spring,'#efbf7a',2.15);
      terminal(0,0,9);
    });
    if(side){
      local(636,216,0,()=>{
        const w=94*cos(a);
        magnetBlock(-167,-95,55,190,true);magnetBlock(111,-95,55,190,false);
        local(0,0,PI/2,()=>barrel(-104,0,208,143,metal));
        for(let k=0;k<6;k++)rect(-w-k,-115-k,2*(w+k),230+2*k,6,null,shine(0,121,cu),2);
        line(0,-151,0,153,pale,5);
        for(let d of [-1,1])for(let k=0;k<4;k++)oval(0,d*(126+k*6),23,5,null,volt,2);
        label('من الجانب',0,-175,pale);
        mark(fmt(theta,1)+'°',0,0,volt);
      });
    } else dial(640,220,166,(theta/60+1)/2,'°',fmt(theta,1)+'°',volt,true,false,60);
    tag(ask?'I = ?':'I = '+fmt(steady,1)+' μA',637,416,240,ice);
    label('مقطع علوي • القلب ثابت',245,425,pale,20);
  }
  function windings(x,y,w,h,progress=1){
    for(let k=0;k<9;k++){
      rect(x-w/2+k*2,y-h/2+k*2,w-k*4,h-k*4,12, k===0?'#081722':null,shine(y,h/2,cu),1.8)
    }
    const l=x-w*.5,r=x+w*.5,t=y-h*.5,b=y+h*.5;
    trail([[l,y],[l,t+6],[r,t+6],[r,b-6],[l,b-6],[l,y]],progress,ice,54);
    label('Rɡ',x,y,chalk,20);
  }
  function conversion(amp){
    const external=!live&&!ex&&/الخارجي|القياس المستمر|القطبية|الحمل|العنصر المراد|دائرة القياس|بعد إدخال|يوصل على التوالي في/.test(txt);
    const maxMain=s.reference?(amp?4:20):ex?(amp?2:10):(amp?10:50),maxCoil=ex||s.reference?(amp?2:.5):(amp?5:1);
    const Rg=ex||s.reference?(amp?4:20):(amp?2:.1);
    const fs=maxCoil/1000;
    const R=amp?fs*Rg/(maxMain-fs):maxMain/fs-Rg;
    const finalEx=ex&&(amp?/ينخفضان|عند نصف/.test(txt):/4\/20000/.test(txt));
    const ratio=ask||s.intro||/Rg=|R_g=/.test(txt)?move(.05,.45):live?(j===0?move(.08,.37):j===1?1-.5*u:.5):finalEx?1-(amp?.5:.6)*u:ex?move(.08,.4):.5+.5*cycle;
    const main=maxMain*ratio,coil=maxCoil*ratio,unit=amp?'A':'V';
    if(external){
      const pts=[[350,373],[110,373],[110,202],[763,202],[763,373],[522,373]];
      lead(pts,ratio*1.4);
      if(amp){
        dial(315,202,110,ratio,unit,fmt(main)+' A',ice,false,false,maxMain);
        resistor(596,202,'الحمل',0,155);
        arrow(111,319,111,248,ice,4);
      }else{
        resistor(437,202,'',0,150);
        lead([[215,202],[215,125],[657,125],[657,202]],.29,volt,7);
        for(let d of [-1,1]){
          terminal(436+d*221,202);label(d<0?'+':'−',436+155*d,77,volt,25)
        }
        dial(436,125,107,ratio,unit,fmt(main)+' V',volt,false,false,maxMain);
        arrow(113,320,113,244,ice,4);
      }
      cell(436,373,172,'');
      note(amp?'مسار واحد للأميتر والحمل':'طرفا الفولتميتر على طرفي الحمل');return;
    }
    const special=live&&j===2;
    const zoom=special?u:!live&&/الملف|المضاعف|مجزئ/.test(txt)?cycle*.64:0;
    const read=fmt(main,2)+' '+unit;
    const dx=224-75*zoom,dy=219;
    dial(dx,dy,159-60*zoom,ratio,unit,read,amp?ice:volt,false,false,maxMain);
    tag('Iɡ = '+fmt(coil,3)+' mA',dx,410,242,ice);
    local(609-44*zoom,221,0,()=>{
      rect(-212,-169,424,338,24,grad(-182,-152,201,162,['#3b505f','#162531','#0b1621']),'#526775',2);
      for(let i of [-1,1])for(let k of [-1,1])terminal(i*191,k*147,6,metal);
      if(amp){
        lead([[-164,0],[-131,0],[-131,-65],[131,-65],[131,0],[164,0]],ratio*.47,ice);
        lead([[-131,0],[-131,64],[131,64],[131,0]],ratio*1.65,volt,13);
        windings(0,-65,97,60,ratio*.47);
        label(fmt(Rg)+' Ω',0,-124,pale,18);
        barrel(-70,64,140,22,metal);terminal(-67,64,12);terminal(67,64,12);
        trail([[-60,64],[60,64]],ratio*1.65,volt,46);
        label(ask?'Rₛ = ?':'Rₛ ≈ '+fmt(R,7)+' Ω',0,119,volt,20);
        for(let d of [-1,1])terminal(d*131,0,11);
      }else{
        lead([[-171,0],[171,0]],ratio*.86);
        windings(-75,0,95,65,ratio*.86);resistor(71,0,'',0,106);
        label(fmt(Rg)+' Ω',-79,-65,ice,20);
        label('Rₘ',75,-65,volt,20);
        label(ask?'Rₘ = ?':'Rₘ = '+fmt(R,1)+' Ω',0,77,volt,21);
        arrow(-116,-111,113,-111,ice,3,11)
      }
      for(let d of [-1,1]){
        terminal(d*164,0,15);label(d<0?'+':'−',d*164,-40,volt,22)
      }
    },1+.18*zoom);
    note(amp?'المجزئ في مسار موازٍ للملف':'التيار نفسه يمر في الملف والمضاعف');
  }
  function ohmmeter(){
    if(!live&&/الرقمي|الوظيفة|شاشة|متعدد|نفس الرقم|اختيار وظيفة|2\.00/.test(txt)){
      const selected=min(2,Math.floor(3*p)),unit=['V','A','Ω'][selected];
      dial(228,221,155,.5*move(.08,.36),'A',fmt(2*move(.08,.36))+' A',ice,false,false,4);
      rect(476,48,314,347,26,grad(490,65,783,366,black),'#deb561',7);
      rect(504,81,259,94,9,shine(126,60,['#6a8269','#d0d3b0','#aeb594']),'#0a1116',5);
      label('2.00 '+unit,633,127,'#242f29',47);
      for(let i=0;i<3;i++)label(['V','A','Ω'][i],631+87*sin((i-1)*.93),304-91*cos((i-1)*.93),i===selected?volt:pale,22);
      knob(631,301,52,(selected-1)*.93);
      note('وحدة القراءة تتبع وظيفة جهاز القياس المختارة');return;
    }
    const weak=!live&&/1\.4|ضعف|غيّر جهد/.test(txt);
    const E=weak?1.5-.1*u:1.5;
    const varying=!live&&!ask&&!ex&&/تلامس|لتصفير|ضعف البطارية|يتحقق ذلك/.test(txt)&&!/Rx\s*=\s*3750/.test(txt);
    const open=!live&&!ex&&/المفتوح|فُصل/.test(txt);
    const exRx=ex&&/1250|300 μ/.test(txt);
    const before=live&&!j;
    const adj=live?(j===0?1750:j===1?1750-1250*u:500):weak?500-250*u:500;
    const shorted=varying||(ex&&!exRx);
    const touch=live?(j===0?move(.09,.34):j===1?1:1-move(.08,.22)):shorted?u:0;
    const plug=live?(j===2?move(.24,.34):0):shorted?0:move(.08,.31)*(open?1-move(.52,.72):1);
    const rx=live?3750:exRx?1250:ex?0:/7500/.test(txt)?7500:/11250/.test(txt)?11250:3750;
    const connected=touch===1||plug===1;
    const I=connected?E*1e6/(3250+adj+(plug===1?rx:0)):0;
    const drift=live&&j===2&&p<.34?1-move(.08,.29):live&&j===1?I/400:0;
    const shown=drift||I/400*move(live?.34:shorted?.40:.31,live?.52:.54);
    dial(241,221,188,shown,'Ω',ask?'?':fmt(I,1)+' μA',ice,false,true);
    // Brass probe tips meet first; a connected sample then bridges them.
    local(642,245,0,()=>{
      tag('Vʙ = '+fmt(E)+' V',0,-191,169,volt);
      cell(0,-133,145,'');
      const d=91*(1-touch);
      for(let k of [-1,1]){
        const x=k*d;
        const pts=[[k*65,-133],[k*163,-133],[k*163,91],[k*(d+50),91],[x,91]];
        if(I)lead(pts,k<0?1:-1,ice,7);else wire(pts,7,k<0?'#e36456':'#627c8c');
        local(x,91,k<0?PI:0,()=>{
          barrel(0,0,43,8,brass,3);
          barrel(41,0,42,22,k<0?['#781e20','#fa876b','#6c1612']:black,5);
        });
      }
      if(plug>0){
        const y=130-39*plug;
        wire([[-91,y],[91,y]],6);resistor(0,y,'',0,122);
        label(fmt(rx)+' Ω',0,162,volt,20);
      }else label(connected?'تلامس الطرفين':'طرفان منفصلان',0,157,volt,19);
      if(!live&&/الثابتة|الملف|\b250 Ω/.test(txt)){
        local(-163,-23,PI/2,()=>windings(0,0,101,45,I?.7:0));
        resistor(163,-16,'',PI/2,89,26);
        label('250 Ω',-101,-88,pale,17);label('3000 Ω',98,-88,pale,17);
      }
      knob(-73,-15,37,(adj-500)*.0018-.8);
      label('مقاومة الضبط',60,-40,pale,18);
      label(fmt(adj,1)+' Ω',63,-1,volt,23);
    });
    note(before?'اضبط المؤشر عند صفر الأوم بعد تلامس الطرفين':'التدريج الخارجي بالأوم • تيار الملف أسفل التدريج');
  }
}
