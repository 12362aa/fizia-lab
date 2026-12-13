// Chapter 4 • animated inserts, pp. 90–105. Each diagram uses its own
// reference axis. Phase is voltage relative to current in the series cuts.
// Ratios without units are normalized, never readings of a simulated meter.
const { sin, cos, abs, PI, hypot, sqrt } = Math;
const tau = 2 * PI;
const green = '#60efd5', gold = '#ffcf76', blue = '#85c9ff', red = '#ff966b';
const fog = '#b1ccd9', ink = '#eefaff', dim = '#395564', dark = '#071b2b';
const sat = x => Math.min(1, Math.max(0, x));
function ease(p, a = 0, b = 1) {
  const r = sat((p - a) / (b - a));
  return r * r * (3 - 2 * r);
}
const pretty = (x, digits = 2) => String(+x.toFixed(digits));
const sine = u => sin(tau * u);
const current2 = u => sine(u) ** 2;
const whole = p => ease(p, .02, .98);


function tools(ctx) {
  const grad = (y, h, ...colors) => {
    const g = ctx.createLinearGradient(0, y, 0, y+h);
    colors.forEach((k,i) => g.addColorStop(i/(colors.length-1), k));
    return g;
  };
  const render = (fill, stroke, w) => {
    if (fill) { ctx.fillStyle = fill; ctx.fill() }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke() }
  };
  function text(x,y,str,k=ink,size=22,max=810) {
    ctx.fillStyle = k;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = /[\u0600-\u06FF]/.test(str) ? 'rtl' : 'ltr';
    ctx.font = 'bold ' + size + 'px "Segoe UI",Tahoma,Arial,sans-serif';
    ctx.fillText(str,x,y,max);
  }
  function line(x,y,u,v,k=dim,w=2) {
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(u,v); render(null,k,w);
  }
  function dash(x,y,u,v,k=fog,w=1.5) {
    ctx.setLineDash([5,7]); line(x,y,u,v,k,w); ctx.setLineDash([]);
  }
  function arrow(x,y,u,v,k,w=4) {
    const a = Math.atan2(v-y,u-x), d = Math.min(hypot(u-x,v-y)*.45,w+10);
    if (d < 1) return;
    line(x,y,u,v,k,w);
    for (const z of [-.55,.55]) line(u,v,u-d*cos(a+z),v-d*sin(a+z),k,w);
  }
  function box(x,y,w,h,fill,stroke=null,r=10) {
    if (w <= 0 || h <= 0) return;
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r); render(fill,stroke,1.5);
  }
  function oval(x,y,w,h,fill,stroke,width=2) {
    ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,tau); render(fill,stroke,width);
  }
  function light(x,y,k,r=6) {
    oval(x,y,r*2.5,r*2.5,k+'21'); oval(x,y,r,r,k,ink,1.4);
  }
  function meter(x,y,w,t,k,h=14) {
    box(x,y-h/2,w,h,'#183043',dim,7);
    box(x,y-h/2,w*sat(t),h,grad(y-h/2,h,k,k+'a0'),null,7);
  }
  function panel(x,y,w,h) {
    box(x,y,w,h,grad(y,h,'#0c2638ef','#041523eb'),'#365665',18);
  }
  function graph(x,y,w,A) {
    for (let j=0;j<=8;j++) line(x+w*j/8,y-A,x+w*j/8,y+A,'#294553',1);
    for (let j=-2;j<=2;j++) line(x,y+A*j/2,x+w,y+A*j/2,j===0?'#7198a7':'#294553',j===0?2:1);
  }
  function path(x,y,w,A,fn,k,t=1,width=4,fill=null) {
    const end = sat(t), samples = Math.max(1,Math.ceil(w*end/3));
    ctx.beginPath(); ctx.moveTo(x,y-A*fn(0));
    for (let j=1;j<=samples;j++) {
      const u = end*j/samples;
      ctx.lineTo(x+u*w,y-A*fn(u));
    }
    render(null,k,width);
    if (fill) {
      ctx.lineTo(x+end*w,y); ctx.lineTo(x,y); ctx.closePath(); render(fill);
    }
  }
  function cursor(x,y,w,A,fn,k,t) {
    const a = x+t*w, b = y-A*fn(t);
    path(x,y,w,A,fn,k+'50',1,2.5);
    path(x,y,w,A,fn,k,t);
    line(a,y,a,b,k,2.5); light(a,b,k);
  }
  function banner(name,foot,k=gold) {
    text(440,35,name,ink,25);
    box(96,414,688,49,'#061621e6','#385465',20);
    text(440,438,foot,k,22,665);
  }
  return {ctx,grad,text,line,dash,arrow,box,oval,light,meter,panel,graph,path,cursor,banner};
}

