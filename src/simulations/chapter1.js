import * as p from '../physics/chapter1.js';
const fmt=(n,d=3)=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:d}).format(Math.abs(n)<1e-10?0:n);
const modes={charge:'الشحنة والتيار وفرق الجهد',ohm:'أوم وأجهزة القياس',wire:'المقاومة النوعية',connections:'توالي وتوازي',battery:'البطارية والمقاومة الداخلية',kirchhoff:'قانونا كيرتشوف'};
const slider=(id,label,min,max,step,value,unit)=>`<label class="lab-field" for="c1-${id}"><span>${label}<output data-for="${id}"></output></span><input id="c1-${id}" data-input="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label} (${unit})"></label>`;
const reading=(label,value,unit='')=>`<div class="lab-reading"><span>${label}</span><strong><bdi>${value}</bdi> <small>${unit}</small></strong></div>`;
const path=d=>`<path d="${d}"/>`;
const wires=body=>`<g class="lab-wires" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
const resistor=(x,y,w=90)=>path(`M${x} ${y}h10m${w-20} 0h10`)+`<rect x="${x+10}" y="${y-10}" width="${w-20}" height="20" fill="var(--surface)"/>`;
const arrow=(x,y,dir,visible=true)=>visible?`<g fill="var(--accent)" stroke="var(--accent)" stroke-width="2.5" transform="translate(${x} ${y}) rotate(${dir})"><path d="M-20 0H20"/><path d="M20 0l-8-5v10z"/></g>`:'';
const svg=(title,body)=>`<svg class="lab-svg" viewBox="0 0 600 320" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>`;
const label=(x,y,text)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor">${text}</text>`;
const battery=(x,y)=>wires(path(`M${x-20} ${y}h40M${x-10} ${y+14}h20`))+label(x-36,y+5,'+')+label(x-36,y+22,'−');

