import { thermalPeakRatio,quantizedEnergy,photonEnergy } from '../physics/chapter5.js';
import { modernId,modernStyle,num,mt,mp,ma,mk,mf,mr,patchModern,bindModernKnobs,syncModernControls } from './modern-bench-kit.js';

// A schematic drawing profile, not Planck's spectral law or a measured intensity.
const profile=(x,peak)=>x<=0?0:(x/peak)**3*Math.exp(3*(1-x/peak));
const temperatures=[3000,4000,5000,6000];
const units={temperature:'K',scan:'λ/λₘ,6000',quantum:'',frequency:'×10¹⁴ Hz'};
function spectrumGraph(state,kind){
 const x=n=>80+n/4.5*465,y=n=>255-n*185;
 let body=mp('M80 42V255H555','mb-wire')+mt(320,20,kind==='earth'?'مقارنة الشمس والأرض · تقريب الكتاب':'توزيع الإشعاع: شدة نوعية', '',17);
 if(kind==='earth'){
  const xx=n=>80+n/12*465;
  for(const [peak,height,color,label]of [[.5,1,'var(--mb-ray)','الشمس'],[10,.25,'var(--mb-blue)','الأرض']]){
   let d='';for(let a=0;a<=12;a+=.025)d+=`${a?'L':'M'}${xx(a).toFixed(2)} ${y(profile(a,peak)*height).toFixed(2)}`;
   body+=mp(d,'',`fill="none" stroke="${color}" stroke-width="3"`)+mp(`M${xx(peak)} 255V${y(height)}`,'mb-wire','stroke-dasharray="4 4"')+mt(xx(peak),y(height)-18,label);
  }
  for(const a of[0,3,6,9,12])body+=mt(xx(a),278,num(a),'mb-number',13);
  body+=mt(320,315,'λ (μm) · ارتفاع المنحنيين نوعي','mb-number',14);
 }else{
  for(const T of temperatures){
   const peak=thermalPeakRatio(T,6000),h=.3+.7*(T-3000)/3000,selected=T===state.temperature;
   let d='';for(let a=0;a<=4.5;a+=.025)d+=`${a?'L':'M'}${x(a).toFixed(2)} ${y(profile(a,peak)*h).toFixed(2)}`;
   body+=mp(d,'',`fill="none" stroke="${T===3000?'var(--mb-blue)':T===4000?'var(--accent)':T===5000?'var(--mb-copper)':'var(--mb-ray)'}" stroke-width="${selected?4:2}" opacity="${state.compare||selected?1:.15}"`);
   if(state.compare||selected)body+=mt(x(peak)+18,y(h)-15,`${T} K`,'mb-number',13);
  }
  if(!temperatures.includes(state.temperature)){
   const peak=thermalPeakRatio(state.temperature,6000),h=.3+.7*(state.temperature-3000)/3000;let d='';for(let a=0;a<=4.5;a+=.025)d+=`${a?'L':'M'}${x(a).toFixed(2)} ${y(profile(a,peak)*h).toFixed(2)}`;body+=mp(d,'mb-ray')+mt(x(peak),y(h)-14,`${state.temperature} K`,'mb-number',13);
  }
  if(kind==='classical')body+=mp('M108 40C125 180 260 220 550 245','mb-wire','stroke-dasharray="8 5"')+mt(343,64,'التوقع الكلاسيكي يرتفع عند λ القصير', '',13);
  body+=mp(`M${x(state.scan)} 45V255`,'mb-blue','stroke-dasharray="5 4"');
  for(const a of[0,1,2,3,4])body+=mt(x(a),278,num(a),'mb-number',13);
  body+=mt(320,315,'λ / λₘ عند 6000 K · الطول يزداد يمينًا','mb-number',14);
 }
 return `<svg viewBox="0 0 600 340" role="img" aria-label="منحنيات إشعاع نوعية؛ موضع القمة يتبع المقارنة المثبتة في الكتاب">${body}</svg>`;
}
function apparatus(state,compact,view){
 const w=compact?360:980,h=compact?440:445,cx=compact?95:225,cy=compact?147:190,r=compact?68:100,dx=compact?276:745,dy=compact?145:185,dw=compact?128:260,dh=compact?120:190;
 const peak=thermalPeakRatio(state.temperature,6000),signal=state.open?profile(state.scan,peak)*(.3+.7*(state.temperature-3000)/3000):0;
 let b=`<rect x="8" y="8" width="${w-16}" height="${h-16}" rx="20" fill="var(--surface-soft)"/>`;
 b+=`<path d="M${cx-r-12} ${cy-r-15}h${2*r+24}v${2*r+30}h-${2*r+24}Z" class="mb-side"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="hsl(${14+(state.temperature-3000)/3000*25} 80% 30%)" stroke="var(--mb-edge)" stroke-width="5"/>`;
 b+=mp(`M${cx-r+12} ${cy+26}L${cx+35} ${cy-r+10}L${cx+24} ${cy+r-14}L${cx-r+16} ${cy-25}L${cx+r} ${cy}`,'mb-ray','stroke="#ffd8a3" stroke-width="2"')+`<circle cx="${cx+r}" cy="${cy}" r="9" fill="#10191b"/>`;
 b+=mt(cx,cy-r-36,'تجويف بفتحة صغيرة','',compact?15:20)+mt(cx,cy+r+28,'انعكاسات داخلية وامتصاص','',compact?12:15);
 if(state.open){b+=ma(cx+r+13,cy,dx-dw/2-8,dy,'mb-ray');b+=Array.from({length:4},(_,i)=>`<circle class="mb-flight" r="3.5" fill="var(--mb-ray)" style="offset-path:path('M${cx+r+13} ${cy}L${dx-dw/2-8} ${dy}');--mb-rest:translate(${cx+r+13+(dx-dw/2-8-cx-r-13)*(i+1)/5}px,${cy+(dy-cy)*(i+1)/5}px);animation-delay:${-i*.6}s"/>`).join('');}
 else b+=mp(`M${cx+r+10} ${cy-23}v46`,'mb-wire','stroke-width="9"');
 b+=`<rect x="${dx-dw/2}" y="${dy-dh/2}" width="${dw}" height="${dh}" rx="12" class="mb-case"/><rect x="${dx-dw/2+9}" y="${dy-dh/2+14}" width="${dw-18}" height="${dh-38}" rx="5" class="mb-screen"/>`;
 b+=mt(dx,dy-dh/2-18,'محلّل طيف تعليمي','',compact?14:19)+mt(dx,dy-24,`λ/λₘ,6000 = ${num(state.scan)}`,'mb-number',compact?12:18)+mt(dx,dy+5,state.open?'إشارة نوعية':'المصراع مغلق','',compact?12:17);
 b+=`<rect x="${dx-dw/2+18}" y="${dy+25}" width="${dw-36}" height="12" rx="4" fill="var(--line)"/><rect data-bb-signal x="${dx-dw/2+18}" y="${dy+25}" width="${(dw-36)*Math.min(1,signal)}" height="12" rx="4" fill="var(--mb-ray)"/>`;
 const ky=compact?335:365;
 b+=mk(cx,ky,'temperature','درجة الحرارة المطلقة',state.temperature,3000,6000,100,'K')+mt(cx,ky-45,`${state.temperature} K`,'mb-number',18)+mt(cx,ky+47,'اضبط T','',14);
 b+=mk(dx,ky,'scan','الطول الموجي النسبي للكاشف',state.scan,.2,4,.1,'نسبي')+mt(dx,ky-45,'امسح λ','',16)+mt(dx,ky+47,'حرّك الكاشف الطيفي','',13);
 const box=view==='cavity'?(compact?[10,35,180,210]:[85,20,300,310]):view==='detector'?(compact?[205,45,150,210]:[580,40,330,250]):[0,0,w,h];
 return `<svg class="bb-apparatus" viewBox="${box.join(' ')}" role="group" aria-label="تجويف ومصراع وكاشف طيفي نوعي، وتحكم درجة الحرارة والطول الموجي">${b}</svg>`;
}
export function mountBlackbodyBench(container){
 const controller=new AbortController(),{signal}=controller,uid=modernId();let state={temperature:6000,scan:1,quantum:2,frequency:6,open:true,compare:true},view='whole',kind='distribution',records=[];
 container.innerHTML=modernStyle+`<section class="mb-lab bb-bench" dir="rtl"><p>اضبط حرارة التجويف ثم امسح الطول الموجي لتجد موضع القمة. افتح المصراع وأغلقه، وقارن الأطياف قبل تسجيل النتيجة.</p><div class="mb-controls">${mf(uid,'temperature','درجة الحرارة المطلقة T',3000,6000,100,6000,'K')}${mf(uid,'scan','الطول الموجي للكاشف نسبة إلى قمة6000K',.2,4,.1,1,'نسبي')}</div><div class="mb-actions"><button data-bb-action="shutter">أغلق المصراع</button><button data-bb-action="peak">ضع الكاشف عند القمة</button><button data-bb-action="reset">إعادة الضبط</button></div><figure class="mb-panel"><header><h4>التجويف والكاشف</h4><div class="mb-actions"><button data-bb-view="whole">الجهاز كاملًا</button><button data-bb-view="cavity">تفاصيل التجويف</button><button data-bb-view="detector">تفاصيل الكاشف</button></div></header><div class="mb-stage" data-bb-stage></div><figcaption>الأسهم تبين مسارًا تصوريًا للانعكاسات داخل التجويف. لون التجويف وإشارة الكاشف نوعيان؛ لا يقيسان لونًا أو شدة مطلقة. المقابض تُسحب أفقيًا وتقبل الأسهم.</figcaption></figure><div class="mb-readings" data-bb-readings aria-live="polite"></div><section class="mb-panel"><header><h4>حلّل المنحنيات</h4><div class="mb-actions"><label><input type="checkbox" data-bb-compare checked> قارن درجات الحرارة</label><select data-bb-kind aria-label="نوع مقارنة الطيف"><option value="distribution">توزيع الإشعاع</option><option value="classical">بلانك والتوقع الكلاسيكي</option><option value="earth">الشمس والأرض</option></select></div></header><div class="mb-scroll mb-chart" data-bb-chart tabindex="0"></div><figcaption data-bb-graph-note></figcaption></section><p class="mb-note" data-bb-note></p><section class="mb-panel"><header><h4>كمات بلانك: غيّر n بخطوة صحيحة</h4></header><div class="mb-controls">${mf(uid,'quantum','عدد الكم n',0,5,1,2,'')}${mf(uid,'frequency','تردد المهتز ν',1,10,1,6,'×10¹⁴ Hz')}</div><div class="mb-actions"><button data-bb-action="absorb">امتص كمًا: n+1</button><button data-bb-action="emit">أصدر كمًا: n−1</button></div><div data-bb-levels class="mb-scroll mb-chart" tabindex="0"></div><div class="mb-readings" data-bb-quantum></div></section><div class="mb-spectrum" aria-label="ترتيب الطيف من أقصر طول موجي إلى أطوله">${['جاما','أشعة سينية','فوق بنفسجية','ضوء مرئي','تحت حمراء','ميكروويف','راديو'].map(a=>`<span>${a}</span>`).join('')}</div><p class="mb-source">في ترتيب الطيف أعلاه يزداد λ من اليسار لليمين، ويقل ν. يعبر اللون المرئي جزءًا صغيرًا من الطيف؛ تستخدم الأطوال غير المرئية في الاستشعار عن بعد والرؤية الليلية والتصوير الحراري. الصورة الحرارية تعبّر عن إشعاع الجسم وليست لون الضوء المرئي المنعكس عنه.</p><div class="mb-actions"><h4>دفتر القمم والكمات</h4><button data-bb-action="record">سجّل الإعداد</button><button data-bb-action="clear">امسح الدفتر</button></div><div class="mb-ledger" data-bb-ledger tabindex="0"></div><p class="mb-note" data-bb-analysis></p><p class="mb-source">المصدر ص108–111/PDF114–117. نسبة القمة محسوبة من المقارنة العكسية معT؛ أشكال المنحنيات وارتفاعاتها نوعية، دون قانون بلانك الطيفي أو ثابت فين عددي. غلق المصراع يحجب الرصد ولا يبرد التجويف لحظيًا. طاقة المهتز E=nhν وثابتh الوزاري. الزمن الحراري غير محسوب.</p></section>`;
 const root=container.querySelector('.bb-bench'),q=s=>root.querySelector(s);
 function ledger(){q('[data-bb-ledger]').innerHTML=records.length?`<table><thead><tr><th>T(K)</th><th>λₘ/λₘ,6000</th><th>المصراع</th><th>n</th><th>ν(Hz)</th><th>E(J)</th></tr></thead><tbody>${records.map(s=>`<tr><td>${s.temperature}</td><td>${num(thermalPeakRatio(s.temperature,6000))}</td><td>${s.open?'مفتوح':'مغلق'}</td><td>${s.quantum}</td><td><bdi>${num(s.frequency*1e14)}</bdi></td><td><bdi>${num(quantizedEnergy(s.frequency*1e14,s.quantum))}</bdi></td></tr>`).join('')}</tbody></table>`:'<p class="mb-source">لا إعدادات مسجلة بعد.</p>';const a=records.at(-2),b=records.at(-1);q('[data-bb-analysis]').textContent=a&&b?`T₂/T₁=${num(b.temperature/a.temperature)}، ونسبة قمتيهما λₘ₂/λₘ₁=${num(thermalPeakRatio(b.temperature,a.temperature))}. ${a.frequency===b.frequency?'عند ثبات ν تكون فروق طاقة المهتز مضاعفات hν.':'غيّرت تردد المهتز أيضًا؛ لا تقارن فروقE كأن hν ثابتة.'}`:'سجّل درجتي حرارة ثم قارن النسب، أو ثبّت ν وغيّر n لقياس خطوات الطاقة.';}
 function render(){
  syncModernControls(root,state,units);const peak=thermalPeakRatio(state.temperature,6000),stage=q('[data-bb-stage]');patchModern(stage,apparatus(state,stage.clientWidth<520,view));
  for(const knob of stage.querySelectorAll('[data-mb-knob]'))knob.setAttribute('tabindex',view==='whole'?'0':'-1');
  q('[data-bb-readings]').innerHTML=mr('peak','λₘ/λₘ عند6000K',peak,'نسبة')+mr('temperature','درجة الحرارة',state.temperature,'K')+mr('scan','λ المختار/λₘ,6000',state.scan,'نسبة')+mr('shutter','الرصد',state.open?'المصراع مفتوح':'محجوب');
  q('[data-bb-chart]').innerHTML=spectrumGraph(state,kind);q('[data-bb-graph-note]').textContent=kind==='earth'?'قمة الشمس نحو0.499μm وقمة الأرض نحو9.66μm كما في شكل5-7؛ الارتفاعان مرسومان نوعيًا.':kind==='classical'?'الخط المتقطع يوضح فشل التوقع الكلاسيكي عند الأطوال القصيرة؛ ليس قانونًا عدديًا مضافًا للمقرر.':'ارتفاع المنحنى نوعي؛ المقارنة الكمية هنا لموضع القمة فقط. λₘ∝1/T.';
  q('[data-bb-note]').textContent=`القمة الحالية عند نسبة${num(peak)} من قمة6000K. ${state.open?'ابحث عن أعلى إشارة نوعية للكاشف ثم قارنها بخط λ المختار.':'أُغلق المصراع فحُجب الرصد، بينما ظلت الحرارة والطيف الداخلي كما هما.'} تقصير طول موجة القمة بزيادةT لا يعني أن الجسم يشع عند طول واحد فقط.`;
  q('[data-bb-action="shutter"]').textContent=state.open?'أغلق المصراع':'افتح المصراع';q('[data-bb-action="emit"]').disabled=state.quantum===0;q('[data-bb-action="absorb"]').disabled=state.quantum===5;
  q('[data-bb-levels]').innerHTML=`<svg viewBox="0 0 600 245" role="img" aria-label="طاقة المهتز مستويات صحيحة متساوية الفروق hν">${Array.from({length:6},(_,i)=>mp(`M100 ${205-i*34}H480`,'mb-wire')+mt(64,205-i*34,`n=${i}`,'mb-number',14)).join('')}<circle cx="290" cy="${205-state.quantum*34}" r="8" fill="var(--mb-ray)"/>${ma(520,205,520,171,'mb-blue')}${mt(556,188,'hν','mb-number',16)}</svg>`;
  q('[data-bb-quantum]').innerHTML=mr('quantized-energy','طاقة المهتز E=nhν',quantizedEnergy(state.frequency*1e14,state.quantum),'J')+mr('quantum-energy','طاقة الكم hν',photonEnergy(state.frequency*1e14),'J');
 }
 bindModernKnobs(root,(key,value)=>{state[key]=value;render();},signal);
 root.addEventListener('input',e=>{const k=e.target.dataset.mbKey;if(k){state[k]=Number(e.target.value);render();}},{signal});
 root.addEventListener('change',e=>{if(e.target.matches('[data-bb-kind]'))kind=e.target.value;if(e.target.matches('[data-bb-compare]'))state.compare=e.target.checked;render();},{signal});
 root.addEventListener('click',e=>{const v=e.target.closest('[data-bb-view]')?.dataset.bbView;if(v){view=v;render();return;}const a=e.target.closest('[data-bb-action]')?.dataset.bbAction;if(!a)return;if(a==='shutter')state.open=!state.open;else if(a==='peak')state.scan=thermalPeakRatio(state.temperature,6000);else if(a==='emit')state.quantum=Math.max(0,state.quantum-1);else if(a==='absorb')state.quantum=Math.min(5,state.quantum+1);else if(a==='record'){records.push({...state});if(records.length>40)records.shift();ledger();}else if(a==='clear'){records=[];ledger();}else if(a==='reset'){state={temperature:6000,scan:1,quantum:2,frequency:6,open:true,compare:true};view='whole';kind='distribution';q('[data-bb-kind]').value=kind;q('[data-bb-compare]').checked=true;records=[];ledger();}render();},{signal});
 const resize=new ResizeObserver(render);resize.observe(q('[data-bb-stage]'));render();ledger();return()=>{resize.disconnect();controller.abort();container.replaceChildren();};
}