// A common timebase makes the relative displacement observable even at zero.
function oscillograms(g,id,p) {
  const {panel,banner,graph,dash,text,cursor,line,arrow,light} = g;
  const coil = id===67 || id===68;
  const cap = id>=106;
  const normalized = id===49 || id===57 || id===58;
  const slope = id===68 || id===111;
  const start = id===110 ? .5 : 0;
  const inspect = [49,68,108,111].includes(id);
  const t = start + (inspect ? (Math.floor(4*p)+whole(4*p%1))/4 : p) * ([109,110].includes(id) ? .5 : 1);
  const upper = cap ? 'v / Vmax' : 'i / Imax';
  const lower = cap ? 'i / Imax' : 'v / Vmax';
  const second = u => coil || cap ? cos(tau*u) : sine(u);
  const firstK = cap ? gold : green, lastK = cap ? green : gold;
  const x = 176, w = 640, A = 59, y = 150, z = 315;
  const atPeak = abs(sine(t))>.98;
  const foot = slope
    ? (atPeak ? 'عند القمة أو القاع ينعدم الميل' : 'أكبر مقدار للميل عند عبور الصفر')
    : normalized ? 'كل موجة مقسومة على قيمتها العظمى'
    : cap ? 'التيار يسبق جهد المكثف بربع دورة'
    : coil ? 'جهد الملف يسبق التيار بربع دورة'
    : 'يمر الجهد والتيار بالصفر معًا';
  const heading = {49:'توافق الطور مع اختلاف الوحدات',57:'مقارنة الموجتين بعد التطبيع',58:'الأمبير والفولت في الطور نفسه',68:'ميل منحنى التيار وجهد الملف',108:'جهد اللوح المرجعي وتياره',109:'النصف الموجب لجهد المكثف',110:'النصف السالب لجهد المكثف',111:'ميل منحنى الجهد وتيار المكثف'}[id];
  banner(heading || (coil?'ملف مثالي':cap?'مكثف مثالي':normalized?'مقياسان مختلفان وطور واحد':'مقاومة أومية'),foot);
  panel(24,68,832,327);
  graph(x,y,w,A); graph(x,z,w,A);
  for (const [Y,name,color] of [[y,upper,firstK],[z,lower,lastK]]) {
    text(100,Y-14,name,color,20);
    text(100,Y+17,pretty(Y===y?sine(t):second(t)),ink,20);
  }
  if (coil || cap) {
    arrow(x,233,x+w/4,233,fog,2.5); line(x,224,x,242,fog);
    text(x+w/4+39,233,'T / 4',fog,18);
  } else {
    for (let j=1;j<=3;j++) dash(x+j*w/4,y-A,x+j*w/4,z+A,dim);
  }
  dash(x+t*w,y-A-5,x+t*w,z+A+5,ink);
  cursor(x,y,w,A,sine,firstK,t); cursor(x,z,w,A,second,lastK,t);
  if (slope) {
    const a = x+t*w, b = y-A*sine(t), slopeY = -A*tau*cos(tau*t)/w;
    const l = Math.min(70,w*t+10), r = Math.min(70,w*(1-t)+10);
    line(a-l,b-l*slopeY,a+r,b+r*slopeY,red,3); light(a,b,firstK);
  }
  if ([109,110].includes(id)) {
    const polarity = id===109?'+':'−';
    const region = abs(sine(t)), q = id===109 ? t : t-.5;
    text(617,232,'Q / Qmax = '+polarity+pretty(region),firstK,18);
    text(764,232,q<.25?'شحن':'تفريغ',ink,18);
  }
}



