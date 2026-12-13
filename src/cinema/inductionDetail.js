// Film 3 · close-ups and visual proofs. The studio clock supplies all motion.
// The rotating machines are seen along their shafts. Positive rotation is
// counterclockwise. The motor and generator have different angular origins.
const {PI,sin,cos,abs,sqrt}=Math, turn=2*PI
const gold='#ffd085',aqua='#64ead9',sky='#8ed3ff',hot='#ff9874',ice='#e6f5ff',grey='#adc4d2',ink='#071520'
const metal=['#233442','#7b91a1','#d5e7f1','#889eaf','#374a56','#172937']
const copper=['#542315','#d77d43','#ffe6aa','#d46f36','#86391f','#542211']
const clip=x=>Math.max(0,Math.min(1,x))
const ease=x=>{x=clip(x);return x*x*(3-2*x)}
const deg=a=>Math.round(a*180/PI)+'°'
function studio(c){
  function fill(f,k,d=2){if(f){c.fillStyle=f;c.fill()}if(k){c.strokeStyle=k;c.lineWidth=d;c.stroke()}}
  function line(q,k,d=2,f){c.beginPath();c.moveTo(q[0],q[1]);for(let j=2;j<q.length;j+=2)c.lineTo(q[j],q[j+1]);if(f)c.closePath();fill(f,k,d)}
  function arc(x,y,r,a,b,k,d){c.beginPath();c.arc(x,y,r,a,b,b<a);fill(null,k,d)}
  function dot(x,y,r,f,k,d){c.beginPath();c.arc(x,y,r,0,turn);fill(f,k,d)}
  function box(x,y,w,h,r,f,k,d){c.beginPath();c.roundRect(x,y,w,h,r);fill(f,k,d)}
  function grad(x,y,w,h,stops=metal){
    let g=c.createLinearGradient(x,y,x+w,y+h)
    stops.forEach((stop,i)=>g.addColorStop(i/(stops.length-1),stop))
    return g
  }
  function txt(x,y,s,k=ice,size=21,max=430){
    c.font='bold '+size+'px "Segoe UI",Tahoma,Arial,sans-serif'
    c.fillStyle=k;c.textAlign='center';c.textBaseline='middle'
    c.direction=/[\u0600-\u06ff]/.test(s)?'rtl':'ltr';c.fillText(s,x,y,max)
  }
  function tag(x,y,s,k=aqua,w=320){
    box(x-w/2,y-21,w,42,12,'#061625f0',k+'62',1.5);txt(x,y,s,k,21,w-14)
  }
  function arrow(x,y,u,v,k,d=3){
    let length=Math.hypot(u-x,v-y);if(length<1)return
    let a=(u-x)/length,b=(v-y)/length,h=Math.min(d*3.8,length*.52)
    line([x,y,u-h*a*.7,v-h*b*.7],k,d)
    line([u,v,u-h*a-h*b*.51,v-h*b+h*a*.51,u-h*a+h*b*.51,v-h*b-h*a*.51],null,0,k)
  }
  function bloom(x,y,r,k,a){
    if(a<=0)return
    let g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,k);g.addColorStop(.3,k+'77');g.addColorStop(1,k+'00')
    c.save();c.globalAlpha*=clip(a);dot(x,y,r,g);c.restore()
  }
  function spin(x,y,r,a,da,k,d=3){
    let b=a+da,dir=Math.sign(da)
    arc(x,y,r,-a,-b,k,d)
    let u=x+r*cos(b),v=y-r*sin(b)
    arrow(u,v,u-dir*14*sin(b),v-dir*14*cos(b),k,d)
  }
  // An axis perpendicular to the screen. Dots come out, crosses go in.
  function axis(x,y,out,k,r=15){
    dot(x,y,r,ink,k,2.4)
    if(out)dot(x,y,r*.35,k)
    else for(let i of [-1,1])line([x-r*.47,y-i*r*.47,x+r*.47,y+i*r*.47],k,2.6)
  }
  function pointer(x,y,w,h,z,k){
    box(x,y,w,h,h/2,'#102c3a','#25495c',1)
    if(z>.004)box(x,y,w*z,h,Math.min(h/2,w*z/2),grad(x,y,0,h,[k+'88',k,k+'77']))
  }
  // Traces use normalized amplitudes. Each dot is an instantaneous reading.
  function graph(x,y,w,h,t,lines){
    box(x-11,y-11,w+22,h+22,10,'#061520ed','#376074',1.2)
    for(let j=1;j<8;j++)line([x+w*j/8,y,x+w*j/8,y+h],j%2?'#123040':'#224256',1)
    for(let j=0;j<=4;j++)line([x,y+h*j/4,x+w,y+h*j/4],j===2?'#98bcca':'#24404e',j===2?2:1)
    line([x+w*t,y-3,x+w*t,y+h+3],ice+'91',1.5)
    for(let [fn,k] of lines){
      let trail=[],ghost=[]
      for(let j=0;j<=120;j++){
        let u=j/120,v=y+h*(1-fn(u))*.5
        ghost.push(x+w*u,v);if(u<t)trail.push(x+w*u,v)
      }
      let a=x+w*t,b=y+h*(1-fn(t))*.5
      line(ghost,k+'57',2);if(trail.length)line([...trail,a,b],k,3.5)
      bloom(a,b,18,k,.6);dot(a,b,5.3,k,ink,1)
    }
  }
  function axle(x,y,r){
    dot(x,y,r,grad(x-r,y-r,2*r,r*1.6),ink,2)
    dot(x,y,r*.55,grad(x,y-r,0,1.5*r,metal.slice().reverse()),'#243743',1)
  }
  return {c,box,line,arc,dot,grad,txt,tag,arrow,bloom,spin,axis,pointer,graph,axle}
}
function poles(g,x,y){
  const {box,arrow,grad,txt}=g
  for(let i=-3;i<=3;i++)for(let j of [-1,0,1]){
    let u=x+j*90
    arrow(u-43,y+37*i,u+38,y+37*i,'#68dbfd65',1.9)
  }
  for(let d of [-1,1]){
    let l=x+d*167-26
    let colors=d<0?['#902732','#ff9b7a','#c63c3b','#6a1826']:['#155282','#77c6ee','#2875bb','#163269']
    box(l-3,y-129,58,258,10,grad(l,y-129,0,258),ink,3)
    box(l,y-124,52,248,8,grad(l,y-124,0,248,colors),ink,1)
    txt(l+26,y,d<0?'N':'S',ice,31)
  }
}
// End view. The copper span is the plane of the coil seen edge-on.
// The two conductors exchange positions after half a turn.
function rotor(g,x,y,a,mode){
  const {line,arc,dot,grad,arrow,axis,axle,spin}=g
  poles(g,x,y)
  arc(x,y,110,0,turn,'#96c8e156',1.5)
  for(let j=0;j<36;j++){
    let t=j*turn/36,r=j%9?114:120
    line([x+110*cos(t),y-110*sin(t),x+r*cos(t),y-r*sin(t)],j%9?'#82b0c266':ice,1.6)
  }
  let u=94*cos(a),v=-94*sin(a)
  line([x-u,y-v,x+u,y+v],ink,19)
  line([x-u,y-v,x+u,y+v],grad(x-u,y-v,2*u,2*v,copper),14)
  line([x-u-.8,y-v-2,x+u-.8,y+v-2],'#fff4c088',2)
  if(mode==='normal'||mode==='generator'){
    let n=a-PI/2
    arrow(x,y,x+130*cos(n),y-130*sin(n),aqua,4)
    arrow(x,y,x+130,y,sky,3)
    if(n>0)arc(x,y,47,0,-n,aqua,2)
  }
  if(mode==='force'){
    line([x-u,y-132,x-u,y+132],gold+'55',1.4)
    line([x+u,y-132,x+u,y+132],gold+'55',1.4)
  }
  for(let d of [-1,1]){
    let l=x+d*u,h=y+d*v
    dot(l,h,19,grad(l-20,h-20,40,40,copper),ink,1.5)
    if(mode==='force'){
      if(abs(u)>.0001){
        axis(l,h,d*u>0,d*u>0?aqua:hot,13)
        let sign=Math.sign(d*u)
        arrow(l,h-sign*20,l,h-sign*71,gold,4.5)
      }else dot(l,h,13,ink)
    }else dot(l,h,12,d>0?gold:'#b16339',ink,2)
  }
  axle(x,y,17)
  if(mode==='force')spin(x,y,126,a+.4,.86,aqua,3)
}
function brushes(g,x,y,a,segments=2){
  const {box,arc,line,txt,dot,grad,axle,spin}=g
  dot(x,y,104,grad(x-104,y-104,208,208),ink,2)
  dot(x,y,97,ink)
  for(let j=0;j<segments;j++){
    let b=-a+(j-.5)*turn/segments
    arc(x,y,72,b+.04,b+turn/segments-.04,grad(x,y-90,0,180,j%2?copper:copper.slice().reverse()),39)
    arc(x,y,90,b+.04,b+turn/segments-.04,j%2?sky:gold,4)
    line([x+34*cos(b+PI/segments),y+34*sin(b+PI/segments),x+53*cos(b+PI/segments),y+53*sin(b+PI/segments)],'#e89757',7)
  }
  axle(x,y,32)
  for(let d of [-1,1]){
    let u=x+d*121
    box(u-28,y-15,56,30,4,grad(u,y-15,0,30,['#19232c','#7c939f','#172331']),ink,2)
    box(u-18,y-20,36,40,4,grad(u,y-20,0,40),ink,2)
    txt(x+d*170,y,d>0?'+':'−',d>0?hot:sky,28)
  }
  spin(x,y,120,.32,2.31,aqua,3)
}


