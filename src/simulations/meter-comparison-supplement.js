import {meterComparisonState} from '../physics/chapter2-supplements.js';
import {supplementStyle,modernId,mt,mp,ma,mk,mf,mr,patchModern,bindModernKnobs,syncModernControls,num} from './chapter2-supplement-kit.js';
const names={voltage:'فرق الجهد V',current:'شدة التيار I',resistance:'المقاومة Ω'},symbols={voltage:'V',current:'I',resistance:'Ω'};
const ranges={voltage:[5,15,30],current:[.25,1,2],resistance:[1000,20000,50000]};
const cfg={sourceV:['جهد المصدر',0,12,.5,'V'],loadOhm:['مقاومة الحمل',6,60,1,'Ω'],unknownOhm:['المقاومة المفصولة',0,15000,250,'Ω']};
function polar(cx,cy,r,f){const a=(-145+110*f)*Math.PI/180;return [cx+r*Math.cos(a),cy+r*Math.sin(a)];}
function dial(x,y,mode){const angle={voltage:-70,current:0,resistance:70}[mode];return `<circle cx="${x}" cy="${y}" r="42" class="mb-side"/>${mt(x-58,y-13,'V','mb-number',18)}${mt(x,y-56,'I','mb-number',18)}${mt(x+58,y-13,'Ω','mb-number',18)}<path d="M${x} ${y}V${y-31}" stroke="var(--surface)" stroke-width="6" stroke-linecap="round" transform="rotate(${angle} ${x} ${y})"/><g role="button" tabindex="0" data-mc-cycle aria-label="غيّر وظيفة العداد بين الجهد والتيار والمقاومة"><circle cx="${x}" cy="${y}" r="46" fill="transparent"/></g>`;}
function instrument(s,r,type){
 const active=s.instrument===type,isAnalog=type==='analog',value=active?r.value:null;
 let b=`<rect x="64" y="18" width="300" height="389" rx="24" class="mb-side"/><rect x="54" y="10" width="300" height="389" rx="21" class="mb-case"/>`+mt(204,42,isAnalog?'عداد تناظري — مؤشر وتدريج':'عداد رقمي — عدد ووحدة','',18);
 b+=`<g data-mc-face>`;
 if(isAnalog){
  b+=`<rect x="73" y="64" width="261" height="170" rx="12" fill="var(--c2s-screen)" stroke="var(--c2s-edge)"/><path d="M104 127A126 126 0 0 1 304 127" fill="none" stroke="var(--c2s-edge)" stroke-width="2"/>`;
  const ticks=s.mode==='resistance'?[0,.25,.5,.75,1]:[0,.2,.4,.6,.8,1];
  for(const f of ticks){const [x,y]=polar(204,203,126,f),[a,c]=polar(204,203,114,f),[tx,ty]=polar(204,203,143,f);const label=s.mode==='resistance'?(f===0?'∞':f===1?'0':num(3750*(1/f-1),0)):num(s.range*f,2);b+=mp(`M${x} ${y}L${a} ${c}`,'mb-wire')+mt(tx,ty+4,label,'mb-number',12);}
  const fraction=active?r.needleFraction:0,[nx,ny]=polar(204,203,117,fraction);
  b+=`<path data-mc-needle d="M204 203L${nx} ${ny}" fill="none" stroke="var(--c2s-red)" stroke-width="3"/><circle cx="204" cy="203" r="8" fill="var(--c2s-edge)"/>`+mt(204,217,r.unit,'mb-number',15);
 }else{
  let display='—';if(active)display=r.disconnected?'—':r.open?'∞':r.overrange?'خارج الحد':Number(value).toFixed(s.mode==='resistance'?0:2);
  b+=`<rect x="76" y="69" width="257" height="115" rx="9" fill="var(--c2s-screen)" stroke="var(--c2s-edge)"/>`+mt(204,130,display,'mb-number',display==='خارج الحد'?28:39)+mt(300,167,r.unit,'mb-number',20)+mt(204,209,'المنازل للعرض التعليمي','',13);
 }
 b+=`</g>`;
 b+=dial(204,291,s.mode)+mt(204,360,names[s.mode],'',14);
 const black=111,red=isAnalog?297:s.mode==='current'?204:297;
 b+=`<circle cx="111" cy="379" r="11" fill="var(--c2s-edge)"/><circle cx="204" cy="379" r="11" fill="var(--c2s-red)"/><circle cx="297" cy="379" r="11" fill="var(--c2s-red)"/>`+mt(111,404,'COM','mb-number',12)+mt(204,404,isAnalog?'':'A','mb-number',12)+mt(297,404,isAnalog?'+':'V Ω','mb-number',12);
 if(isAnalog)b+=`<circle cx="204" cy="379" r="12" fill="var(--surface)"/>`;
 if(active){const a=s.polarity===-1&&s.mode!=='resistance'?'A':'B',c=a==='A'?'B':'A';b+=mp(`M${black} 379V426Q${black} 443 139 443H176`,'mb-wire')+mp(`M${red} 379V426Q${red} 443 ${red+24} 443H335`,'mb-ray')+mt(185,449,a,'mb-number',16)+mt(347,449,c,'mb-number',16);}
 b+=mt(204,480,active?'الجهاز الموصل الآن':'غير موصل؛ اختره للمقارنة','',15);
 return `<svg viewBox="0 0 416 500" role="group" aria-label="${isAnalog?'جسم عداد تناظري بمؤشر وتدريج':'جسم عداد رقمي بشاشة'}، وظيفة ${names[s.mode]}، ${active?'موصل للدائرة':'غير موصل'}">${b}</svg>`;
}
function resistor(x,y,label){return `<rect x="${x-51}" y="${y-15}" width="102" height="30" rx="10" fill="var(--c2s-copper)" stroke="var(--c2s-edge)"/><path d="M${x-31} ${y-14}V${y+14}M${x} ${y-14}V${y+14}M${x+29} ${y-14}V${y+14}" stroke="var(--c2s-edge)" stroke-width="5"/>`+mt(x,y+44,label,'mb-number',16);}
function circuit(s,r){
 const ohm=s.mode==='resistance',volt=s.mode==='voltage',active=!ohm&&s.closed&&s.sourceV>0&&(volt||s.contact);
 let b=`<rect x="7" y="7" width="686" height="315" rx="16" fill="var(--surface-soft)"/>`+mt(350,35,ohm?'قياس المقاومة: المصدر الخارجي مفصول':'الدائرة الخارجية للجهاز المختار','',18);
 if(ohm){
  b+=`<rect x="37" y="112" width="106" height="95" rx="12" class="mb-case" opacity=".45"/>`+mt(90,148,'مصدر خارجي','',13)+mt(90,174,'مفصول','',15)+mp('M43 217L139 102','mb-ray');
  b+=mp(`M256 119H345V200H417M519 200H604V119H524`,'mb-wire');b+=resistor(468,200,`${num(s.unknownOhm,0)} Ω`);
  b+=`<rect x="256" y="71" width="268" height="79" rx="13" class="mb-case"/>`+mt(390,103,`${s.instrument==='digital'?'رقمي':'تناظري'} · Ω`,'',19)+mt(390,130,'مصدر اختبار داخلي','',13)+mt(282,174,'B','mb-number',16)+mt(584,174,'A','mb-number',16);
  if(s.contact)b+=`<g>${Array.from({length:5},(_,i)=>`<circle r="4" fill="var(--c2s-red)" class="c2s-flow" style="offset-path:path('M524 119H604V200H345V119H256');animation-delay:${-i*.54}s"/>`).join('')}</g>`;
  if(!s.contact)b+=`<rect x="553" y="184" width="26" height="32" fill="var(--surface-soft)"/><path d="M553 200L579 180" class="mb-ray"/>`;
 }else{
  b+=`<rect x="41" y="115" width="108" height="100" rx="12" class="mb-case"/>`+mt(95,145,'مصدر مثالي','',13)+mt(95,174,`${num(s.sourceV,1)} V`,'mb-number',19)+mt(137,119,'+','mb-number',17)+mt(137,219,'−','mb-number',17);
  b+=mp(`M149 133H220M284 133H${volt?578:341}M149 202H578V133`,'mb-wire');
  b+=`<circle cx="220" cy="133" r="4" fill="var(--c2s-edge)"/><circle cx="284" cy="133" r="4" fill="var(--c2s-edge)"/><path d="M220 133L284 ${s.closed?133:105}" stroke="var(--c2s-copper)" stroke-width="6"/><g role="button" tabindex="0" data-mc-action="switch" aria-label="${s.closed?'افتح':'أغلق'} مفتاح الدائرة"><rect x="212" y="93" width="80" height="65" fill="transparent"/></g>`+mt(251,182,s.closed?'مغلق':'مفتوح','',13);
  b+=resistor(460,202,`${num(s.loadOhm,0)} Ω`);
  if(volt){b+=mp('M365 202V263H426M494 263H553V202','mb-ray')+`<circle cx="460" cy="263" r="34" class="mb-case"/>`+mt(460,270,'V','mb-number',23)+mt(365,289,'B','mb-number',16)+mt(552,289,'A','mb-number',16);}
  else{b+=`<rect x="341" y="111" width="149" height="44" rx="15" class="mb-case"/>`+mp('M490 133H578','mb-wire')+mt(415,141,'I · A','mb-number',19)+mt(321,115,'A','mb-number',16)+mt(515,115,'B','mb-number',16);}
  if(!s.contact){const x=volt?378:302,y=volt?263:133;b+=`<rect x="${x-10}" y="${y-9}" width="27" height="19" fill="var(--surface-soft)"/><path d="M${x-10} ${y}L${x+17} ${y-17}" class="mb-ray"/>`;}
  if(active){const path=volt?'M149 133H578V202H149V133':'M149 133H578V202H149V133';b+=`<g>${Array.from({length:5},(_,i)=>`<circle r="4" fill="var(--c2s-red)" class="c2s-flow" style="offset-path:path('${path}');animation-delay:${-i*.54}s"/>`).join('')}</g>`;}
 }
 return `<svg viewBox="0 0 700 330" role="group" aria-label="${ohm?'المقاومة معزولة عن المصدر ويصلها مصدر الاختبار الداخلي':volt?'الفولتميتر على التوازي مع الحمل':'الأميتر في مسار التيار على التوالي مع الحمل'}">${b}</svg>`;
}
export function mountMeterComparisonSupplement(container){
 const uid=modernId(),owner=new AbortController(),{signal}=owner,state={mode:'voltage',instrument:'digital',sourceV:6,loadOhm:12,unknownOhm:3750,closed:true,contact:true,polarity:1,range:15};let records=[],paused=false;
 const fields=Object.entries(cfg).map(([k,[label,min,max,step,unit]])=>mf(uid,k,label,min,max,step,state[k],unit)).join('');
 container.innerHTML=supplementStyle+`<section class="c2s meter-comparison-supplement" dir="rtl"><h3>جهازان مستقلان: قارن القراءة التناظرية والرقمية</h3><p>اختر الجهاز الموصل ثم الوظيفة. نستخدم في كل مرة جهازًا مثاليًا واحدًا؛ ينتقل الجهاز الآخر إلى وضع غير موصل. غيّر الجهد أو المقاومة وراقب المؤشر أو الشاشة، مع توصيل القياس الموافق للوظيفة.</p><div class="c2s-controls"><label class="mb-field">الوظيفة<select data-mc-mode><option value="voltage">فرق الجهد V</option><option value="current">شدة التيار I</option><option value="resistance">المقاومة Ω</option></select></label><label class="mb-field">حد العرض التعليمي<select data-mc-range></select></label>${fields}</div><div class="c2s-actions"><button data-mc-instrument="analog">وصل التناظري</button><button data-mc-instrument="digital">وصل الرقمي</button><button data-mc-action="switch">افتح المصدر الخارجي</button><button data-mc-action="contact">افصل مجس القياس</button><button data-mc-action="reverse">بدّل المجسين</button><button data-mc-action="pause">ثبّت العلامات</button><button data-mc-action="reset">إعادة الوضع</button></div><div class="c2s-scene-grid"><figure class="c2s-figure"><div class="c2s-stage" data-mc-analog tabindex="0" aria-label="جسم العداد التناظري؛ مرر أفقيًا إذا احتجت"></div><figcaption>اقرأ المؤشر على التدريج المختار. تدريج Ω معكوس وغير منتظم؛ صفره في نهاية الانحراف.</figcaption></figure><figure class="c2s-figure"><div class="c2s-stage" data-mc-digital tabindex="0" aria-label="جسم العداد الرقمي؛ مرر أفقيًا إذا احتجت"></div><figcaption>الشاشة تبين العدد والوحدة. عند I ينتقل المجس الأحمر إلى طرف A، وعند V أو Ω إلى طرف V Ω.</figcaption></figure></div><figure class="c2s-figure"><div class="c2s-stage c2s-circuit-stage" data-mc-circuit tabindex="0" aria-label="توصيل الجهاز المختار؛ مرر أفقيًا إذا احتجت"></div><figcaption>الحرفان A وB يربطان المجسين بموضعي القياس في الدائرة. V على التوازي، وI على التوالي. في Ω تفصل الدائرة الخارجية وتغذي بطارية الجهاز الاختبار.</figcaption></figure><div class="c2s-readings" data-mc-readings aria-live="polite"></div><p class="c2s-note" data-mc-note></p><div class="c2s-actions"><button data-mc-action="record">سجّل المقارنة</button><button data-mc-action="clear">امسح الدفتر</button></div><div class="c2s-ledger" data-mc-ledger tabindex="0"></div><p class="c2s-source">المصدر ص45–46 / PDF51–52، وربط القياس ص41–44. الأجسام والدوائر مرسومة من جديد. حدود العرض اختيارات تعليمية، والمنازل العشرية تنسيق عرض؛ ليست مواصفات مدى أو دقة لجهاز تجاري. في Ω يستند المؤشر إلى نموذج الأوميتر المضبوط السابق بمقاومة داخلية كلية 3750Ω؛ حد العرض يخص الشاشة فقط. حركة علامات التيار مبطأة لتتبع المسار. لا توصل مدخل التيار مباشرة بقطبي مصدر. في الهاتف يمكن تمرير الجهاز والدائرة داخل إطارهما.</p></section>`;
 const root=container.querySelector('.meter-comparison-supplement'),q=s=>root.querySelector(s);
 function options(){q('[data-mc-range]').innerHTML=ranges[state.mode].map(v=>`<option value="${v}">${num(v)} ${state.mode==='current'?'A':state.mode==='voltage'?'V':'Ω'}</option>`).join('');q('[data-mc-range]').value=String(state.range);}
 function result(){return meterComparisonState(state);}
 function ledger(){q('[data-mc-ledger]').innerHTML=records.length?`<table><thead><tr><th>الجهاز</th><th>الوظيفة</th><th>القيمة</th><th>حالة التوصيل</th></tr></thead><tbody>${records.map(a=>`<tr><td>${a.instrument==='analog'?'تناظري':'رقمي'}</td><td>${names[a.mode]}</td><td>${a.disconnected?'غير موصل':a.open?'∞':num(a.value)} ${a.unit}</td><td>${a.open?'طرف مفتوح':a.contact?'موصل':'مجس مفصول'}</td></tr>`).join('')}</tbody></table>`:'<p class="c2s-source">سجل الجهازين عند الوظيفة والشروط نفسها، ثم غيّر الوظيفة وقارن الوحدة والتوصيل.</p>';}
 function render(){
  const r=result();syncModernControls(root,state,{sourceV:'V',loadOhm:'Ω',unknownOhm:'Ω'});q('[data-mc-mode]').value=state.mode;q('[data-mc-range]').value=String(state.range);
  for(const [key] of Object.entries(cfg))q(`[data-mb-key="${key}"]`).closest('label').hidden=state.mode==='resistance'?key!=='unknownOhm':key==='unknownOhm';
  patchModern(q('[data-mc-analog]'),instrument(state,r,'analog'));patchModern(q('[data-mc-digital]'),instrument(state,r,'digital'));patchModern(q('[data-mc-circuit]'),circuit(state,r));root.classList.toggle('c2s-paused',paused);
  Object.assign(root.dataset,{mode:state.mode,instrument:state.instrument,value:String(r.value),needleFraction:String(r.needleFraction),contact:String(state.contact),externalSource:String(r.externalSource),range:String(state.range)});
  for(const el of root.querySelectorAll('[data-mc-instrument]'))el.setAttribute('aria-pressed',String(el.dataset.mcInstrument===state.instrument));
  const sw=q('button[data-mc-action=switch]');sw.disabled=state.mode==='resistance';sw.textContent=state.mode==='resistance'?'المصدر الخارجي مفصول':state.closed?'افتح المصدر الخارجي':'أغلق المصدر الخارجي';q('[data-mc-action=contact]').textContent=state.contact?'افصل مجس القياس':'صل مجس القياس';q('[data-mc-action=reverse]').disabled=state.mode==='resistance';q('[data-mc-action=pause]').textContent=paused?'حرّك العلامات':'ثبّت العلامات';
  q('[data-mc-readings]').innerHTML=mr('comparison-value','الكمية المقاسة',r.disconnected?'غير موصل':r.open?'∞':r.value,r.unit)+mr('comparison-device','الجهاز الموصل',state.instrument==='digital'?'رقمي':'تناظري')+mr('comparison-connection','التوصيل',state.mode==='resistance'?'مقاومة معزولة':state.mode==='voltage'?'توازٍ مع الحمل':'توالٍ في مسار الحمل');
  let note=state.mode==='resistance'?'المصدر الخارجي مفصول تلقائيًا، والمقاومة معزولة. مصدر الاختبار الداخلي يحرك المؤشر من ∞ إلى صفر الأوم عند تلامس المجسين.':state.mode==='voltage'?'المجسان بين طرفي الحمل؛ V=Vالمصدر في الدائرة المغلقة المثالية. بفتح المفتاح يصبح فرق الجهد على هذا الحمل صفرًا.':'الجهاز داخل المسار نفسه؛ I=V/R. لا نجسر به قطبي المصدر. بفتح المفتاح أو فصل المجس ينقطع المسار.';
  if(r.reverse)note+=' الإشارة الرقمية سالبة بعد تبديل المجسين؛ المؤشر التناظري أحادي الاتجاه متوقف عند الصفر، ويجب تصحيح قطبيته قبل القراءة.';
  if(r.overrange)note+=state.mode==='resistance'?' المقاومة تتجاوز حد عرض الشاشة المختار؛ اختر حدًا أكبر للرقمي. تدريج الأوم التناظري غير المنتظم مستقل عن حد الشاشة.':' القيمة تتجاوز حد العرض المختار؛ اختر حدًا أكبر. المؤشر الخطي يصل إلى نهايته، ولا تُقرأ منه قيمة أبعد.';
  if(!state.contact)note+=state.mode==='resistance'?' الطرف المفتوح يعطي ∞ لانعدام تيار الاختبار.':' المجس مفصول؛ لا تعتمد القراءة كقياس على الحمل.';
  q('[data-mc-note]').textContent=note;
 }
 function changeMode(mode){state.mode=mode;state.range=ranges[mode][1];state.polarity=1;state.contact=true;options();}
 function action(a){if(a==='switch'&&state.mode!=='resistance')state.closed=!state.closed;else if(a==='contact')state.contact=!state.contact;else if(a==='reverse'&&state.mode!=='resistance')state.polarity*=-1;else if(a==='pause')paused=!paused;else if(a==='reset'){Object.assign(state,{mode:'voltage',instrument:'digital',sourceV:6,loadOhm:12,unknownOhm:3750,closed:true,contact:true,polarity:1,range:15});paused=false;records=[];options();ledger();}else if(a==='record'){records.push({...state,...result()});ledger();}else if(a==='clear'){records=[];ledger();}render();}
 root.addEventListener('input',e=>{const k=e.target.dataset.mbKey;if(k){state[k]=Number(e.target.value);render();}},{signal});root.addEventListener('change',e=>{if(e.target.matches('[data-mc-mode]'))changeMode(e.target.value);else if(e.target.matches('[data-mc-range]'))state.range=Number(e.target.value);render();},{signal});
 const activate=el=>{if(el.hasAttribute('data-mc-cycle')){const modes=Object.keys(names);changeMode(modes[(modes.indexOf(state.mode)+1)%modes.length]);render();}else if(el.dataset.mcInstrument){state.instrument=el.dataset.mcInstrument;render();}else if(el.dataset.mcAction)action(el.dataset.mcAction);};
 root.addEventListener('click',e=>{const t=e.target.closest('[data-mc-action],[data-mc-instrument],[data-mc-cycle]');if(t)activate(t);},{signal});root.addEventListener('keydown',e=>{const t=e.target.closest('g[data-mc-action],g[data-mc-cycle]');if(t&&['Enter',' '].includes(e.key)){e.preventDefault();activate(t);}},{signal});
 options();ledger();render();for(const el of root.querySelectorAll('.c2s-stage'))el.scrollLeft=Math.max(0,(el.scrollWidth-el.clientWidth)/2);return()=>{owner.abort();container.replaceChildren();};
}
