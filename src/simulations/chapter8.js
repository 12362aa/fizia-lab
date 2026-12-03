import * as p from '../physics/chapter8.js';
const fmt=(v,d=3)=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:d}).format(Math.abs(v)<1e-12?0:v);
const sci=v=>Number(v).toExponential(3);
const modes={intrinsic:'شبه الموصل النقي',doping:'التطعيم والاتزان',junction:'الوصلة الثنائية',rectifier:'تقويم نصف الموجة',transistor:'تيارات الترانزستور',switch:'مفتاح الترانزستور',digital:'النظام الثنائي',logic:'البوابات المنطقية'};
const S=(id,label,min,max,step,value,unit)=>`<label class="lab-field"><span>${label}<output data-for="${id}"></output></span><input data-key="${id}" aria-label="${label}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}"></label>`;
const T=(x,y,text,size=17)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor" font-size="${size}">${text}</text>`;
const L=(d,color='currentColor')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="3"/>`;
const A=(x1,y1,x2,y2,label='')=>{const angle=Math.atan2(y2-y1,x2-x1),r=9;return L(`M${x1} ${y1}L${x2} ${y2}`,'var(--accent)')+`<polygon points="${x2},${y2} ${x2-r*Math.cos(angle-.5)},${y2-r*Math.sin(angle-.5)} ${x2-r*Math.cos(angle+.5)},${y2-r*Math.sin(angle+.5)}" fill="var(--accent)"/>`+T((x1+x2)/2,(y1+y2)/2-12,label);};
const R=(title,value,unit='')=>`<div class="lab-reading"><span>${title}</span><strong><bdi>${value}</bdi> <small>${unit}</small></strong></div>`;
const select=(key,label,options)=>`<label class="lab-field"><span>${label}</span><select data-key="${key}" aria-label="${label}">${options.map(([value,title])=>`<option value="${value}">${title}</option>`).join('')}</select></label>`;
export function mountChapter8Simulation(container,options={}){
 const ctrl=new AbortController(),signal=ctrl.signal;let mode=options.mode||options.lesson?.simulation?.mode||'intrinsic',pairs=2;
 if(!(mode in modes))mode='intrinsic';
 function render(){
 const sets={intrinsic:'<div class="lab-toolbar"><button type="button" class="small-button" data-pair="add">توليد زوج إلكترون وفجوة</button><button type="button" class="small-button" data-pair="remove">إعادة اتحاد زوج</button></div>',doping:select('type','نوع الشائبة',[['n','مانحة n'],['p','مستقبلة p']])+S('exponent','أس تركيز الشوائب (10ⁿ cm⁻³)',10,16,1,12,''),junction:S('voltage','جهد p بالنسبة إلى n',-5,5,.5,5,'V'),rectifier:S('peak','عظمى جهد الدخل',1,10,1,5,'V')+S('phase','طور الموجة',0,360,1,90,'°'),transistor:S('base','تيار القاعدة',0,200,10,100,'μA')+S('beta','كسب التيار βₑ',1,200,1,99,'')+select('type','نوع الترانزستور',[['npn','npn'],['pnp','pnp']]),switch:S('base','تيار القاعدة',0,200,10,0,'μA')+S('beta','كسب منطقة التكبير βₑ',20,200,10,100,''),digital:S('decimal','العدد العشري',0,15,1,3,''),logic:select('gate','البوابة',[['AND','AND'],['OR','OR'],['NOT','NOT'],['AND-NOT','AND ثم NOT'],['OR-NOT','OR ثم NOT']])+select('a','المدخل A',[['0','0'],['1','1']])+select('b','المدخل B',[['0','0'],['1','1']])};
 container.innerHTML=`<div class="physics-lab"><div class="lab-toolbar"><label>التجربة <select data-mode aria-label="تجربة الإلكترونيات">${Object.entries(modes).map(([id,title])=>`<option value="${id}" ${id===mode?'selected':''}>${title}</option>`).join('')}</select></label><button type="button" class="small-button" data-reset>إعادة ضبط</button></div><div class="lab-controls">${sets[mode]}</div><div class="lab-scene"></div><div class="lab-readings" aria-live="polite"></div><p class="lab-observation"></p><p class="lab-footnote">رسم مفاهيمي؛ أعداد العلامات وسرعتها لا تمثل عدد الحوامل الحقيقي. حدود التحكم للتجربة، والتقريبات موضحة لكل نموذج.</p></div>`;update();
 }
 function update(){
 const v=Object.fromEntries([...container.querySelectorAll('[data-key]')].map(el=>[el.dataset.key,el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value]));
 container.querySelectorAll('input[type="range"]').forEach(el=>{container.querySelector(`[data-for="${el.dataset.key}"]`).textContent=`${fmt(Number(el.value))} ${el.dataset.unit}`;});
 let body='',reads='',note='';
 if(mode==='intrinsic'||mode==='doping'){
 const doped=mode==='doping',amount=doped?10**v.exponent:0;
 const carriers=p.equilibriumCarriers(1e10,doped&&v.type==='n'?amount:0,doped&&v.type==='p'?amount:0);
 for(let row=0;row<3;row++)for(let col=0;col<6;col++){const x=80+col*85,y=70+row*75;body+=`<circle cx="${x}" cy="${y}" r="17" fill="var(--accent-soft)" stroke="currentColor"/>`+T(x,y+6,doped&&row===1&&col===2?(v.type==='n'?'D⁺':'A⁻'):'Si',13);if(col<5)body+=L(`M${x+17} ${y}h51`);if(row<2)body+=L(`M${x} ${y+17}v41`);}
 const count=doped?5:pairs;
 for(let k=0;k<count;k++){const x=100+k*78,y=115+(k%2)*72;if(!doped||v.type==='n'||k===0)body+=`<circle cx="${x}" cy="${y}" r="8" fill="var(--accent)"/>`+T(x,y+4,'−',12);if(!doped||v.type==='p'||k===0)body+=`<circle cx="${x+25}" cy="${y}" r="8" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>`+T(x+25,y+4,'+',12);}
 body+=T(300,292,doped?'الشوائب المؤينة ثابتة — العلامات عدد توضيحي':'التولد وإعادة الاتحاد: أزواج متساوية');
 reads=R('تركيز الإلكترونات n',sci(carriers.electrons),'cm⁻³')+R('تركيز الفجوات p',sci(carriers.holes),'cm⁻³')+R('np / nᵢ²',fmt(carriers.electrons*carriers.holes/1e20))+R(doped?'الحالة':'الأزواج المرسومة',doped?(carriers.type==='intrinsic'?'معوّض':carriers.type):fmt(pairs));
 note=doped?'nᵢ ثابت =10¹⁰ cm⁻³ عند نفس الحرارة. الحساب يحل تعادل الشحنة وnp=nᵢ² مع تمام تأين الشوائب. تُرسم حوامل الأغلبية أكثر عددًا من الأقلية دون مقياس عددي للتركيز.':'عدد الأزواج هنا لشرح الحدث فقط. التوليد يزيد الإلكترونات والفجوات معًا، وإعادة الاتحاد تزيل زوجًا. القراءات التركيزية تعرض نموذج الاتزان النقي، ولا تستنتج التركيز من عدد العلامات.';
 }else if(mode==='junction'){
 const forward=v.voltage>0,reverse=v.voltage<0,w=forward?50:reverse?150:90;
 body=`<rect x="55" y="65" width="245" height="160" fill="var(--accent-soft)"/><rect x="300" y="65" width="245" height="160" fill="var(--aqua)" opacity=".25"/><rect x="${300-w/2}" y="65" width="${w}" height="160" fill="var(--surface)" stroke="currentColor" stroke-dasharray="4 4"/>`+T(150,45,'p')+T(450,45,'n');
 for(let k=0;k<3;k++)body+=T(300-w/4,95+k*50,'−')+T(300+w/4,95+k*50,'+');
 body+=A(365,250,235,250,'E الداخلي')+T(115,280,v.voltage===0?'بدون مصدر':forward?'p متصل بالموجب':'p متصل بالسالب')+T(480,280,v.voltage===0?'':forward?'n متصل بالسالب':'n متصل بالموجب');
 if(forward)body+=A(110,145,220,145,'I')+A(380,145,490,145,'I');
 reads=R('جهد p بالنسبة إلى n',fmt(v.voltage),'V')+R('التيار في النموذج المقاومي',fmt(p.diodeCurrent(v.voltage,100)*1000),'mA')+R('الحالة',forward?'أمامي':reverse?'عكسي':'اتزان');
 note='R الأمامي=100Ω، والعكسي يمنع التيار في هذا النموذج. المنطقة المستنزفة أضيق أماميًا وأعرض عكسيًا، وليست المساحات المرسومة قياسات فعلية. عند الصفر يتوازن تيارا الانتشار والانسياق.';
 }else if(mode==='rectifier'){
 let input='',output='';for(let k=0;k<=360;k++){const x=40+k*1.45,phase=k*Math.PI/180;input+=`${k?'L':'M'}${x} ${140-80*Math.sin(phase)}`;output+=`${k?'L':'M'}${x} ${140-80*p.halfWave(1,phase)}`;}
 body=L('M40 140H565','var(--line)')+`<path d="${input}" fill="none" stroke="#6a78b9" stroke-width="2" stroke-dasharray="5 5"/><path d="${output}" fill="none" stroke="var(--accent)" stroke-width="4"/>`+T(300,270,'متقطع: الدخل — أخضر: خرج نصف موجة مثالي');
 const radians=v.phase*Math.PI/180,xNow=40+v.phase*1.45;
 body+=L(`M${xNow} 40V225`,'var(--muted)')+`<circle cx="${xNow}" cy="${140-80*Math.sin(radians)}" r="5" fill="#6a78b9"/><circle cx="${xNow}" cy="${140-80*p.halfWave(1,radians)}" r="5" fill="var(--accent)"/>`;
 reads=R('الدخل اللحظي',fmt(v.peak*Math.sin(radians)),'V')+R('الخرج اللحظي',fmt(p.halfWave(v.peak,radians)),'V');note='منحنى رأسي مطبّع على عظمى الجهد. الخط المتحرك يحدد لحظة القياس. الدايود في نموذج مفتاح مثالي يمرر النصف الموجب ويحجب السالب؛ الخرج نابض، وليس جهدًا ثابتًا أملس.';
 }else if(mode==='transistor'||mode==='switch'){
 const baseA=v.base*1e-6,beta=v.beta,positive=mode==='switch'||v.type==='npn';
 let r=mode==='switch'?p.commonEmitter(baseA,beta,6,1000):p.transistorCurrents(baseA,beta);
 body=L('M220 100V210M100 155H220M220 125L330 65M220 185L330 255')+T(85,142,'B')+T(340,55,'C')+T(345,280,'E');
 body+=positive?A(120,155,190,155,'I_B')+A(350,40,350,105,'I_C')+A(277,216,320,247,'I_E'):A(190,155,120,155,'I_B')+A(350,105,350,40,'I_C')+A(320,247,277,216,'I_E');
 body+=T(465,155,positive?'npn':'pnp',30);
 if(mode==='switch'){
 body=L('M220 100V210M100 155H220M220 125L330 95M220 185L330 255V280M330 95V85L322 78L338 67L322 56L338 45L330 38V20M330 95H500M310 280H350M317 287H343M324 294H336')
  +T(85,142,'B')+T(275,105,'C')+T(280,266,'E')+T(435,25,'V_CC = 6 V')+T(445,62,'R_C = 1000 Ω')+T(475,119,`V_out = ${fmt(r.collectorVoltageV)} V`)
  +A(120,155,190,155,'I_B')+A(278,222,320,249,'I_E');
 if(r.collectorA>0)body+=A(360,33,360,83,'I_C');
 body+=T(455,210,r.state==='cutoff'?'قطع':r.state==='saturated'?'غلق / تشبع':'تكبير',24);
 }
 reads=R('تيار القاعدة I_B',fmt(baseA*1e6),'μA')+R('تيار المجمع I_C',fmt(r.collectorA*1e3),'mA')+R('تيار الباعث I_E',fmt(r.emitterA*1e3),'mA');
 if(mode==='switch'){reads+=R('جهد خرج المجمع V_CE',fmt(r.collectorVoltageV),'V')+R('حالة التشغيل',({cutoff:'قطع — خرج مرتفع',active:'تكبير',saturated:'غلق / تشبع — خرج منخفض'})[r.state]);note='دائرة مجمع: V_CC=6V وR_C=1000Ω؛ V_CE في التشبع≈0.2V. التيار محدود بمسار المجمع، فلا يستمر βI_B بعد التشبع. رمز npn مبسط، والأسهم تيارات اصطلاحية.';}
 else{reads+=R('αₑ',fmt(p.alphaFromBeta(beta)));note='القراءات نموذج منطقة التكبير: I_C=βI_B وI_E=I_C+I_B. سهم الباعث للخارج فيnpn وللداخل فيpnp؛ الأسهم تيار اصطلاحي وحركة الإلكترونات عكسه. لا تمثل هذه التجربة حد تشبع مصدر معين.';}
 }else if(mode==='digital'){
 const bits=p.toBinary(v.decimal).padStart(4,'0');for(let k=0;k<4;k++){const x=100+k*130;body+=`<rect x="${x-38}" y="85" width="76" height="90" rx="12" fill="${bits[k]==='1'?'var(--accent-soft)':'var(--surface)'}" stroke="currentColor"/>`+T(x,140,bits[k],38)+T(x,210,`2^${3-k} = ${2**(3-k)}`);}
 reads=R('العدد الثنائي',bits)+R('القيمة العشرية',fmt(p.fromBinary(bits)));note='الوزن من اليمين:1 ثم2 ثم4 ثم8. القيم0 و1 حالتان منطقيتان، وليستا تحديدًا عامًا لفولتية جهاز.';
 }else{
 const a=Number(v.a),b=Number(v.b),y=p.logicOutput(v.gate,a,b);container.querySelector('[data-key="b"]').disabled=v.gate==='NOT';
 body=`<rect x="210" y="75" width="180" height="130" rx="16" fill="var(--accent-soft)" stroke="currentColor"/>`+T(300,146,v.gate.replace('-',' ثم '),22)+L('M80 110H210M390 140H500')+T(85,85,`A = ${a}`)+T(525,130,`Y = ${y}`,25);
 if(v.gate!=='NOT')body+=L('M80 175H210')+T(85,205,`B = ${b}`);
 reads=R('الخرج Y',String(y),y?'حالة1':'حالة0');let rows='';for(let x=0;x<2;x++)for(let z=0;z<(v.gate==='NOT'?1:2);z++)rows+=`<tr ${x===a&&(v.gate==='NOT'||z===b)?'aria-current="true"':''}><td>${x}</td>${v.gate==='NOT'?'':`<td>${z}</td>`}<td>${p.logicOutput(v.gate,x,z)}</td></tr>`;
 reads+=`<table class="logic-table"><caption>جدول التحقق</caption><thead><tr><th>A</th>${v.gate==='NOT'?'':'<th>B</th>'}<th>Y</th></tr></thead><tbody>${rows}</tbody></table>`;note='جدول التحقق هو الحكم. فيAND مفتاحان على التوالي، وفيOR مفتاحان على التوازي؛ NOT تعكس المدخل الواحد. المربع هنا كتلة وظيفية وليس رمز البوابة القياسي.';
 }
 container.querySelector('.lab-scene').innerHTML=`<svg class="lab-svg" viewBox="0 0 600 320" role="img" aria-label="${modes[mode]}"><title>${modes[mode]}</title>${body}</svg>`;container.querySelector('.lab-readings').innerHTML=reads;container.querySelector('.lab-observation').textContent=note;
 }
 container.addEventListener('input',e=>{if(e.target.matches('input[data-key]'))update();},{signal});container.addEventListener('change',e=>{if(e.target.matches('[data-mode]')){mode=e.target.value;render();}else if(e.target.matches('[data-key]'))update();},{signal});container.addEventListener('click',e=>{if(e.target.closest('[data-reset]')){pairs=2;render();}if(e.target.dataset.pair){pairs=Math.max(0,Math.min(6,pairs+(e.target.dataset.pair==='add'?1:-1)));update();}},{signal});render();return()=>ctrl.abort();
}