// Phasor translations show the head-to-tail construction. No scalar sum.
function triangles(g,id,p) {
  const {ctx,banner,panel,line,arrow,dash,text,light,graph,cursor} = g;
  const minus = id>=166;
  const compare = id===169 || id===176;
  const zView = [148,168,169,176,177].includes(id);
  const numerical = id===159;
  const swing = [153,170].includes(id);
  const t = ease(p,.05,.94);
  const ratio = swing ? (minus ? 1/(1+2*t) : .32+.68*t) : .75;
  const phi = Math.atan(ratio);
  const title = id===167?'تيار واحد في المقاومة والمكثف':id===177?'طول الوتر يحدد مقدار المعاوقة':compare?'نفس المعاوقة وزاويتان متعاكستان':numerical?'محصلة الجهدين في مثال الدرس'
    : swing?'أثر زيادة التردد مع ثبات جهد المصدر':zView?'مثلث المعاوقة':'جهد المقاومة على محور التيار';
  const foot = compare?'| Z | = √(R² + X²)':numerical?'I = 80 / 50 = 1.6 A'
    : swing?minus?'تقل المفاعلة السعوية فيزداد التيار':'تزيد المفاعلة الحثية فيقل التيار'
    : zView?minus?'المعاوقة موجبة والجهد متأخر':'المعاوقة هي طول الوتر'
    : minus?'جهد المكثف متأخر بربع دورة':'جهد الملف متقدم بربع دورة';
  banner(title,foot);
  function triangle(cx,sgn) {
    panel(cx-204,69,408,326);
    const X = cx-141, Y = sgn>0 ? 325 : 140;
    const w = swing ? 221*cos(phi) : 205, h = w*ratio;
    const comp = sgn>0 ? 'L' : 'C', co = sgn>0 ? blue : red;
    const origin = [147,166,169].includes(id);
    const t1 = ease(p,.0,.4), t2 = ease(p,origin ? .02 : .26,origin ? .36 : .68), t3 = ease(p,.52,.93);
    const top = Y-sgn*h, tip = X+w;
    const a = swing ? 1 : t1, b = swing ? 1 : t2, d = swing ? 1 : t3;
    const dX = swing || !origin ? 1 : ease(p,.34,.63);
    line(X-14,Y,cx+166,Y,dim);
    dash(X,top,tip,top,dim); dash(tip,Y,tip,top,dim);
    arrow(X,Y,X+w*a,Y,green,5);
    arrow(X+w*dX,Y,X+w*dX,Y-sgn*h*b,co,5);
    if (b>.96) {
      line(tip-16,Y,tip-16,Y-sgn*16,fog);
      line(tip-16,Y-sgn*16,tip,Y-sgn*16,fog);
    }
    ctx.beginPath(); ctx.arc(X,Y,73,0,-sgn*phi*d,sgn>0); ctx.strokeStyle=gold; ctx.lineWidth=3; ctx.stroke();
    arrow(X,Y,X+w*d,Y-sgn*h*d,gold,5);
    text(cx,sgn>0?99:365,sgn>0?'RL      θ > 0':'RC      θ < 0',co);
    text(X+w/2,Y+sgn*28,numerical?'VR = 64 V':zView?'R':'VR',green,21);
    text(tip+49,Y-sgn*h/2,numerical?'48 V':(zView?'X':'V')+comp,co,21);
    text(X+w*.41,Y-sgn*(h*.52+33),numerical?'80 V':zView?'Z':'V',gold,23);
    if (d>.05) light(X+w*d,Y-sgn*h*d,gold,4.5);
  }
  triangle(223,minus&&!compare?-1:1);
  if (compare) { triangle(657,-1); return }
  panel(453,69,408,326);
  const angle = phi*(minus?-1:1);
  const amp = swing ? cos(phi) : 1;
  text(657,106,zView?'زاوية الجهد بالنسبة للتيار':'تعاقب الجهد والتيار',ink,21);
  graph(480,223,351,79);
  dash(480+351*p,144,480+351*p,302,dim);
  cursor(480,223,351,79,u=>amp*sine(u),green,p);
  cursor(480,223,351,79,u=>sin(tau*u+angle),gold,p);
  text(547,350,swing?'I / (V / R)':'i / Imax',green,18);
  text(749,350,'v / Vmax',gold,18);
}

function cancellation(g,id,p) {
  const {panel,banner,arrow,line,dash,light,text,meter} = g;
  const resonant = id===271;
  const numeric = id===195;
  const title = id===185?'طرح جهدي الملف والمكثف أولًا':id===196?'المفاعلتان في اتجاهين متضادين':resonant?'عند الرنين يتعادل الجهدان':numeric?'مثال الدرس بالجهود الفعالة'
    : [184,188].includes(id)?'كيف يفوق جهد الملف جهد المصدر؟':'اتجاهان متضادان على محور واحد';
  banner(title,resonant?'VL = VC      •      V = VR':numeric?'V = √(40² + 30²) = 50 V'
    : [184,188].includes(id)?'VL > V      •      VL − VC < V':'V = √(VR² + (VL − VC)²)');
  panel(26,70,461,326); panel(506,70,346,326);
  const emphasize = [184,185,196].includes(id);
  const t1=ease(p,0,.35), t2=ease(p,emphasize ? 0 : .2,.6), t3=ease(p,emphasize ? .15 : .45,.8), t4=ease(p,.6,.99);
  const x=130, y=337, b=239, h=218, c=resonant?h:h*5/8;
  const d=h-c;
  line(48,y,445,y,dim);
  arrow(x,y,x+(b-x)*t1,y,green,5);
  arrow(b,y,b,y-h*t2,blue,5);
  arrow(b+27,y-h,b+27,y-h+c*t3,red,5);
  dash(b,y-h,b+27,y-h,fog); dash(b,y-d,420,y-d,fog);
  arrow(x,y,x+(b-x)*t4,y-d*t4,gold,5);
  if (resonant) light(b,y,gold,4+3*sine(p));
  else arrow(368,y,368,y-d*t4,gold,5);
  text(160,365,numeric?'40 V':'VR',green);
  text(b-40,y-h+27,numeric?'80 V':'VL',blue);
  text(b+75,y-h+27,numeric?'50 V':'VC',red);
  text(383,205,numeric?'30 V':'VL − VC',gold);
  if (resonant) text(380,250,'= 0',gold,24);
  text(680,111,'مقارنة المقادير',ink,22);
  const values = [['VL',blue,1,t2],['VC',red,c/h,t3],['VR',green,.5,t1],['V',gold,hypot(.5,d/h),t4]];
  for (const [j,[name,k,r,t]] of values.entries()) {
    const at=170+55*j;
    text(558,at,name,k,21); meter(596,at,211,t*r,k,18);
  }
}