function motor(g,id,t){
  const {txt,tag,graph,arrow,axis,line,dot,box,grad,arc,pointer,spin,axle}=g
  const a=turn*t
  if([328,335,336,343,358].includes(id)){
    // A specific split ring half is painted gold throughout the shot.
    txt(218,40,'فرشتان ثابتتان ونصفا حلقة',gold,23)
    brushes(g,218,219,a)
    const positive=cos(a)>0,gap=abs(cos(a))<.038
    tag(218,409,gap?'لحظة تبدّل التلامس':positive?'النصف الذهبي يلامس الموجب':'النصف الذهبي يلامس السالب',gold,343)
    if(id===335||id===343){
      txt(664,40,'المقطع المواجه للمبدّل',aqua,23)
      rotor(g,664,219,a,'force')
      tag(664,409,id===335?'تنعكس قوة كل ضلع':'تستمر جهة العزم',aqua,332)
    }else{
      txt(650,46,'تيار المصدر مستمر',sky,22)
      graph(483,90,337,88,t,[[()=>.8,sky]])
      txt(650,236,id===336?'الاتجاه داخل الملف':'تيار ضلع متصل بالنصف الذهبي',gold,21)
      graph(483,281,337,112,t,[[u=>.82*Math.sign(cos(turn*u)),gold]])
      txt(650,438,id===328?'تبديل كل نصف دورة':'تمثيل للاتجاه فقط',grey,19)
    }
    return
  }
  if([337,357].includes(id)){
    txt(220,43,id===357?'ملفات تعمل بالتتابع':'مبدّل متعدد القطع',gold,24)
    brushes(g,220,226,a,8)
    if(id===357)for(let n=0;n<8;n++)g.dot(220+72*cos(a+n*PI/4),226-72*sin(a+n*PI/4),6,abs(cos(a+n*PI/4))>.9?ice:ink,gold,1)
    tag(220,408,'ملفات موزّعة على زوايا مختلفة',gold,352)
    // The two traces compare normalized shapes only, not a machine's speed.
    txt(650,46,'تغيّر العزم لملف واحد',sky,21)
    graph(481,85,342,93,t,[[u=>abs(cos(turn*u)),sky]])
    txt(650,230,'تنعيم العزم بتعدد الملفات',aqua,21)
    graph(481,268,342,93,t,[[u=>[0,1,2,3].reduce((s,j)=>s+abs(cos(turn*u+j*PI/4)),0)/2.62,aqua]])
    txt(650,418,'مقارنة شكلية عند دوران منتظم',grey,19)
    return
  }
  if([333,334].includes(id)){
    const b=PI*.5*t
    txt(215,42,'من وضع المستوى الموازي للمجال',gold,20)
    rotor(g,215,223,b,'normal')
    arc(215,223,49,0,PI/2-b,aqua,2.5)
    if(id===334)arc(215,223,67,0,-b,gold,2.5)
    tag(215,409,'السهم الفيروزي عمودي على الملف',aqua,362)
    txt(643,49,'الزاوية بين العمود والمجال',aqua,22)
    txt(643,103,'θ = '+deg(PI/2-b),aqua,32)
    txt(643,170,'دوران الملف من وضع البداية',gold,21)
    txt(643,213,deg(b),gold,28)
    txt(643,283,'مقدار العزم بالنسبة إلى أقصاه',ice,21)
    pointer(491,312,312,24,cos(b),aqua)
    txt(643,395,'sin θ = '+cos(b).toFixed(2),ice,30)
    return
  }
  if([344,345,346,347,348,349,350,351].includes(id)){
    const f=id===350?Math.min(1,t/.68):t
    const phase=id===350?turn*(2*f-f*f):a
    txt(219,43,id===350&&f===1?'توقّف الدوران':'تغيّر وضع الملف في المجال',gold,22)
    rotor(g,219,225,phase+PI/2,'generator')
    tag(219,412,id===350&&f===1?'ثبت الفيض المرتبط بالملف':'الفيض يتغير مع الدوران',aqua,340)
    if(id===346||id===344||id===350){
      txt(650,47,id===344?'متى ينشأ الجهد العكسي؟':'الفيض خلال اللفة',aqua,21)
      const angle=u=>id===350?turn*(2*clip(u/.68)-clip(u/.68)**2):turn*u
      graph(477,82,348,98,t,[[u=>cos(angle(u)),aqua]])
      txt(650,233,'الجهد الحركي داخل الملف',gold,21)
      graph(477,272,348,105,t,[[u=>sin(angle(u))*(id===350?1-clip(u/.68):1),gold]])
      txt(650,427,id===350?'ينتهي أثر الدوران عند التوقف':'قبل التبديل عند الفرشتين',grey,19)
    }else if(id===349){
      txt(651,48,'مصدران لتغيّر الفيض',aqua,23)
      txt(651,106,'ملف المحرّك يدور في المجال',ice,21)
      arrow(651,133,651,169,gold,4)
      tag(651,202,'جهد حركي يعارض المصدر',gold,307)
      txt(651,282,'ملف ثابت يتغير تياره',ice,21)
      arrow(651,307,651,344,sky,4)
      tag(651,379,'جهد الحث الذاتي',sky,307)
    }else{
      txt(642,57,'قطبا البطارية ثابتان',sky,23)
      box(559,97,165,55,10,grad(559,97,0,55),ink)
      box(559,97,54,55,8,grad(559,97,0,55,copper),ink)
      box(546,112,13,25,3,grad(546,112,0,25),ink)
      txt(522,124,'+',hot,28);txt(746,124,'−',sky,28)
      arrow(487,200,799,200,sky,5)
      txt(642,231,'دفع المصدر',sky,21)
      arrow(799,291,799-235*abs(sin(a)),291,gold,5)
      if(id===348)txt(665,264,'V',gold,20)
      txt(642,325,'جهد عكسي من الدوران',gold,21)
      tag(642,407,id===351?'لا تكفي الأسهم لحساب السرعة':id===345?'بمَ يُقاس الجهد العكسي؟':'جهد كهربي وحدته الفولت',ice,345)
    }
    return
  }
  if([331,338,339,340,341,342].includes(id)){conversion(g,id,t,id===342);return}
  let side=id===329||id===360
  // Slow at the dead point so the zero of the moment arm is visible.
  let u=id===329 ? .25+.15*(2*t-1)**3 : id===360 ? .75+.18*(2*t-1)**3 : id===332 ? .5*t : t
  let z=turn*u
  txt(216,41,'المجال من الشمال إلى الجنوب',sky,21)
  rotor(g,216,220,z,'force')
  tag(216,412,side?'القصور الذاتي يتجاوز وضع الصفر':id===327?'قوتان متساويتان ومتضادتان':id===330?'المجال من اليسار إلى اليمين':'محور الدوران في المنتصف',aqua,355)
  if([327,330,359].includes(id)){
    txt(652,43,id===327?'عزم الازدواج':'قاعدة فلمنج اليسرى',gold,24)
    for(let d of [-1,1]){
      let x=652+d*90
      axis(x,205,d>0,d>0?aqua:hot,19)
      arrow(x+23,205,x+86,205,sky,4)
      arrow(x,205-d*23,x,205-d*109,gold,5)
      txt(x,351,d>0?'تيار للخارج':'تيار للداخل',d>0?aqua:hot,20)
    }
    txt(652,403,'القوة بالذهبي والمجال بالأزرق',gold,20)
    if(id===327)spin(652,205,47,z,1.7,aqua,3)
    else for(let d of [-1,1])g.bloom(652+d*90,205+87*d*(id===330?-1:0),31,gold,.25+.2*cos(z))
  }else{
    txt(650,53,'العزم خلال دورة كاملة',gold,23)
    graph(481,103,341,154,u,[[v=>abs(cos(turn*v)),gold]])
    txt(650,304,'المسافة بين خطي عمل القوتين',aqua,20)
    const d=154*abs(cos(z))
    for(let k of [-1,1])line([650+k*d,344,650+k*d,382],aqua,3)
    line([650-d,363,650+d,363],aqua,4)
    txt(650,428,abs(cos(z))<1e-5?'العزم يساوي صفرًا':'العزم يتبع ذراع الازدواج',ice,20)
  }
}
// The same rotor can be driven by a supply or a mechanical shaft.
function conversion(g,id,t,isGen){
  const {txt,tag,arrow,grad,box,spin,axle,line,dot,bloom}=g
  const a=turn*t
  const focus={230:'تحويل شغل ميكانيكي إلى كهرباء',235:'تيار يمر في مقاومة حمل',236:'ما مصدر الطاقة؟',237:'دوران الملف يغيّر الفيض',238:'ينشأ جهد بالحث الكهرومغناطيسي',245:'مقاومة تتلقى طاقة المولّد',331:'تدور البكرة عند توصيل التيار',338:'ملف وبطارية ومغناطيس',339:'أي طاقة يستقبلها الجهاز؟',340:'قوتان تديران ملف المحرّك',341:'الطاقة الميكانيكية هي الناتج',342:'مسار التحويل في الدينامو'}
  txt(440,44,focus[id],gold,23)
  rotor(g,440,230,a+(isGen?PI/2:0),isGen?'generator':'force')
  let load=isGen?125:755,el=880-load
  if([237,238,245,340,341].includes(id)){
    let energy=(t*2)%1
    let x=126+628*energy,k=(energy>.5)===isGen?gold:aqua
    line([126,363,754,363],grey+'60',2)
    bloom(x,363,26,k,.8);arrow(x-18,363,x+7,363,k,3)
  }
  axle(load,209,79)
  for(let j=0;j<6;j++){
    let b=a+j*PI/3
    line([load+18*cos(b),209-18*sin(b),load+65*cos(b),209-65*sin(b)],ink,9)
  }
  axle(load,209,23)
  spin(load,209,92,a,.83,aqua,4)
  if(!isGen){
    box(el-66,174,132,71,9,grad(el,174,0,71),ink)
    box(el-66,174,42,71,8,grad(el,174,0,71,copper),ink)
    box(el-78,190,12,39,3,grad(el,190,0,39),ink)
    txt(el-43,209,'+',ink,29);txt(el+36,209,'−',ink,29)
  }else{
    box(el-76,161,152,96,10,'#09131d',grey,2)
    let v=sin(a)
    let q=[el-64,208,el-48,208]
    for(let j=0;j<8;j++)q.push(el-42+j*12,208+20*(j%2?1:-1))
    line([...q,el+48,208,el+64,208],gold,5)
    bloom(el,209,95,hot,v*v*.75)
  }
  txt(el,326,isGen?'مقاومة الحمل':'طاقة كهربائية',gold,20,197)
  txt(load,326,isGen?'شغل ميكانيكي':'حركة دورانية',aqua,20,205)
  for(let x of [211,640]){
    arrow(x,230,x+30,230,ice,3)
    dot(x+29*((t*3)%1),230,4,ice)
  }
  tag(440,416,[235,236,339].includes(id)?'حدّد المدخل والمخرج':isGen?'المولّد يحوّل الحركة إلى كهرباء':'المحرّك يحوّل الكهرباء إلى حركة',ice,405)
}


