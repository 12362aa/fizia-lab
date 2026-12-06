import {electronicsReading} from '../physics/electronics-bench.js';
import {modernId,modernStyle,num,mf,mr,patchModern,bindModernKnobs,syncModernControls} from './modern-bench-kit.js';
import {electronicsApparatus,electronicsGraph} from './electronics-apparatus.js';

const modes={intrinsic:'شبه الموصل النقي',doping:'التطعيم والاتزان',junction:'الوصلة الثنائية',rectifier:'تقويم نصف الموجة',transistor:'تيارات الترانزستور',switch:'مفتاح الترانزستور',digital:'النظام الثنائي',logic:'البوابات المنطقية'};
const defaults={pairs:2,type:'n',exponent:12,voltage:5,peak:5,phase:.25,base:100,beta:99,decimal:3,gate:'AND',a:0,b:0,on:true};
const units={exponent:'',voltage:'V',peak:'V',phase:'°',base:'µA',beta:'',decimal:''};
const notes={
 intrinsic:'في النقي يتساوى تركيز الإلكترونات والفجوات عند الاتزان. أزرار التولد وإعادة الاتحاد تغير عدد الأزواج التوضيحي فقط؛ قراءة nᵢ=10¹⁰cm⁻³ نموذج اتزان عند حرارة ثابتة، وليست ناتجة عن عد العلامات. زيادة الحرارة تزيد التولد لكن لا يحسب هذا المشهد قانونًا حراريًا غير مقرر.',
 doping:'الحساب يحفظ تعادل الشحنة وnp=nᵢ² عند ثبوت الحرارة وتمام تأين نوع واحد من الشوائب. nᵢ=10¹⁰cm⁻³. الأيونات ثابتة والبلورة متعادلة؛ علامات الأغلبية والأقلية توضيحية وليست مقياس التركيز. يمكن مقارنة الناتج الدقيق بتقريب n≈N_D أوp≈N_A عندما تغلب الشائبة.',
 junction:'p يسارًا وn يمينًا. الأيونات السالبة علىp والموجبة علىn تصنع مجالًا داخليًا منn إلىp. يضيق الاستنزاف أماميًا ويتسع عكسيًا. المقاومة الأمامية100Ω والعكسية لا نهائية في نموذج المسألة؛ أبعاد الاستنزاف نوعية. عند الصفر يتوازن الانتشار والانسياق دون تيار خارجي.',
 rectifier:'المصدر متردد والدايود مفتاح مثالي؛ الحمل100Ω اختيار معلن للتجربة. يمر النصف الموجب ويُحجب السالب. الخرج أحادي الاتجاه ونابض، وليس مستمرًا أملس. زمن الحركة مبطأ لتتبع الدورة ولا يمثل تردد المصدر الفعلي. لا يمثل المشهد شاحنًا كاملًا.',
 transistor:'القاعدة رقيقة، ووصلة الباعث–القاعدة أمامية والمجمع–القاعدة عكسية في التكبير. القيم مقادير التيارات: I_E=I_C+I_B. فيnpn يدخل تيار القاعدة والمجمع ويخرج تيار الباعث؛ فيpnp تنعكس. المشهد نموذج تكبير دون تحديد دائرة تشبع؛ طاقة الخرج من التغذية.',
 switch:'V_CC=6V وR_C=1000Ω؛ جهد التشبع≈0.2V وفق تقريب الكتاب. يحدد حمل المجمع أقصى تيار، فلا يستمر βI_B بعد التشبع. رفع تيار القاعدة يخفض جهد الخرج فيعمل التوصيل عاكسًا. فصل التغذية هنا يفصل تحفيز القاعدة مع بقاء مصدر المجمع6V، فتظل قراءة الخرج6V في القطع.',
 digital:'اضغط كل خانة لتغيرها بين0و1، واجمع أوزان الخانات النشطة. الإشارة التناظرية متصلة والرقمية ذات حالات منفصلة. رسم المقارنة نوعي؛0و1 لا يحددان فولتية عامة لكل الأجهزة. التحويل التناظري/الرقمي يرمز الإشارة، والعكسي يعيد تمثيلها، دون قانون معايرة جديد هنا.',
 logic:'غيّر المفاتيح على اللوحة وراقب مصباح الخرج والصف النشط في جدول التحقق. الرموز القياسية توضح وظيفة البوابة، والمكافئ السفلي يبين المفاتيح. في تركيبAND ثمNOT أوOR ثمNOT تُعكس نتيجة المرحلة الأولى؛ لا ينتمي المفتاحان إلى بوابةNOT ذات المدخل الواحد.'
};
const css=`<style>.electronics-bench{--eb-face:#e1e7dc;--eb-ink:#183f49;color:var(--ink);--eb-board:#26434e}.electronics-bench .eb-label{fill:var(--eb-ink);font-family:inherit}.electronics-bench .eb-bench{fill:var(--surface-soft);stroke:var(--line)}.electronics-bench .eb-wire{fill:none;stroke:#718f97;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}.electronics-bench .eb-live{stroke:#d69e68}.electronics-bench .eb-terminal{fill:#b5cbc7;stroke:#344e59;stroke-width:2}.electronics-bench .eb-switch-base{fill:#253f48;stroke:#849c9d;stroke-width:2}.electronics-bench .eb-switch-blade{stroke:#dba66c;stroke-width:6;fill:none;stroke-linecap:round}.electronics-bench .eb-screen{fill:#d7e8d5;stroke:#6f8e89;stroke-width:2}.electronics-bench .eb-atom{fill:#c4d2c8;stroke:#83aab3;stroke-width:2}.electronics-bench .eb-ion{fill:#e2af76;stroke:#f8d0a5;stroke-width:3}.electronics-bench .eb-bond{stroke:#9cb7bf;stroke-width:3;fill:none}.electronics-bench .eb-electron{fill:#92e7fb;stroke:#193d4a;stroke-width:1.5}.electronics-bench .eb-hole{fill:none;stroke:#ffc18c;stroke-width:3}.electronics-bench .eb-field{stroke:#396b7d;stroke-width:3;fill:none}.electronics-bench .eb-current{fill:#e4b979;stroke:#4a3424;stroke-width:1}.electronics-bench .eb-axis{stroke:var(--muted);stroke-width:1.5;fill:none}.electronics-bench .eb-input{stroke:#8493d8;stroke-width:3;stroke-dasharray:6 5;fill:none}.electronics-bench .eb-output{stroke:var(--accent);stroke-width:4;fill:none}.electronics-bench .eb-gate{stroke:#c8ddd9;stroke-width:3;fill:#345765}.electronics-bench .eb-bulb{fill:#9eb3ad;stroke:#718c8d;stroke-width:2}.electronics-bench .eb-filament{stroke:#485553;stroke-width:2;fill:none}.electronics-bench [data-lit=true] .eb-bulb{fill:#ffdc81}.electronics-bench [data-lit=true] .eb-filament{stroke:#b77e23;stroke-width:3}.electronics-bench [data-eb-action]{cursor:pointer}.electronics-bench [data-eb-action]:focus-visible{outline:none;filter:drop-shadow(0 0 4px #53c3b0)}.electronics-bench .mb-stage svg{display:block;width:100%;height:auto}.electronics-bench .eb-analysis svg{width:100%;min-width:500px;max-height:350px}.electronics-bench .eb-analysis .eb-label{fill:var(--ink)}.electronics-bench .eb-table{overflow:auto;max-width:100%}.electronics-bench table{border-collapse:collapse;width:100%;font-size:14px}.electronics-bench td,.electronics-bench th{padding:9px;border-bottom:1px solid var(--line);white-space:nowrap}.electronics-bench tr[aria-current=true]{background:var(--accent-soft)}.electronics-bench .mb-actions button{min-height:44px}.electronics-bench .eb-records{overflow:auto}.electronics-bench [data-mb-knob]{touch-action:none}.electronics-bench .eb-help{font-size:.9em;color:var(--muted)}[data-theme=dark] .electronics-bench{--eb-face:#c6d6cb;--eb-ink:#183f49}@media(max-width:600px){.electronics-bench .mb-controls{grid-template-columns:1fr}.electronics-bench .mb-stage{overflow:hidden}}@media(prefers-reduced-motion:reduce){.electronics-bench *{animation:none!important}}</style>`;