function twinPower(g,id,p) {
  const {panel,banner,text,meter,graph,path,dash,light} = g;
  const example = id===218;
  const eff = [10,24,29,41,207].includes(id);
  const title = id===10?'متوسط التيار صفري مع استمرار التسخين':id===29?'القراءة المستقرة تقيس القيمة الفعالة':id===41?'تمييز القمة عن القيمة الفعالة':id===205?'أين تستهلك القدرة المتوسطة؟':id===220?'القدرة اللحظية غير سالبة':example?'مثال ص ٩٩':eff?'مقارنة الأثر الحراري خلال دورة':'المقاومة الأومية في نصفي الدورة';
  const foot = example?'P = 2² × 20 = 80 W':id===207?'Imax² R = 2 P':eff?'Ieff = Imax / √2':'P = Ieff² R';
  banner(title,foot);
  panel(23,65,532,329); panel(573,65,284,329);
  const t = [10,41,205,207].includes(id) ? .5*ease(p,0,.46)+.5*ease(p,.54,1) : p, x=109, w=410, a=x+w*t;
  graph(x,158,w,61);
  text(66,158,'i',green,24);
  path(x,158,w,61,sine,green+'72',1,2);
  path(x,158,w,61,sine,green,t,4,green+'22');
  dash(a,92,a,363,fog);
  light(a,158-61*sine(t),green);
  text(66,314,'i²R',gold,22);
  for(let j=0;j<5;j++) g.line(x+j*w/4,249,x+j*w/4,363,dim,1);
  g.line(x,363,x+w,363,dim);
  path(x,363,w,112,current2,gold+'72',1,2);
  path(x,363,w,112,current2,gold,t,4,gold+'39');
  dash(x,307,x+w,307,red,2.4);
  light(a,363-112*current2(t),gold);
  if (eff) dash(x,158-61/Math.SQRT2,x+w,158-61/Math.SQRT2,blue,2.4);
  if (example) {
    text(715,107,'Ieff = 2 A',green);
    text(715,151,'R = 20 Ω',fog);
    text(715,209,'القدرة اللحظية',ink);
    text(715,246,pretty(current2(t)*160,1)+' W',gold,26);
    meter(609,283,211,current2(t),gold);
    text(715,338,'P = 80 W',red,25);
  } else if (eff) {
    text(715,112,'تراكم الحرارة',ink);
    text(715,166,'تيار متردد',gold,20);
    // Integral of 2 sin²(2πt), scaled to the heat evolved in one cycle.
    meter(605,201,215,t-sin(2*tau*t)/(2*tau),gold,18);
    text(715,252,'مستمر مكافئ',blue,20);
    meter(605,288,215,t,blue,18);
    text(715,346,'نفس المقاومة',fog,19);
  } else {
    text(715,114,'قدرة لحظية',gold);
    meter(600,156,230,current2(t),gold,19);
    text(715,223,'متوسط دورة',red);
    meter(600,263,230,.5,red,19);
    text(715,335,'i²R ≥ 0',ink,25);
  }
}