function generator(g,id,t){
  const {txt,tag,graph,axis,bloom,arc,line,dot,grad,box,arrow,axle,spin}=g
  if([230,235,236,237,238,245].includes(id)){
    conversion(g,id,t,true);return
  }
  if([225,231,239,246].includes(id)){
    // The split occurs at each zero of the induced voltage. A dot painted
    // onto each continuous ring makes the moving contact surface visible.
    const a=turn*t
    txt(220,43,'حلقتا انزلاق مستمرتان',sky,22)
    txt(660,43,'نصفا حلقة معزولان',gold,22)
    for(let x of [150,290]){
      dot(x,161,55,ink,grey,2)
      arc(x,161,39,0,turn,grad(x,114,0,95,copper),23)
      axle(x,161,26)
      let d=x===150?-1:1
      box(x-20+d*67,149,40,24,3,grad(x,149,0,24),ink,1)
      dot(x+39*cos(a),161-39*sin(a),5,sky,ink,1.5)
      spin(x,161,64,.55,1.76,sky,2.5)
    }
    g.c.save();g.c.translate(660,163);g.c.scale(.7,.7);brushes(g,0,0,a-PI/2);g.c.restore()
    graph(48,279,344,112,t,[[u=>sin(turn*u),sky]])
    graph(488,279,344,112,t,[[u=>abs(sin(turn*u)),gold]])
    txt(220,436,'خرج متردد',sky,21)
    txt(660,436,id===246?'مقدار متغير بإشارة واحدة':id===239?'يتغيّر نوع الخرج فقط':id===231?'تبديل التوصيل كل نصف دورة':'خرج نبضي موحّد الاتجاه',gold,21)
    if(id===231||id===246)g.bloom(660,163,88,gold,.36*abs(sin(a)))
    return
  }
  let u=t
  if([224,226].includes(id))u=t*.25
  if(id===227)u=.125+t*.125
  if(id===248)u=.5*t
  let a=turn*u
  txt(220,44,id===226?'البداية من وضع الفيض الأعظمي':id===228?'مواضع الصفر والقيم القصوى':'المجال ثابت والملف يدور',sky,22)
  rotor(g,220,220,a+PI/2,'generator')
  tag(220,411,'θ = '+deg(a),aqua,265)
  if([232,233,247,248].includes(id)){
    txt(656,47,'الفيض بالنسبة إلى قيمته العظمى',aqua,21)
    graph(487,83,340,97,u,[[v=>cos(turn*v),aqua]])
    txt(656,231,'الجهد بالنسبة إلى قيمته العظمى',gold,21)
    graph(487,267,340,97,u,[[v=>sin(turn*v),gold]])
    txt(656,422,id===247?'راقب ميل منحنى الفيض':id===233?'صفر الجهد عند أقصى فيض':'فرق ربع دورة بين المنحنيين',ice,20)
  }else{
    txt(656,55,'الجهد اللحظي للمولّد',gold,24)
    graph(489,113,333,173,u,[[v=>sin(turn*v),gold]])
    for(let i=0;i<=4;i++)txt(489+i*83.25,326,i*90+'°',grey,18)
    txt(656,383,id===229?'الإشارة تحدّد الاتجاه':'emf / emfₘₐₓ',ice,21)
    txt(656,423,(abs(sin(a))<.005?0:sin(a)).toFixed(2),gold,30)
  }
}
function heating(g,id,t){
  const {txt,tag,graph,bloom,line,box,pointer,grad,arrow}=g
  const wave=u=>sin(turn*u)
  if([261,262,263,264].includes(id)){
    txt(440,36,id===262?'حدّد المنحنى المتردد':id===263?'تتغير إشارة التيار عند عبور المحور':id===264?'اتجاه واحد للتيار النبضي':'اتجاه التيار بالنسبة إلى سهم المرجع',ice,23)
    for(let i=0;i<2;i++){
      let x=227+426*i,fn=i?u=>abs(wave(u)):wave,k=i?gold:aqua
      graph(x-166,106,332,151,t,[[fn,k]])
      arrow(x-62,316,x+62,316,grey,2)
      arrow(x,350,x+142*fn(t),350,k,5)
      txt(x,418,[261,262].includes(id)?i?'المنحنى الثاني':'المنحنى الأول':i?'نبضي موحّد الاتجاه':'متردد يغيّر اتجاهه',k,20)
    }
    return
  }
  if([255,258,259,260,274].includes(id)){
    let voltage=id===260,unit=voltage?'V':'I'
    txt(440,46,voltage?'لجهد جيبي بالقيمة العظمى المعطاة':'لتيار جيبي بالقيمة العظمى المعطاة',ice,23)
    graph(63,105,491,252,t,[[wave,aqua],[()=>1/sqrt(2),gold]])
    txt(703,121,'القيمة العظمى',aqua,20)
    txt(703,170,unit+'ₘₐₓ',aqua,27)
    arrow(703,203,703,266,gold,4)
    txt(771,233,'÷ √2',ice,21)
    txt(703,303,'القيمة الفعالة',gold,20)
    txt(703,348,unit+'ₑff ≈ 0.707 '+unit+'ₘₐₓ',gold,24)
    tag(439,426,id===260?'الفولت للجهد والأمبير للتيار':id===259?'عند الرجوع إلى العظمى نضرب في الجذر':id===255?'الخط الذهبي يمثل القيمة الفعالة':id===274?'تحقق من شكل الموجة قبل التعويض':'العامل خاص بالموجة الجيبية هنا',ice,481)
    return
  }
  if([254,256,271].includes(id)){
    txt(440,41,'طاقة التسخين المتراكمة في مقاومتين متماثلتين',ice,23,760)
    const heat=t-sin(2*turn*t)/(2*turn)
    for(let i=0;i<2;i++){
      let x=226+i*427,k=i?gold:aqua
      let v=i?1/sqrt(2):wave(t),sum=i?t:heat
      txt(x,90,i?'تيار مستمر بالقيمة الفعالة':'تيار متردد جيبي',k,22)
      graph(x-158,136,316,98,t,[[i?()=>1/sqrt(2):wave,k]])
      let q=[x-138,309,x-109,309]
      for(let j=0;j<14;j++)q.push(x-99+j*15,309+(j%2?1:-1)*21)
      q.push(x+109,309,x+138,309)
      box(x-133,270,266,78,23,grad(x,270,0,78,['#8dcaff38','#163642aa','#101c2d']),grey,1.4)
      line(q,'#5a3324',9);line(q,gold,5)
      for(let j=-1;j<=1;j++)bloom(x+j*65,309,84,hot,v*v*.67)
      pointer(x-154,377,308,20,sum,hot)
    }
    txt(440,439,id===256?'يتعلق التسخين بمربع شدة التيار':id===271?'الطاقة المتراكمة خلال دورة واحدة':'يتساوى الأثر الحراري في نهاية الدورة',hot,20)
    return
  }
  txt(264,43,'التيار وتغيّر اتجاهه',aqua,22)
  graph(55,82,422,123,t,[[wave,aqua]])
  txt(264,260,'قدرة التسخين في المقاومة',gold,22)
  graph(55,301,422,122,t,[[u=>wave(u)**2,gold],[()=>.5,hot]])
  txt(669,77,'متوسط التيار خلال دورة',aqua,20)
  txt(669,123,'0 A',aqua,27)
  txt(669,202,'متوسط قدرة التسخين',gold,21)
  txt(669,249,'½ Iₘₐₓ² R',hot,29)
  arrow(669,290,669,339,hot,4)
  tag(669,389,id===265?'Iₑff = Iₘₐₓ / √2':id===272?'مربع التيار موجب للنصفين':id===273?'تتساوى مساحتا التيار':'متوسط قدرة موجب',hot,318)
}