export function mountChapter1Simulation(container,options={}){
 const controller=new AbortController(),signal=controller.signal;
 let mode=options.mode||options.lesson?.simulation?.mode||'ohm',paused=false;
 if(!(mode in modes))mode='ohm';
 function render(){
 const sets={
 charge:slider('q','الشحنة Q',0,24,1,12,'C')+slider('t','الزمن t',1,12,1,3,'s')+slider('w','الشغل W',0,48,1,18,'J'),
 ohm:slider('v','فرق الجهد V',0,45,1,12,'V')+slider('r','المقاومة R',1,120,1,12,'Ω')+'<label class="lab-field"><span>أجهزة قياس مثالية</span><select data-input="meters" aria-label="إظهار أجهزة القياس"><option value="yes">إظهار الأميتر والفولتميتر</option><option value="no">إخفاء الأجهزة</option></select></label>',
 wire:slider('rho','المقاومة النوعية ρₑ (×10⁻⁸)',1,100,1,2,'Ω·m')+slider('length','الطول ℓ',1,10,0.5,5,'m')+slider('area','مساحة المقطع A',0.1,5,0.1,1,'mm²'),
 connections:slider('v','جهد المصدر المثالي',0,45,1,45,'V')+slider('r1','المقاومة R₁',1,100,1,25,'Ω')+slider('r2','المقاومة R₂',1,100,1,70,'Ω')+slider('r3','المقاومة R₃',1,100,1,85,'Ω')+'<label class="lab-field"><span>طريقة التوصيل</span><select data-input="connection" aria-label="طريقة توصيل المقاومات"><option value="series">توالي</option><option value="parallel">توازي</option></select></label>',
 battery:slider('emf','القوة الدافعة V_B',0,12,0.1,2,'V')+slider('external','المقاومة الخارجية R′',0.1,20,0.1,3.9,'Ω')+slider('internal','المقاومة الداخلية r',0,2,0.1,0.1,'Ω')+'<label class="lab-field"><span>حالة المفتاح</span><select data-input="switch" aria-label="حالة الدائرة"><option value="closed">دائرة مغلقة</option><option value="open">دائرة مفتوحة</option></select></label>',
 kirchhoff:slider('emf1','قوة المصدر الأول V_B1',0,12,0.5,6,'V')+slider('emf2','قوة المصدر الثاني V_B2',0,12,0.5,2,'V')};
 container.innerHTML=`<div class="physics-lab ${paused?'lab-paused':''}" dir="rtl"><div class="lab-toolbar"><label>التجربة <select class="lab-mode" aria-label="اختيار تجربة الفصل الأول">${Object.entries(modes).map(([id,title])=>`<option value="${id}" ${mode===id?'selected':''}>${title}</option>`).join('')}</select></label><button class="small-button lab-reset" type="button">إعادة ضبط</button><button class="small-button lab-pause" type="button" aria-pressed="${paused}">${paused?'تشغيل الحركة':'إيقاف الحركة'}</button></div><div class="lab-controls">${sets[mode]}</div><div class="lab-scene"></div><div class="lab-readings" aria-live="polite" aria-atomic="true"></div><p class="lab-observation"></p><p class="lab-footnote">حدود المنزلقات للتجربة فقط. الرسم تخطيطي، والحركة للتوضيح؛ سرعة العلامات لا تمثل سرعة الإلكترونات.</p></div>`;
 update();
 }
 function circuit(r,i,v,meters=false,open=false){
 const body=wires(path('M80 130V65H210M300 65H510V250H80V185')+resistor(210,65)+path(open?'M80 185L108 161':'M80 185V144'));
 const meter=meters?wires(path('M210 65V150H345V65'))+`<circle cx="280" cy="150" r="19" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>`+label(280,156,'V')+`<circle cx="400" cy="65" r="19" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>`+label(400,71,'A'):'';
 return svg('دائرة تيار اصطلاحي من موجب البطارية عبر المقاومة إلى سالبها',body+battery(80,130)+label(255,34,`${fmt(r)} Ω`)+label(80,292,`${fmt(v)} V`)+arrow(160,65,0,i!==0)+arrow(420,250,180,i!==0)+label(400,218,`I = ${fmt(i)} A`)+meter);
 }
 function update(){
 const a=Object.fromEntries([...container.querySelectorAll('[data-input]')].map(el=>[el.dataset.input,el.type==='range'?Number(el.value):el.value]));
 const units={q:'C',t:'s',w:'J',v:'V',r:'Ω',r1:'Ω',r2:'Ω',r3:'Ω',rho:'×10⁻⁸ Ω·m',length:'m',area:'mm²',emf:'V',external:'Ω',internal:'Ω',emf1:'V',emf2:'V'};
 container.querySelectorAll('input[type="range"]').forEach(el=>{const text=`${fmt(Number(el.value))} ${units[el.dataset.input]}`;container.querySelector(`[data-for="${el.dataset.input}"]`).textContent=text;el.setAttribute('aria-valuetext',text);});
 let drawing='',readings='',observation='';
 if(mode==='charge'){
 const i=p.currentFromCharge(a.q,a.t),v=a.q>0?p.voltageFromWork(a.w,a.q):null;
 drawing=svg('مقطع سلك يمر فيه التيار الاصطلاحي نحو اليمين',`<rect x="50" y="100" width="500" height="100" rx="20" fill="var(--accent-soft)" stroke="currentColor"/><path d="M320 80V220" stroke="var(--accent)" stroke-dasharray="5 5" stroke-width="3"/>${label(320,60,'مقطع السلك')}${arrow(430,150,0,i>0)}${label(300,265,'الشحنة Q خلال الزمن t')}${i>0?'<circle class="lab-moving-charge" cx="90" cy="150" r="8" fill="var(--accent)"/>':''}`);
 readings=reading('شدة التيار I',fmt(i),'A')+reading('فرق الجهد V',v===null?'غير معرّف':fmt(v),v===null?'عند Q = 0':'V');
 observation=a.q===0?'لا تمر شحنة، فيكون التيار صفرًا. لا نحسب W/Q عندما Q = 0.':'الشحنة المارة في وحدة الزمن تحدد التيار. ثبّت الشحنة ثم زد الزمن لترى انخفاض التيار.';
 }else if(mode==='ohm'){
 const i=p.currentFromOhms(a.v,a.r);drawing=circuit(a.r,i,a.v,a.meters==='yes');
 readings=reading('شدة التيار I',fmt(i),'A')+reading('فرق الجهد V',fmt(a.v),'V')+reading('المقاومة R',fmt(a.r),'Ω');
 observation='درجة حرارة الموصل الأومي ثابتة. الأميتر في المسار على التوالي؛ الفولتميتر بين طرفي المقاومة على التوازي.';
 }else if(mode==='wire'){
 const rho=a.rho*1e-8,area=a.area*1e-6,r=p.wireResistance(rho,a.length,area),width=120+a.length*34,thickness=14+a.area*13;
 drawing=svg('سلك يوضح أثر الطول ومساحة المقطع في المقاومة',`<rect x="60" y="${155-thickness/2}" width="${width}" height="${thickness}" rx="${thickness/2}" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3"/><ellipse cx="${60+width-thickness/2}" cy="155" rx="${thickness/2}" ry="${thickness/2}" fill="var(--aqua)" stroke="var(--accent)"/>${label(300,65,`ℓ = ${fmt(a.length)} m`)}${label(300,250,`A = ${fmt(a.area)} mm²`)}${label(300,286,'ثبوت درجة الحرارة — الأبعاد على الشاشة توضيحية')}`);
 readings=reading('المقاومة R',fmt(r,5),'Ω')+reading('التوصيلية σ',fmt(p.conductivity(rho),0),'Ω⁻¹·m⁻¹')+reading('المساحة بوحدة SI',area.toExponential(2),'m²');
 observation='ضاعف الطول فالمقاومة تتضاعف، أو ضاعف مساحة المقطع فالمقاومة تنخفض للنصف. لم تتغير المادة أو درجة حرارتها.';
 }else if(mode==='connections'){
 const rs=[a.r1,a.r2,a.r3],series=a.connection==='series',eq=series?p.seriesResistance(rs):p.parallelResistance(rs),total=p.currentFromOhms(a.v,eq);
 let body='';
 if(series)body=wires(path('M55 138V65H110M200 65H240M330 65H370M460 65H550V250H55V152')+resistor(110,65)+resistor(240,65)+resistor(370,65))+battery(55,138)+rs.map((r,k)=>label(155+130*k,35,`${fmt(r)} Ω`)).join('')+arrow(320,250,180,total>0);
 else body=wires(path('M55 138V50H550V250H55V152')+[180,340,500].map(x=>path(`M${x} 50V115M${x} 205V250`)+`<g transform="translate(${x} 115) rotate(90)">${resistor(0,0)}</g>`).join(''))+battery(55,138)+rs.map((r,k)=>label(180+160*k,95,`${fmt(r)} Ω`)+arrow(208+160*k,218,90,total>0)).join('');
 drawing=svg(series?'ثلاث مقاومات على التوالي في مسار واحد':'ثلاث مقاومات متوازية بين نفس نقطتي المصدر',body+label(300,290,series?'التيار واحد — الجهد يتوزع':'الجهد واحد — التيار يتوزع'));
 readings=reading('المقاومة المكافئة R′',fmt(eq),'Ω')+reading('التيار الكلي I',fmt(total),'A')+rs.map((r,k)=>reading(series?`جهد R${k+1}`:`تيار الفرع ${k+1}`,fmt(series?p.voltageFromOhms(total,r):p.currentFromOhms(a.v,r)),series?'V':'A')).join('');
 observation=series?'مجموع فروق الجهد يساوي جهد المصدر. بقيم البداية: 180 Ω و0.25 A.':'مجموع تيارات الفروع يساوي تيار المصدر. بقيم البداية: المكافئة قرابة 15.14 Ω والتيار الكلي قرابة 2.972 A.';
 }else if(mode==='battery'){
 const closed=a.switch==='closed',i=closed?p.closedCircuitCurrent(a.emf,a.external,a.internal):0,terminal=p.terminalVoltage(a.emf,i,a.internal);
 drawing=circuit(a.external,i,a.emf,false,!closed);
 readings=reading('شدة التيار I',fmt(i),'A')+reading('جهد الطرفين V',fmt(terminal),'V')+reading('فقد الجهد الداخلي Ir',fmt(i*a.internal),'V')+reading('القوة الدافعة V_B',fmt(a.emf),'V');
 observation=closed?'حالة تفريغ: جهد الطرفين هو جهد المقاومة الخارجية. فرق الجهد الداخلي Ir يفسر الفرق عن القوة الدافعة. المقاومة الداخلية تدخل في الحساب وإن لم ترسم كعنصر خارجي.':'الدائرة مفتوحة: التيار صفر وجهد الطرفين يساوي القوة الدافعة. الفجوة تمثل المفتاح المفتوح.';
 }else{
 const {i1,i2,i3,voltageV}=p.twoSourceCircuit(a.emf1,a.emf2,2,3,5);
 const network=wires(path('M120 70V40H480V70M120 120V200M120 214V260H480V214M480 120V200M300 40V100M300 190V260')+`<g transform="translate(120 70) rotate(90)">${resistor(0,0,50)}</g><g transform="translate(480 70) rotate(90)">${resistor(0,0,50)}</g><g transform="translate(300 100) rotate(90)">${resistor(0,0)}</g>`);
 drawing=svg('فرعا بطاريتين موجبهما أعلى ومقاومة مشتركة؛ الأسهم الملونة تبين الاتجاه الحقيقي',network+battery(120,200)+battery(480,200)+label(70,115,'2 Ω')+label(530,115,'3 Ω')+label(350,145,'5 Ω')+label(120,290,`${fmt(a.emf1)} V`)+label(480,290,`${fmt(a.emf2)} V`)+arrow(165,170,i1>=0?-90:90,Math.abs(i1)>1e-10)+arrow(435,170,i2>=0?-90:90,Math.abs(i2)>1e-10)+arrow(335,215,i3>=0?90:-90,Math.abs(i3)>1e-10)+label(300,20,'العقدة العليا')+label(300,315,'الأسهم الملوّنة: الاتجاه الحقيقي'));
 readings=reading('I₁ بالنسبة للاتجاه المفروض لأعلى',fmt(i1),'A')+reading('I₂ بالنسبة للاتجاه المفروض لأعلى',fmt(i2),'A')+reading('I₃ بالنسبة للاتجاه المفروض لأسفل',fmt(i3),'A')+reading('جهد المقاومة المشتركة',fmt(voltageV),'V');
 observation=`الاتجاه المفروض: I₁ وI₂ إلى العقدة العليا، وI₃ خارج منها لأسفل. ${i2<0?'I₂ سالب: تيار الفرع الثاني الحقيقي لأسفل.':'إشارة كل تيار تحدد موافقة الاتجاه المفروض.'} ميزان العقدة I₁ + I₂ − I₃ = ${fmt(p.nodeCurrentResidual([i1,i2],[i3]))} A.`;
 }
 container.querySelector('.lab-scene').innerHTML=drawing;container.querySelector('.lab-readings').innerHTML=readings;container.querySelector('.lab-observation').textContent=observation;
 }
 container.addEventListener('input',e=>{if(e.target.matches('input[data-input]'))update();},{signal});
 container.addEventListener('change',e=>{if(e.target.matches('.lab-mode')){mode=e.target.value;render();}else if(e.target.matches('select[data-input]'))update();},{signal});
 container.addEventListener('click',e=>{if(e.target.closest('.lab-reset')){render();container.querySelector('.lab-reset').focus();}if(e.target.closest('.lab-pause')){paused=!paused;container.querySelector('.physics-lab').classList.toggle('lab-paused',paused);e.target.textContent=paused?'تشغيل الحركة':'إيقاف الحركة';e.target.setAttribute('aria-pressed',String(paused));}},{signal});
 render();return()=>controller.abort();
}