// Frequency ratio r runs from 1/2 to 3/2. XL/R=2r and XC/R=2/r
// describe one fixed circuit. Each vertical scale is labelled separately.
function sweep(g,id,p) {
  const {panel,banner,text,line,dash,meter,path,light} = g;
  const chart = [186,187,197,251,255].includes(id);
  const power = [209,210,211,217,263].includes(id);
  const title = id===255?'بقاء المقاومة الأومية عند الرنين':id===197?'المعاوقة لا تقل عن المقاومة':id===209?'هل مضاعفة التردد تضاعف القدرة؟':id===211?'مقاومة موجبة وثابتة':id===263?'قدرة مصباح أومي عند تغيير التردد':id===272?'المقاومة تحدّ من قيمة التيار':id===186?'من الخواص السعوية إلى الحثية':chart?'تقاطع المفاعلتين وأقل معاوقة'
    : power?'القدرة المتوسطة مع تغيّر التردد':'قمة التيار عند الرنين';
  const atPeak = id!==186 && id!==187 && id!==209 && id!==217;
  const t = atPeak ? .5*ease(p,0,.93) : ease(p,0,.49)*.5+ease(p,.51,1)*.5;
  const ratio = u=>u+.5, xl=u=>2*ratio(u), xc=u=>2/ratio(u);
  const z=u=>hypot(1,xl(u)-xc(u)), I=u=>1/z(u), P=u=>I(u)**2;
  const isPeak = abs(t-.5)<.0001;
  const foot = chart ? isPeak?'XL = XC      •      Z = R'
    : t<.5?'XC > XL      •      θ < 0':'XL > XC      •      θ > 0'
    : power?'P = Ieff² R     •     R > 0':'Ieff = Veff / Z     •     Z ≥ R > 0';
  banner(title,foot);
  panel(22,68,543,327); panel(582,68,275,327);
  const x=64, y=332, w=462, h=195, a=x+t*w;
  for(let j=0;j<5;j++) {
    line(x+j*w/4,y-h,x+j*w/4,y,dim,1);
    line(x,y-h*j/4,x+w,y-h*j/4,dim,1);
  }
  dash(x+w*.5,y-h-11,x+w*.5,y+5,ink,2);
  line(a,y-h,a,y,gold,2);
  text(x,363,'½ f₀',fog,18); text(x+w/2,363,'f₀',ink,20); text(x+w,363,'1.5 f₀',fog,18);
  const list = chart ? [['XL / R',xl,blue],['XC / R',xc,red],['Z / R',z,gold]]
    : power ? [['I / I₀',I,green],['P / P₀',P,gold]] : [['I / I₀',I,green]];
  const scale = chart ? h/4 : h;
  for (const [i,[name,fn,k]] of list.entries()) {
    text(x+(i+.5)*w/list.length,104,name,k,20);
    path(x,y,w,scale,fn,k+'73',1,3);
    path(x,y,w,scale,fn,k,t,4);
    light(a,y-scale*fn(t),k,5);
  }
  if (chart) dash(x,y-scale,x+w,y-scale,green);
  text(719,105,'f / f₀ = '+pretty(ratio(t)),ink,22);
  const readings = power ? [['I / I₀',I,green],['P / P₀',P,gold]] : [['Z / R',z,gold],['I / I₀',I,green]];
  for (const [i,[name,fn,k]] of readings.entries()) {
    const Y=157+i*76;
    text(719,Y,name+' = '+pretty(fn(t)),k,20);
    meter(608,Y+32,219,fn(t)/(fn===z?4:1),k);
  }
  text(718,314,'عند الرنين',fog,18);
  text(718,352,power?'P₀ = I₀² R':'I₀ = Veff / R',ink,20);
}

function ratios(g,id,p) {
  const {panel,banner,text,meter,line,path,light,dash} = g;
  const inductive = id===69, cap = id===112;
  const reactive = inductive || cap;
  const changeR = id===50 && p<.5;
  const t = id===50 ? ease(2*p-(changeR?0:1)) : whole(p);
  const variable=changeR?'R':id===50?'V':reactive?'f':'I';
  const fn = u=>1+u, reciprocal = u=>1/(1+u), square = u=>(1+u)**2;
  const curves = changeR ? [['R',fn,blue,2],['I',reciprocal,green,2]]
    : inductive ? [['XL',fn,blue,2],['I',reciprocal,green,2]]
    : cap ? [['XC',reciprocal,red,2],['I',fn,green,2]]
    : [['I',fn,green,4],['P',square,gold,4]];
  const foot = changeR?'جهد ثابت':inductive?'جهد ثابت وحث ذاتي ثابت':cap?'جهد ثابت وسعة ثابتة':'مقاومة ثابتة';
  banner('النسبة إلى القيمة الابتدائية',foot);
  panel(27,66,473,329); panel(519,66,334,329);
  const x=94,y=339,w=360,h=205;
  const max=curves[0][3];
  for(let j=0;j<=max;j++) {
    line(x,y-j*h/max,x+w,y-j*h/max,dim,1);
    text(64,y-j*h/max,String(j),fog,17);
  }
  text(271,102,variable+' / '+variable+'₀',ink,21);
  text(x,364,'1',fog,18); text(x+w,364,'2',fog,18);
  dash(x+t*w,y-h,x+t*w,y,ink);
  text(685,110,variable+' / '+variable+'₀ = '+pretty(fn(t)),ink,22);
  for(const [i,[name,f,k]] of curves.entries()) {
    path(x,y,w,h/max,f,k+'60',1,3); path(x,y,w,h/max,f,k,t,4);
    light(x+w*t,y-h*f(t)/max,k,5);
    text(685,184+i*94,name+' / '+name+'₀ = '+pretty(f(t)),k,22);
    meter(553,224+i*94,264,f(t)/max,k,18);
  }
}

