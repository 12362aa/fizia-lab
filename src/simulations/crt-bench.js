import { acceleratedElectron } from '../physics/chapter5.js';
import { cmNumber as n,cmSci as sci,cmText as t,cmLine as line,cmReading,cmKnob,cmBindKnobs,cmUpdateKnobs,cmStyle } from './crt-matter-kit.js';

const initial={heater:false,voltage:200,grid:1,x:0,y:0};
const field=(key,label,min,max,step,value,unit)=>`<label class="cm-control"><span>${label}</span><output data-crt-output="${key}"></output><input data-crt-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}" data-unit="${unit}"></label>`;
function apparatus(){return `<svg viewBox="0 0 1100 690" role="group" aria-label="أنبوبة أشعة الكاثود بمصادر التسخين والتعجيل والمدفع ولوحي التوجيه وشاشة فلورية">
<defs><linearGradient id="crt-glass" x2="0" y2="1"><stop stop-color="var(--cm-glass)" stop-opacity=".65"/><stop offset=".5" stop-color="var(--surface)" stop-opacity=".15"/><stop offset="1" stop-color="var(--cm-glass)" stop-opacity=".75"/></linearGradient><marker id="crt-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="var(--cm-electron)"/></marker></defs>
${t(550,35,'أنبوبة مفرغة — مقطع تعليمي يكشف الأجزاء',23)}
<path d="M120 210H420C570 210 730 130 955 125L980 130V410L955 415C730 410 570 330 420 330H120Q97 270 120 210Z" fill="url(#crt-glass)" stroke="var(--cm-metal)" stroke-width="4"/>
<ellipse cx="980" cy="270" rx="28" ry="140" fill="var(--cm-screen)" stroke="var(--cm-metal)" stroke-width="4"/>
${line('M170 300V445H70V525H110','var(--cm-hot)',3)}${line('M185 300V430H95V550H110','var(--cm-hot)',3)}
${line('M205 300V385H320V530H345','var(--cm-electron)',3)}${line('M330 314V370H450V530H465','var(--cm-electron)',3)}${line('M980 410V438H450V530','var(--cm-electron)',3)}
<rect x="155" y="238" width="47" height="64" rx="10" fill="var(--cm-panel)" stroke="currentColor" stroke-width="2"/><path data-crt-filament d="M170 300V296H163V289l8-37 8 37 8-37 8 37V296H185V300" fill="none" stroke="var(--cm-metal)" stroke-width="5"/><path d="M205 240V300" fill="none" stroke="var(--cm-metal)" stroke-width="8"/>
<g stroke="var(--cm-metal)" stroke-width="3"><path d="M247 222V251M247 287V319M240 229H254M240 237H254M240 245H254M240 294H254M240 302H254M240 310H254"/><path d="M303 220V251M303 287V320M333 220V251M333 287V320" stroke-width="8"/></g>
<path d="M470 235l70-6v12l-70 6ZM470 300l70 7v12l-70-7Z" fill="var(--cm-metal)" stroke="currentColor" stroke-width="1"/><path d="M605 233H670V244H605ZM605 298H670V309H605Z" fill="var(--cm-metal)" stroke="currentColor" stroke-width="1"/>
<g data-crt-beam></g><g data-crt-cloud></g>
${t(177,165,'فتيلة',18)}${line('M177 175V226','var(--cm-hot)',1.5)}${t(210,360,'كاثود −',18)}${t(249,206,'شبكة سالبة',16)}${t(321,165,'أنودان +',18)}${line('M321 174V210','currentColor',1.5)}${t(390,116,'المدفع الإلكتروني',20)}${line('M153 197V184H350V197','currentColor',1.5)}
${t(505,188,'لوحا Y',18)}${t(641,190,'لوحا X',18)}${t(900,90,'شاشة فلورية',20)}${line('M900 97L964 130','currentColor',1.5)}${t(715,365,'حزمة إلكترونات، والضوء عند الشاشة فقط',16)}
<g transform="translate(105 490)"><rect width="155" height="120" rx="12" fill="var(--cm-panel)" stroke="currentColor" stroke-width="2"/>${t(78,25,'مصدر التسخين',17)}<circle cx="10" cy="35" r="5" fill="var(--cm-hot)"/><circle cx="10" cy="60" r="5" fill="var(--cm-hot)"/><g class="cm-switch" data-crt-device="heater" role="button" tabindex="0" aria-label="تشغيل أو فصل فتيلة التسخين" transform="translate(78 75)"><rect x="-44" y="-22" width="88" height="44" rx="12" fill="var(--surface)" stroke="currentColor"/><circle data-crt-heater-led cx="-22" r="7" fill="var(--muted)"/>${t(15,6,'فتيلة',16)}</g></g>
<rect x="335" y="490" width="190" height="140" rx="12" fill="var(--cm-panel)" stroke="currentColor" stroke-width="2"/>${t(430,518,'مصدر التعجيل',18)}${t(350,553,'−',23)}${t(507,553,'+',23)}${cmKnob('crt','voltage',430,565,'V · فولت',0,1000,200,10)}
${cmKnob('crt','grid',585,555,'نفاذ الشبكة',0,1,1,.1)}${cmKnob('crt','x',685,555,'توجيه X',-1,1,0,.1)}${cmKnob('crt','y',785,555,'توجيه Y',-1,1,0,.1)}
<rect x="865" y="475" width="190" height="150" rx="14" fill="var(--cm-panel)" stroke="currentColor" stroke-width="2"/><rect x="883" y="490" width="154" height="110" rx="9" fill="var(--cm-screen)"/><path d="M960 492V598M885 545H1035" stroke="currentColor" opacity=".25"/><circle data-crt-front-spot cx="960" cy="545" r="8" fill="var(--cm-glow)"/>${t(960,650,'الشاشة أماميًا · X / Y',15)}
${t(550,678,'المقابض: سحب أفقي أو أسهم لوحة المفاتيح؛ Shift لخطوة أكبر',16)}
</svg>`;}

