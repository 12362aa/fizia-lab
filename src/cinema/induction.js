import {detail as motor} from './inductionDetail.js';
import {detail as phase} from './phaseDetail.js';
// Cinematic cuts for chapters 3 and 4. Coordinates and progress refer to the
// local stage only. Hardware, moving parts and optical sections are drawn here.
// Source conventions: specs/chapter3.md and specs/chapter4.md.
const PI=Math.PI, D=PI*2, {cos,sin,abs,sqrt}=Math;
const sat=v=>Math.max(0,Math.min(1,v));
function ramp(t,a=0,b=1){const r=sat((t-a)/(b-a));return r*r*(3-2*r)}
const unit=(n,d=2)=>String(+n.toFixed(d));
const cop=['#462415','#c56432','#fff1bc','#ec8746','#953520','#522319','#ae613c'];
const alu=['#263642','#627989','#f1fbff','#93a5b1','#415562','#152533','#5a7487'];
const blue=['#10235c','#377cc0','#9fd3f3','#3283bb','#164681','#152d57'];
const red=['#651523','#cd4141','#ffaf90','#ea5340','#ac1924','#4e0f1d'];
const sea='#67efe2',sky='#82ccff',sun='#ffce77',peach='#ff926a',white='#eefaff',mute='#accecf',base='#071723';
function stage(c){
  const at=(a,b,x,y,stops)=>{
    const g=c.createLinearGradient(a,b,x,y);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
    return g;
  };
  const shine=(y,h,pal=alu)=>at(0,y,0,y+h,pal);
  function paint(f,k,w=1){
    if(f){c.fillStyle=f;c.fill()}
    if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
  }
  function rect(x,y,w,h,r,f,k,d){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,k,d)}
  function oval(x,y,r,h,f,k,d){c.beginPath();c.ellipse(x,y,r,h,0,0,D);paint(f,k,d)}
  function ring(x,y,r,a,b,k,d){
    c.beginPath();c.arc(x,y,r,a,b,b<a);paint(null,k,d)
  }
  function stroke(p,k,d=2,f){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    if(f)c.closePath();
    paint(f,k,d)
  }
  function curve(p,k,d=2){c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));paint(null,k,d)}
  function save(x,y,z,a,run){c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);run();c.restore()}
  function alpha(a,run){c.save();c.globalAlpha*=sat(a);run();c.restore()}
  function text(x,y,s,k=white,size=20,m=400){
    c.fillStyle=k;c.textBaseline='middle';c.textAlign='center';
    c.direction=/[\u0600-\u06ff]/.test(s)?'rtl':'ltr';
    c.font='bold '+size+'px "Segoe UI",Tahoma,Arial,sans-serif';c.fillText(s,x,y,m)
  }
  function glow(x,y,r,k,a=.5){
    if(a<.001)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,k);g.addColorStop(.35,k+'66');g.addColorStop(1,k+'00');
    alpha(a,()=>rect(x-r,y-r,r*2,r*2,0,g))
  }
  function arrow(x,y,u,v,k=sea,w=3){
    const len=Math.hypot(u-x,v-y);if(len<1)return;
    save(x,y,1,Math.atan2(v-y,u-x),()=>{
      const t=Math.min(len*.6,w*3.6);
      stroke([0,0,len-t*.7,0],k,w);
      stroke([len-t,t*.51,len,0,len-t,-t*.51],null,0,k)
    })
  }
  function screw(x,y,r=7){
    oval(x,y+2,r+1,r+1,'#08121a');oval(x,y,r,r,shine(y-r,2*r),'#8d9da5');
    stroke([x-r*.48,y+r*.4,x+r*.48,y-r*.4],base,2)
  }
  function pin(x,y,k=peach){
    oval(x,y,12,12,'#122532',k,1.3);screw(x,y,8)
  }
  function tag(x,y,label,k=sea,w=175){
    rect(x-w/2,y-19,w,38,9,'#071420e8',k+'6b',1.5);text(x,y,label,k,20,w-14)
  }
  function bar(x,y,w,h,pal=alu){
    rect(x,y,w,h,Math.min(w*.1,h*.25),shine(y,h,pal),'#0d151b',1)
  }
  function wire(points,k='#42678c',d=8){
    const fn=points.length===8?curve:stroke;
    fn(points,'#030c16',d+3);fn(points,k,d);
    c.save();c.translate(0,-d*.2);fn(points,'#e6fcff55',d*.23);c.restore()
  }
  function toggle(x,y,t){
    rect(x-19,y-9,118,33,8,shine(y-9,33,['#50677b','#354253','#181e26']));
    bar(x+67,y-9,24,15,cop);
    save(x,y,1,-.59*(1-t),()=>{
      bar(0,-7,86,14,cop);bar(67,-13,33,17,['#3c4958','#758497','#1b2333','#121923'])
    });
    pin(x,y);screw(x+81,y)
  }
  function bulb(x,y,a){
    glow(x,y,85,'#ff883e',a);
    oval(x,y,35,53,at(x-35,0,x+35,0,['#daebff74','#b1d8ff16','#7bbaff06','#96bdf955']),'#9cc5dd',1.7);
    curve([x-23,y+3,x-26,y-25,x-12,y-45,x-4,y-43],'#e3fbffad',4);
    bar(x-24,y+42,48,24);for(let j=0;j<3;j++)bar(x-23,y+43+6*j,46,5);
    for(let j of [-1,1]){
      stroke([x+j*10,y+44,x+j*10,y-19],'#917460',5);
      glow(x+j*10,y,30,'#ff721a',a);
      alpha(a,()=>stroke([x+j*10,y+13,x+j*10,y-20],'#fff7a3',6))
    }
  }
  function instrument(x,y,v,label,thermal=false){
    // Centre-zero galvanometer, or an I² hot-wire scale.
    const fill=shine(y-158,200,['#718596','#253840','#10212e','#364d5b','#11161b']);
    rect(x-150,y-155,300,204,26,fill,'#9fb2b777',2);
    rect(x-137,y-142,274,171,19,shine(y-142,171,['#aaac93','#f9f6da','#d9d6b8','#b4b397']),'#17262f',4);
    const start=-.91,end=.91;
    ring(x,y,121,start-PI/2,end-PI/2,'#383838',2);
    for(let j=0;j<=(thermal?16:24);j++){
      const a=start+(end-start)*(thermal?(j/16)**2:j/24);
      const mark=thermal?j%4===0:j%6===0;
      const r=mark?104:112;
      stroke([x+sin(a)*r,y-cos(a)*r,x+sin(a)*121,y-cos(a)*121],'#1d292a',mark?3:1);
      if(mark)text(x+sin(a)*(thermal&&j===0?66:87),y-cos(a)*(thermal&&j===0?66:87),thermal?j/2:['−','','0','','+'][j/6],'#223439',18)
    }
    text(x,y-42,label,'#36484a',22,140);
    save(x,y,1,thermal?start+(end-start)*sat(v/8)**2:.91*v,()=>{
      stroke([-3,11,0,-126,3,11],'#65131e',1,'#e43325')
    });
    screw(x,y,13);
    stroke([x-125,y-135,x+45,y-135,x-98,y+16,x-125,y+16],null,0,'#ffffff1c');
    for(const a of [-1,1])pin(x+a*113,y+31,a>0?peach:sky)
  }
  function coil(x,y,w,r,n,back=false){
    const gap=w/(n-1),rad=r*.36,d=Math.min(gap*.97,r*.28);
    const grd=shine(y-r-d*.5,2*r+d,back?cop.map(col=>col+'99'):cop);
    for(let i=n-1;i>=0;i--){
      c.beginPath();c.ellipse(x+i*gap,y,rad,r,0,back?-PI*.5:PI*.5,back?PI*.5:PI*1.5);
      paint(null,'#35190f',d+1.5);paint(null,grd,d)
    }
  }
  function solenoid(x,y,w,r,n=12){
    coil(x,y,w,r,n,true);bar(x-10,y-r*.76,w+20,r*1.52);coil(x,y,w,r,n)
  }
  function flux(x,y,w,r,v,offset,flow=true){
    if(abs(v)<.002)return;
    let dir=Math.sign(v);
    alpha(.15+.8*abs(v),()=>{
      for(let i of [-1,1])for(let j=0;j<3;j++){
        const d=r*(1.36+.37*j),a=x-32-j*21,b=x+w+32+j*21;
        const k=j===1?sea:sea+'7d';
        curve([a,y,a,y+i*d*1.31,b,y+i*d*1.31,b,y],k,1.8);
        const t=flow?.5+.28*sin(offset*D):.5;
        const X=a+(3*t*t-2*t**3)*(b-a),Y=y+i*d*3.93*t*(1-t);
        const slope=i*d*3.93*(1-2*t)/(6*t*(1-t)*(b-a));
        arrow(X+8*dir,Y+8*dir*slope,X-8*dir,Y-8*dir*slope,k,3.2);
      }
    })
  }
  function field(x,y,w,r,n,v,t){
    flux(x,y,w,r,v,t,false);solenoid(x,y,w,r,n);
    if(abs(v)>.01)alpha(abs(v),()=>{
      glow(x+w/2,y,r*1.18,sea,.3);
      arrow(x+w/2-Math.sign(v)*w*.37,y,x+w/2+Math.sign(v)*w*.37,y,sea,5)
    })
  }
  function plate(x,y,w,h){
    rect(x,y,w,h,16,shine(y,h,['#718396','#314352','#192938','#0e1b28']),'#7997af',1);
    rect(x+11,y+12,w-22,h-25,9,'#031421','#06111b',3);
    for(let i of [x+10,x+w-10])for(let j of [y+10,y+h-10])screw(i,j,4)
  }
  function dot(x,y,k,r=5){
    glow(x,y,r*3,k,.7);oval(x,y,r,r,k,white,1.5)
  }
  function trace(x,y,w,h,fn,k,t=1,am=1){
    const pts=[];for(let j=0;j<=96;j++){
      const q=t*j/96;pts.push(x+w*q,y-h*fn(q))
    }
    alpha(am,()=>stroke(pts,k,3));return pts.slice(-2)
  }
  function scope(x,y,w,h,plots,t){
    plate(x,y,w,h);x+=25;w-=50;y+=h/2;h=(h-60)/2;
    for(let i=0;i<9;i++)stroke([x+i*w/8,y-h-5,x+i*w/8,y+h+5],'#91b6be30',1);
    for(let j=-2;j<=2;j++)stroke([x,y+h*j/2,x+w,y+h*j/2],j?'#91b6be30':'#bbecf690',j?1:1.6);
    for(let [fn,k] of plots){
      trace(x,y,w,h,fn,k,1,.35);let pos=trace(x,y,w,h,fn,k,t);
      dot(...pos,k)
    }
  }
  return {at,shine,rect,oval,ring,stroke,curve,save,alpha,text,glow,arrow,screw,pin,tag,bar,wire,toggle,bulb,instrument,coil,solenoid,flux,field,plate,dot,trace,scope};
}