const hitStyle='<style>.electronics-bench .eb-caption{fill:var(--ink)}.electronics-bench .eb-gate-name{fill:#e4ede7}.electronics-bench .mb-hit{transform-box:fill-box;transform-origin:center;transform:scale(1.4)}.electronics-bench [data-eb-readings][aria-live=off]{contain:content}</style>';
export function mountElectronicsBench(container,initialMode='intrinsic'){
 const uid=modernId(),controller=new AbortController(),{signal}=controller;
 let mode=initialMode in modes?initialMode:'intrinsic',s={...defaults},records=[],view='whole',alive=true,raf=0,last=0,compact=container.clientWidth<600;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),animated=()=>!['digital','logic'].includes(mode);let running=!reduced.matches;
 function controls(){
  const range=(key,label,min,max,step,value)=>mf(uid,key,label,min,max,step,value,units[key]);
  const sel=(key,label,rows)=>`<label class="mb-field"><span>${label}</span><select data-eb-key="${key}" aria-label="${label}">${rows.map(([v,t])=>`<option value="${v}" ${s[key]===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
  return mode==='intrinsic'?'':mode==='doping'?sel('type','نوع الشائبة',[['n','مانحة خماسية n'],['p','مستقبلة ثلاثية p']])+range('exponent','أس تركيز الشائبة (10ⁿ cm⁻³)',10,16,1,s.exponent):mode==='junction'?range('voltage','جهد p بالنسبة إلى n',-5,5,.5,s.voltage):mode==='rectifier'?range('peak','قمة جهد المصدر',0,10,.5,s.peak)+range('phase','طور الدورة',0,360,1,s.phase*360):mode==='transistor'||mode==='switch'?range('base','تيار القاعدة I_B',0,200,5,s.base)+range('beta','كسب التكبير βₑ',1,200,1,s.beta)+(mode==='transistor'?sel('type','نوع الترانزستور',[['npn','npn'],['pnp','pnp']]):''):mode==='digital'?range('decimal','القيمة العشرية',0,15,1,s.decimal):sel('gate','البوابة أو التركيب',[['AND','AND'],['OR','OR'],['NOT','NOT'],['AND-NOT','AND ثم NOT'],['OR-NOT','OR ثم NOT']]);
 }
 function mount(){
  if(mode==='transistor'&&!['npn','pnp'].includes(s.type))s.type='npn';if(mode==='doping'&&!['n','p'].includes(s.type))s.type='n';
  container.innerHTML=modernStyle+css+`<section class="mb-lab electronics-bench" dir="rtl" data-eb-mode="${mode}"><div class="mb-actions"><label>التجربة <select data-eb-mode aria-label="تجربة الإلكترونيات">${Object.entries(modes).map(([v,t])=>`<option value="${v}" ${mode===v?'selected':''}>${t}</option>`).join('')}</select></label><button data-eb-action="reset">إعادة الضبط</button><button data-eb-action="play"></button><button data-eb-action="step">خطوة بطيئة</button></div><div class="mb-controls">${controls()}</div><figure class="mb-panel"><header><h4>${modes[mode]} — التجربة أمامك</h4><div class="mb-actions"><button data-eb-view="whole">الجهاز كاملًا</button><button data-eb-view="device">قرّب الجزء الفعال</button></div></header><div class="mb-stage" data-eb-stage></div><figcaption class="eb-help">المقابض تعمل بالسحب الأفقي والأسهم، والمفاتيح بالضغط وEnter أوSpace. الحركة مبطأة للتفسير، وأعداد العلامات لا تمثل عدد الحوامل الحقيقي.</figcaption></figure><div class="mb-readings" data-eb-readings aria-live="polite"></div><p class="mb-note" data-eb-note></p><section class="mb-panel"><header><h4>اربط المشهد بالعلاقة</h4></header><div class="mb-scroll eb-analysis" data-eb-analysis tabindex="0"></div><div class="eb-table" data-eb-truth></div></section><section class="mb-panel"><header><h4>دفتر التجربة</h4><div class="mb-actions"><button data-eb-action="record">سجل الحالة والقراءة</button><button data-eb-action="clear">امسح السجل</button></div></header><p>ثبّت المتغيرات الأخرى، وسجل قبل التغيير وبعده. القيم المحسوبة منفصلة عن علامات الحركة التوضيحية.</p><div class="eb-records" data-eb-records></div></section></section>`;
  container.insertAdjacentHTML('beforeend',hitStyle);update(true);
 }
 function readings(r){
  if(mode==='intrinsic'||mode==='doping')return mr('n','تركيز الإلكترونات n',r.electrons,'cm⁻³')+mr('p','تركيز الفجوات p',r.holes,'cm⁻³')+mr('product','np/nᵢ²',r.electrons*r.holes/1e20)+mr('kind',mode==='intrinsic'?'أزواج مرسومة':'نوع البلورة',mode==='intrinsic'?s.pairs:r.type);
  if(mode==='junction'||mode==='rectifier')return mr('voltage','جهد الدخل',r.voltage,'V')+mr('current','تيار الحمل',r.current*1000,'mA')+mr('bias','انحياز الوصلة',({forward:'أمامي',reverse:'عكسي',equilibrium:'دون انحياز'})[r.bias])+(mode==='rectifier'?mr('output','جهد الخرج',r.output,'V'):'');
  if(mode==='transistor'||mode==='switch')return mr('ib','I_B',r.baseA*1e6,'µA')+mr('ic','I_C',r.collectorA*1e3,'mA')+mr('ie','I_E',r.emitterA*1e3,'mA')+(mode==='switch'?mr('vce','جهد الخرج V_CE',r.collectorVoltageV,'V')+mr('state','حالة الترانزستور',({cutoff:'قطع',active:'تكبير',saturated:'تشبع / غلق'})[r.state]):mr('alpha','αₑ',r.alpha));
  if(mode==='digital')return mr('bits','العدد الثنائي',r.bits)+mr('decimal','القيمة العشرية',s.decimal);
  return mr('a','المدخل A',s.a)+(s.gate==='NOT'?'':mr('b','المدخل B',s.b))+mr('y','الخرج Y',r.output);
 }
 function truth(){
  if(mode!=='logic')return'';const one=s.gate==='NOT';let rows='';
  for(let a=0;a<2;a++)for(let b=0;b<(one?1:2);b++){const y=electronicsReading('logic',{...s,a,b}).output;rows+=`<tr aria-current="${a===s.a&&(one||b===s.b)}"><td>${a}</td>${one?'':`<td>${b}</td>`}<td>${y}</td></tr>`;}
  return `<table><caption>جدول التحقق — جرّب كل صف</caption><thead><tr><th>A</th>${one?'':'<th>B</th>'}<th>Y</th></tr></thead><tbody>${rows}</tbody></table>`;
 }
 function update(full=false){
  if(!alive)return;const r=electronicsReading(mode,s),root=container.querySelector('.electronics-bench');
  patchModern(root.querySelector('[data-eb-stage]'),electronicsApparatus(mode,s,r,compact,uid,view));
  root.querySelector('[data-eb-readings]').innerHTML=readings(r);root.querySelector('[data-eb-readings]').setAttribute('aria-live',running&&animated()?'off':'polite');root.querySelector('[data-eb-note]').textContent=notes[mode];
  const analysis=root.querySelector('[data-eb-analysis]'),tmp=document.createElement('template');tmp.innerHTML=electronicsGraph(mode,s,r);patchModern(analysis,tmp.content.firstElementChild.outerHTML);let p=analysis.querySelector('p');if(!p){p=document.createElement('p');analysis.append(p);}p.textContent=tmp.content.querySelector('p')?.textContent||'';
  root.querySelector('[data-eb-truth]').innerHTML=truth();
  const inputState={...s,phase:s.phase*360};syncModernControls(root,inputState,units);
  const play=root.querySelector('[data-eb-action=play]');play.textContent=running?'أوقف الحركة':'شغّل الحركة';play.setAttribute('aria-pressed',String(running));play.disabled=!animated();root.querySelector('[data-eb-action=step]').disabled=!animated();
  if(full)ledger();
 }
 function ledger(){
  const root=container.querySelector('[data-eb-records]');root.innerHTML=records.length?`<table><caption>قياسات وحالات مسجلة (${records.length})</caption><thead><tr><th>#</th><th>التجربة</th><th>الإعداد</th><th>القراءة</th></tr></thead><tbody>${records.map((r,i)=>`<tr><td>${i+1}</td><td>${r.mode}</td><td><bdi>${r.setting}</bdi></td><td><bdi>${r.reading}</bdi></td></tr>`).join('')}</tbody></table>`:'<p>لم تسجل حالة بعد.</p>';
 }
 function setValue(k,v){if(k==='phase'){s.phase=v/360;running=false;}else s[k]=v;update();}
 function action(key){
  if(key==='reset'){s={...defaults};view='whole';running=!reduced.matches;mount();return;}
  if(key==='play')running=!running;
  else if(key==='step'){running=false;s.phase=(s.phase+1/12)%1;}
  else if(key==='power')s.on=!s.on;
  else if(key==='pair-add')s.pairs=Math.min(6,s.pairs+1);
  else if(key==='pair-remove')s.pairs=Math.max(0,s.pairs-1);
  else if(key==='a'||key==='b')s[key]=1-s[key];
  else if(key.startsWith('bit-'))s.decimal^=1<<(3-Number(key.slice(4)));
  else if(key==='clear'){records=[];ledger();}
  else if(key==='record'){
   const r=electronicsReading(mode,s),el=container.querySelector('[data-eb-readings]');
   const setting=mode==='logic'?`A=${s.a}, B=${s.b}, ${s.gate}`:mode==='doping'?`${s.type}, 10^${s.exponent} cm⁻³`:mode==='intrinsic'?`${s.pairs} أزواج توضيحية`:mode==='digital'?`${s.decimal}`:mode==='transistor'||mode==='switch'?`I_B=${s.base}µA, β=${s.beta}, ${s.on?'موصل':'مفصول'}`:`${num(r.voltage)}V, ${num(s.phase*360)}°`;
   records.push({mode:modes[mode],setting,reading:el.textContent.replace(/\s+/g,' ').trim()});records=records.slice(-30);ledger();
  }
  update();
 }
 container.addEventListener('input',e=>{const el=e.target.closest('[data-mb-key]');if(el)setValue(el.dataset.mbKey,Number(el.value));},{signal});
 container.addEventListener('change',e=>{if(e.target.matches('select[data-eb-mode]')){mode=e.target.value;s={...defaults};view='whole';running=!reduced.matches;mount();}else if(e.target.matches('[data-eb-key]')){s[e.target.dataset.ebKey]=e.target.value;update();}},{signal});
 container.addEventListener('click',e=>{const a=e.target.closest('[data-eb-action]'),v=e.target.closest('[data-eb-view]');if(a)action(a.dataset.ebAction);if(v){view=v.dataset.ebView;update();}},{signal});
 container.addEventListener('keydown',e=>{const a=e.target.closest('g[data-eb-action]');if(a&&['Enter',' '].includes(e.key)){e.preventDefault();action(a.dataset.ebAction);}},{signal});
 bindModernKnobs(container,setValue,signal);
 const resize=new ResizeObserver(()=>{const c=container.clientWidth<600;if(c!==compact){compact=c;update();}});resize.observe(container);
 reduced.addEventListener('change',()=>{if(reduced.matches){running=false;update();}},{signal});
 function frame(now){if(!alive)return;if(running&&animated()&&now-last>80&&!document.hidden){s.phase=(s.phase+(now-last>500?.025:(now-last)/6000))%1;last=now;update();}else if(!running||!animated()||document.hidden)last=now;raf=requestAnimationFrame(frame);}
 mount();raf=requestAnimationFrame(frame);
 return()=>{alive=false;cancelAnimationFrame(raf);resize.disconnect();controller.abort();};
}