function chart(state,samples){
  const active=state.heater&&state.grid>0&&state.voltage>0,x=v=>70+v*.53,y=v=>244-v/1e14*50;
  const result=acceleratedElectron(state.voltage),points=samples.filter(s=>s.active);
  return `<figure class="cm-chart"><div class="cm-scroll" tabindex="0" role="region" aria-label="تحليل مربع سرعة الإلكترون مقابل جهد التعجيل"><svg viewBox="0 0 660 330" role="img" aria-label="مربع سرعة الإلكترون يتناسب طرديًا مع جهد التعجيل من السكون">
  ${line('M70 45V244H610','currentColor',1.5)}${[0,250,500,750,1000].map(v=>line(`M${x(v)} 45V244`,'var(--line)',1)+t(x(v),270,String(v),14)).join('')}${[0,1,2,3].map(v=>t(40,y(v*1e14)+5,String(v),14)).join('')}${line(`M70 244L${x(1000)} ${y(acceleratedElectron(1000).speedMps**2)}`,'var(--cm-electron)',3)}${points.map(s=>`<circle cx="${x(s.voltage)}" cy="${y(s.speed**2)}" r="5" fill="var(--cm-hot)"/>`).join('')}${active?`<circle cx="${x(state.voltage)}" cy="${y(result.speedMps**2)}" r="7" fill="var(--accent)"/>`:''}${t(350,311,'جهد التعجيل V (V)',17)}${t(220,26,'v² (×10¹⁴ m²/s²)',17)}
  </svg></div><figcaption>الخط من <bdi>v² = (2e/m)V</bdi> لإلكترون عُجّل من السكون؛ النقاط الذهبية قياسات دفتر الحزمة. التسخين يتيح الانبعاث، ولا يحل محل جهد التعجيل. في هذا النموذج لا تغير الشبكة طاقة إلكترون مرّ منها.</figcaption></figure>`;
}