// Positive current points away from the reference plate while it discharges.
// The damped cut uses a normalized series RLC solution. Time and component
// values are deliberately omitted so no decay rate is attributed to the book.
function exchange(g,id,p) {
  const {panel,banner,text,line,arrow,box,oval,grad,graph,path,light,dash,meter} = g;
  const loss = [228,236,245].includes(id);
  const span = {226:[0,.25],227:[.25,.5],231:[0,.25],232:[.25,.5],233:[0,.5],234:[.5,.75]}[id];
  const t = span ? span[0]+(span[1]-span[0])*whole(p) : (id===243 ? (Math.floor(4*p)+whole(4*p%1))/4 : p);
  const a = loss ? 1.65 : 0, w = loss ? 3*tau : tau;
  const charge = u=>Math.exp(-a*u)*(cos(w*u)+a/w*sin(w*u));
  const current = u=>Math.exp(-a*u)*hypot(w,a)/w*sin(w*u);
  const q = charge(t), i = current(t);
  const fields = id===235 || id===242;
  const title = id===228?'فقد الطاقة مع كل اهتزازة':id===245?'التبدد في دائرة حقيقية':id===242?'نسبة الطاقة في كل مجال':id===244?'قمة التيار توافق الصفر في الشحنة':loss?'تضاؤل القمم مع فقد الطاقة':fields?'من المجال الكهربي إلى المغناطيسي والعكس':'قطبية المكثّف واتجاه التيار';
  const foot = loss?'رسم نوعي دون تدريج زمني':fields?'الطاقة الكلية ثابتة في النموذج المثالي'
    : span ? ['بداية دورة','ربع دورة','نصف دورة','ثلاثة أرباع دورة'][4*span[1]]:'التيار الأعظمي يوافق انعدام الشحنة';
  banner(title,span ? 'نهاية اللقطة بعد '+foot : foot);
  panel(25,70,410,323); panel(452,70,401,323);
  const copper=grad(145,133,'#ffedbe','#ca6331','#652e18','#ffac6a','#98441a');
  const silver=grad(132,155,'#718599','#e5f5ff','#607b92','#cbeaff');
  text(128,106,'المكثف',gold); text(325,106,'الملف',blue);
  for(const [x,k] of [[85,1],[169,-1]]) {
    box(x-6,148,12,127,silver,fog,4);
    for(let j=0;j<5;j++) {
      const y=164+24*j;
      if(abs(q)>(j+.15)/5) {
        const col = q*k>0 ? red : blue;
        oval(x-k*20,y,8,8,col);
        line(x-k*20-4,y,x-k*20+4,y,dark,2);
        if (q*k>0) line(x-k*20,y-4,x-k*20,y+4,dark,2);
      }
      arrow(127-31*q,y,127+31*q,y,gold,2.6);
    }
  }
  for (let j=0;j<8;j++) {
    oval(275+j*14,211,12,56,null,'#1c1112',9);
    oval(275+j*14,211,12,56,null,copper,6.5);
  }
  for(const m of [-1,0,1]) arrow(324-66*i,211+m*21,324+66*i,211+m*21,blue,3);
  arrow(272-48*i,290,272+48*i,290,green,3);
  if(abs(i)>.03) text(346,290,'i',green,20);
  text(126,320,'طاقة كهربية',gold,17);
  text(326,320,'طاقة مغناطيسية',blue,17);
  meter(54,354,146,q*q,gold,17);
  meter(252,354,146,i*i,blue,17);
  if (fields) {
    text(652,110,'توزيع الطاقة المختزنة',ink,21);
    const x=491,y=326,W=322,H=171;
    box(x,y-H,W,H,'#234458',dim,5);
    const top=u=>charge(u)**2;
    path(x,y,W,H,top,gold,1,3,gold+'60');
    path(x,y-H,W,-H,u=>1-top(u),blue,1,3,blue+'70');
    dash(x+W*t,y-H,x+W*t,y,ink,2);
    light(x+W*t,y-H*top(t),ink);
    text(564,355,'كهربية',gold,19); text(746,355,'مغناطيسية',blue,19);
  } else {
    text(562,116,loss?'الشحنة':'Q / Qmax',gold,20);
    text(743,116,loss?'التيار':'i / Imax',green,20);
    graph(488,233,328,83);
    dash(488+328*t,150,488+328*t,316,ink);
    for(const [fn,k] of [[charge,gold],[current,green]]) {
      path(488,233,328,83,fn,k+'65',1,2);
      path(488,233,328,83,fn,k,t,3.4);
      light(488+328*t,233-83*fn(t),k,4);
    }
    text(652,354,loss?'زمن متزايد':'t / T = '+pretty(t),ink,20);
  }
}