function barMagnet(g,x,y,north){
  const {rect,oval,shine,text}=g;
  const l=north?blue:red,r=north?red:blue;
  rect(x-179,y-33,91,66,[7,0,0,7],shine(y-33,66,l));
  rect(x-89,y-33,89,66,0,shine(y-33,66,r));
  oval(x,y,11,33,shine(y-33,66,r),'#ffc8a55c',1.5);
  rect(x-175,y-23,169,5,2,'#ffffff50');
  text(x-140,y+4,north?'S':'N',white,32);text(x-40,y+4,north?'N':'S',white,32)
}
function faraday(g,s,p,k){
  if(!s.live&&s.key==='3-lenz'&&/فلمنج اليمنى|السبابة|الوسطى|الإبهام|من الحركة والمجال/.test(s.text))return handRule(g,p);
  if(!s.live&&s.key==='3-lenz'&&/اقتراب|تقريب/.test(s.text)&&/ابتعاد|إبعاد/.test(s.text)){
    const pole=/القطب الجنوبي|للقطب الجنوبي/.test(s.text)?'القطب الجنوبي':'القطب الشمالي';
    return faraday(g,{...s,text:p<.5?pole+' يقترب':pole+' عند سحب المغناطيس'},(p*2)%1,k)
  }
  if(!s.live&&(s.key==='3-faraday'&&(/ثابت|سكون|ساكن|ثبات|استقرار|انخفاض|تغير الفيض|الفيض لكل|متوسط|وتغيّر|معدل|\[\[ΔΦ/.test(s.text)||k===2)||s.key==='3-lenz'&&/عند السكون/.test(s.text)))return changingFlux(g,s,p);
  const {text,arrow,alpha,save,coil,oval,stroke,ring,bar,wire,tag,dot,glow,toggle,instrument}=g;
  const lenz=s.key==='3-lenz',live=s.live,open=!lenz&&(live?k===2:/مفتوح|الفتح/.test(s.text));
  const south=lenz&&(live?k===2:/الجنوبي|جنوبًا/.test(s.text)&&!/وجه الملف جنوبي/.test(s.text));
  const recede=lenz&&(live?k>0:/ابتعاد|يبتعد|إبعاد|البعد|سحب|نقص الفيض/.test(s.text));
  const travel=sat((p-.14)/.69),x=204+174*(recede?1-travel:travel),y=213;
  const moving=travel>0&&travel<1,sign=(recede?-1:1)*(south?-1:1);
  const pulse=ramp(p,.14,.23)*(1-ramp(p,.83,.9));
  const current=open?0:sign*pulse,face=open||!moving?0:sign;
  const cut=!live&&(lenz||k===1);
  const n=!lenz&&live&&k>0?20:10;
  const factor=lenz?.83:n===20?.9:.45;
  const bx=cut?357:416,w=cut?130:134,r=cut?94:81;
  const startX=cut?x*.62+70:x-8;
  if(!cut){
    wire([bx+w-4,y+63,630,376,632,136,594,198],'#486187');
    wire([bx,y+72,bx,402,571,377],'#9d432b');
    wire([652,377,779,369,847,250,820,198],'#9d432b');
    toggle(571,377,open?1-ramp(p,.07,.12):1);
    instrument(707,167,current*factor,'G');
    tag(728,272,live&&!lenz?'متوسط الشوط   \u2066'+(open?0:n===20?10:5)+' mA\u2069':open?'دائرة مفتوحة':moving?'تيار مستحث':'لا يمر تيار',sun,230)
  }else{
    const cx=685,cy=196;
    text(cx,43,'من جهة المغناطيس',mute,21);
    oval(cx,cy,127,127,'#081a2a','#6a96a6',2);
    for(let j=0;j<5;j++)ring(cx,cy,90+j*6,0,D,j%2?'#9b5032':'#ffb068',5);
    if(face){
      const theta=-p*D*sign*2.6;
      glow(cx,cy,86,face>0?peach:sky,.5);
      for(let i=0;i<3;i++){
        const a=theta+i*D/3;
        dot(cx+104*cos(a),cy+104*sin(a),sun,6);
        arrow(cx+102*cos(a),cy+102*sin(a),cx+102*cos(a-.18*sign),cy+102*sin(a-.18*sign),sun,4)
      }
      text(cx,cy,face>0?'N':'S',face>0?peach:sky,51)
    }else text(cx,cy,'I = 0',white,24);
    tag(cx,369,!face?'لا يمر تيار':face>0?'عكس عقارب الساعة':'مع عقارب الساعة',sun,237)
  }
  bar(bx-29,y+r+31,w+64,28);coil(bx,y,w,r,n,true);
  for(let i=-2;i<=2;i++){
    const a=startX+4,b=bx+w+10,h=y+i*11;
    const par=[a,h,a+50,h+i*15,b-45,h+i*12,b,h+i*7];
    g.curve(par,sea+'83',1.7);
    arrow(b-28,h+i*9,b-(south?48:8),h+i*8,sea,2.7)
  }
  barMagnet(g,startX,y,!south);
  coil(bx,y,w,r,n);
  if(face){
    glow(bx-32,y,r,face>0?peach:sky,.45);
    text(bx-31,y-57,face>0?'N':'S',white,26)
  }
  alpha(pulse,()=>{
    arrow(startX-90,y-65,startX-90+(recede?-90:90),y-65,white,4);
    text(startX-89,y-94,recede?'ابتعاد':'اقتراب',white);
    if(lenz){
      arrow(startX-85,y+68,startX-85+(recede?85:-85),y+68,sun,4);
      text(startX-85,y+99,recede?'تجاذب':'تنافر',sun)
    }
  });
  if(!cut)text(bx+w/2-13,67,lenz?'وجه الملف':live?n===10?'١٠٠ لفة':'٢٠٠ لفة':'الملف',sun,21);
  const msg=!moving?'ثبات الفيض':open?'قوة دافعة بلا تيار':recede?'نقص مقدار الفيض':'زيادة مقدار الفيض';
  tag(299,433,msg,sea,280);
  if(!live&&!cut){
    // Flux strip grows as the magnet advances. The dial still follows the change.
    const u=travel*110;
    stroke([38,376,148,376],base,13);stroke([38,376,38+u,376],sea,8);
    text(93,345,'الفيض',sea,18)
  }
}
function induction(g,s,p,k){
  if(!s.live&&s.key==='3-mutual'&&/ترابط|المسافة|هندستهما/.test(s.text))return mutualFlux(g,p);
  if(!s.live&&s.key==='3-self'&&/لفًا مزدوجًا|المزدوج|طريقة اللف/.test(s.text))return bifilar(g,p);
  if(!s.live&&s.key==='3-self'&&/الفلورسنت|بدء الإضاءة/.test(s.text))return fluor(g,p);
  if(!s.live&&s.key==='3-mutual'&&/المحول تطبيق/.test(s.text))return transformer(g,s,p,k);
  if(!s.live&&s.key==='3-mutual'&&/ريوستا|تغيير مقاومة|تغير مقاومة/.test(s.text))return rheostat(g,p);
  if(!s.live&&s.key==='3-self'&&/تركيب|هندسة|اللف|المستقيم|مستقيم|هوائي|حديد|مقطع/.test(s.text))return straightWinding(g,s,p);
  const {field,wire,toggle,bulb,instrument,bar,text,tag,scope,plate,glow,stroke,dot,alpha,arrow,pin}=g;
  const mutual=s.key==='3-mutual', live=s.live;
  if(!live){
    if(/فتح|هبط|قطع|هبوط|انخفاض|نقص|شرارة/.test(s.text))k=2;
    else if(/زيادة|ارتفاع|ارتفع|يزداد|غلق/.test(s.text))k=0;
    else if(/ثبات|استقرار|ثابت/.test(s.text))k=1;
  }
  const closing=k===0,steady=k===1;
  const tau=mutual?.48:closing?.54:.21;
  const u=t=>sat((t-.12)/tau);
  const current=t=>steady?1:closing?ramp(u(t)):1-ramp(u(t));
  const emf=t=>steady?0:(closing?-1:1)*4*u(t)*(1-u(t));
  const i=current(p),v=emf(p),cut=!live&&k!==1&&!/مصباح النيون|النيون|شرارة/.test(s.text);
  const t=steady?p:ramp(p,.07,.12);
  const sw=steady?1:closing?t:1-t;
  const w=mutual?162:252,x=mutual?91:127,y=198;
  if(cut){
    scope(504,59,350,140,[[current,sea]],p);
    scope(504,265,350,139,[[emf,sun]],p);
    text(681,30,'تيار '+(mutual?'الابتدائي':'الملف'),sea);
    text(681,235,mutual?'القوة الدافعة في الثانوي':'القوة الدافعة الذاتية',sun);
    text(681,442,'تتبّع التغيّر مع الزمن',mute,18)
  }
  const right=mutual?x+w:378;
  wire([x,y,26,y,56,287]);wire([56,363,56,385,144,385]);
  saveBattery(g,56,327,.86);
  wire([right,y,right+39,y+132,right+35,403,225,385],'#af4f36');
  toggle(144,385,sw);
  if(mutual){
    const sec=cut?315:389,z=cut?121:164;
    bar(x-32,y-23,sec+z-x+66,46);
    if(cut){
      wire([sec,y,242,384,484,390,sec+z,y],'#b57e39');
    }else{
      wire([sec,y,541,392,627,375,595,240]);
      wire([sec+z,y,622,404,823,390,821,240],'#b65435');
      instrument(708,209,v*.89,'G');
      tag(720,333,v>.01?'انحراف عكسي':v<-.01?'انحراف لحظي':'المؤشر عند الصفر',sun,225)
    }
    field(sec,y,z,46,cut?9:14,i,p);
    text(sec+z/2,74,'الثانوي',sun,21);
    if(abs(v)>.05){
      glow(sec+z/2,y,90,sun,.27*abs(v));
      alpha(abs(v),()=>arrow(sec+z/2-49*v,y+78,sec+z/2+49*v,y+78,sun,4))
    }
  }else if(!cut){
    const flash=k===2&&p>.12?Math.exp(-((p-.16)**2)/.0036):0;
    wire([x,192,80,41,578,28,644,259]);
    wire([right,198,555,363,698,387,668,259],'#9f4a33');
    bulb(656,203,flash);
    text(659,89,'مصباح النيون',sun);
    if(flash>.05){
      glow(218,354,52,peach,flash);
      alpha(flash,()=>stroke([210,342,221,360,215,355,225,383],sun,2.4))
    }
    tag(641,368,v>0?'جهد عند القطع':v<0?'جهد يعارض الزيادة':'لا تغيّر في التيار',sun,245)
  }
  field(x,y,w,mutual?46:64,mutual?13:16,i,p);
  text(x+w/2,mutual?74:47,mutual?'الابتدائي':'ملف الحث',sea,21);
  if(i>.002){
    const pos=steady?p*4:u(p)*2.8;
    for(let j=0;j<5;j++){
      const d=((pos+j)/5)%1;
      alpha(i,()=>dot(x+12+d*(w-24),y+19,white,3))
    }
  }
  tag(184,447,steady&&mutual&&live?'I₁ = 4 A':steady?'تيار ثابت':i===0?'لا يمر تيار':i===1?'استقرار التيار':closing?'زيادة التيار':'تناقص التيار',sea,191)
}

function eddies(g,s,p,k){
  const {stroke,rect,text,tag,oval,glow,dot,bar,shine,alpha,save}=g;
  const sliced=s.live?k>0:/شرائح|صفائح/.test(s.text);
  const steady=s.live?k===2:/ثبات|ثبّت/.test(s.text);
  const gap=sliced?5+(steady?0:9*sin(PI*ramp(p,.02,.36))):0;
  function block(x,y,r,slices){
    const n=slices?6:1,w=(r*2-gap*(n-1))/n;
    const change=steady?0:ramp(p,.06,.26)*(1-ramp(p,.83,.98));
    const field=steady?.86:.15+.82*ramp(p,.06,.98);
    for(let j=0;j<n;j++){
      const a=x-r+j*(w+gap),b=y-r*.75,h=1.5*r;
      stroke([a,b,a+20,b-17,a+w+20,b-17,a+w,b],null,0,'#c4d1d7');
      stroke([a+w,b,a+w+20,b-17,a+w+20,b+h-17,a+w,b+h],null,0,'#24384b');
      rect(a,b,w,h,2,shine(b,h,['#7a888f','#576670','#3a4d5a','#5d6768']),'#a2b2b8');
      for(let d=0;d<10;d++)stroke([a,b+d*h/10,a+w,b+d*h/10],'#e2eeff27',1);
      alpha(field,()=>{
        const m=slices?1:6;
        for(let i=0;i<m;i++)for(let l=0;l<4;l++){
          const X=a+(i+.5)*w/m,Y=b+(l+.5)*h/4;
          oval(X,Y,7,7,null,sea,1.5);oval(X,Y,2.4,2.4,sea)
        }
      });
      if(change>.001){
        const cx=a+w/2,cy=y;
        glow(cx,cy,r*(slices?.4:1.13),peach,change*(slices?.24:.77));
        // Increasing flux out of the page induces clockwise circulation.
        for(let i=0;i<(slices?1:3);i++){
          const rx=w*(.43-.11*i),ry=h*(.43-.11*i);
          alpha(change,()=>{
            oval(cx,cy,rx,ry,null,sun,2.6);
            for(let l=0;l<3;l++){
              const theta=D*(p*(1.65+i*.28)+l/3);
              dot(cx+rx*cos(theta),cy+ry*sin(theta),sun,3.5)
            }
          })
        }
      }
    }
    text(x,414,slices?'صفائح معزولة':'قلب مصمت',white,22)
  }
  if(!s.live){
    block(212,218,159,false);block(635,218,159,true)
  }else{
    block(300,232,198,sliced);
    const a=steady?.89:ramp(p,.06,.98);
    if(steady)g.scope(560,374,257,88,[[u=>.8,sea]],p);
    tag(690,109,'الفيض للخارج',sea,212);
    bar(584,169,218,14);glow(584+218*a,176,37,sea,.4);
    rect(584,169,218*a,14,6,sea);
    text(691,220,steady?'فيض ثابت':'فيض متزايد',sea);
    text(693,286,steady?'لا دوامات':sliced?'مسارات ضيقة':'مسارات واسعة',sun,22);
    text(693,334,steady?'العينة ساكنة':sliced?'فقد حراري أقل':'تسخين المعدن',white,20)
  }
}
function sliding(g,s,p,k){
  const {stroke,rect,text,tag,oval,arrow,alpha,wire,bar,save,pin,dot,toggle,instrument,ring}=g;
  const angle=!s.live&&/زاوية|30°|جيْب|sin|موازي|توازيهما|تعامد/.test(s.text);
  const inv=s.live?k===1:/عكس الحركة/.test(s.text);
  const open=s.live?k===2:/مفتوح/.test(s.text);
  const sign=inv?-1:1,t=sat((p-.14)/.69),moving=t>0&&t<1;
  const x=inv?454-315*t:139+315*t,top=115,bot=340;
  rect(60,104,475,254,13,'#132e3b','#64aac3',1.3);
  rect(Math.min(x,inv?454:139),117,315*t,225,0,'#63d7e72a');
  for(let i=0;i<9;i++)for(let j=0;j<4;j++){
    const a=89+i*52,b=144+j*55;
    oval(a,b,11,11,null,'#76c9df77',1.5);
    stroke([a-4,b-4,a+4,b+4],sky,1.6);stroke([a-4,b+4,a+4,b-4],sky,1.6)
  }
  for(let Y of [top,bot]){bar(43,Y-8,498,16,cop);pin(49,Y)}
  const x0=inv?454:139;
  if(!angle){
    wire([49,top,26,1,830,5,829,265],'#ab4733');
    wire([49,bot,23,444,211,412,544,410],'#426690');
    wire([625,410,606,355,607,328,603,265]);
    toggle(544,410,open?1-ramp(p,.06,.12):1);
    instrument(716,234,open?0:sign*.76*ramp(p,.14,.19)*(1-ramp(p,.83,.9)),'G');
    tag(722,337,open?'دائرة مفتوحة':moving?inv?'التيار لأسفل':'التيار لأعلى':'القضيب ساكن',sun,209)
  }else{
    const theta=/30°/.test(s.text)?PI/6*ramp(p,.1,.67):PI*.5*ramp(p,.02,.88);
    text(708,73,'اتجاهان في مقطع جانبي',mute,18);
    const a=607,b=273,L=165;
    arrow(a,b,a+L,b,sky,4);text(a+L+24,b,'B',sky);
    arrow(a,b,a+L*cos(theta),b-L*sin(theta),sun,4);
    text(a+(L+24)*cos(theta),b-(L+24)*sin(theta),'v',sun);
    ring(a,b,61,-theta,0,white,2);
    text(a+88,b+35,unit(theta*180/PI,0)+'°',white,22);
    tag(705,399,'v sin θ',sea)
  }
  save(x,top-24,1,PI/2,()=>bar(0,-14,bot-top+48,28));
  for(let y of [top,bot])pin(x,y);
  if(moving){
    text(x,top+32,inv?'−':'+',base,25);text(x,bot-29,inv?'+':'−',base,25);
    arrow(x-39*sign,64,x+51*sign,64,sun,4);text(x,34,'v',sun);
    if(!open&&!angle)arrow(x,228+sign*43,x,228-sign*43,'#b43a22',5)
  }
  tag(255,452,angle?'حالة التعامد':s.live?'B = 0.7 T    ·    v = '+(moving?'2':'0')+' m/s':'المجال إلى داخل الصفحة',sky,281)
}
function rotor(g,s,p,k){
  const {stroke,oval,rect,shine,bar,wire,tag,arrow,ring,text,scope,instrument,save,dot,screw,glow,alpha}=g;
  const motor=s.key==='3-motor',live=s.live;
  const open=!motor&&live&&k===2,split=motor||(live?k>0:/مبدل|مستمر|موح/.test(s.text));
  const B=motor&&live&&k===2?-1:1,battery=motor&&live&&k!==0?-1:1;
  const sign=B*battery,rot=sat((p-.08)/.92);
  const q=rot*(live?2:1),theta=D*q*sign+(motor?PI*.5:0);
  const a=246,b=169,r=102,h=72;
  const x1=a+r*sin(theta),x2=a-r*sin(theta),y1=b-r*.42*cos(theta),y2=b+r*.42*cos(theta);
  const potential=split?abs(sin(theta)):sin(theta),charge=open?0:potential;
  for(let j of [-1,1]){
    const x=a+180*j, north=B*j<0;
    const pal=north?red:blue;
    stroke([x-47,b-105,x-24,b-130,x+70,b-130,x+47,b-105],null,0,north?'#ea8c72':'#6399cf');
    rect(x-47,b-105,94,190,4,shine(b-105,190,pal),'#979798',1);
    text(x,b-3,north?'N':'S',white,35)
  }
  for(let j=-2;j<=2;j++)arrow(a-B*130,b+j*39,a+B*126,b+j*39,'#80dcf673',2.7);
  save(a,b-129,1,PI/2,()=>bar(0,-10,347,20));
  function limb(x,y,k){
    stroke([x,y-h,x,y+h],'#401e17',21);stroke([x,y-h,x,y+h],k,15);
    stroke([x-4,y-h,x-4,y+h],'#ffdfac',3)
  }
  if(y1<y2){limb(x1,y1,'#cf7544');limb(x2,y2,'#ee9a53')}
  else{limb(x2,y2,'#ee9a53');limb(x1,y1,'#cf7544')}
  for(let j of [-1,1]){
    stroke([x1,y1+j*h,x2,y2+j*h],'#713523',16);
    stroke([x1,y1+j*h-3,x2,y2+j*h-3],'#eb9558',8);
    stroke([x1,y1+j*h-6,x2,y2+j*h-6],'#ffd7a8',2)
  }
  const z=b+168;
  stroke([x1,y1+h,a-7,z-18],'#af6034',5);
  stroke([x2,y2+h,a+7,z-18],'#f9bc7e',5);
  if(split){
    bar(a-53,z-23,106,43,cop);
    rect(a+50*cos(theta)-3,z-23,6,43,1,base)
  }else{
    bar(a-51,z-31,102,24,cop);bar(a-51,z+6,102,24,cop)
  }
  for(let j of [-1,1]){
    const h=z+j*(split?0:18);
    bar(a+48*j-(j<0?45:0),h-9,45,18,['#253240','#8fa1a4','#172534']);
    wire([a+j*93,h,a+j*155,h+6,a+j*134,411,a+j*61,412],j>0?'#a34939':'#415573');
    screw(a+j*85,h,6)
  }
  text(a,447,split?'المبدّل المشقوق':'حلقتا الانزلاق',mute);
  if(motor){
    for(let j of [-1,1]){
      bar(a+j*42-23,401,45,23,j*battery>0?red:blue);
      text(a+j*42,412,j*battery>0?'+':'−',white,21)
    }
    bar(a-23,397,46,30);
    text(667,30,'مقطع من نهاية المحور',mute);
    oval(668,217,143,143,'#102c3e','#547286',2);
    const u=100*sin(theta),v=-100*cos(theta);
    stroke([668-u,217-v,668+u,217+v],'#d99b5f',5);
    for(let j of [-1,1]){
      const x=668+j*u,y=217+j*v;
      oval(x,y,15,15,'#a05230','#ffdeb6',2);
      const dir=sign*j*Math.sign(sin(theta));
      if(abs(sin(theta))>.012){
        arrow(x,y+19*dir,x,y+56*dir,sea,5);
        text(x+19,y+51*dir,'F',sea,17);
        // Positive screen-down force corresponds to current into the end-on plane at B right.
        text(x,y,dir*B>0?'×':'•',white,24)
      }
    }
    screw(668,217,12);
    const turn=theta+.32*sign;
    ring(668,217,132,theta-.52*sign,turn,sun,3);
    arrow(668+132*cos(turn-.12*sign),217+132*sin(turn-.12*sign),668+132*cos(turn),217+132*sin(turn),sun,3.4);
    tag(665,432,sign>0?'مع عقارب الساعة':'عكس عقارب الساعة',sun,231)
  }else{
    bar(a-64,402,128,20);
    if(open){
      rect(a-22,392,44,39,2,base);stroke([a-24,412,a+9,386],sun,5)
    }else glow(a,411,54,sun,charge*charge*.84);
    if(live){
      save(37,-8,.95,0,()=>instrument(684,177,charge*.89,'G'));
      text(681,230,'تيار الحمل',mute,19)
    }else{
      text(673,75,'الفيض خلال اللفة',sky);
      scope(490,96,364,132,[[t=>cos(t*D),sky]],q%1)
    }
    text(672,268,split?'خرج المبدّل':'القوة الدافعة',sun);
    scope(490,292,364,147,[[t=>split?abs(sin(t*D)):sin(t*D),sun]],q%1);
  }
}

function filament(g,x,y,w,h,a){
  const {bar,stroke,oval,glow,alpha,screw,rect,at,curve}=g;
  a=sat(a);const pts=[];
  for(let j=0;j<=256;j++)pts.push(x+j*w/256,y+h*sin(D*j/16));
  for(let j=0;j<5;j++)glow(x+w*(j+.5)/5,y,w*.32,'#ff6321',a*.78);
  stroke(pts,'#7c5642',5);alpha(.25+a*.75,()=>stroke(pts,a>.6?'#ffcc60':'#ff6729',3.3));
  alpha(a*a,()=>stroke(pts,'#ffffdc',2));
  rect(x-12,y-h-13,w+24,h*2+26,h*.45,at(0,y-h-13,0,y+h+13,['#a9d4fa36','#ffffff10','#8cbcfa04','#b5e6ff22']),'#c4e7ff77');
  for(let a of [x-20,x+w+1]){bar(a,y-h-15,19,2*h+30);screw(a+10,y)}
}
function rms(g,s,p,k){
  const {text,tag,bar,rect,scope,stroke,dot,trace}=g;
  const live=s.live;
  const match=!live||k===2;
  const peak=10,dc=match?1/sqrt(2):1;
  const t=sat((p-.08)/.82),n=live&&k>0?10:2;
  const angle=t*n*D,amp=sin(angle);
  const heat=t/2-sin(2*angle)/(4*D*n);
  for(let a=0;a<2;a++){
    const x=a?490:71;
    const q=a?t*dc*dc:heat,h=a?dc*dc:amp*amp;
    text(x+150,39,a?'تيار مستمر':'تيار متردد',a?sun:sea,23);
    filament(g,x+17,124,266,22,h);
    if(live)text(x+150,197,a?'I = '+unit(peak*dc)+' A':'Iₘₐₓ = 10 A',white,22);
    else text(x+150,197,a?'قيمة مكافئة حراريًا':'موجة جيبية',white,20);
    if(live&&k){
      rect(x-11,262,322,67,12,'#0b1b25','#6c8196');
      if(q>.001)bar(x,274,300*q,43,a?cop:['#277979','#9ef4ee','#48b4a5','#135b67']);
      text(x+150,367,a?'حرارة المستمر':'حرارة المتردد',mute,20)
    }else{
      scope(x-35,224,370,170,[[a?()=>dc:pt=>sin(pt*D*2),a?sun:sea]],t)
    }
  }
  tag(434,439,live&&k?'دورات مكتملة    \u2066'+Math.floor(t*n)+' / '+n+'\u2069':'مقاومتان متماثلتان',white,280)
}
function transformer(g,s,p,k){
  const {text,tag,bar,rect,stroke,save,arrow,wire,solenoid,dot,screw,shine,glow,alpha,scope}=g;
  const down=s.live?k===1:/خافض|خفض|أصغر/.test(s.text);
  const dc=s.live?k===2:/مستمر|ثابت لا/.test(s.text);
  const x=101,y=86,w=311,h=281;
  const t=sat((p-.08)/.92),B=dc?1:cos(D*2*t);
  for(let j=10;j>=0;j--){
    rect(x+j,y-j,w,h,21,null,j%2?'#192a35':'#617585',47)
  }
  for(let a of [x,x+w]){
    const z=a===x?-1:1;
    const outer=z===1&&down?105:54,leg=z===1&&down?72:176;
    wire([a,y+outer,a+103*z,y+outer-50,a+103*z,y+outer+leg+50,a,y+outer+leg],z===-1?'#9a5034':'#406387');
    const terminalY=y+outer+leg/2;
    g.oval(a+77*z,terminalY,21,21,'#1b3042','#92b4cc',2);
    text(a+77*z,terminalY,z<0?dc?'⎓':'∿':'V',z<0?sun:sky,23);
    save(a,y+(z===1&&down?105:54),1,PI/2,()=>solenoid(0,0,z===1&&down?72:176,45,z===1?down?5:30:10));
    for(let b of [y,y+h])screw(a,b,9)
  }
  alpha(abs(B),()=>{
    rect(x,y,w,h,18,null,sea,2.1);
    for(let j=0;j<2;j++){
      const z=Math.sign(B)*(j?-1:1),a=y+j*h;
      arrow(x+w/2-z*41,a,x+w/2+z*41,a,sea,4);
      arrow(x+w*j,y+h/2+z*41,x+w*j,y+h/2-z*41,sea,4)
    }
  });
  text(x,27,s.live&&!dc?'Nₚ = 80':'الابتدائي',sun);
  text(x+w,27,s.live&&!dc?down?'Nₛ = 40':'Nₛ = 300':'الثانوي',sky);
  tag(x,429,s.live&&!dc?'240 V':dc?'مستمر':'متردد',sun,137);
  tag(x+w,429,s.live?dc?'0 V':down?'120 V':'900 V':dc?'جهد صفري':'جهد مستحث',sky,156);
  if(!s.live&&/نقل الكهرباء|خطوط النقل/.test(s.text)){
    for(let i=0;i<3;i++){
      const u=552+i*124;
      for(let j of [1,-1]){
        stroke([u+37*j,378,u+5*j,143,u,105],mute,4);
        for(let n=0;n<5;n++)stroke([u+j*(8+n*6),154+n*42,u-j*(15+n*6),196+n*42],mute,2)
      }
      for(let h of [144,187]){
        stroke([u-42,h,u+42,h],white,4);
        if(i<2)g.curve([u+42,h,u+54,h+34,u+68,h+34,u+82,h],sun,2)
      }
    }
    text(681,425,'خطوط النقل',sun)
  }else{
    text(680,36,'الفيض في القلب',sea);
    scope(516,65,332,132,[[q=>dc?1:cos(D*2*q),sea]],t);
    text(680,249,'الجهد المستحث',sky);
    scope(516,279,332,134,[[q=>dc?0:sin(D*2*q),sky]],t)
  }
}
function wave(g,s,p,k){
  const {scope,text,tag,save,ring,arrow,dot,stroke,instrument}=g;
  const live=s.live,f=live&&k?100:50,peak=live?k===2?5:10:12;
  const t=sat((p-.04)/.91),th=t*D;
  if(live){
    instrument(183,241,.93*sin(th),'A');
    tag(181,354,'i = '+unit(peak*sin(th))+' A',sun,206);
    text(181,431,f+' Hz',white,24)
  }else{
    const x=179,y=215,r=126;
    ring(x,y,r,0,D,'#6196af',2);
    stroke([x-r-17,y,x+r+12,y],mute,2);stroke([x,y-r-15,x,y+r+14],mute,2);
    arrow(x,y,x+r*cos(th),y-r*sin(th),sun,4);
    stroke([x+r*cos(th),y-r*sin(th),380,y-r*sin(th)],'#d3e9f59c',1.5);
    arrow(x,y,x,y-r*sin(th),sea,5);
    tag(x,406,unit(t*360,0)+'°',sun)
  }
  text(624,39,'التيار اللحظي',sea,24);
  scope(360,59,496,312,[[q=>sin(D*q),sea]],t);
  if(live){
    text(406,95,'+'+peak,white,18);
    text(406,339,'−'+peak,white,18);
    text(400,399,'0',mute,18);
    text(610,399,(500/f)+' ms',mute,18);
    text(806,399,(1000/f)+' ms',mute,18);
    text(610,449,'t = '+unit(t*1000/f)+' ms',sea,22)
  }else for(let i=0;i<5;i++)text(385+111.5*i,398,i*90+'°',mute,18)
}
function thermal(g,s,p,k){
  const {stroke,rect,oval,ring,screw,text,bar,arrow,tag,wire,glow,alpha,save,instrument,pin,plate}=g;
  const live=s.live,ac=live?k===0:!/مستمر/.test(s.text);
  const target=live?k===2?25:50:k===2?4:16;
  const prev=live&&k?50:0,t=ramp(p,.12,.85);
  const h=(prev+(target-prev)*t)/50;
  const current=ac?sin(p*D*3):1;
  plate(20,68,460,345);
  const x=235,y=133+h*32;
  for(let a of [54,415]){
    wire([a,126,a,46,a===54?183:291,46]);
    pin(a,126);
    stroke([a,126,x,y],alu[2],4);
    alpha(h,()=>stroke([a,126,x,y],peach,3));
    if(abs(current)>.05)arrow(a-19*current,98,a+19*current,98,sun,3.2)
  }
  rect(181,30,112,32,7,'#526579','#b8ced7');text(237,45,'مجزّئ',white,17);
  text(236,103,'سلك التسخين',white,17);glow(x,y,83,peach,.43*h);
  const r=37,a=x+r,b=280;
  oval(a,b,r,r,g.shine(b-r,2*r),'#96a4a9',2);
  for(let j=0;j<4;j++){
    let u=h*32/r+j*PI/2;
    stroke([a+10*cos(u),b+10*sin(u),a+30*cos(u),b+30*sin(u)],base,5)
  }
  screw(a,b,12);
  stroke([x,y,x,b],sun,2.4);ring(a,b,r,PI,PI*.5,sun,2.4);
  const pivot=a+79+h*32;
  stroke([a,b+r,pivot,b+r],sun,2.4);
  for(let i=0;i<12;i++){
    let u=pivot+(436-pivot)*i/12;
    stroke([u,b+r,u+(436-pivot)/24,b+r+(i%2?-12:12),u+(436-pivot)/12,b+r],sky,2.5)
  }
  screw(436,b+r);
  text(163,212,'خيط حرير',sun,18);
  text(169,288,'بكرة',mute,19);
  text(386,366,'زنبرك',sky,18);
  save(-32,-3,1.14,0,()=>instrument(621,239,sqrt(50*h),'A',true));
  tag(674,382,live?unit(sqrt(50*h))+' A':ac?'تيار متردد':'تيار مستمر',sun,197);
  if(live&&k===1){
    text(245,455,'مستمر مكافئ حراريًا',sea,19);
    for(let j=0;j<6;j++)dotThermal(g,(j+(p*2)%1)/6,h)
  }
  text(672,438,h>.999?'اتزان حراري':t<1?target<prev?'انكماش':'استطالة':'استقرار القراءة',white,20)
}

function capacitor(g,x,y,v,h=163,w=121){
  const {rect,oval,stroke,text,arrow,glow,alpha,at,save,bar}=g;
  const l=w*.5;
  rect(x-l+10,y-h/2,w-20,h,2,'#83b6cf1e','#8fcff056',1.5);
  for(let j of [-1,1]){
    const a=x+j*l,positive=j*v<0,sign=positive?'+':'−';
    save(a,y-h/2-6,1,PI/2,()=>bar(0,-10,h+12,20));
    alpha(abs(v),()=>{
      glow(a,y,h*.44,positive?peach:sky,.4);
      for(let i=-2;i<=2;i++){
        const b=y+i*h*.18;
        text(a,b,sign,positive?'#732006':'#072b67',h<90?14:22)
      }
    })
  }
  if(abs(v)>.001)alpha(abs(v),()=>{
    const dir=Math.sign(v);
    for(let i=-1;i<=1;i++)arrow(x-dir*(l-19),y+i*.26*h,x+dir*(l-19),y+i*.26*h,sun,h<90?2:3.5)
  })
}
function ACdetail(g,s,p,k){
  if(!s.live&&s.key==='4-capacitor'&&/المستمر/.test(s.text))return chargeOnly(g,p);
  if(!s.live&&s.key==='4-power'&&/يخزن|يعيدان/.test(s.text))return lc(g,s,p,k);
  if(!s.live&&s.key!=='4-power'&&(/الطور|متفق|ربع دورة|يتقدم|يتأخر/.test(s.text)||k===2))return phaseClock(g,s,p);
  const {bar,tag,text,field,scope,arrow,trace,stroke,dot,alpha,glow}=g;
  const cap=s.key==='4-capacitor',ind=s.key==='4-inductor',power=s.key==='4-power',live=s.live;
  const phase=ind?-.25:cap?.25:0;
  const freeze=live&&k>0;
  const q=freeze?cap?k===1?0:.25:ind?k===1?.25:.5:!power&&k===2?.75:.25:1;
  const t=power&&live&&k===2?.25:freeze?(q-.25*(1-ramp(p,.06,.78))+1)%1:sat((p-.04)/.92);
  const V=pt=>sin(pt*D),I=pt=>sin((pt+phase)*D),i=I(t),v=V(t);
  const scale=power&&live&&k===2?1+ramp(p,.12,.39):1;
  const heat=i*i*scale*scale/(power&&live?4:1);
  const y=204;
  text(226,44,cap?'شحن اللوحين':ind?'المجال المغناطيسي':'التسخين اللحظي',white,23);
  for(let a of [34,316])bar(a,y-5,104,10,cop);
  if(cap){
    capacitor(g,226,y,v,187,184);
    text(132,87,'A',sun,19);text(316,87,'B',sun,19);
    text(226,y+144,abs(v)<.001?'شحنة صفرية':v>0?'اللوح A موجب':'اللوح A سالب',sky,21)
  }else if(ind){
    field(110,y,232,62,14,i,t);
    text(226,365,abs(i)<.001?'انعدام المجال':'اتجاه المجال داخل الملف',sea,18)
  }else{
    filament(g,103,y,248,31,heat);
    text(226,310,power&&live?'V = '+unit(50*scale,0)+' V':i>0?'نصف موجب':i<-.001?'نصف سالب':'عبور الصفر',sun,20);
    if(power&&live){
      g.rect(87,344,278,22,7,'#2e3b45');
      bar(87,344,278*heat,22,cop);
      text(226,397,k===2&&p>.4?'أربعة أمثال القدرة':'القدرة اللحظية',sun,19)
    }
  }
  if(abs(i)>.006)for(let a of [78,373]){
    const d=34*i;
    arrow(a-d,y-31,a+d,y-31,sea,4);
    for(let j=0;j<2;j++)dot(a+32*j-13-13*cos(D*(t+phase)),y,sea,3.8)
  }
  if(!power||!live)tag(226,429,abs(i)<.001?'i = 0':abs(i)>.999?i>0?'i = +Iₘₐₓ':'i = −Iₘₐₓ':i>0?'تيار موجب':'تيار سالب',sea,211);
  const P=r=>I(r)**2;
  const upper=power?I:V,lower=power||!cap&&!ind?P:I;
  const upperColor=power?sea:sky,lowerColor=lower===P?sun:sea;
  text(651,35,power?'التيار':lower===P?'الجهد والتيار متفقان':'الجهد',upperColor);
  scope(454,62,393,134,[[power&&live?r=>upper(r)*scale/2:upper,upperColor]],t);
  text(651,236,lower===P?'قدرة التسخين':'التيار',lowerColor);
  scope(454,261,393,134,[[power&&live?r=>lower(r)*scale*scale/4:lower,lowerColor]],t);
  text(650,431,unit(360*t,0)+'°',white,21)
}
function network(g,s,p,k){
  const {bar,wire,arrow,field,tag,text,stroke,rect,oval,plate,alpha,pin,save,glow,dot,scope}=g;
  const cap=s.key==='4-capacitors',live=s.live;
  const parallel=live?k===2:/توازي|التوازي|توازٍ/.test(s.text);
  const second=live?k>0:/الثاني|الثانية/.test(s.text);
  const dc=cap&&!live&&(/مستمر|بعد تمام الشحن/.test(s.text)||s.context?.includes('مستمر'));
  const t=sat((p-.06)/.89),q=dc?1:sin(D*t*2),i=dc?0:cap?cos(D*t*2):-cos(D*t*2);
  const positions=parallel?[[301,123],[301,276]]:[[181,196],[426,196]];
  const selected=second?1:0;
  const a=positions[selected],phase=live&&k===1?ramp(p,.04,.12):1;
  const v=parallel?cap?12:90:cap?second?4:8:second?60:30;
  text(298,37,parallel?'توازٍ':'توالٍ',mute,23);
  for(let z of [60,540])stroke([z,positions[0][1],z,390,300,390],'#8096aa',8);
  if(!parallel)stroke([58,196,544,196],'#8f9faf',7);
  else for(let y of [123,276])stroke([60,y,540,y],'#8f9faf',7);
  for(let j=0;j<=1;j++){
    const [x,y]=positions[j];
    if(cap){
      rect(x-50,y-12,100,24,0,base);
      capacitor(g,x,y,q,89,98)
    }else field(x-56,y,112,36,j?13:7,parallel&&j?i/2:i,t);
    for(let a of [-1,1])pin(x+a*87,y,a===1?peach:sky);
    text(x,y+(parallel?66:91),(cap?'C':'L')+(j?'₂':'₁'),white,20);
    if(abs(i)>.01){
      const l=(parallel&&cap&&j||parallel&&!cap&&!j?42:24)*i;
      arrow(x-l,y-(parallel?61:95),x+l,y-(parallel?61:95),sea,3.5)
    }
  }
  if(phase>0){
    const px=positions[0][0]+(a[0]-positions[0][0])*phase;
    for(let j of [-1,1]){
      const X=px+87*j,Y=a[1],q=j<0?'#5185c3':'#c7573f';
      wire([X,Y,X+j*40,Y+89,711+j*87,411,711+j*87,236],q,5);
      dot(X,Y,j===-1?sky:peach,4)
    }
  }
  oval(300,390,38,38,'#263c4f','#91acbc',2);text(300,390,dc?'⎓':'∿',white,33);
  plate(582,93,260,151);text(712,132,'الفولتميتر',mute,18);
  text(712,193,phase<1?'…':live?v+' V':(cap?'V꜀':'Vʟ')+(selected?'₂':'₁'),sun,34);
  for(let j of [-1,1])pin(711+j*87,236,j<0?sky:peach);
  if(!dc&&live&&!cap)tag(715,398,parallel?'I = 4.5 A':'I = 1 A',sea,166);
  if(dc){
    text(717,334,'بعد تمام الشحن',mute);
    scope(574,357,277,90,[[()=>0,sea]],p);
    text(721,374,'i = 0',sea,17)
  }
  text(300,452,live?(cap?'12 V':'90 V'):dc?'مستمر':'متردد',white,18)
}
function lc(g,s,p,k){
  const {wire,bar,field,text,tag,toggle,stroke,pin,rect,arrow,alpha,dot,glow}=g;
  const live=s.live;
  const t=live?k===0?0:((k-1)+ramp(p,.12,.87))*.25:p;
  const q=cos(D*t),i=sin(D*t);
  if(live&&k===0)return LCcharge(g,p);
  const connected=live&&k===1?ramp(p,.07,.12):1;
  const x=252;
  for(let a of [-1,1]){
    stroke([x+70*a,117,x+175*a,117,x+175*a,343,x+80*a,343],alu[1],9);
    if(abs(i)>.002){
      if(a>0)arrow(x+a*175,230-41*a*i,x+a*175,230+41*a*i,sea,5);
      if(a>0)dot(x+a*175,229-a*q*58,sea)
    }
  }
  rect(44,164,62,112,3,base);
  g.save(77,179,1,PI*.5,()=>toggle(0,0,connected));
  stroke([77,159,77,179],alu[1],7);stroke([77,260,77,284],alu[1],7)
  field(156,117,192,34,13,i,p);
  rect(x-69,327,138,32,1,base);
  capacitor(g,x,343,q,99,140);
  text(252,28,'الملف',sea,21);
  text(182,423,'A',sun);text(322,423,'B',sun);
  const e=q*q,m=i*i;
  text(678,39,'تبادل الطاقة',white,24);
  for(let j=0;j<2;j++){
    const a=579+j*191,h=245*(j?m:e),col=j?sea:sun;
    rect(a-34,84,68,249,12,'#1b374a',col+'8c',2);
    if(h>1)rect(a-31,331-h,62,h,8,g.shine(331-h,h,j?['#bfffea','#28b2aa','#18727e']:['#fbdf8c','#ef9231','#8a421b']));
    text(a,364,j?'مغناطيسية':'كهربية',col,21)
  }
  tag(678,434,live&&k===0?'بعد فصل البطارية':unit(t*360,0)+'°',mute,231)
}

function series(g,s,p,k){
  const {stroke,arrow,text,tag,rect,bar,save,dot,field,pin,plate,scope,wire,oval,alpha,glow}=g;
  const a=s.key.slice(2),both=a==='rlc',rl=a==='rl',live=s.live;
  const exercise=!live&&(s.example||s.context&& !s.intro);
  const rise=ramp(p,.08,.32);
  const f=live?both&&k===2?50-30*rise:a==='rc'&&k?50+50*(k===2?1:rise):50:50;
  const R=exercise?rl?12:30:both?20:40;
  const XL=rl?exercise?5:30:both?exercise?20:40*f/50:0;
  const XC=rl?0:exercise?both?60:40:both?25*50/f:30*50/f;
  const V=exercise?rl?26:100:both?50:80;
  const I=V/Math.hypot(R,XL-XC),VR=R*I,VL=XL*I,VC=XC*I;
  const livePart=rl?['R','L','S'][k]:both?k?'C':'L':k===2?'R':'C';
  const probe={R:VR,L:VL,C:VC,S:V}[livePart];
  const phase=D*p*2, q=sin(phase), mag=cos(phase);
  const parts=rl?['R','L']:both?['R','L','C']:['R','C'];
  const points=parts.map((id,i)=>({id,x:both?111+i*178:154+237*i}));
  const X=55,Y=360;
  stroke([X,Y,X,156,526,156,526,Y,X,Y],'#879ea5',9);
  oval(302,Y,37,37,'#1b3041',mute,2);text(302,Y,'∿',white,35);
  if(live){
    const [left,right]=livePart==='S'?[[265,360],[339,360]]:[[-1,1].map(j=>[points.find(z=>z.id===livePart).x+j*71,156])][0];
    for(let [point,j] of [[left,-1],[right,1]]){
      const [x,y]=point;
      wire([x,y,x+31*j,y+119,306+j*82,311,264+j*55,265],j===1?'#be6847':'#3a7199',6);
      pin(x,y,j===1?peach:sky)
    }
    plate(169,201,190,84);text(264,243,unit(probe)+' V',sun,27)
  }
  for(const {id,x} of points){
    if(id==='R')filament(g,x-39,156,78,13,q*q);
    else if(id==='L')field(x-37,156,74,24,8,q,p);
    else{rect(x-25,142,50,28,1,base);capacitor(g,x,156,-mag,76,66)}
    tag(x,66,id,livePart===id&&live?sun:white,70)
  }
  if(abs(q)>.01)arrow(420+q*42,Y-32,420-q*42,Y-32,sea,4);
  text(301,434,live?unit(I)+' A    ·    '+unit(f,0)+' Hz':'تيار واحد في عناصر التوالي',sea,22);
  const x=586,y=230,scale=Math.min(204/VR,136/Math.max(VL,VC,.0001));
  const dx=VR*scale,dy=(VC-VL)*scale;
  const t=ramp(p,.05,.52),t2=ramp(p,.31,.78);
  text(713,42,'الجهود الفعّالة',white,21);
  if(both){
    arrow(x+dx+22,y,x+dx+22,y-VL*scale*t,sky,3);
    arrow(x+dx+22,y,x+dx+22,y+VC*scale*t,peach,3);
    text(x+dx+23,y-VL*scale-20,'Vʟ',sky,18);
    text(x+dx+23,y+VC*scale+19,'Vᴄ',peach,18)
  }
  arrow(x,y,x+dx*t,y,sea,4);
  arrow(x+dx,y,x+dx,y+dy*t,dy>0?peach:sky,3);
  arrow(x,y,x+dx*t2,y+dy*t2,sun,4);
  text(x+dx*.48,y+(dy>0?-23:24),'Vʀ',sea,20);
  if(!both)text(x+dx+17,y+dy,rl?'Vʟ':'Vᴄ',rl?sky:peach,19);
  alpha(t2,()=>text(x+dx*.4,y+dy*.4+(dy>=0?23:-23),'V',sun,21));
  tag(717,429,Math.abs(dy)<.01?'توافق الطور':dy>0?'أثر سعوي':'أثر حثي',dy>0?peach:sky,178)
}
function resonance(g,s,p,k){
  const {text,tag,bar,plate,rect,oval,stroke,arrow,trace,dot,save,ring,screw,glow,field}=g;
  const live=s.live,ex=!live&&(s.example||s.context&&!s.intro);
  const f0=ex?1/(D*sqrt(.1*1e-4)):40;
  const t=ramp(p,.08,.67);
  const f=live?k===0?50:k===1?50-10*t:40-20*t:10+70*ramp(p,.03,.94);
  const react=z=>D*.1*(z-f0*f0/z);
  const amp=z=>10/Math.hypot(10,react(z));
  const u=amp(f),x=180,y=202;
  if(!live&&/هندسة|اللفات|النفاذية|المقطع/.test(s.text)){
    field(72,213,206,53,Math.round(8+9*t),sin(p*D),p);
    text(x,68,'عدد اللفات',white,20);text(x,360,'ملف لولبي',sea,21)
  }else{
    ring(x,y,132,-PI*1.17,PI*.17,alu[2],2.2);
    for(let j=0;j<=28;j++){
      const u=(j/28-.5)*PI*1.34;
      stroke([x+sin(u)*132,y-cos(u)*132,x+sin(u)*(j%4?121:111),y-cos(u)*(j%4?121:111)],j%4?mute:sea,2)
    }
    oval(x,y,95,95,g.shine(y-95,190),'#c6d4dc',2);
    oval(x,y,73,73,g.shine(y-73,146,['#22384f','#4f6678','#112231']),'#0d1b28',4);
    save(x,y,1,((f-10)/70-.5)*PI*1.34,()=>bar(-5,-87,10,58,cop));
    screw(x,y,14);
    text(x,345,live?unit(f,1)+' Hz':'ضبط التردد',white,23)
  }
  const left=398,bottom=335,w=416,h=201;
  plate(358,74,495,305);
  arrow(left,bottom,left+w+7,bottom,mute,2);
  arrow(left,bottom,left,bottom-h-23,mute,2);
  text(left-2,96,'I',sea,21);text(left+w,358,'f',white,21);
  trace(left,bottom,w,h,q=>amp(10+70*q),sea);
  const p0=left+w*(f0-10)/70,px=left+w*(f-10)/70;
  stroke([p0,bottom,p0,bottom-h],sun+'77',2);text(p0,bottom+19,'f₀',sun,20);
  stroke([px,bottom,px,bottom-h*u],sky,2);dot(px,bottom-h*u,sun,6);
  tag(620,429,live?'I = '+unit(2*u)+' A':abs(f-f0)<1?'توافق الترددين':f<f0?'أثر سعوي':'أثر حثي',sea,215);
  if(live)text(180,425,'20 V',sun,23);
  if(live&&k===0){
    const i=u=>u*70+10;
    const pos=trace(left,bottom,w,h,q=>amp(i(q)),sky,p);dot(...pos,sky,4);
    text(622,34,'تتبّع الاستجابة عند الترددات المختلفة',mute,19)
  }
}
const cuts = {
  '3-faraday':faraday, '3-lenz':faraday, '3-mutual':induction, '3-self':induction,
  '3-eddy':eddies, '3-rod':sliding, '3-generator':rotor, '3-rms':rms,
  '3-transformer':transformer, '3-motor':rotor, '4-wave':wave, '4-thermal':thermal,
  '4-resistor':ACdetail, '4-inductor':ACdetail, '4-coils':network,
  '4-capacitor':ACdetail, '4-capacitors':network, '4-rl':series, '4-rc':series,
  '4-rlc':series, '4-power':ACdetail, '4-lc':lc, '4-resonance':resonance,
};
export function draw(ctx,s,p){
  const fn=cuts[s.key];
  if(!fn)throw new Error('Unknown film cut '+s.key);
  ctx.save();
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.rect(0,0,880,480);ctx.clip();
  if(!showDetail(ctx,s,sat(p)))fn(stage(ctx),s,sat(p),s.step??s.shot??0);
  ctx.restore()
}


function saveBattery(g,x,y,z){
  g.save(x,y,z,0,()=>{
    g.bar(-22,-50,44,95,alu);
    g.rect(-22,-49,44,28,4,g.shine(-49,28,red));
    g.rect(-22,18,44,26,4,g.shine(18,26,blue));
    g.text(0,-35,'+',white,24);g.text(0,31,'−',white,24)
  });
}
// Compare flux histories on an equal time base. A constant flux has zero
// slope even while the observer advances their time marker across the graph.
function changingFlux(g,s,p){
  const {tag,scope,arrow,text,field,bar,stroke,oval,save,coil,dot,alpha}=g;
  const fixed=/ثابت|سكون|ساكن|عدم تغير|عدم تغيّر|استقرار/.test(s.text);
  const reverse=/عكس|نقص|انخفا|هبط|انخفض/.test(s.text);
  const t=sat((p-.06)/.85);
  const flux=u=>fixed?.72:(reverse?.82:.15)+(reverse?-1:1)*.67*ramp(u,.13,.81);
  const rate=u=>fixed?0:(reverse?1:-1)*4*sat((u-.13)/.68)*(1-sat((u-.13)/.68));
  const h=flux(t);
  text(203,46,'الفيض خلال اللفة',sea,21);
  oval(199,210,137,135,'#0f2e3b','#3c7586',2);
  for(let j=0;j<5;j++)oval(199,210,137-6*j,136-6*j,null,j%2?cop[3]:cop[1],5);
  for(let j=-2;j<3;j++)for(let l=-2;l<3;l++){
    if(j*j+l*l>5)continue;
    const x=199+43*j,y=210+43*l;
    alpha(.24+.73*h,()=>{
      oval(x,y,9+5*h,9+5*h,null,sea,2);
      oval(x,y,3+2*h,3+2*h,sea)
    })
  }
  tag(199,405,fixed?'فيض ثابت':reverse?'فيض متناقص':'فيض متزايد',sea,213);
  text(641,44,'الفيض مع الزمن',sea,22);
  scope(451,72,382,138,[[flux,sea]],t);
  text(641,257,'القوة الدافعة المستحثة',sun,22);
  scope(451,284,382,145,[[rate,sun]],t)
}
function straightWinding(g,s,p){
  const {bar,wire,arrow,field,glow,text,tag,stroke,oval,save,solenoid,alpha,coil,flux}=g;
  const t=sat((p-.06)/.86),v=ramp(t,.04,.86);
  text(445,43,'تأثير اللف والقلب الحديدي',white,25);
  const labels=['سلك مستقيم','ملف هوائي','ملف بقلب حديدي'];
  for(let j=0;j<3;j++){
    const x=143+j*289,y=226;
    if(j===0){
      bar(x-103,y-8,206,16,cop);
      alpha(.15+.85*v,()=>{
        for(let z of [-1,0,1])oval(x+z*56,y,16,57,null,sea,2.4)
      });
    }else{
      flux(x-68,y,136,43,v*(j===1?.55:1),p,false);
      coil(x-68,y,136,43,10,true);
      if(j===2)bar(x-94,y-27,188,54);
      coil(x-68,y,136,43,10)
    }
    arrow(x-72,y+127,x-72+v*145,y+127,sun,4);
    text(x,407,labels[j],j===2?sun:mute,21)
  }
}
function LCcharge(g,p){
  const {wire,bar,field,text,tag,toggle,stroke,pin,rect,arrow,alpha,dot,glow}=g;
  const x=252, battery=ramp(p,.055,.12), q=ramp(p,0,.11);
  const left=116,right=385,y=310;
  wire([left,153,left,80,198,80],'#a05231');
  toggle(198,80,1-battery);
  wire([279,80,right,80,right,y]);
  wire([left,233,left,y,x-69,y],'#a05231');
  wire([right,y,x+80,y,x+69,y]);
  saveBattery(g,left,195,.87);
  capacitor(g,x,y,q,125,140);
  text(x,408,'شحنة مختزنة',sun,21);
  tag(249,451,battery>.99?'بعد فصل البطارية':'شحن المكثف',mute,231);
  text(687,58,'عند العزل',white,22);
  const t=sat((p-.12)/.78);
  text(679,121,'المجال الكهربي',sun,19);
  g.scope(513,143,343,110,[[u=>1,sun]],t);
  text(679,300,'التيار',sea,19);
  g.scope(513,323,343,110,[[u=>0,sea]],t)
}
function phaseClock(g,s,p){
  const {scope,arrow,stroke,ring,text,dot,tag}=g;
  const inductive=s.key==='4-inductor',cap=s.key==='4-capacitor';
  const phase=inductive?-PI/2:cap?PI/2:0;
  const t=sat((p-.05)/.89),theta=D*t;
  const x=219,y=221,r=143;
  for(let h of [r,r*.68])ring(x,y,h,0,D,'#6396a27c',1.6);
  stroke([x-r-24,y,x+r+24,y],mute,1.8);
  stroke([x,y-r-18,x,y+r+18],mute,1.8);
  if(phase)ring(x,y,49,-theta,-theta-phase,sun,3);
  for(let j of [0,1]){
    const a=theta+j*phase,h=j?r*.68:r,k=j?sea:sky;
    arrow(x,y,x+h*cos(a),y-h*sin(a),k,5);
    text(x+(h+17)*cos(a),y-(h+17)*sin(a),j?'i':'V',k,20)
  }
  text(219,30,'اتجاه الدوران',white,18);
  ring(x,y,r+35,-PI/7,-PI/3,sun,2);
  arrow(x+103,y-143,x+88,y-155,sun,3);
  tag(219,440,phase?'فرق الطور   90°':'تطابق الطور',sun,222);
  text(650,48,'جهد العنصر',sky,20);
  scope(460,79,381,126,[[u=>sin(u*D),sky]],t);
  text(650,252,'التيار',sea,20);
  scope(460,280,381,126,[[u=>sin(u*D+phase),sea]],t)
}

function dotThermal(g,t,h){
  const x=54+361*t,y=126+(7+h*32)*(1-abs(2*t-1));
  g.dot(x,y,sea,5)
}

function handRule(g,p){
  const {text,tag,arrow,bar,stroke,oval,alpha,dot,pin,ring}=g;
  const x=226,y=229,move=p*44;
  text(208,37,'المجال إلى الداخل',sky,21);
  for(let j=-2;j<=2;j++)for(let d=-1;d<=1;d++){
    const a=x+72*j,b=y+92*d;
    oval(a,b,15,15,null,sky+'ac',2);
    stroke([a-6,b-6,a+6,b+6],sky,2.1);
    stroke([a-6,b+6,a+6,b-6],sky,2.1)
  }
  const rod=x+move-35;
  g.save(rod,86,1,PI/2,()=>bar(0,-20,284,40,cop));
  text(rod,107,'+',base,29);text(rod,350,'−',base,29);
  arrow(rod,292,rod,161,white,5);
  arrow(rod+36,y,rod+158,y,sun,5);
  text(rod+103,y-22,'v',sun,22);text(rod-40,y,'I',white,25);
  tag(208,429,'فلمنج اليمنى',white,233);
  const a=537,b=321;
  ring(a,b,25,0,D,sky,2.5);
  stroke([a-10,b-10,a+10,b+10],sky,3);stroke([a-10,b+10,a+10,b-10],sky,3);
  alpha(ramp(p,.04,.25),()=>{
    arrow(a+31,b,a+271,b,sun,5);
    text(705,371,'الإبهام  ·  الحركة',sun,22)
  });
  alpha(ramp(p,.25,.46),()=>text(626,434,'السبابة  ·  المجال للداخل',sky,21));
  alpha(ramp(p,.46,.69),()=>{
    arrow(a,b-32,a,80,white,5);
    text(698,143,'الوسطى  ·  التيار لأعلى',white,22);
    dot(a,b-45-170*sat((p-.69)/.31),white,4)
  })
}
function bifilar(g,p){
  const {text,tag,bar,arrow,wire,rect,stroke,dot,glow,save}=g;
  text(436,54,'اللف المزدوج',white,23);
  const x=118,y=233,w=575;
  bar(x-29,y-97,w+107,199);
  for(let j=0;j<13;j++){
    for(let l=0;l<2;l++){
      const pos=x+j*44+l*19;
      const dir=l?-1:1;
      save(pos,y-94,1,PI/2-.072,()=>bar(0,-8,194,16,l?blue:cop));
      arrow(pos+7,y-dir*61,pos+7,y+dir*61,white,3.7);
      const u=(p*2.3)%1;
      dot(pos+8,y+dir*(u-.5)*175,l?sky:sun,4)
    }
  }
  wire([x+545,y+92,x+596,y+166,x+605,y-176,x+549,y-92],'#b37648',9);
  text(427,382,'تياران متعاكسان في جزأين متجاورين',mute,20);
  tag(427,437,'تبقى المقاومة الأومية',sun,277)
}
function fluor(g,p){
  const {bar,rect,oval,stroke,shine,glow,text,tag,field,alpha,wire,pin}=g;
  const light=ramp(p,.34,.52);
  wire([138,118,59,128,59,303,231,303]);
  wire([733,118,816,128,816,303,489,303],'#98492c');
  field(233,303,253,54,19,1-ramp(p,.27,.4),p);
  text(360,440,'ملف الحث',sea,21);
  for(let j=0;j<8;j++)glow(130+j*88,118,96,'#c7efff',light*.88);
  rect(123,82,633,72,26,shine(82,72,['#5a7e95','#a8bdd1','#3c536a']),'#c1e7fa',2);
  alpha(light,()=>rect(125,84,629,68,26,shine(84,68,['#9fc5ff','#f9fcff','#e8f8ff','#8db8e5'])));
  for(let a of [105,737])bar(a,77,36,82);
  text(432,33,'بدء إضاءة مصباح الفلورسنت',white,23);
  tag(679,420,light>.1?'إضاءة المصباح':'ملف الحث',sun,208)
}
function mutualFlux(g,p){
  const {text,tag,bar,solenoid,field,alpha,glow,curve,arrow,stroke}=g;
  const a=ramp(p,.08,.79),left=121,right=561-202*a;
  text(437,50,'تغيّر ترابط الفيض مع المسافة',white,23);
  bar(79,211,717,36);
  for(let j of [-1,1])for(let l=0;l<4;l++){
    const d=136+l*14,ref=right+171;
    alpha((.19+.78*a)*(1-l*.13),()=>{
      curve([85,235,65,235+d*j,ref+70,235+d*j,ref+70,235],sea,2.5);
      arrow((ref+160)*.5,235+.75*d*j,(ref+116)*.5,235+.75*d*j,sea,2.9)
    })
  }
  solenoid(left,229,171,64,15);solenoid(right,229,171,64,15);
  arrow(106,229,308,229,sea,4);
  alpha(.27+.73*a,()=>arrow(right-18,229,right+188,229,sea,4));
  text(left+85,321,'الابتدائي',sun,20);text(right+85,321,'الثانوي',sun,20);
  stroke([left+171,387,left+171,404,right,404,right,387],mute,2);
  text((left+171+right)/2,438,'المسافة بين الملفين',mute,20)
}

function rheostat(g,p){
  const {text,tag,bar,rect,arrow,field,pin,wire,glow,scope}=g;
  const t=ramp(p,.08,.77),x=111+201*t;
  text(216,39,'ريوستات الابتدائي',white,21);
  wire([69,124,25,123,45,329,107,329]);
  wire([x,90,458,91,472,326,318,329],'#b34c2b');
  bar(68,98,293,62);
  for(let n=0;n<32;n++)g.save(75+n*9,98,1,PI/2,()=>bar(0,-4,61,7,cop));
  bar(x-20,79,41,24);pin(x,93);
  arrow(111,187,x,187,sun,3.4);
  field(106,329,211,44,16,1-.65*t,p);
  text(217,448,'زيادة المقاومة',sun,20);
  text(683,51,'تيار الابتدائي',sea,21);
  scope(500,79,334,135,[[u=>1-.65*ramp(u,.08,.77),sea]],p);
  text(687,254,'القوة الدافعة في الثانوي',sun,20);
  scope(500,284,334,131,[[u=>{const q=sat((u-.08)/.69);return 4*q*(1-q)},sun]],p)
}
function chargeOnly(g,p){
  const {wire,tag,text,scope,bar,arrow,stroke,dot}=g;
  const x=210,y=169,charge=u=>1-(1-sat((u-.07)/.62))**3,t=charge(p);
  stroke([x-75,y,62,y,62,331,357,331,357,y,x+75,y],alu[2],8);
  g.save(210,331,1,-PI/2,()=>saveBattery(g,0,0,1));
  capacitor(g,x,y,t,156,150);
  text(210,43,'مصدر مستمر',white,22);
  tag(212,432,t===1?'اكتمل الشحن':'شحن المكثف',sun,222);
  text(665,40,'الشحنة',sun,22);
  scope(467,67,379,145,[[charge,sun]],p);
  text(665,255,'التيار بعد التوصيل',sea,22);
  // Qualitative comparison. A charging transient decays once the source is connected.
  scope(467,283,379,142,[[u=>u<.07?0:(1-sat((u-.07)/.62))**2,sea]],p)
}

// Chapter 3: keep the same sign convention during a cut. The clock is
// normalized to the interval being illustrated, not the duration of the caption.
function spinningArea(g,s,p){
  const {text,stroke,scope,rect,save,arrow,tag,ring,dot,alpha,bar}=g;
  const half=s.id<=15, sweep=half?PI:PI/2, t=sat((p-.065)/.85),a=t*sweep;
  const field=half?.004:.005, f=field*cos(a);
  const title=['نصف دورة','انعكاس الفيض','ثبّت العمود المرجعي','ربع دورة','كثافة الفيض','متوسط الجهد'][s.id-13];
  text(221,38,title,white,24);
  for(let i=-3;i<=3;i++){
    const y=220+i*40;
    arrow(32,y,399,y,'#61b8dd87',2.3);
  }
  text(369,77,'B',sky,22);
  ring(214,220,102,0,-a,sky,2.4);
  // Edge-on projection of the rotating coil and its attached positive normal.
  save(214,220,1,-a,()=>{
    rect(-12,-130,24,260,9,'#421906','#fdad5c');
    for(let j=-1;j<=1;j++)bar(j*7-3,-128,7,256,cop);
    arrow(0,0,139,0,sun,5.6);
    stroke([22,0,22,22,0,22],white,2);
    dot(0,0,white,5)
  });
  tag(219,393,Math.round(180*a/PI)+'°',sun,127);
  text(220,438,'السهم الذهبي عمود اللفة',mute,20);
  const mean=s.id===18;
  text(641,48,mean?'الجهد اللحظي ومتوسطه':'فيض اللفة بإشارته',sea,23);
  scope(440,83,404,208,mean?[[u=>sin(sweep*u),sea],[()=>2/PI,sun]]:[[u=>cos(u*sweep),sea]],t);
  text(647,321,'t = '+unit((half?.02:.2)*t,4)+' s',white,21);
  const signed=(x,d=5)=>x<-.000001?'−'+unit(-x,d):x>.000001?'+'+unit(x,d):'0';
  text(644,368,mean?'⟨emf⟩ = 3 V':'Φ = '+signed(f)+' Wb',mean?sun:sea,23);
  const note=['N = 100','⟨emf⟩ = +40 V','ΔΦ = −0.008 Wb','A = 0.10 m²    N = 120','B = 0.050 T','الخط الأفقي يمثل المتوسط'][s.id-13];
  alpha(.38+.62*ramp(t,.35,.8),()=>tag(642,427,note,sun,307))
}
function compareRates(g,s,p){
  const {text,arrow,stroke,scope,tag,rect,alpha}=g;
  const t=sat((p-.055)/.89),cut=s.id===115||s.id===167;
  const title=cut?'التيار مع الزمن':'الفيض مع الزمن';
  text(246,36,title,white,23);text(659,36,'مقدار الجهد أثناء التغيّر',white,22);
  for(let i=0;i<2;i++){
    const y=66+i*195,span=i?.5:1,k=i?sun:sea;
    const f=u=>cut?1-sat(u/span):sat(u/span);
    scope(39,y,412,141,[[f,k]],t);
    const end=64+362*span;
    arrow(64,y+151,end,y+151,k,2.5);
    text(65+180*span,y+172,i?'Δt / 2':'Δt',k,19);
    const live=t<span&&t>0;
    rect(510,y+43,286,46,9,'#112734','#4b6476');
    alpha(live?1:.32,()=>rect(513,y+46,139*(i+1),40,6,k));
    text(649,y+19,i?'2 × |emf|':'|emf|',k,23);
    text(653,y+119,live?'أثناء التغيّر':t?'انتهى التغيّر':'البداية',live?k:mute,20)
  }
}
function poleFace(g,s,p){
  const {text,oval,stroke,arrow,ring,save,coil,glow,tag,alpha,shine}=g;
  const both=[44,45,46,47,50,51,70].includes(s.id), south=s.id===47;
  const t=sat((p-.045)/.9), u=both?t*2:t,near=both&&u<=1;
  const q=near?u:both?2-u:1-u;
  const still=s.id===48||t===0||t===1||(both&&abs(u-1)<.012);
  const n=near!==south, k=n?peach:sky, reverse=s.id===51||s.id===70;
  const face=n!==reverse, sign=face?-1:1;
  const x=210+(s.id===48?82:95*ramp(q));
  text(203,51,still?'ثبات الفيض':near?'اقتراب القطب':'ابتعاد القطب',white,24);
  coil(362,219,54,83,7,true);coil(362,219,54,83,7);
  barMagnet(g,x,219,!south);
  if(!still){
    arrow(x-93,146,x-93+(near?75:-75),146,sun,4);
    arrow(x-93,289,x-93+(near?-75:75),289,sea,4);
    text(199,328,near?'قوة تنافر':'قوة تجاذب',sea,21)
  }
  tag(214,411,still?'لا تيار مستحث':near?'مقاومة الاقتراب':'مقاومة الابتعاد',sea,240);
  text(654,47,reverse?'الوجه البعيد عن المغناطيس':'الوجه المواجه للمغناطيس',white,22);
  const cx=651,cy=220;
  oval(cx,cy,126,126,'#102b37','#805531',2);
  for(let j=0;j<6;j++)oval(cx,cy,126-j*7,126-j*7,null,shine(93,255,cop),6.7);
  if(!still){
    const color=face?peach:sky;
    glow(cx,cy,92,color,.24);
    text(cx,cy,face?'N':'S',color,55);
    for(let j=0;j<3;j++){
      const a=(j/3+sign*p*1.55)*D;
      ring(cx,cy,139,a-sign*.83,a,sea,4);
      save(cx+139*cos(a),cy+139*sin(a),1,a+sign*PI/2,()=>arrow(-6,0,13,0,sea,5))
    }
  }else{
    ring(cx,cy,66,0,t*D,mute,2);
    text(cx,cy,'I = 0',white,24)
  }
  tag(cx,413,still?'الفيض لا يتغير':face?'عكس عقارب الساعة':'مع عقارب الساعة',still?mute:sea,270)
}
function slidingBar(g,s,p){
  const {text,rect,oval,stroke,arrow,bar,tag,dot,alpha,save}=g;
  const t=sat((p-.04)/.91),x=204+315*t,open=s.id===61;
  text(328,39,'المجال إلى داخل الصفحة',sky,24);
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    const a=118+56*i,b=144+58*j;
    oval(a,b,11,11,null,'#679cbb99',1.8);
    stroke([a-6,b-6,a+6,b+6],'#75afcb9c',2);stroke([a-6,b+6,a+6,b-6],'#75afcb9c',2)
  }
  bar(76,99,492,15);bar(76,356,492,15);
  bar(69,99,17,open?91:272,cop);if(open)bar(69,261,17,110,cop);
  save(x,235,1,PI/2,()=>bar(-161,-15,322,30,cop));
  if(s.id>59){text(x,77,'+',sun,30);text(x,402,'−',sky,30)}
  arrow(x+24,229,x+97,229,sun,4);
  if(!open&&t>0&&t<1){
    arrow(x-34,312,x-34,154,sea,4);
    for(let i=0;i<4;i++)dot(x,347-225*((p*1.7+i/4)%1),sea,4)
  }else if(open){text(78,226,'×',peach,29)}
  text(729,110,'الحركة',sun,21);arrow(670,149,788,149,sun,4);
  text(729,224,open?'الدائرة مفتوحة':'التيار الاصطلاحي',sea,20);
  if(open)tag(728,291,'I = 0',white,141);else arrow(728,345,728,258,sea,4.5);
  tag(726,411,open?'تبقى القطبية':'اليد اليمنى',white,208)
}

function pairedTraces(g,s,p){
  const {scope,field,tag,text,glow,alpha,arrow,instrument}=g;
  const i=s.id, mutual=i<107, flat=[78,104,120,129].includes(i);
  const fall=[85,112,124].includes(i), rise=[76,79,91,126].includes(i);
  const t=sat((p-.05)/.9);
  const r=(u,a,b)=>sat((u-a)/(b-a));
  const dn=fall?.16:.62, end=fall?.38:.93;
  const I=u=>flat?.87:.16+.72*((fall?1:ramp(u,.07,.38))-(rise?0:ramp(u,dn,end)));
  const pulse=z=>4*z*(1-z);
  const V=u=>flat?0:(fall?0:-pulse(r(u,.07,.38)))+(rise?0:pulse(r(u,dn,end)));
  const v=V(t),current=I(t);
  const k=v>0?sun:peach;
  const meter=[82,83,85,92,105].includes(i);
  text(216,40,mutual?'ملفان متجاوران':'الملف نفسه',white,22);
  if(mutual){
    const y=meter?140:209;
    field(66,y,123,38,12,current,p);
    g.coil(261,y,97,35,10,true);g.coil(261,y,97,35,10);
    glow(223,y,102,sea,current*.45);
    alpha(current,()=>arrow(172,y-16,336,y-16,sky,3));
    if(meter)g.save(221,374,.72,0,()=>instrument(0,0,.86*v,'G'));
    else{
      text(127,309,'الابتدائي',sea,21);text(307,309,'الثانوي',sun,21);
      tag(222,405,abs(v)<.001?'الفيض ثابت':v>0?'الفيض يقل':'الفيض يزداد',abs(v)<.001?mute:k,224)
    }
  }else{
    field(109,192,213,58,18,current,t);
    arrow(106,338,106+215*current,338,sea,4);
    text(58,338,'I',sea,22);
    text(60,392,'emf',sun,20);
    if(abs(v)<.01)text(218,392,'0',mute,21);
    else arrow(218-99*v,392,218+99*v,392,sun,4)
  }
  text(649,40,mutual?'تيار الابتدائي':'التيار في الملف',sea,22);
  scope(457,67,378,150,[[I,sea]],t);
  text(649,252,mutual?'جهد الثانوي لمرجع ثابت':'القوة الدافعة الذاتية',sun,21);
  scope(457,277,378,150,[[V,sun]],t);
  text(650,452,'الزمن',mute,18)
}
function coilReadout(g,s,p){
  const {tag,scope,field,text,stroke,rect,alpha,arrow,bar,glow}=g;
  const id=s.id,t=sat((p-.06)/.85),mutual=id<=97,fall=id===88;
  const [coeff,rate]=id<=88?[.06,fall?400:200]:mutual?[1,id===97?1:2]:id<=119?[.3,id===119?120:60]:id<=133?[.4,id>=132?1:3]:[1,1];
  const twin=id>=135;
  const name=mutual?'M':'L', k=fall?sky:sun;
  const voltage=unit(coeff*rate);
  if(twin){
    text(433,41,'جهد متساوٍ عند معدّلين مختلفين',white,23);
    for(let i=0;i<2;i++){
      const x=226+i*427,c=i?sky:sea;
      scope(x-167,90,334,145,[[u=>u*(1+i)*.5,c]],t);
      text(x,266,(1+i)+' A/s',c,24);
      tag(x,322,'|emf| = 1 V',white,232);
      alpha(.25+.75*ramp(t,.29,.8),()=>text(x,398,i?'L = 0.50 H':'L = 1 H',sun,29))
    }
    return
  }
  text(225,51,mutual?'تيار الملف الابتدائي':'تغيّر تيار الملف',sea,23);
  const current=u=>id<=88?(fall?5-4*u:1+4*u)/5:u;
  scope(38,83,392,197,[[current,sea]],t);
  if(id<=88){
    text(221,315,'I₁ = '+unit(current(t)*5)+' A',white,23);
    text(219,356,fall?'Δt = 0.010 s':'Δt = 0.020 s',mute,22)
  }else text(226,337,'|ΔI / Δt|',mute,23);
  tag(224,411,rate+' A/s',sea,224);
  text(644,50,mutual?'مقدار الجهد في الثانوي':'مقدار الجهد الذاتي',k,22);
  field(562,168,163,40,14,current(t),t);
  if(mutual){
    g.coil(578,267,130,26,15,true);g.coil(578,267,130,26,15);
    alpha(.35+.65*current(t),()=>glow(650,234,90,k,.5))
  }
  text(647,334,name+' = '+coeff+' H',white,23);
  tag(648,411,'|emf| = '+voltage+' V',k,237)
}
function linkedTurns(g,s,p){
  const {text,bar,coil,flux,alpha,arrow,glow,tag,stroke,rect}=g;
  const t=sat((p-.05)/.88),num=s.id>=150, n=12;
  text(213,45,'تغيّر الفيض في كل لفة',sea,22);
  flux(87,201,250,63,.35+.65*t,t,false);
  coil(86,201,250,63,n,true);
  arrow(52,201,371,201,sea,4);
  const grouped=num?'كل لفة مرسومة تمثّل عشر لفات':'اللفات مرتبطة بالفيض نفسه';
  for(let j=0;j<n;j++){
    const x=86+j*250/(n-1);
    alpha(.19+.81*sat(n*t-j),()=>{
      g.oval(x,201,23,63,null,g.shine(138,126,cop),10);
      glow(x,151,29,sun,.23)
    })
  }
  text(211,363,grouped,mute,19,374);
  tag(213,419,num?'ΔΦ = +0.001 Wb':'ΔΦ',sea,229);
  text(641,45,'مجموع التغيّر في اللفات',sun,22);
  for(let j=0;j<n;j++){
    const x=479+27*j;
    rect(x,108,19,109,4,'#112c3e','#517186');
    const h=103*sat(n*t-j);
    rect(x+2,215-h,15,h,3,sun);
  }
  const eq=num?'120 × 0.001 = 0.12 Wb':'N × ΔΦ';
  text(636,268,eq,sun,24);
  const notes={144:'ΔΦ',145:'emf = −N ΔΦ / Δt',146:'N ΔΦ',147:'N ΔΦ = L ΔI',148:'L = N ΔΦ / ΔI',149:'H = Wb / A',150:'ΔI = +0.40 A',151:'L = 0.30 H',152:'emf = −0.60 V'};
  alpha(.34+.66*ramp(t,.26,.88),()=>{
    text(637,345,notes[s.id],white,25);
    tag(642,421,num?(s.id===150?'Δt = 0.20 s':s.id===152?'L = 0.30 H':'emf = −0.60 V'):'تُحسب اللفات مرة واحدة',sky,295)
  })
}
function decayOrder(g,s,p){
  const {text,coil,bar,scope,arrow,tag,alpha,stroke,glow}=g;
  text(223,38,'ترتيب زوال التيار',white,24);
  text(632,38,'مقارنة نوعية مع الزمن',white,22);
  const t=sat((p-.04)/.94);
  for(let j=0;j<3;j++){
    const k=[sea,sun,sky][j],y=120+129*j;
    if(j)coil(93,y,242,30,17,true);
    if(j===2)bar(85,y-17,259,34);
    if(j)coil(93,y,242,30,17);else bar(85,y-7,259,14,cop);
    const f=u=>Math.exp(-[17,7.8,3.8][j]*u);
    alpha(f(t),()=>{glow(215,y,79,k,.5);arrow(123,y,306,y,k,4)});
    text(221,y+52,['سلك مستقيم','ملف هوائي','قلب حديدي'][j],k,20);
    scope(453,y-54,377,109,[[f,k]],t)
  }
}
function firstCut(i){
  if(i>=13&&i<=18)return spinningArea;
  if(i>=24&&i<=27||i===115||i===167)return compareRates;
  if(i>=44&&i<=51||i>=53&&i<=57||i===69||i===70)return poleFace;
  if(i>=58&&i<=61)return slidingBar;
  if(i>=86&&i<=88||i>=94&&i<=97||i===118||i===119||i>=130&&i<=133||i>=135&&i<=138)return coilReadout;
  if([76,78,79,82,83,85,92,93,104,105,111,112,113,116,120,125,126,127,128,129,166].includes(i))return pairedTraces;
  if(i>=144&&i<=152)return linkedTurns;
  if(i>=153&&i<=159)return decayOrder
}

export function showDetail(ctx,s,p){
  if(s.live||s.quiz||s.prior||s.intro||s.example)return false;
  const fn=s.key.startsWith('3-')&&firstCut(s.id);
  if(fn){fn(stage(ctx),s,p);return true}
  return s.key.startsWith("3-")?motor(ctx,s,p):phase(ctx,s,p)
}
