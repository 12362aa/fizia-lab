import * as physics from '../physics/chapter2.js';

const fmt=(value,digits=4)=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:digits}).format(value);
const modes={straight:'المجال حول سلك',circular:'مركز الملف الدائري',solenoid:'داخل الملف اللولبي',force:'قوة المجال على سلك',parallel:'سلكان متوازيان',torque:'عزم الملف',galvanometer:'الجلفانومتر',ammeter:'تحويل الأميتر',voltmeter:'تحويل الفولتميتر',ohmmeter:'الأوميتر'};
const defaults={
  straight:{current:10,distance:10},circular:{current:1.4,turns:20,radius:11},solenoid:{current:.7,turns:800,length:20,medium:'air'},
  force:{current:4,field:5,length:.3,angle:90},parallel:{current1:10,current2:10,distance:10,length:1},
  torque:{current:10,field:.25,turns:500,area:.2,angle:30},galvanometer:{current:200,sensitivity:.15},
  ammeter:{range:10,fraction:100},voltmeter:{range:50,fraction:100},ohmmeter:{resistance:3750,open:false},
};
const control=(key,label,unit,min,max,step)=>({key,label,unit,min,max,step});
const controls={
  straight:[control('current','التيار I (الموجب خارج الصفحة)','A',-20,20,.5),control('distance','البعد d عن محور السلك','cm',1,50,1)],
  circular:[control('current','التيار I (الموجب عكس الساعة)','A',-5,5,.1),control('turns','عدد اللفات N','لفة',1,1000,1),control('radius','نصف القطر r','cm',1,50,1)],
  solenoid:[control('current','التيار I','A',-1,1,.0005),control('turns','عدد اللفات N','لفة',50,1000,50),control('length','طول الملف ℓ','cm',5,100,1)],
  force:[control('current','التيار I (الإشارة تعكسه)','A',-10,10,.1),control('field','المجال B (الموجب يمينًا)','T',-5,5,.1),control('length','طول الجزء داخل المجال ℓ','m',.05,1,.01),control('angle','زاوية اتجاه السلك المرجعي مع اليمين α','°',0,180,1)],
  parallel:[control('current1','تيار السلك الأول (الموجب نحوك)','A',-20,20,1),control('current2','تيار السلك الثاني (الموجب نحوك)','A',-20,20,1),control('distance','المسافة بين المحورين d','cm',1,50,1),control('length','الطول المشترك ℓ','m',.1,2,.1)],
  torque:[control('current','التيار I (الإشارة تعكس العمود)','A',-10,10,.1),control('field','المجال B (الموجب يمينًا)','T',-1,1,.01),control('turns','عدد اللفات N','لفة',1,500,1),control('area','مساحة الملف A','m²',.01,.5,.01),control('angle','زاوية العمود المرجعي مع اليمين α','°',0,180,1)],
  galvanometer:[control('current','التيار في الملف','μA',-400,400,10),control('sensitivity','حساسية الجهاز التعليمي','درجة/μA',.05,.15,.01)],
  ammeter:[control('range','مدى الأميتر المطلوب I','A',.01,10,.01),control('fraction','التيار المقاس كنسبة من المدى','%',0,100,1)],
  voltmeter:[control('range','مدى الفولتميتر المطلوب V','V',1,50,1),control('fraction','الجهد المقاس كنسبة من المدى','%',0,100,1)],
  ohmmeter:[control('resistance','المقاومة الخارجية Rx','Ω',0,15000,250)],
};
let instance=0;
const blue='#258aa3',green='#208462',purple='#8566bf',orange='#cf792f';
function arrow(x1,y1,x2,y2,color=green,label=''){
  const angle=Math.atan2(y2-y1,x2-x1),size=8;
  const points=`${x2},${y2} ${x2-size*Math.cos(angle-.5)},${y2-size*Math.sin(angle-.5)} ${x2-size*Math.cos(angle+.5)},${y2-size*Math.sin(angle+.5)}`;
  return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="3" fill="none"/><polygon points="${points}" fill="${color}"/>${label?`<text x="${(x1+x2)/2}" y="${(y1+y2)/2-11}" fill="${color}">${label}</text>`:''}`;
}
const text=(x,y,label,color='currentColor',size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}">${label}</text>`;
function symbol(x,y,sign,color=orange){return `<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${color}" stroke-width="2"/>${sign===0?text(x,y+5,'0',color):sign>0?`<circle cx="${x}" cy="${y}" r="4" fill="${color}"/>`:`<path d="M${x-6} ${y-6}l12 12m0-12l-12 12" stroke="${color}" stroke-width="2"/>`}`;}
const row=(label,value,unit='')=>`<div class="c2-result"><span>${label}</span><strong><bdi>${value}</bdi> <small>${unit}</small></strong></div>`;
const scientific=(value,unit)=>`${Number(value).toExponential(3)} ${unit}`;
function circles(current,radius=65){
  if(!current) return '';
  let markup='';
  for(const r of [radius*.55,radius,radius*1.45]){
    markup+=`<circle cx="210" cy="128" r="${r}" stroke="${blue}" opacity=".7" fill="none" stroke-width="2"/>`;
    markup+=current>0?arrow(223,128-r,197,128-r,blue):arrow(197,128-r,223,128-r,blue);
  }
  return markup;
}
function gauge(fraction,label,{bipolar=false,ohms=false}={}){
  const angle=(bipolar?fraction*65:-65+fraction*130)*Math.PI/180;
  let ticks='';
  const scale=ohms?[{f:0,label:'∞'},{f:.25,label:'11250'},{f:.5,label:'3750'},{f:.75,label:'1250'},{f:1,label:'0'}]:Array.from({length:9},(_,k)=>({f:k/8,label:''}));
  for(const tick of scale){
    const a=(-65+tick.f*130)*Math.PI/180;
    const x=210+Math.sin(a)*100,y=195-Math.cos(a)*100;
    ticks+=`<path d="M${x} ${y}L${210+Math.sin(a)*110} ${195-Math.cos(a)*110}" stroke="currentColor" stroke-width="2"/>`;
    if(ohms)ticks+=text(210+Math.sin(a)*133,195-Math.cos(a)*133,tick.label,'currentColor',12);
  }
  return `<path d="M110 152A110 110 0 0 1 310 152" stroke="${blue}" stroke-width="3" fill="none"/>${ticks}${arrow(210,195,210+Math.sin(angle)*100,195-Math.cos(angle)*100,green)}<circle cx="210" cy="195" r="6" fill="currentColor"/>${text(92,162,bipolar?'−':ohms?'∞':'0')}${text(328,162,bipolar?'+':ohms?'0':'نهاية')}${text(210,ohms?28:58,label)}${bipolar?text(210,78,'0'):''}`;
}
function actualAngle(current,field,alpha){return current===0||field===0?null:(current*field>0?alpha:180-alpha);}

/** Mounts a self-contained accessible SVG lab. Returns a listener cleanup callback. */
export function mountChapter2Simulation(container,options={}){
  if(!(container instanceof HTMLElement))throw new TypeError('container must be an HTML element');
  const uid=`c2-${++instance}`;
  const selected=options.mode??options.lesson?.simulation?.mode??options.simulation?.mode??'straight';
  let mode=Object.hasOwn(modes,selected)?selected:'straight';
  let values={...defaults[mode]};
  container.innerHTML=`<style>
    .c2-lab{padding:clamp(14px,3vw,26px);color:var(--ink,#172724)}
    .c2-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:end}.c2-head label{display:grid;gap:5px;flex:1;min-width:170px}.c2-lab select,.c2-lab button{font:inherit;border:1px solid var(--line,#dbe5df);border-radius:10px;padding:8px 12px;background:var(--surface,#fff);color:inherit;min-height:44px}.c2-lab button{cursor:pointer}
    .c2-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:14px;margin:18px 0}.c2-control{display:grid;gap:7px;padding:12px;border:1px solid var(--line,#dbe5df);border-radius:12px;font-size:12px}.c2-control input[type=range]{width:100%;accent-color:var(--accent,#247e66);min-height:30px;direction:ltr}.c2-control output{color:var(--accent,#247e66);font-weight:700}.c2-body{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(160px,1fr);gap:16px;align-items:center}.c2-diagram{width:100%;height:auto;display:block;min-width:0;background:var(--surface-soft,#f8faf6);border-radius:15px}.c2-diagram text{font-family:inherit}.c2-results{display:grid;gap:8px;min-width:0}.c2-result{padding:10px 12px;border-radius:10px;background:var(--surface-soft,#f8faf6);display:grid;gap:3px}.c2-result span{font-size:12px;color:var(--ink-soft,#354a45)}.c2-result strong{font-size:18px;overflow-wrap:anywhere}.c2-result small{font-size:12px;font-weight:400}.c2-note,.c2-observation{font-size:12px;line-height:1.9}.c2-observation{padding:12px;border-inline-start:3px solid var(--accent,#247e66);background:var(--accent-soft,#e9f4ec);border-radius:8px}.c2-check{display:flex;gap:8px;align-items:center;font-size:13px;margin:12px 0}.c2-equation{direction:ltr;text-align:center;font-family:monospace;overflow-wrap:anywhere;font-size:13px}.c2-diagram line,.c2-diagram path{vector-effect:non-scaling-stroke}@media(max-width:580px){.c2-body{grid-template-columns:1fr}.c2-results{grid-template-columns:1fr 1fr}.c2-result strong{font-size:16px}}
  </style><div class="c2-lab" dir="rtl"><div class="c2-head"><label for="${uid}-mode">اختَر التجربة<select id="${uid}-mode" data-mode>${Object.entries(modes).map(([id,name])=>`<option value="${id}" ${id===mode?'selected':''}>${name}</option>`).join('')}</select></label><button type="button" data-reset>إعادة ضبط</button></div><div class="c2-controls"></div><div class="c2-extra"></div><div class="c2-body"><svg class="c2-diagram" viewBox="0 0 420 260" role="img" aria-labelledby="${uid}-title ${uid}-desc"><title id="${uid}-title"></title><desc id="${uid}-desc"></desc><g data-drawing></g></svg><div class="c2-results" aria-live="polite" aria-atomic="true"></div></div><p class="c2-observation"></p><p class="c2-equation"></p><p class="c2-note">الرسوم تخطيطية وحدود التحكم للتجربة فقط. الحساب بوحدات النظام الدولي. ⊙ نحوك خارج الصفحة، و⊗ إلى داخلها. العدد المرسوم من اللفات لا يمثل عدد اللفات الحسابي.</p></div>`;
  const q=(selector)=>container.querySelector(selector);
  const renderControls=()=>{
    q('.c2-controls').innerHTML=controls[mode].map(c=>`<label class="c2-control" for="${uid}-${c.key}"><span>${c.label}</span><output data-value="${c.key}"></output><input id="${uid}-${c.key}" data-key="${c.key}" aria-label="${c.label} بوحدة ${c.unit}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${values[c.key]}"></label>`).join('');
    q('.c2-extra').innerHTML=mode==='solenoid'?`<label class="c2-check">الوسط<select data-medium aria-label="وسط الملف"><option value="air" ${values.medium==='air'?'selected':''}>هواء: μ = 4π×10⁻⁷</option><option value="iron" ${values.medium==='iron'?'selected':''}>قلب المثال: μ = 1.63×10⁻²</option></select></label><button type="button" data-iron-example>قيم مثال القلب الحديدي</button>`:mode==='ohmmeter'?`<label class="c2-check"><input type="checkbox" data-open ${values.open?'checked':''}>طرفا الجهاز مفتوحان (Rx → ∞)</label>`:'';
    update();
  };
  function update(){
    controls[mode].forEach(c=>{q(`[data-value="${c.key}"]`).textContent=`${fmt(values[c.key],4)} ${c.unit}`;q(`[data-key="${c.key}"]`).setAttribute('aria-valuetext',`${fmt(values[c.key],4)} ${c.unit}`);});
    let drawing='',readouts='',observation='',equation='',description='';
    const v=values;
    if(mode==='straight'){
      const b=physics.straightWireField(v.current,v.distance/100);
      const radius=42+v.distance*1.2;
      drawing=circles(v.current,60)+symbol(210,128,v.current)+`<circle cx="${210+radius}" cy="128" r="5" fill="${orange}"/>${arrow(210,153,210+radius,153,orange,'d')}${text(210,245,'مقطع عمودي على السلك')}`;
      if(v.current)drawing+=arrow(210+radius,128,210+radius,128-Math.sign(v.current)*46,blue,'B');
      readouts=row('مقدار كثافة الفيض |B|',fmt(Math.abs(b)*1e6),'μT')+row('بوحدة التسلا',scientific(Math.abs(b),'T'));
      observation=v.current===0?'التيار صفر؛ المجال الناتج عن هذا السلك صفر.':`التيار ${v.current>0?'خارج الصفحة نحوك':'داخل الصفحة بعيدًا عنك'}؛ المجال ${v.current>0?'عكس':'مع'} عقارب الساعة. عند النقطة يمين السلك يتجه ${v.current>0?'لأعلى':'لأسفل'}.`;
      equation='B = μ I / (2π d)';description=observation;
    }else if(mode==='circular'){
      const b=physics.circularCoilField(v.current,v.turns,v.radius/100);
      const r=65;
      drawing=`<circle cx="210" cy="128" r="${r}" stroke="${orange}" stroke-width="6" fill="none"/>${v.current?(v.current>0?arrow(229,63,191,63,orange,'I'):arrow(191,63,229,63,orange,'I')):''}${symbol(210,128,v.current,blue)}${arrow(210,151,275,151,purple,'r')}${text(210,231,'ننظر مباشرة إلى وجه الملف')}`;
      readouts=row('المجال عند المركز',fmt(Math.abs(b)*1e6),'μT')+row('عدد اللفات',fmt(v.turns),'لفة')+row('الوجه المقابل لك',v.current===0?'لا قطبية ناتجة':v.current>0?'شمالي N':'جنوبي S');
      observation=v.current===0?'لا يمر تيار، فينعدم المجال الناتج عن الملف.':`التيار ${v.current>0?'عكس':'مع'} عقارب الساعة؛ المجال عند المركز ${v.current>0?'خارج الصفحة نحوك':'داخل الصفحة'}. نصف القطر المستخدم ${fmt(v.radius)} cm.`;
      equation='B(center) = μ N I / (2 r)';description=observation;
    }else if(mode==='solenoid'){
      const permeability=v.medium==='iron'?1.63e-2:physics.MU_AIR;
      const b=physics.solenoidField(v.current,v.turns,v.length/100,permeability),s=Math.sign(v.current);
      drawing=`<rect x="100" y="96" width="220" height="65" fill="${orange}" opacity=".07"/>`;
      for(let k=0;k<7;k++){const x=115+k*31;drawing+=`<ellipse cx="${x}" cy="128" rx="12" ry="49" stroke="${orange}" stroke-width="2" fill="none"/>`;if(s)drawing+=symbol(x,79,s,orange)+symbol(x,177,-s,orange);}
      if(s){for(const y of [113,128,143]) drawing+=s>0?arrow(108,y,312,y,blue):arrow(312,y,108,y,blue);drawing+=`<path d="M320 128C388 10 32 10 100 128M320 128C388 246 32 246 100 128" fill="none" stroke="${blue}" opacity=".35" stroke-width="2"/>${text(84,133,s>0?'S':'N',purple)}${text(338,133,s>0?'N':'S',purple)}`;drawing+=s>0?arrow(235,40,185,40,blue):arrow(185,40,235,40,blue);}
      drawing+=text(210,252,'نقطة الحساب على المحور داخل الملف الطويل', 'currentColor',13);
      readouts=row('المجال داخل الملف',fmt(Math.abs(b)*1e3),'mT')+row('كثافة اللفات N/ℓ',fmt(v.turns/(v.length/100)),'لفة/m')+row('النفاذية μ',scientific(permeability,'Wb/(A·m)'));
      observation=s?`المجال داخل الملف يتجه ${s>0?'يمينًا':'يسارًا'}، ويخرج من القطب ${s>0?'الأيمن':'الأيسر'} الشمالي ليعود خارجيًا إلى الجنوبي. العلامات تبين اتجاه التيار في مقطع من اللفات.`:'عند انعدام التيار ينعدم المجال الناشئ عنه.';
      equation='B = μ N I / ℓ';description=observation;
    }else if(mode==='force'){
      const force=physics.wireForceZ(v.field,v.current,v.length,v.angle),a=v.angle*Math.PI/180;
      for(const y of [55,100,145,190])drawing+=v.field===0?'':v.field>0?arrow(45,y,375,y,blue):arrow(375,y,45,y,blue);
      const dx=83*Math.cos(a),dy=-83*Math.sin(a);
      drawing+=`<path d="M${210-dx} ${128-dy}L${210+dx} ${128+dy}" stroke="${orange}" stroke-width="7"/>`;
      if(v.current)drawing+=v.current>0?arrow(230-dx*.5,148-dy*.5,230+dx*.5,148+dy*.5,green,'I'):arrow(230+dx*.5,148+dy*.5,230-dx*.5,148-dy*.5,green,'I');
      drawing+=symbol(341,220,Math.sign(force),purple)+text(297,226,'F',purple)+text(65,31,'B',blue);
      const theta=actualAngle(v.current,v.field,v.angle);
      readouts=row('مقدار القوة',fmt(Math.abs(force)),'N')+row('θ بين التيار والمجال',theta===null?'غير معرّفة عند الصفر':fmt(theta)+'°')+row('اتجاه القوة',force===0?'منعدمة':force>0?'خارج الصفحة ⊙':'داخل الصفحة ⊗');
      observation='اتجاه السلك المرجعي يميل α على اليمين. إشارة التيار تعكس اتجاهه، وإشارة B تعكس المجال. θ المعروضة هي الزاوية الفعلية بين التيار والمجال؛ القوة عمودية على الصفحة.';
      equation='|F| = |B| |I| ℓ sin θ';description=`${observation} ${force===0?'القوة صفر.':force>0?'القوة نحوك.':'القوة إلى داخل الصفحة.'}`;
    }else if(mode==='parallel'){
      const force=physics.parallelWiresForce(v.current1,v.current2,v.length,v.distance/100),attract=force>0;
      const x1=125,x2=295;
      drawing=symbol(x1,125,v.current1)+symbol(x2,125,v.current2)+text(x1,82,'I₁',orange)+text(x2,82,'I₂',orange)+arrow(x1,184,x2,184,purple,'d');
      if(force!==0)drawing+=attract?arrow(x1+20,125,x1+73,125,green,'F₁')+arrow(x2-20,125,x2-73,125,green,'F₂'):arrow(x1-20,125,x1-73,125,green,'F₁')+arrow(x2+20,125,x2+73,125,green,'F₂');
      drawing+=text(210,231,'مقطعان في سلكين طويلين متوازيين');
      readouts=row('القوة على كل طول ℓ',fmt(Math.abs(force)*1e6),'μN')+row('نوع التأثير',force===0?'منعدم':attract?'تجاذب':'تنافر');
      observation=force===0?'أحد التيارين صفر؛ القوة المتبادلة بسبب التيارين صفر.':`${attract?'التياران في نفس الاتجاه، فيتجاذبان.':'التياران متضادان، فيتنافران.'} القوتان متساويتان مقدارًا ومتضادتان اتجاهًا.`;
      equation='|F| = μ |I₁ I₂| ℓ / (2π d)';description=observation;
    }else if(mode==='torque'){
      const torque=physics.coilTorqueZ(v.field,v.current,v.area,v.turns,v.angle),a=v.angle*Math.PI/180;
      for(const y of [65,125,185])drawing+=v.field===0?'':v.field>0?arrow(45,y,375,y,blue):arrow(375,y,45,y,blue);
      const dx=65*Math.cos(a),dy=-65*Math.sin(a);
      drawing+=`<path d="M${210+dy} ${128-dx}L${210-dy} ${128+dx}" stroke="${orange}" stroke-width="7"/>`;
      if(v.current)drawing+=v.current>0?arrow(210,128,210+dx,128+dy,purple,'m_d'):arrow(210,128,210-dx,128-dy,purple,'m_d');
      drawing+=text(210,238,'منظر على محور دوران الملف؛ البرتقالي يمثل مستواه','currentColor',12);
      const theta=actualAngle(v.current,v.field,v.angle);
      readouts=row('مقدار عزم الازدواج',fmt(Math.abs(torque)),'N·m')+row('عزم ثنائي القطب |m_d|',fmt(Math.abs(physics.magneticMoment(v.current,v.area,v.turns))),'A·m²')+row('زاوية العمود مع المجال θ',theta===null?'غير معرّفة عند الصفر':fmt(theta)+'°');
      observation=`العمود البنفسجي عمودي على مستوى الملف البرتقالي. ${torque===0?'العزم الآن صفر.':torque<0?'العزم يحاول تدوير العمود مع عقارب الساعة نحو المجال.':'العزم يحاول تدوير العمود عكس عقارب الساعة نحو المجال.'} المقدار أكبر ما يمكن عند تعامد العمود والمجال.`;
      equation='|τ| = |B I| A N sin θ';description=observation;
    }else if(mode==='galvanometer'){
      const deflection=physics.galvanometerDeflection(v.current*1e-6,v.sensitivity*1e6);
      drawing=gauge(deflection/60,'الجلفانومتر',{bipolar:true});
      readouts=row('زاوية الانحراف',fmt(deflection),'درجة')+row('الحساسية',fmt(v.sensitivity),'درجة/μA')+row('تيار الملف',fmt(v.current),'μA');
      observation='هذا نموذج اتزان لمجال شعاعي وزنبرك إرجاع. الصفر في المنتصف، وعكس التيار يعكس جهة الانحراف. الحساسية المختارة قيمة تعليمية، والزاوية داخل ±٦٠°.';
      equation='θ = (θ/I) × I';description=observation;
    }else if(mode==='ammeter'){
      const rs=physics.ammeterShunt(2,.005,v.range),total=v.range*v.fraction/100,r=physics.ammeterCurrents(total,2,rs);
      drawing=`<path d="M40 130H95V65H325V130H380M95 130V195H325V130" stroke="currentColor" fill="none" stroke-width="2"/><circle cx="210" cy="65" r="25" fill="var(--surface,#fff)" stroke="${blue}" stroke-width="3"/>${text(210,71,'G',blue)}<rect x="175" y="180" width="70" height="30" rx="5" fill="var(--surface,#fff)" stroke="${orange}" stroke-width="2"/>${text(210,201,'Rs',orange)}${arrow(45,115,85,115,green,'I')}${arrow(115,50,160,50,green,'Ig')}${arrow(115,180,160,180,green,'Is')}${text(210,19,'Rg = 2 Ω · Ig(max) = 5 mA','currentColor',13)}`;
      readouts=row('مجزئ التيار Rs',fmt(rs,6),'Ω')+row('تيار الملف Ig',fmt(r.galvanometerA*1000),'mA')+row('تيار المجزئ Is',fmt(r.shuntA),'A')+row('مقاومة الأميتر الكلية',fmt(r.equivalentOhm,6),'Ω');
      observation=`الملف والمجزئ على التوازي؛ كلاهما عليه فرق جهد ${fmt(r.galvanometerA*2,6)} V. مجموع تياريهما ${fmt(total)} A. الجهاز الكامل يوصل على التوالي في الدائرة المقاسة.`;
      equation='I = Ig + Is ; Ig Rg = Is Rs';description=observation;
    }else if(mode==='voltmeter'){
      const rm=physics.voltmeterMultiplier(.1,.001,v.range),voltage=v.range*v.fraction/100,current=physics.voltmeterCurrent(voltage,.1,rm);
      drawing=`<path d="M35 130H100M175 130H254M306 130H385" stroke="currentColor" stroke-width="3"/><rect x="100" y="112" width="75" height="36" rx="6" fill="none" stroke="${orange}" stroke-width="3"/><circle cx="280" cy="130" r="26" fill="none" stroke="${blue}" stroke-width="3"/>${text(138,137,'Rm',orange)}${text(280,137,'G',blue)}${text(35,164,'+')}${text(385,164,'−')}${arrow(190,114,235,114,green,'Ig')}${arrow(35,206,385,206,purple,'V')}${text(210,46,'Rg = 0.1 Ω · Ig(max) = 1 mA','currentColor',13)}`;
      readouts=row('المضاعف Rm',fmt(rm),'Ω')+row('المقاومة الكلية Rg+Rm',fmt(rm+.1),'Ω')+row('تيار الملف',fmt(current*1000),'mA')+row('الجهد المقاس',fmt(voltage),'V');
      observation=`المضاعف والملف على التوالي؛ يمر فيهما التيار نفسه. جهد الملف ${fmt(current*.1,6)} V وجهد المضاعف ${fmt(current*rm,6)} V. الجهاز الكامل يوصل على التوازي مع الجزء المقاس.`;
      equation='V = Ig (Rg + Rm)';description=observation;
    }else{
      const rx=v.open?Infinity:v.resistance,current=physics.ohmmeterCurrent(1.5,3750,rx);
      drawing=gauge(current/400e-6,'الأوميتر: المقاومة تزداد نحو اليسار',{ohms:true});
      readouts=row('المقاومة الخارجية Rx',v.open?'∞':fmt(rx),v.open?'':'Ω')+row('تيار الجهاز',fmt(current*1e6),'μA')+row('نسبة الانحراف',fmt(current/400e-6*100),'%')+row('مقاومة الجهاز بعد الضبط',fmt(3750),'Ω');
      observation=v.open?'طرفا الجهاز مفتوحان: لا يمر تيار، ويقابل انعدام الانحراف مقاومة لا نهائية.':'البطارية ١٫٥ V. عند تلامس الطرفين (Rx=0) ينحرف المؤشر للنهاية. عند Rx=3750 Ω يصل إلى نصف الانحراف. تدريج المقاومة غير منتظم.';
      equation='I = 1.5 / (3750 + Rx)';description=observation;
      q('[data-key="resistance"]').disabled=v.open;
    }
    q(`[id="${uid}-title"]`).textContent=modes[mode];q(`[id="${uid}-desc"]`).textContent=description;
    q('[data-drawing]').innerHTML=drawing;q('.c2-results').innerHTML=readouts;q('.c2-observation').textContent=observation;q('.c2-equation').textContent=equation;
  }
  function change(event){
    const target=event.target;
    if(target.matches('[data-mode]')){mode=target.value;values={...defaults[mode]};renderControls();}
    else if(target.matches('[data-key]')){values[target.dataset.key]=Number(target.value);update();}
    else if(target.matches('[data-medium]')){values.medium=target.value;update();}
    else if(target.matches('[data-open]')){values.open=target.checked;update();}
  }
  function click(event){
    if(event.target.closest('[data-reset]')){values={...defaults[mode]};renderControls();q('[data-key]')?.focus();}
    else if(event.target.closest('[data-iron-example]')){values={current:.0125,turns:800,length:20,medium:'iron'};renderControls();}
  }
  container.addEventListener('input',change);container.addEventListener('change',change);container.addEventListener('click',click);renderControls();
  return()=>{container.removeEventListener('input',change);container.removeEventListener('change',change);container.removeEventListener('click',click);};
}