// A moving vertical cursor marks equal times on the two time axes.
function period(g,id,p) {
  const {banner,panel,graph,cursor,dash,text,arrow,line,path,light} = g;
  const compare = id===9;
  const angle = id===8;
  const fit = id===5 || id===16;
  const t = angle ? (Math.floor(p*4)+whole(p*4%1))/4
    : id===7 || id===17 ? .5*ease(p,0,.43)+.5*ease(p,.57,1) : p;
  const label = id===18?'الهرتز للتردد والثانية للزمن الدوري':id===17?'عبور الصفر واتجاه الحركة':id===7?'منتصف الدورة عند الانعكاس':compare?'نفس محور الزمن وترددان مختلفان':fit?'دورة واحدة عند 50 Hz':angle?'مواضع الصفر والقمتين':'دورة كاملة واتجاها التيار';
  const foot = compare?'مضاعفة التردد تنصف الزمن الدوري':fit?'T = 0.02 s = 20 ms'
    : id===18?'T = 1 / f':'الدورة من صفر إلى الصفر المناظر له في الاتجاه نفسه';
  banner(label,foot); panel(29,68,822,326);
  const w=636,x=162;
  if (compare) {
    for(const [j,y] of [152,294].entries()) {
      graph(x,y,w,53);
      text(95,y,j?'2 f':'f',ink);
      cursor(x,y,w,53,u=>sine((1+j)*u),j?gold:green,t);
    }
    dash(x+t*w,96,x+t*w,350,fog);
    text(x,370,'0',fog,17); text(x+w/2,370,'T / 2',fog,17); text(x+w,370,'T',fog,17);
    return;
  }
  graph(x,223,w,99); text(93,222,'i',green,24);
  text(315,101,'النصف الموجب',green,20);
  text(642,101,'النصف السالب',red,20);
  path(x,223,w,99,sine,fog+'75',1,2);
  path(x,223,w*.5,99,u=>sine(.5*u),green,2*t,4,green+'20');
  if(t>.5) path(x+w*.5,223,w*.5,99,u=>-sine(.5*u),red,2*t-1,4,red+'20');
  light(x+w*t,223-99*sine(t),t<=.5?green:red);
  dash(x+t*w,120,x+t*w,325,ink);
  const labels=angle?['0°','90°','180°','270°','360°']:fit?['0','5','10','15','20 ms']:['0','T / 4','T / 2','3 T / 4','T'];
  labels.forEach((s,i)=>text(x+i*w/4,361,s,fog,19));
  line(93,128,93,179,dim,2);
  arrow(93,153,93,153-27*sine(t),sine(t)>0?green:red,3);
}