function balance(g,id,t){
  const {txt,tag,line,dot,grad,box,arrow,bloom}=g
  const energy=id>=307
  const [input,out,unit]=energy?[500,400,'J']:id===300?[60,54,'W']:[120,96,'W']
  const eta=out/input,loss=input-out
  const unknown=[293,307,308].includes(id),dx=300,mid=204,h=138,top=mid-h/2
  const split=top+eta*h
  txt(439,48,id===308?'ما النسبة التي تحدّد الكفاءة؟':energy?'انتقال الطاقة خلال الفترة نفسها':'ميزانية قدرة المحوّل تحت الحمل',ice,25)
  // Ribbon thicknesses, including the branch for losses, encode the amounts.
    box(77,top,dx,h,7,grad(78,top,0,h,['#224861','#508db1','#244966']),sky,1.5)
  line([377,top,799,top,799,split,377,split],null,0,'#247866')
  line([799,top-10,830,top+eta*h/2,799,split+10],null,0,'#247866')
  line([377,split,473,split,492,split+16,492,361,492-loss/input*h,361,492-loss/input*h,split+loss/input*h,377,mid+h/2],null,0,'#af583f')
  let width=h*(1-eta)
  arrow(492-width/2,348,492-width/2,391,hot,10)
  for(let i=0;i<25;i++){
    let x=78+730*((t*1.6+i/25)%1),y=top+(i%5+.5)*eta*h/5
    dot(x,y,3,x<377?sky:aqua)
  }
  for(let j=0;j<4;j++){
    let s=((t*2+j/4)%1)*(398+361-split)
    let x=Math.min(492-width/2,78+s)
    let y=split+width/2+Math.max(0,78+s-(492-width/2))
    if(y<363)dot(x,y,3,hot)
  }
  txt(216,103,'الدخل',sky,21)
  txt(637,103,'الخرج المفيد',aqua,21)
  tag(217,mid,input+' '+unit,ice,170)
  tag(632,top+eta*h/2,id===293?'? W':out+' '+unit,ice,170)
  txt(322,341,'الفقد',hot,21)
  txt(322,384,unknown?'؟':loss+' '+unit,hot,26)
  tag(684,339,unknown&&energy?'η = ?':'η = '+Math.round(eta*100)+'%',gold,197)
  txt(440,436,id===294?'96 W ÷ 12 V = 8 A':id===295?'الفقد يخفض تيار الخرج المحسوب':id===310?'من كل مئة جول تصل ثمانون إلى الحمل':energy?'نقارن الطاقتين خلال الزمن نفسه':'الخرج مع الفقد يساوي الدخل',ice,21,710)
}
function transformer(g,id,t){
  const {txt,tag,box,grad,graph,line,arrow,dot,pointer,arc}=g
  if([293,294,295,300,307,308,309,310].includes(id)){balance(g,id,t);return}
  if([280,284,285,311,318,319].includes(id)){
    const stepDown=id===285&&t>.5
    let k=stepDown ? .5 : 2
    let v=stepDown?1:.5,i=stepDown ? .5 : 1
    txt(440,42,id===280?'المقارنة وفق نسب اللفات':id===318?'نفترض كفاءة تساوي مئة بالمئة':id===311?'تغيّر نسبة الجهد مع ثبات الكفاءة':id===319?'زيادة الجهد مع ثبات القدرة':'محول مثالي تحت حمل مقاومي',ice,24)
    for(let j=0;j<2;j++){
      let x=220+440*j,rows=[[v*(j?k:1),sky,'الجهد'],[i*(j?1/k:1),gold,'التيار'],[v*i*2,aqua,'القدرة']]
      txt(x,100,j?'الثانوي':'الابتدائي',ice,22)
      for(let r=0;r<3;r++){
        let [ratio,color,name]=rows[r],y=162+84*r
        txt(x,y-15,name,color,20)
        pointer(x-162,y+10,324,23,ratio*ease(t*2),color)
        if(t>.5)dot(x-162+ratio*324*((2*t)%1),y+21,4,ice)
      }
    }
    tag(440,427,stepDown?'الخافض يقلّل الجهد ويزيد التيار':'الرافع يزيد الجهد ويقلّل التيار',aqua,455)
    return
  }
  if([296,297,298,299,301,290,291,282].includes(id)){
    const current=id===299,symbolic=id<=291
    txt(440,49,id===291?'أثر الكفاءة على جهد الثانوي':id===282?'ثبات نسبة التيارين في التقريب':'تقريب مسائل اللفات والكفاءة',gold,24)
    let fields=symbolic?['Vₚ','η / 100','Nₛ / Nₚ','Vₛ']:
      current?['0.30 A','1200','80','4.5 A']:['12 V','1200','0.90 × 200 V',id===296||id===297?'Nₛ':'80']
    let labels=symbolic?['جهد الابتدائي','معامل الكفاءة','نسبة اللفات','جهد الثانوي']:current?
      ['تيار الابتدائي','لفات الابتدائي','لفات الثانوي','تيار الثانوي']:['جهد الثانوي','لفات الابتدائي','تصحيح الجهد','لفات الثانوي']
    for(let j=0;j<4;j++){
      let x=120+212*j,k=j===2?gold:j===3?aqua:sky
      txt(x,127,labels[j],k,20,186)
      box(x-85,176,170,87,10,grad(x,176,0,87,['#0a1a26','#1d3444','#081926']),k,2)
      txt(x,218,fields[j],k,26,162)
      if(j<3)txt(x+106,218,j===2?'=':j===1&&!symbolic?'÷':'×',ice,24)
      pointer(x-85,293,170,11,clip(4*t-j),k)
    }
    txt(440,368,symbolic?'Iₛ / Iₚ = Nₚ / Nₛ':current?'1200 ÷ 80 = 15':id===296?'أوجد عدد لفات الثانوي':id===297?'Nₛ = Vₛ Nₚ / (0.90 Vₚ)':'14400 ÷ 180',ice,26)
    txt(440,420,id===301?'إهمال الكفاءة يغيّر النتيجة':'تُراعى شروط التقريب الوارد في المسألة',grey,20)
    return
  }
  const dc=[287,303,306,320].includes(id)
  const flux=u=>dc?ease((u-.1)/.38):sin(turn*u)
  const emf=u=>dc?-4*clip((u-.1)/.38)*(1-clip((u-.1)/.38)):-cos(turn*u)
  txt(215,43,dc?id===303?'هل يستمر الجهد المستحث؟':id===306?'بعد استقرار تيار الابتدائي':id===320?'متى يتوقف الحث؟':'توصيل مصدر مستمر':id===283?'رمزا الملفين':id===302?'قلب واحد وملفان معزولان':id===304?'رفع الجهد بالحث المتبادل':'الفيض المشترك في القلب',sky,22)
  for(let j=0;j<5;j++){
    let x=74-j*2,y=120+j*2
    box(x,y,297,196,18,grad(x,y,0,196),ink,1)
    box(x+42,y+42,213,112,6,ink,grey,1)
  }
  for(let j=0;j<2;j++){
    let x=j?342:87,k=j?gold:sky
    for(let i=0;i<(j?13:9);i++){
      let y=163+i*(j?10:15)
      box(x-40,y,80,11,5,grad(x-40,y,80,0,copper),ink,1)
      line([x-33,y+2,x+31,y+2],'#ffdd9977',1.4)
    }
    txt(x,364,j?'الثانوي':'الابتدائي',k,20)
    txt(x,399,j?'s':'p',k,22)
  }
  const f=flux(t)
  for(let j of [-1,1]){
    let y=225+j*77
    arrow(215+82*f*j,y,215-82*f*j,y,aqua,4)
  }
  txt(650,46,'الفيض المرتبط بالثانوي',aqua,21)
  graph(478,88,344,95,t,[[flux,aqua]])
  txt(650,234,'الجهد في الثانوي وفق مرجع الطرفين',gold,20)
  graph(478,277,344,95,t,[[emf,gold]])
  txt(650,427,dc?t>.48?'الفيض ثابت والجهد صفر':'جهد عابر عند تغيّر الفيض':id===305?'يتبع الجهد معدّل تغيّر الفيض':'الملفان معزولان كهربائيًا',ice,20)
}