export function mountCRTBench(container){
  if(!(container instanceof HTMLElement))throw new TypeError('container must be an HTML element');
  const state={...initial},controller=new AbortController(),signal=controller.signal;let samples=[],paused=false,view='whole';
  container.innerHTML=`${cmStyle}<section class="crt-bench" dir="rtl"><div class="cm-toolbar"><h3>منضدة أنبوبة أشعة الكاثود</h3><button data-crt-action="reset">إعادة التجربة</button></div><p>سخّن الكاثود، ثم ارفع جهد التعجيل. غيّر نفاذ الشبكة ووجّه البقعة؛ فرّق بين إطلاق الإلكترونات وتسريعها وإضاءة الشاشة.</p><div class="cm-controls">${field('voltage','جهد التعجيل V',0,1000,10,200,'V')}${field('grid','نفاذ الشبكة — تحكم نسبي نوعي',0,1,.1,1,'نسبي')}${field('x','توجيه البقعة X — نوعي',-1,1,.1,0,'نسبي')}${field('y','توجيه البقعة Y — نوعي',-1,1,.1,0,'نسبي')}</div><div class="cm-actions"><button data-crt-action="heater" aria-pressed="false">شغّل فتيلة التسخين</button><button data-crt-action="pause" aria-pressed="false">ثبّت العلامات المتحركة</button><button data-crt-action="center">أعد البقعة للمركز</button></div><p class="cm-note"><span class="cm-status" data-crt-status></span></p><div class="cm-views" role="group" aria-label="مناظر أنبوبة الكاثود"><button data-crt-view="whole" aria-pressed="true">الجهاز كاملًا</button><button data-crt-view="gun">كبّر المدفع والمصادر</button><button data-crt-view="screen">كبّر التوجيه والشاشة</button></div><div class="cm-stage" data-crt-stage tabindex="0" role="region" aria-label="أنبوبة الكاثود؛ مرّر أفقيًا على الهاتف لتتبع الجهاز">${apparatus()}</div><p class="cm-footnote">الأنبوبة مقطع داخل فراغ. سلكا التسخين مستقلان عن دائرة التعجيل؛ الكاثود سالب، والأنودان والشاشة على الطرف الموجب. سهم الإلكترونات إلى الشاشة، وسهم التيار الاصطلاحي بالعكس.</p><div class="cm-readings" aria-live="polite">${cmReading('voltage','فرق جهد التعجيل','V')}${cmReading('energy','طاقة حركة إلكترون الحزمة eV','J')}${cmReading('speed','سرعة إلكترون الحزمة v','m/s')}${cmReading('momentum','كمية الحركة P_L = mv','kg·m/s')}</div><div class="cm-note"><p>التسخين يمنح بعض إلكترونات السطح طاقة تتغلب بها على حاجز جهد السطح. لم نضع حرارةً أو قيمةً للحاجز؛ زر الفتيلة يبدّل حالة الانبعاث فقط.</p><p>الشبكة سالبة وتنظم مرور الإلكترونات. نفاذها وسطوع البقعة والتوجيه X/Y تمثيل نسبي نوعي، دون حساب تيار أو جهد شبكة أو مجال انحراف. زيادة V تغيّر طاقة الحزمة وسرعتها المحسوبتين، ولا نحولها إلى قياس سطوع.</p></div><div data-crt-chart></div><div class="cm-toolbar"><h4>دفتر التعجيل والحزمة</h4><div class="cm-actions"><button data-crt-action="record">سجّل الحالة</button><button data-crt-action="compare">قارن V و4V</button><button data-crt-action="clear">امسح الدفتر</button></div></div><div class="cm-scroll" data-crt-ledger tabindex="0" role="region" aria-label="دفتر أنبوبة الكاثود؛ مرّر أفقيًا لقراءة الأعمدة"></div><p class="cm-note" data-crt-analysis></p><p class="cm-footnote">المصدر: كتاب الطالب ص١١١؛ التعجيل من السكون ص١١٨. <bdi>e=1.6×10⁻¹⁹ C</bdi>، <bdi>m=9.1×10⁻³¹ kg</bdi>. مدى <bdi>0–1000 V</bdi> تعليمي للنموذج غير النسبي، وليس حد تشغيل أنبوبة حقيقية. حركة العلامات بطيئة نوعية؛ زمنها ليس زمن عبور مقاسًا. لا تعرض البقعة ضوءًا يسير داخل الأنبوبة.</p></section>`;
  const root=container.querySelector('.crt-bench'),q=s=>root.querySelector(s),get=()=>acceleratedElectron(state.voltage),active=()=>state.heater&&state.voltage>0&&state.grid>0;
  function ledger(){q('[data-crt-ledger]').innerHTML=samples.length?`<table><caption>قياسات مستقلة؛ حالة الانبعاث والتعجيل محفوظة مع كل قراءة</caption><thead><tr><th>الحالة</th><th>V (V)</th><th>نفاذ نسبي</th><th>eV (J)</th><th>v (m/s)</th><th>P_L (kg·m/s)</th></tr></thead><tbody>${samples.map(s=>`<tr><td>${s.active?'حزمة على الشاشة':!s.heater?'الفتيلة مفصولة':!s.voltage?'بلا تعجيل':'الشبكة تحجب'}</td><td><bdi>${n(s.voltage)}</bdi></td><td><bdi>${n(s.grid)}</bdi></td>${[s.energy,s.speed,s.momentum].map(v=>`<td><bdi dir="ltr">${s.active?sci(v):'لا حزمة'}</bdi></td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="cm-empty">شغّل الفتيلة وسجّل قياسًا، ثم جرّب أربعة أمثال الجهد ضمن المدى.</p>';}
  function draw(){
    const r=get(),moving=active(),tx=980+state.x*14,ty=270-state.y*85;
    q('[data-crt-filament]').setAttribute('stroke',state.heater?'var(--cm-hot)':'var(--cm-metal)');q('[data-crt-heater-led]').setAttribute('fill',state.heater?'var(--cm-hot)':'var(--cm-metal)');
    q('[data-crt-cloud]').innerHTML=state.heater?Array.from({length:5},(_,i)=>`<circle cx="${214+i%2*9}" cy="${251+i*8}" r="2.8" fill="var(--cm-electron)" opacity=".65"/>`).join(''):'';
    q('[data-crt-beam]').innerHTML=moving?`<path d="M210 270H440Q600 270 ${tx} ${ty}" fill="none" stroke="var(--cm-electron)" stroke-width="${2+state.grid*3}" opacity="${.2+state.grid*.5}"/>${Array.from({length:9},(_,i)=>{const f=i/8,x=230+f*(tx-230),y=x<440?270:270+(ty-270)*((x-440)/(tx-440))**2;return `<circle class="cm-electron-dot" cx="0" cy="0" r="3.8" fill="var(--cm-electron)" style="offset-path:path('M210 270H440Q600 270 ${tx} ${ty}');--cm-rest:translate(${x}px,${y}px);animation-delay:${-i*.21}s;--cm-flight:${2.6-r.speedMps/1.9e7*1.5}s"/>`;}).join('')}<circle cx="${tx}" cy="${ty}" r="${7+state.grid*3}" fill="var(--cm-glow)"/><path d="M365 344H435" fill="none" stroke="var(--cm-electron)" stroke-width="2" marker-end="url(#crt-arrow)"/><path d="M435 380H365" fill="none" stroke="var(--cm-electron)" stroke-width="2" marker-end="url(#crt-arrow)"/>${t(400,337,'e⁻',15)}${t(400,403,'I اصطلاحي',15)}`:'';
    q('[data-crt-front-spot]').setAttribute('cx',960+state.x*58);q('[data-crt-front-spot]').setAttribute('cy',545-state.y*38);q('[data-crt-front-spot]').setAttribute('opacity',moving?String(.3+state.grid*.7):'0');
    root.classList.toggle('cm-paused',paused);q('[data-crt-stage]').classList.toggle('cm-close',view!=='whole');
    q('[data-crt-stage] svg').setAttribute('viewBox',view==='gun'?'55 130 530 540':view==='screen'?'450 75 635 600':'0 0 1100 690');
  }
  function render(){
    const r=get(),moving=active();draw();cmUpdateKnobs(root,'crt',state);
    for(const [key,unit] of [['voltage','V'],['grid','نسبي'],['x','نسبي'],['y','نسبي']]){const input=q(`[data-crt-key="${key}"]`);input.value=state[key];input.setAttribute('aria-valuetext',`${n(state[key])} ${unit}`);q(`[data-crt-output="${key}"]`).textContent=`${n(state[key])} ${unit}`;}
    q('[data-cm-reading="voltage"]').textContent=n(state.voltage);for(const [key,value] of [['energy',r.kineticEnergyJ],['speed',r.speedMps],['momentum',r.momentumKgMps]])q(`[data-cm-reading="${key}"]`).textContent=moving?sci(value):'لا حزمة';
    q('[data-crt-status]').textContent=!state.heater?'الفتيلة مفصولة: لا انبعاث حراري معروض، مهما كان جهد التعجيل.':!state.voltage?'الكاثود ساخن وتظهر إلكترونات قرب سطحه؛ عند V=0 لا نعرض حزمة معجلة تصل للشاشة.':!state.grid?'الكاثود يصدر إلكترونات، لكن الشبكة تحجب مرور الحزمة نحو الشاشة.':'إلكترونات من الكاثود السالب تعبر المدفع نحو الشاشة؛ تظهر البقعة عند اصطدام الحزمة.';
    for(const e of root.querySelectorAll('[data-crt-action="heater"],[data-crt-device="heater"]'))e.setAttribute('aria-pressed',String(state.heater));
    q('[data-crt-action="heater"]').textContent=state.heater?'افصل فتيلة التسخين':'شغّل فتيلة التسخين';q('[data-crt-action="pause"]').setAttribute('aria-pressed',String(paused));q('[data-crt-action="pause"]').textContent=paused?'حرّك علامات الإلكترونات':'ثبّت العلامات المتحركة';
    q('[data-crt-action="compare"]').disabled=state.voltage>250;q('[data-crt-action="compare"]').title=state.voltage>250?'اخفض V إلى 250 V أو أقل حتى تبقى 4V داخل المدى':'';
    for(const e of root.querySelectorAll('[data-crt-view]'))e.setAttribute('aria-pressed',String(e.dataset.crtView===view));q('[data-crt-chart]').innerHTML=chart(state,samples);
    const valid=samples.filter(s=>s.active),first=valid[0],last=valid.at(-1);
    q('[data-crt-analysis]').textContent=valid.length<2?'التحليل: سجّل حالتين مع ثبات النفاذ. عند مضاعفة V أربع مرات تتضاعف v، وتزيد طاقة الحركة وv² أربع مرات.':first.voltage===last.voltage?'التحليل: أول وآخر قياس لهما الجهد نفسه؛ تتساوى طاقة الحركة والسرعة، حتى إذا اختلف نفاذ الشبكة.':`بين أول وآخر حزمة مسجلة: نسبة V = ${n(last.voltage/first.voltage)}، ونسبة v = ${n(last.speed/first.speed)}، ونسبة v² = ${n((last.speed/first.speed)**2)}. قارن نسبة الجهد بنسبة مربع السرعة.`;
  }
  function record(){const r=get();samples.push({...state,active:active(),energy:r.kineticEnergyJ,speed:r.speedMps,momentum:r.momentumKgMps});ledger();}
  root.addEventListener('input',event=>{const key=event.target.dataset.crtKey;if(key){state[key]=Number(event.target.value);render();}},{signal});
  root.addEventListener('click',event=>{
    const nextView=event.target.closest('[data-crt-view]')?.dataset.crtView;if(nextView){view=nextView;render();return;}
    const action=event.target.closest('[data-crt-action]')?.dataset.crtAction||event.target.closest('[data-crt-device]')?.dataset.crtDevice;if(!action)return;
    if(action==='heater')state.heater=!state.heater;
    else if(action==='pause')paused=!paused;
    else if(action==='center'){state.x=0;state.y=0;}
    else if(action==='record')record();
    else if(action==='compare'){state.heater=true;state.grid=1;state.voltage=Math.min(250,state.voltage||100);record();state.voltage*=4;record();}
    else if(action==='clear'){samples=[];ledger();}
    else if(action==='reset'){Object.assign(state,initial);samples=[];paused=false;view='whole';ledger();}
    render();
  },{signal});
  root.addEventListener('keydown',event=>{if(event.target.closest('[data-crt-device]')&&['Enter',' '].includes(event.key)){event.preventDefault();event.target.closest('[data-crt-device]').dispatchEvent(new MouseEvent('click',{bubbles:true}));}},{signal});
  cmBindKnobs(root,'crt',state,render,signal);ledger();render();
  return()=>controller.abort();
}