// Cross-section of a solenoid with a copper winding and an illuminated face.
function solenoid(g,id,p) {
  const {panel,banner,text,oval,grad,box,line,arrow,meter,light} = g;
  const nView = id===258 || id===270;
  const conversion = id===260 || id===273;
  const t=whole(p), n=nView ? 8+Math.floor(8*t+.00001) : 12;
  const factor=(n/8)**2;
  const title = id===270?'تغيّر الحث مع عدد اللفات':id===259?'وحدات قياس أبعاد الملف':id===273?'التحويل من السنتيمتر المربع':nView?'عدد اللفات مع ثبات أبعاد الملف':conversion?'مساحة المقطع بوحدات النظام الدولي':'مقطع الملف اللولبي وطوله';
  const foot = nView?'L ∝ N²':conversion?'1 cm² = 10⁻⁴ m²':'L = μ A N² / ℓ';
  banner(title,foot); panel(26,66,501,328); panel(544,66,307,328);
  const x=113, y=215, w=319;
  const copper = grad(y-89,178,'#4e2518','#ffb25f','#ffebbd','#af5124','#78341c');
  const steel=grad(y-84,168,'#162f44','#80adbf','#2c5167','#112538');
  box(x,y-84,w,168,steel);
  oval(x,y,34,84,steel,dim);
  line(46,y+66,x-19,y+66,copper,6); line(x+w+17,y+66,496,y+66,copper,6);
  for (let j=0;j<n;j++) {
    const u=x+j*w/(n-1);
    oval(u,y,35,89,null,'#3b1f16',10); oval(u,y,35,89,null,copper,7);
  }
  oval(x+w,y,31,79,'#173f55',fog);
  oval(x+w,y,31,79,green+'38',green);
  text(x+w,y,'A',ink,23);
  const a=tau*p;
  light(x+w+31*cos(a),y+79*sin(a),green,4.5);
  line(x,329,x,363,fog); line(x+w,329,x+w,363,fog);
  arrow(x+w*.42,346,x,346,fog,2); arrow(x+w*.58,346,x+w,346,fog,2);
  text(x+w/2,346,'ℓ',ink,24);
  if(nView) {
    text(697,109,'N / N₀ = '+pretty(n/8,3),ink);
    meter(580,148,235,n/16,red);
    text(697,201,'L / L₀ ≈ '+pretty(factor,3),gold);
    meter(580,240,235,factor/4,gold);
    text(697,297,id===270?'ثبات سعة المكثف':'النفاذية ثابتة',fog,19);
    text(697,343,id===270?'f₀ ∝ 1 / √L':'A , ℓ  ثابتان',green,20);
  } else if(conversion) {
    text(697,112,'1 cm × 1 cm',green,23);
    text(697,207,'0.01 m × 0.01 m',ink,22);
    text(697,302,'10⁻⁴ m²',gold,23);
    for(let i=0;i<2;i++) arrow(697,139+i*95,697,139+i*95+44*ease(p,i*.35,.5+i*.35),fog,3);
    text(697,356,'μ     H/m',blue,20);
  } else {
    for(const [j,[name,unit]] of [['نفاذية مطلقة','μ    H/m'],['مساحة المقطع','A    m²'],['طول الملف','ℓ    m']].entries()) {
      text(697,110+j*96,name,fog,20);
      text(697,147+j*96,unit,j===Math.min(2,Math.floor(3*p))?gold:ink,21);
    }
  }
}

function idealPower(g,id,p) {
  const {banner,panel,text,line,dash,light,path,graph,meter} = g;
  const names = ['المجال المغناطيسي للملف','المجال الكهربي للمكثف'];
  const cap = id===206 || id===219;
  const item = cap ? 1 : 0;
  banner(id===189?'هل يستهلك الملف المثالي قدرة متوسطة؟':id===219?'القدرة اللحظية في المكثّف':names[item],'في دورة كاملة تتساوى الطاقة المكتسبة والمعادة');
  panel(23,68,546,326); panel(586,68,270,326);
  const x=72,w=451,y=230,H=92;
  const k = cap ? gold : blue;
  const f = u=>(cap?-1:1)*sin(2*tau*u);
  const energy = u=>(cap?cos(tau*u):sine(u))**2;
  graph(x,y,w,H); dash(x+w*p,y-H,x+w*p,y+H,ink);
  for(const [fn,col] of [[u=>Math.max(0,f(u)),green],[u=>Math.min(0,f(u)),red]]) {
    path(x,y,w,H,fn,col+'55',1,2);
    path(x,y,w,H,fn,col,p,3.5,col+'3b');
  }
  line(x,y,x+w,y,dim,2);
  light(x+w*p,y-H*f(p),ink);
  text(298,107,'إشارة القدرة اللحظية',ink,21);
  text(179,354,'تخزين',green,20); text(408,354,'إعادة',red,20);
  text(720,117,'الطاقة المختزنة',k,21);
  meter(611,171,220,energy(p),k,20);
  text(720,221,pretty(energy(p)*100,1)+' %',k,24);
  text(720,282,'متوسط القدرة',fog,19);
  text(720,335,'0 W',ink,25);
}

const inserts = new Map();
function register(draw, ...ids) {
  for (const id of ids) inserts.set(id,draw);
}
register(period,4,5,7,8,9,17,18);
register(oscillograms,48,49,57,58,67,68,108,109,110,111);
register(triangles,147,148,149,153,159,166,167,168,169,170,176,177);
register(cancellation,183,184,185,188,195,196,271);
register(sweep,186,187,197,209,210,211,217,251,254,255,263,272);
register(ratios,50,69,112,208);
register(twinPower,10,24,29,41,51,204,205,207,218,220);
register(exchange,226,227,228,231,232,233,234,235,236,242,243,244,245);
register(idealPower,189,203,206,219);
register(solenoid,252,258,259,260,270,273);
export const phaseIds = Array.from(inserts.keys()).sort((a,b)=>a-b);

export function detail(ctx,s,p) {
  if (!s.key?.startsWith('4-') || s.live || s.quiz || s.example || s.prior || s.intro) return false;
  const draw = inserts.get(s.id);
  if (!draw) return false;
  draw(tools(ctx),s.id,sat(p));
  return true;
}
