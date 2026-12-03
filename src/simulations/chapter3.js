import * as physics from '../physics/chapter3.js';

const format = (value, digits = 3) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: digits }).format(Object.is(value, -0) ? 0 : value);
const MODES = [
  ['faraday', 'قانون فاراداي'], ['lenz', 'قاعدة لنز'], ['mutual', 'الحث المتبادل'],
  ['self', 'الحث الذاتي'], ['eddy', 'التيارات الدوامية'], ['rod', 'القضيب المتحرك'],
  ['generator', 'المولد المتردد والمستمر'], ['rms', 'القيمة الفعالة'], ['transformer', 'المحول والكفاءة'], ['motor', 'المحرك المستمر'],
];
const defaults = {
  faraday: { turns: 100, delta: 2, time: 0.2, resistance: 10 },
  lenz: { pole: 'N', motion: 0 },
  mutual: { coefficient: 0.1, delta: -4, time: 0.01 },
  self: { coefficient: 0.5, delta: 2, time: 0.5 },
  eddy: { material: 'solid', change: 'changing' },
  rod: { field: 0.2, length: 0.1, speed: 7, velocity: '1', fieldDirection: '1' },
  generator: { turns: 100, field: 0.2, area: 0.01, frequency: 50, angle: 30, rectified: 'ac' },
  rms: { peak: 10, resistance: 4, angle: 90 },
  transformer: { voltage: 220, current: 0.5, primary: 1000, secondary: 100, inputPower: 100, outputPercent: 80 },
  motor: { angle: 0 },
};
const sliderSpecs = {
  faraday: [['turns','عدد اللفات N','لفة',10,500,10],['delta','التغير في فيض اللفة ΔΦₘ','mWb',-10,10,0.1],['time','زمن التغير Δt','s',0.1,5,0.1],['resistance','مقاومة الدائرة R','Ω',1,100,1]],
  mutual: [['coefficient','معامل الحث المتبادل M','H',0,1,0.01],['delta','تغير تيار الابتدائي ΔI₁','A',-5,5,0.1],['time','زمن التغير Δt','s',0.01,1,0.01]],
  self: [['coefficient','معامل الحث الذاتي L','H',0,2,0.05],['delta','تغير التيار ΔI','A',-5,5,0.1],['time','زمن التغير Δt','s',0.01,2,0.01]],
  rod: [['field','كثافة الفيض B','T',0,1,0.05],['length','طول القضيب ℓ','m',0.1,1,0.1],['speed','مقدار السرعة v','m/s',0,20,1]],
  generator: [['turns','عدد اللفات N','لفة',10,300,10],['field','كثافة الفيض B','T',0,1,0.05],['area','مساحة وجه الملف A','m²',0.001,0.05,0.001],['frequency','تردد الدوران f','Hz',0,100,1],['angle','زاوية الدوران θ','°',0,360,1]],
  rms: [['peak','التيار الأعظمي I_max','A',0,20,0.5],['resistance','المقاومة R','Ω',1,20,1],['angle','طور الموجة','°',0,360,1]],
  transformer: [['voltage','الجهد الابتدائي الفعال Vp','V',10,240,10],['current','تيار الابتدائي الفعال Ip','A',0,2,0.1],['primary','لفات الابتدائي Np','لفة',100,2000,100],['secondary','لفات الثانوي Ns','لفة',100,2000,100],['inputPower','قدرة دخل مثال الكفاءة','W',10,500,10],['outputPercent','نسبة الخرج إلى الدخل','%',0,100,1]],
  motor: [['angle','زاوية دوران الملف من وضع العزم الأعظمي','°',0,360,1]],
};
const style = `<style>
.c3-lab{color:var(--ink);padding:clamp(12px,3vw,26px)}.c3-toolbar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:20px}.c3-toolbar label{display:grid;gap:5px;font-weight:700}.c3-lab select,.c3-lab button{font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;min-height:44px;padding:7px 12px;cursor:pointer}.c3-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:16px}.c3-field{display:grid;gap:7px;padding:12px;background:var(--surface-soft);border:1px solid var(--line);border-radius:12px;font-size:13px}.c3-field output{font-weight:800;color:var(--accent)}.c3-field input{width:100%;min-height:32px;accent-color:var(--accent);direction:ltr}.c3-visual{margin-top:18px;border:1px solid var(--line);border-radius:16px;background:var(--surface-soft);overflow:hidden}.c3-visual svg{display:block;width:100%;height:auto;max-height:360px;color:var(--ink)}.c3-visual svg text{font:14px Tahoma,Arial,sans-serif;fill:currentColor}.c3-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:10px;margin:16px 0}.c3-reading{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px}.c3-reading span{display:block;font-size:12px;color:var(--ink-soft)}.c3-reading strong{font-size:19px;display:block;margin-top:4px;color:var(--accent)}.c3-note{font-size:13px;background:var(--accent-soft);padding:12px 15px;border-radius:12px}.c3-footnote{font-size:11px;color:var(--muted)}.c3-buttons{display:flex;gap:8px;flex-wrap:wrap}.c3-button-active{outline:2px solid var(--accent);outline-offset:2px}.c3-lab button:focus-visible,.c3-lab select:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.c3-wiring{font-size:12px;line-height:1.8}.c3-play{min-width:110px}.c3-visual .c3-field-lines{stroke:var(--accent);opacity:.6}.c3-visual .c3-coil{stroke:#c48b31}.c3-visual .c3-positive{fill:var(--accent)}
</style>`;
const readout = (label, value, unit = '') => `<div class="c3-reading"><span>${label}</span><strong><bdi>${typeof value === 'number' ? format(value) : value}</bdi> <small>${unit}</small></strong></div>`;
const svg = (title, body) => `<svg viewBox="0 0 600 300" role="img" aria-label="${title}"><title>${title}</title><defs><marker id="c3-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${body}</svg>`;
const line = (x1,y1,x2,y2,extra='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="2" ${extra}/>`;
const textAt = (x,y,text,extra='') => `<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${text}</text>`;
function loop(cx,cy,r,clockwise) {
  const arc = clockwise === null ? '' : `<path d="M${cx} ${cy-r} A${r} ${r} 0 1 ${clockwise?1:0} ${cx+(clockwise?-r:r)} ${cy}" fill="none" stroke="var(--accent)" stroke-width="4" marker-end="url(#c3-arrow)"/>`;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#c48b31" stroke-width="5"/>${arc}`;
}
function wave(peak=1, rectified=false, phase=90, rms=false) {
  const amplitude=peak===0?0:1;
  const points = Array.from({length:181},(_,i)=> {const degrees=i*2;const y=physics.generatorEmf(amplitude,degrees,rectified);return `${50+degrees/360*500},${155-y*85}`}).join(' ');
  const x=50+phase/360*500,y=155-physics.generatorEmf(amplitude,phase,rectified)*85;
  return svg('منحنى القيمة اللحظية خلال دورة كاملة',`${line(50,155,555,155)}${line(50,45,50,255)}<polyline points="${points}" fill="none" stroke="var(--accent)" stroke-width="3"/>${rms&&peak!==0?`<path d="M50 95H550M50 215H550" stroke="#b87820" stroke-width="2" stroke-dasharray="7 6" fill="none"/>${textAt(470,85,'± القيمة الفعالة ≈ ٠٫٧٠٧ من العظمى')}`:''}<circle cx="${x}" cy="${y}" r="6" fill="#c48b31"/>${[0,90,180,270,360].map(a=>textAt(50+a/360*500,280,`${format(a)}°`)).join('')}${textAt(26,72,'+أعظم')}${textAt(26,245,'−أعظم')}${textAt(300,30,peak===0?'القيمة صفر طوال الدورة':'دورة واحدة — رسم نسبي للقيمة العظمى')}`);
}
function coils() {return [150,450].map(cx=>Array.from({length:6},(_,i)=>`<ellipse cx="${cx-40+i*16}" cy="125" rx="14" ry="45" fill="none" stroke="#c48b31" stroke-width="3"/>`).join('')).join('');}

export function mountChapter3Simulation(container, options = {}) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  let mode = options.mode || options.lesson?.simulation?.mode || 'faraday';
  if (!defaults[mode]) mode='faraday';
  let values = {...defaults[mode]};
  let frame = 0, playing = false, previousFrame=0;
  const controller=new AbortController();
  const stop = () => { playing=false; if(frame) cancelAnimationFrame(frame); frame=0; previousFrame=0; container.querySelector('.c3-readings')?.setAttribute('aria-live','polite'); };
  function controls() {
    let html=(sliderSpecs[mode]||[]).map(([key,label,unit,min,max,step])=>`<label class="c3-field" for="c3-${key}"><span>${label}</span><output id="c3-output-${key}">${format(values[key])} ${unit}</output><input id="c3-${key}" data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${values[key]}" aria-label="${label} (${unit})" aria-describedby="c3-output-${key}"></label>`).join('');
    const select = (key,label,choices)=>`<label class="c3-field" for="c3-${key}"><span>${label}</span><select id="c3-${key}" data-key="${key}">${choices.map(([value,title])=>`<option value="${value}"${String(values[key])===value?' selected':''}>${title}</option>`).join('')}</select></label>`;
    if(mode==='lenz') html+=select('pole','القطب المواجه للملف',[['N','شمالي N'],['S','جنوبي S']])+`<div class="c3-field"><span>حالة الحركة</span><div class="c3-buttons">${[[1,'تقريب'],[-1,'إبعاد'],[0,'سكون']].map(([value,title])=>`<button type="button" data-motion="${value}" aria-pressed="${values.motion===value}">${title}</button>`).join('')}</div></div>`;
    if(mode==='eddy') html+=select('material','بنية الموصل',[['solid','كتلة مصمتة'],['laminated','شرائح معزولة']])+select('change','الفيض خلال الموصل',[['changing','يتغير مع الزمن'],['steady','ثابت مع الزمن']]);
    if(mode==='rod') html+=select('velocity','اتجاه حركة القضيب',[['1','إلى اليمين'],['-1','إلى اليسار']])+select('fieldDirection','اتجاه المجال العمودي على الصفحة',[['1','إلى داخل الصفحة ×'],['-1','إلى خارج الصفحة •']]);
    if(mode==='generator') html+=select('rectified','توصيل الدائرة الخارجية',[['ac','حلقتا انزلاق — متردد'],['dc','مبدل مشقوق — موحد الاتجاه']]);
    return html;
  }
  function build() {
    container.innerHTML=`${style}<div class="c3-lab" dir="rtl"><div class="c3-toolbar"><label for="c3-mode">تجربة الفصل<select id="c3-mode">${MODES.map(([id,title])=>`<option value="${id}"${mode===id?' selected':''}>${title}</option>`).join('')}</select></label><div class="c3-buttons">${['generator','motor'].includes(mode)?'<button type="button" class="c3-play" aria-pressed="false">شغّل ببطء</button>':''}<button type="button" class="c3-reset">إعادة ضبط</button></div></div><div class="c3-controls">${controls()}</div><div class="c3-visual"></div><div class="c3-readings" aria-live="polite" aria-atomic="true"></div><p class="c3-note"></p><p class="c3-footnote">قيم المنزلقات حدود تحكم للتجربة. الرسوم تخطيطية، والحركة الآلية بطيئة للتوضيح.</p></div>`;
    update();
  }
  function update() {
    const v=values; let picture='',readings='',note='';
    if(mode==='faraday') {
      const emf=physics.faradayEmf(v.turns,v.delta*1e-3,v.time),current=physics.inducedCurrent(emf,v.resistance);
      picture=svg('ملف بمرجع فيض موجب إلى خارج الصفحة واتجاه تيار مستحث',`${loop(300,130,75,current===0?null:current<0)}${textAt(300,142,'•', 'style="font-size:55px"')}${textAt(300,32,'الفيض الموجب إلى خارج الصفحة •')}${textAt(300,242,current===0?'لا تيار مستحث':current>0?'التيار: عكس عقارب الساعة':'التيار: مع عقارب الساعة')}${textAt(300,276,`التغير في فيض اللفة: ${format(v.delta)} mWb خلال ${format(v.time)} s`)}`);
      readings=readout('القوة الدافعة المستحثة المتوسطة',emf,'V')+readout('التيار في الدائرة المقاومة المغلقة',current,'A');
      note='الإشارة موجبة للتيار عكس عقارب الساعة، كما نراه من أمام الصفحة. زيادة الفيض الخارج تستحث تيارًا مع عقارب الساعة ليولد مجالًا للداخل. عند ثبات الفيض تنعدم القوة الدافعة المستحثة.';
    } else if(mode==='lenz') {
      const result=physics.lenzFace(v.pole,v.motion),direction=result.clockwise===null?'لا تيار مستحث':result.clockwise?'مع عقارب الساعة ↻':'عكس عقارب الساعة ↺';
      picture=svg('منظر جانبي للمغناطيس والملف ومعه منظر الوجه القريب من ناحية المغناطيس',`<rect x="330" y="82" width="95" height="65" rx="7" fill="#c66759"/><rect x="425" y="82" width="95" height="65" rx="7" fill="#6497b2"/>${textAt(377,122,v.pole)}${textAt(472,122,v.pole==='N'?'S':'N')}<rect x="130" y="70" width="135" height="90" rx="15" fill="none" stroke="#c48b31" stroke-width="4"/>${textAt(270,60,result.pole||'—')}${v.motion?line(v.motion===1?355:290,185,v.motion===1?290:355,185,'marker-end="url(#c3-arrow)"'):''}${textAt(420,215,v.motion===1?'أثناء الاقتراب':v.motion===-1?'أثناء الابتعاد':'المغناطيس ساكن')}${loop(100,235,35,result.clockwise)}${textAt(228,242,'منظر الوجه من جهة المغناطيس')}`);
      readings=readout('الوجه القريب المستحث',result.pole||'لا قطب مستحث')+readout('التيار من ناحية المغناطيس',direction)+readout('الممانعة للحركة',result.interaction==='none'?'لا حث':result.interaction==='repulsion'?'تنافر يقاوم الاقتراب':'تجاذب يقاوم الابتعاد');
      note='المغناطيس مرسوم إلى يمين الملف. اتجاه الدوران يقرأ في المنظر الدائري من جهة المغناطيس نحو الملف. سكون المغناطيس بالنسبة للملف يجعل الفيض ثابتًا؛ وجود المغناطيس وحده لا يولد تيارًا مستحثًا.';
    } else if(mode==='mutual'||mode==='self') {
      const emf=mode==='mutual'?physics.mutualInducedEmf(v.coefficient,v.delta,v.time):physics.selfInducedEmf(v.coefficient,v.delta,v.time);
      const initial=5,final=initial+v.delta;
      picture=svg(mode==='mutual'?'ملف ابتدائي وملف ثانوي متجاوران مع تغير تيار الابتدائي':'ملف يتولد فيه جهد ذاتي يعارض تغير تياره',`${mode==='mutual'?coils():Array.from({length:8},(_,i)=>`<ellipse cx="${240+i*17}" cy="125" rx="14" ry="45" fill="none" stroke="#c48b31" stroke-width="3"/>`).join('')}${textAt(mode==='mutual'?150:300,45,'التيار يتغير من ٥ A')}${textAt(mode==='mutual'?150:300,210,`إلى ${format(final)} A خلال ${format(v.time)} s`)}${mode==='mutual'?`${line(225,125,370,125,'stroke-dasharray="7 5"')}${textAt(450,45,'ملف ثانوي')}${textAt(450,210,'القوة الدافعة المستحثة')}`:''}${textAt(300,270,v.delta===0?'تيار ثابت ← لا قوة دافعة مستحثة':v.delta>0?'زيادة التيار ← قوة دافعة تعاكس الزيادة':'نقصان التيار ← قوة دافعة تحاول إبقاء التيار')}`);
      readings=readout('معدل تغير التيار ΔI/Δt',v.delta/v.time,'A/s')+readout(mode==='mutual'?'القوة الدافعة المتوسطة بالثانوي':'القوة الدافعة الذاتية المتوسطة',emf,'V');
      note=`${mode==='mutual'?'يتأثر الملف الثانوي بتغير فيض الابتدائي؛ عند ثبات تيار الابتدائي يزول الحث المتبادل.':'الحث الذاتي يقاوم زيادة التيار ونقصانه؛ لا يقاوم وجود تيار ثابت بحد ذاته.'} نعرض الإشارة الجبرية من العلاقة −${mode==='mutual'?'M':'L'} ΔI/Δt. الرسم لا يحدد اتجاه لفات جهاز حقيقي أو قطبية أطرافه.`;
    } else if(mode==='eddy') {
      const changing=v.change==='changing',laminated=v.material==='laminated';
      const plate=laminated?Array.from({length:7},(_,i)=>`<rect x="${150+i*44}" y="65" width="35" height="150" rx="4" fill="var(--line)" stroke="currentColor"/>${changing?`<ellipse cx="${167+i*44}" cy="140" rx="10" ry="40" fill="none" stroke="var(--accent)" stroke-width="3"/>`:''}`).join(''):`<rect x="150" y="65" width="300" height="150" rx="14" fill="var(--line)" stroke="currentColor"/>${changing?`<ellipse cx="300" cy="140" rx="105" ry="48" fill="none" stroke="var(--accent)" stroke-width="4"/>`:''}`;
      picture=svg('مقارنة نوعية بين مسارات التيارات الدوامية في كتلة مصمتة وشرائح معزولة',`${plate}${textAt(300,35,changing?'فيض متغير خلال الموصل':'فيض ثابت والموصل ساكن')}${textAt(300,260,changing?(laminated?'العزل يقطع المسارات الواسعة ويقلل التيارات الدوامية':'مسارات مغلقة واسعة للتيارات الدوامية'):'لا حث نتيجة فيض ثابت')}`);
      readings=readout('بنية القلب',laminated?'شرائح معزولة':'مصمت')+readout('الاستنتاج',!changing?'لا حث':laminated?'تيارات دوامية أقل':'تيارات دوامية وتسخين');
      note='هذه مقارنة نوعية؛ لم نضع قانونًا أو نسبة مصطنعة للتسخين. فصل الشرائح بعازل يحد من التيارات الدوامية والفقد. يمكن الاستفادة من تسخين الدوامات في أفران الحث.';
    } else if(mode==='rod') {
      const emf=physics.motionalEmf(v.field,v.length,v.speed,90),sign=emf===0?0:physics.rodCurrentDirection(Number(v.velocity),Number(v.fieldDirection));
      picture=svg('قضيب رأسي يتحرك أفقيًا في مجال عمودي على الصفحة',`${Array.from({length:12},(_,i)=>textAt(180+(i%4)*80,75+Math.floor(i/4)*65,v.fieldDirection==='1'?'×':'•','style="font-size:25px;fill:var(--accent)"')).join('')}${line(90,50,470,50)}${line(90,230,470,230)}${line(90,50,90,230)}${line(320,50,320,230,'style="stroke:#c48b31;stroke-width:8"')}${v.speed?line(v.velocity==='1'?335:305,140,v.velocity==='1'?420:220,140,'marker-end="url(#c3-arrow)"'):''}${sign?line(320,sign>0?205:75,320,sign>0?75:205,'style="stroke:var(--accent);stroke-width:4" marker-end="url(#c3-arrow)"'):''}${textAt(340,sign>=0?38:253,sign?'＋':'')}${textAt(340,sign>=0?253:38,sign?'−':'')}${textAt(300,282,'المجال عمودي على الصفحة، والسرعة عمودية على القضيب')}`);
      readings=readout('مقدار القوة الدافعة المستحثة',emf,'V')+readout('التيار الاصطلاحي في القضيب',sign===0?'لا تيار مستحث':sign>0?'إلى أعلى ↑':'إلى أسفل ↓');
      note='الحلقة مغلقة، والقضيب عمودي على السرعة والمجال. طبّق فلمنج باليد اليمنى: الإبهام للحركة، السبابة للمجال، الوسطى للتيار. عكس الحركة أو المجال يعكس قطبية القضيب واتجاه التيار.';
    } else if(mode==='generator') {
      const peak=physics.generatorPeakEmf(v.turns,v.field,v.area,v.frequency),instant=physics.generatorEmf(peak,v.angle,v.rectified==='dc');
      const projectedWidth= Math.max(3,Math.abs(Math.sin(v.angle*Math.PI/180))*120);
      picture=svg('منظر من محور دوران ملف مولد يبين مستوى الملف بالنسبة للمجال',`${textAt(55,150,'N')}${textAt(545,150,'S')}${[70,120,170,220].map(y=>line(90,y,510,y,'class="c3-field-lines" marker-end="url(#c3-arrow)"')).join('')}<ellipse cx="300" cy="145" rx="${projectedWidth/2}" ry="75" fill="none" stroke="#c48b31" stroke-width="5"/>${textAt(300,32,`زاوية الدوران ${format(v.angle)}° — ${v.rectified==='dc'?'مبدل مشقوق':'حلقتا انزلاق'}`)}${textAt(300,275,v.angle%180===0?'مستوى الملف عمودي على المجال؛ القوة الدافعة صفر':'دوران الملف يقطع الفيض؛ الإشارة تحدد اتجاه التيار')}`)+wave(peak,v.rectified==='dc',v.angle);
      readings=readout('القوة الدافعة العظمى',peak,'V')+readout('القيمة اللحظية بالخارج',instant,'V')+readout('التردد',v.frequency,'Hz');
      note='تبدأ θ = ٠° ومستوى الملف عموديًا على B. عند ٩٠° يوازي المستوى B فتبلغ القوة الدافعة عظمى. في المولد المتردد ينعكس التيار الخارجي كل نصف دورة؛ المبدل المشقوق يجعل التيار الخارجي موحد الاتجاه ومتغير المقدار. الرسم بطيء وشكل الملف تخطيطي.';
    } else if(mode==='rms') {
      const effective=physics.sineEffectiveValue(v.peak),instant=physics.generatorEmf(v.peak,v.angle),averagePower=effective**2*v.resistance;
      picture=wave(v.peak,false,v.angle,true);
      readings=readout('التيار اللحظي',instant,'A')+readout('التيار الفعال',effective,'A')+readout('القدرة الحرارية المتوسطة',averagePower,'W')+readout('متوسط التيار خلال دورة كاملة',0,'A');
      note='القيمة الفعالة ليست المتوسط الحسابي. تيار مستمر مقداره I_eff يولد نفس متوسط التسخين في المقاومة نفسها. المنحنى مرسوم بنسبة إلى القيمة العظمى؛ عند اختيار صفر تكون كل القيم الفعلية صفرًا.';
    } else if(mode==='transformer') {
      const t=physics.idealTransformer(v.voltage,v.current,v.primary,v.secondary),output=v.inputPower*v.outputPercent/100,eff=physics.efficiencyPercent(v.inputPower,output);
      picture=svg('محول مثالي بملفين منفصلين وقلب مشترك',`<rect x="90" y="45" width="420" height="175" rx="22" fill="none" stroke="var(--line)" stroke-width="35"/>${coils()}${textAt(150,33,'ابتدائي p — مصدر متردد')}${textAt(450,33,'ثانوي s — حمل')}${textAt(150,260,`${format(v.primary)} لفة`)}${textAt(450,260,`${format(v.secondary)} لفة`)}`);
      readings=readout('جهد الثانوي الفعال Vs',t.secondaryVoltageV,'V')+readout('تيار الثانوي الفعال Is',t.secondaryCurrentA,'A')+readout('قدرة الدخل = الخرج للمثالي',t.primaryPowerW,'W')+readout('كفاءة المثال المنفصل',eff,'%')+readout('قدرة خرج مثال الكفاءة',output,'W')+readout('فقد مثال الكفاءة',v.inputPower-output,'W');
      note='الملفان في الرسم مثاليان: لا فقد، والقدرة محفوظة، ورفع الجهد يخفض التيار. حساب الكفاءة أسفله مثال مستقل لتعريف η = P_out/P_in؛ لا يُستخدم لتغيير نسبة اللفات المثالية. الجهد المستمر الثابت لا يشغّل المحول بهذه الطريقة.';
    } else if(mode==='motor') {
      const phase=physics.motorPhase(v.angle),planeAngle=v.angle*Math.PI/180;
      const dx=Math.cos(planeAngle)*110,dy=Math.sin(planeAngle)*65;
      picture=svg('منظر من محور محرك مستمر ومراحل تبديل اتجاه التيار',`${textAt(45,145,'N')}${textAt(555,145,'S')}${[80,140,200].map(y=>line(80,y,520,y,'class="c3-field-lines" marker-end="url(#c3-arrow)"')).join('')}${line(300-dx,140-dy,300+dx,140+dy,'style="stroke:#c48b31;stroke-width:6"')}<circle cx="300" cy="140" r="10" fill="var(--accent)"/>${textAt(300,35,'مستوى الملف ممثل بخط — النظر من محور الدوران')}${textAt(300,248,phase.atCommutation?'لحظة التبديل: العزم صفر ويعبر الملف بالقصور الذاتي':`اتجاه التيار داخل الملف: ${phase.currentSign>0?'المرجع الأول':'عكس المرجع الأول'}`)}${textAt(300,279,'عكس التيار كل نصف دورة يحافظ على اتجاه العزم')}`);
      readings=readout('مقدار العزم نسبةً إلى نهايته العظمى',phase.relativeTorque*100,'%')+readout('المبدل',phase.atCommutation?'لحظة عبور الفجوة':phase.currentSign>0?'التلامس الأول':'التلامس معكوس');
      note='θ هنا دوران من وضع مستوى الملف الموازي للمجال؛ العزم أعظمي في هذا الوضع. عند ٩٠° و٢٧٠° ينعدم العزم ويواصل الملف بالقصور الذاتي ثم يعكس المبدل تياره. هذا استعراض مراحل، وليس حسابًا لسرعة المحرك أو تسارعه. تحدد القوة بفلمنج لليد اليسرى.';
    }
    container.querySelector('.c3-visual').innerHTML=picture;
    container.querySelector('.c3-readings').innerHTML=readings;
    container.querySelector('.c3-note').textContent=note;
    for(const [key,label,unit] of sliderSpecs[mode]||[]) {
      const input=container.querySelector(`#c3-${key}`),output=container.querySelector(`#c3-output-${key}`);
      if(input) { input.value=String(v[key]); input.setAttribute('aria-valuetext',`${format(v[key])} ${unit}`); }
      if(output) output.textContent=`${format(v[key])} ${unit}`;
    }
    container.querySelectorAll('[data-motion]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.motion)===v.motion)));
  }
  function tick(time) {
    if(!playing||!container.isConnected) {stop();return;}
    if(previousFrame&&time-previousFrame<50){frame=requestAnimationFrame(tick);return;}
    const elapsed=previousFrame?Math.min((time-previousFrame)/1000,0.1):0;previousFrame=time;
    values.angle=(values.angle+elapsed*35)%360;
    update();frame=requestAnimationFrame(tick);
  }
  container.addEventListener('input', event=>{
    const key=event.target.dataset?.key;
    if(key&&event.target.type==='range') { stop(); values[key]=Number(event.target.value); update(); const play=container.querySelector('.c3-play');if(play){play.textContent='شغّل ببطء';play.setAttribute('aria-pressed','false');} }
  },{signal:controller.signal});
  container.addEventListener('change', event=>{
    if(event.target.id==='c3-mode') { stop();mode=event.target.value;values={...defaults[mode]};build(); }
    else if(event.target.tagName==='SELECT'&&event.target.dataset.key) { values[event.target.dataset.key]=event.target.value; update(); }
  },{signal:controller.signal});
  container.addEventListener('click', event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.classList.contains('c3-reset')) {stop();values={...defaults[mode]};build();container.querySelector('.c3-reset').focus();}
    else if(button.dataset.motion!==undefined) {values.motion=Number(button.dataset.motion);update();}
    else if(button.classList.contains('c3-play')) {if(playing)stop();else if(mode!=='generator'||values.frequency>0) {playing=true;container.querySelector('.c3-readings').setAttribute('aria-live','off');frame=requestAnimationFrame(tick);}button.textContent=playing?'أوقف الحركة':'شغّل ببطء';button.setAttribute('aria-pressed',String(playing));}
  },{signal:controller.signal});
  build();
  return () => { stop();controller.abort(); };
}