function rod(g,id,t){
  const {txt,tag,dot,line,grad,axis,arc,arrow,box,pointer}=g
  if([194,195,197,216].includes(id)){
    let a=PI*t,x=213,y=265
    txt(220,52,id===195?'السرعة بالأخضر والمجال بالأزرق':id===197?'أقصى قطع عند التعامد':id===216?'احتفظ باتجاه القضيب ثابتًا':'القضيب عمودي على الشاشة',gold,21)
    axis(x,y,true,gold,22)
    txt(388,298,'B',sky,19)
    txt(76,106,'v',aqua,20)
    arc(x,y,157,0,-PI,'#32617a',2)
    arc(x,y,65,0,-a,aqua,3)
    arrow(x+26,y,x+181,y,sky,4)
    arrow(x+26*cos(a),y-26*sin(a),x+157*cos(a),y-157*sin(a),aqua,5)
    line([x+157*cos(a),y-157*sin(a),x+157*cos(a),y],gold+'a0',2)
    txt(220,338,'θ = '+deg(a),aqua,29)
    tag(220,412,'الزاوية بين السرعة والمجال',aqua,330)
    txt(650,51,'المركّبة القاطعة للمجال',gold,22)
    txt(650,102,'v sin θ',gold,27)
    g.graph(496,166,313,146,t,[[u=>sin(PI*u),gold]])
    txt(496,349,'0°',grey,19);txt(652,349,'90°',grey,19);txt(809,349,'180°',grey,19)
    txt(650,411,'|emf| / Bℓv = '+sin(a).toFixed(2),ice,24)
    return
  }
  const rev=id===201||id===217
  const closed=[199,200,215].includes(id)||id===202&&t>=.5
  const step=Math.min(3,Math.floor(t*4)),k=id===217?[0,2,1,3][step]:step,right=!rev||k===0||k===2,inside=!rev||k<2,up=right===inside
  const u=rev?Math.min(1,4*t-step):t
  const x=192+244*(right?u:1-u)
  txt(250,48,inside?'المجال إلى داخل الصفحة':'المجال إلى خارج الصفحة',sky,22)
  for(let j=0;j<8;j++)for(let l=0;l<4;l++)axis(100+49*j,139+49*l,!inside,'#5295bc',9)
  if(closed||id===202){
    for(let y of [100,327])box(55,y-6,432,12,4,grad(55,y-6,0,12),ink,1)
    line([58,100,58,177],grey,7);line([58,252,58,327],grey,7)
    line([58,177,closed?58:22,closed?252:232],gold,7)
    dot(58,177,7,ice);dot(58,252,7,ice)
    if(closed){
      arrow(x-38,100,86,100,aqua,3)
      arrow(86,327,x-38,327,aqua,3)
    }
  }
  box(x-14,79,28,267,7,grad(x-14,78,28,0,copper),ink,1)
  for(let d of [-1,1]){
    let positive=(d<0)===up
    dot(x,214+d*113,17,positive?hot:sky,ink,2)
    txt(x,214+d*113,positive?'+':'−',ink,24)
  }
  arrow(x+(right?19:-19),214,x+(right?101:-101),214,gold,4)
  if(closed){
    arrow(x,285,x,144,aqua,5)
    for(let j=0;j<4;j++)dot(x,298-162*((t*3+j*.25)%1),4,ice)
  }
  txt(254,404,id===196?'القضيب عمودي على السرعة والمجال':id===202?'أغلق الدائرة ليمر التيار':id===215?'السكتان موصلتان':id===199?'الطرف العلوي موجب':right?'الحركة إلى اليمين':'الحركة إلى اليسار',gold,21)
  txt(697,82,'قطبية الطرف العلوي',ice,22)
  tag(697,139,up?'موجب':'سالب',up?hot:sky,205)
  if([203,204,205].includes(id)){
    txt(697,223,'B = 0.50 T',sky,23)
    txt(697,264,'ℓ = 0.12 m',ice,23)
    txt(697,305,'|emf| = 0.30 V',hot,23)
    tag(697,389,id===203?'v = ?':id===204?'v = 5 m/s':'v = 18 km/h',gold,236)
  }else{
    txt(697,241,closed?'دائرة مغلقة':'دائرة مفتوحة',ice,22)
    tag(697,305,closed?'تيار في القضيب إلى أعلى':'فرق جهد دون مرور تيار',aqua,295)
    txt(697,397,rev?['الوضع الأول','عكس الحركة وحدها','عكس المجال وحده','عكس الحركة والمجال'][k]:'قاعدة فلمنج اليمنى',grey,21)
  }
}
function laminations(g,id,t){
  const {txt,tag,axis,box,grad,line,bloom,dot}=g
  txt(440,39,'مقطعان في قلب موصل عند زيادة الفيض إلى الداخل',ice,23,704)
  for(let half=0;half<2;half++){
    let x=213+454*half,n=half?(id===176||id===186?5:6):1
    for(let j=0;j<n;j++){
      let w=330/n,u=x-165+w*(j+.5)
      box(u-w/2+2,103,w-4,221,5,grad(u-w/2,103,w,221,['#2c4557','#90a8b9','#638399','#29404f']),ink,1.5)
      let a=w/2-(half?10:29),b=90
      axis(u,214,false,sky,12)
      for(let radius of (half?[1]:[1,.72,.43])){
        let q=[]
        for(let m=0;m<70;m++){
          let h=turn*m/69
          q.push(u+a*radius*cos(h),214-b*radius*sin(h))
        }
        line(q,'#402319',5);line(q,gold,2.3)
        let h=turn*t
        let l=u+a*radius*cos(h),y=214-b*radius*sin(h)
        let dx=-a*sin(h),dy=-b*cos(h),len=Math.hypot(dx,dy)
        g.arrow(l-7*dx/len,y-7*dy/len,l+7*dx/len,y+7*dy/len,hot,3.5)
        bloom(l,y,16,hot,.65)
      }
    }
    txt(x,366,half?'شرائح تفصلها طبقات عازلة':'قلب مصمت',half?aqua:gold,21)
  }
  tag(440,431,id===186||id===179?'تظل أسباب أخرى للفقد':'تصغر المسارات وتقل الخسارة الدوامية',ice,485)
}
// Each range has been matched to the production shot list. The original live
// takes, timed sound cues, retrieval pauses and worked-example cards pass through.
const selections={
  '3-eddy':[laminations,[[174,174],[176,176],[179,179],[186,186]]],
  '3-rod':[rod,[[193,197],[199,205],[215,217]]],
  '3-generator':[generator,[[223,233],[235,239],[245,248]]],
  '3-rms':[heating,[[254,265],[271,274]]],
  '3-transformer':[transformer,[[280,280],[282,287],[290,291],[293,311],[318,320]]],
  '3-motor':[motor,[[327,351],[357,360]]]
}
export function detail(ctx,s,p){
  const cut=selections[s.key]
  if(!cut||s.live||s.quiz||s.example||s.prior||s.intro||!cut[1].some(([a,b])=>s.id>=a&&s.id<=b))return false
  ctx.save()
  try{cut[0](studio(ctx),s.id,clip(p))}finally{ctx.restore()}
  return true
}
