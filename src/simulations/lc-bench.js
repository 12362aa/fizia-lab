import { lcCycle, resonantFrequency, periodSeconds } from '../physics/chapter4.js';
import { lcApparatusStyle, lcApparatusMarkup, updateLCApparatus } from './lc-apparatus.js';

const fmt=(value,digits=3)=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:digits}).format(Math.abs(value)<1e-10?0:value).replace(/\u061c/g,'');
const initial={inductanceMH:200,capacitanceUF:100,angle:0,stage:'empty'};
const BLUE='var(--lc-electric)',GOLD='var(--lc-magnetic)',INK='currentColor';
const line=(path,color=INK,width=3,dash='')=>`<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
const text=(x,y,value,color=INK,size=18)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}">${value}</text>`;
const read=(id,title,value,unit='')=>`<div class="lc-reading"><span>${title}</span><strong data-lc-reading="${id}"><bdi dir="ltr">${fmt(value)} ${unit}</bdi></strong></div>`;
const stageTitle={empty:'قبل الشحن',charge:'تمام الشحن من البطارية',stored:'مكثف مشحون معزول',oscillate:'اهتزاز LC — البطارية مفصولة'};
const style=`<style>
.lc-bench{padding:clamp(12px,3vw,24px);min-width:0;color:var(--ink);--lc-electric:#27729f;--lc-magnetic:#a05b14}.lc-toolbar,.lc-actions,.lc-pan,.lc-quarters{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.lc-toolbar{justify-content:space-between}.lc-bench button{font:inherit;min-height:44px;padding:8px 12px;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;cursor:pointer;max-width:100%}.lc-bench button:disabled{opacity:.5;cursor:default}.lc-bench button[aria-pressed=true]{background:var(--accent-soft);border-color:var(--accent)}.lc-bench :is(button,input,[tabindex]):focus-visible{outline:3px solid var(--accent);outline-offset:3px}.lc-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:10px;margin-block:15px}.lc-control{display:grid;gap:7px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--surface-soft);font-size:13px}.lc-control input{width:100%;min-height:32px;direction:ltr;accent-color:var(--accent)}.lc-control output{font-weight:800;color:var(--accent);direction:ltr;text-align:right;unicode-bidi:isolate}.lc-note{background:var(--accent-soft);padding:12px 14px;border-radius:12px;font-size:13px;line-height:1.9}.lc-status{font-weight:800;color:var(--accent)}.lc-stage,.lc-scroll{overflow-x:auto;overscroll-behavior-inline:contain;border:1px solid var(--line);border-radius:14px;background:var(--surface-soft);direction:ltr}.lc-stage svg{display:block;width:100%;min-width:1000px;height:auto;direction:ltr;color:var(--ink)}.lc-stage svg text{font-family:Tahoma,Arial,sans-serif;direction:rtl;unicode-bidi:plaintext}.lc-pan{margin-block:10px}.lc-pan button{flex:1;min-width:100px}.lc-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:9px;margin-block:12px}.lc-reading{display:grid;gap:7px;padding:11px;border:1px solid var(--line);border-radius:12px;background:var(--surface-soft)}.lc-reading span{font-size:12px;color:var(--ink-soft)}.lc-reading strong{font-size:19px;color:var(--accent)}.lc-energy{border:1px solid var(--line);padding:14px;border-radius:14px;margin-block:12px;background:var(--surface-soft)}.lc-energy-labels{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;font-size:13px;font-weight:800}.lc-energy-labels [data-lc-electric-label]{color:var(--lc-electric)}.lc-energy-labels [data-lc-magnetic-label]{color:var(--lc-magnetic)}.lc-energy-bar{display:flex;height:24px;margin-block:12px;border-radius:8px;overflow:hidden;background:var(--line);direction:ltr}.lc-energy-bar span{display:block}.lc-energy-electric{background:var(--lc-electric)}.lc-energy-magnetic{background:var(--lc-magnetic)}.lc-energy-total{font-size:12px;color:var(--ink-soft);margin:0}.lc-chart{margin:12px 0;border:1px solid var(--line);border-radius:14px;background:var(--surface-soft);overflow:hidden}.lc-chart svg{display:block;width:100%;min-width:650px;height:auto;direction:ltr}.lc-chart svg text{font-family:Tahoma,Arial,sans-serif;direction:rtl;unicode-bidi:plaintext}.lc-chart figcaption{padding:10px 12px;line-height:1.8;font-size:13px}.lc-quarters{margin-block:12px}.lc-quarters button{flex:1}.lc-scroll table{min-width:1000px;width:100%;border-collapse:collapse;direction:rtl;font-size:13px}.lc-scroll th,.lc-scroll td{padding:10px;text-align:center;border-bottom:1px solid var(--line)}.lc-scroll caption{padding:10px;text-align:right;font-weight:800}.lc-empty{direction:rtl;padding:12px;font-size:13px;color:var(--ink-soft)}.lc-legend{font-size:13px;line-height:1.9;padding-inline-start:20px}.lc-legend li+li{margin-top:6px}html[data-theme=dark] .lc-bench{--lc-electric:#85c9ee;--lc-magnetic:#efc07d}@media(prefers-reduced-motion:reduce){.lc-bench *{animation:none!important;transition:none!important}}
</style>`;

function stateReading(state){
  if(state.stage==='oscillate')return lcCycle(state.angle);
  const charged=state.stage==='charge'||state.stage==='stored';
  return {chargeFraction:charged?1:0,dischargeCurrentFraction:0,electricEnergyFraction:charged?1:0,magneticEnergyFraction:0};
}

const ACCENT='var(--accent)';

function chart(state,s){
  const x=a=>58+a/360*575,y=v=>148-v*88,active=state.stage==='oscillate';
  let q='',i='';
  if(active)for(let a=0;a<=360;a+=2){const r=lcCycle(a);q+=`${a?'L':'M'}${x(a)} ${y(r.chargeFraction)}`;i+=`${a?'L':'M'}${x(a)} ${y(r.dischargeCurrentFraction)}`;}
  return `<figure class="lc-chart"><div class="lc-scroll" tabindex="0" role="region" aria-label="موجتا الشحنة وتيار التفريغ؛ مرّر أفقيًا على الهاتف"><svg viewBox="0 0 700 340" role="img" aria-label="الشحنة المرجعية تتناسب مع cosθ وتيار التفريغ الموجب يتناسب مع sinθ">
  ${text(190,27,'q/q₀',BLUE,18)}${text(500,27,'I/I₀',GOLD,18)}${line('M58 45V255M58 148H650',INK,1)}
  ${[0,90,180,270,360].map((a,j)=>line(`M${x(a)} 45V255`,'var(--line)',1)+text(x(a),283,['0','T/4','T/2','3T/4','T'][j],INK,16)).join('')}
  ${text(30,64,'+1',INK,16)}${text(32,153,'0',INK,16)}${text(30,241,'−1',INK,16)}
  ${active?line(q,BLUE,3)+line(i,GOLD,3)+line(`M${x(state.angle)} 45V255`,'var(--accent)',1)+`<circle cx="${x(state.angle)}" cy="${y(s.chargeFraction)}" r="5" fill="${BLUE}"/><circle cx="${x(state.angle)}" cy="${y(s.dischargeCurrentFraction)}" r="5" fill="${GOLD}"/>`:text(350,135,'LC — صِل الدائرة لعرض الدورة',ACCENT,20)}
  </svg></div><figcaption>الأزرق للشحنة والذهبي للتيار؛ كلاهما مطبّع على قيمته العظمى، ولا يعني اللون تساوي وحدتيهما. مرجع التيار موجب خارج اللوح <bdi>A</bdi> الذي كان موجبًا أولًا: <bdi>q/q₀=cosθ</bdi> و<bdi>I/I₀=sinθ</bdi>. تبدأ θ من تمام الشحن؛ الحركة بطيئة للتوضيح.</figcaption></figure>`;
}

export function mountLCBench(container){
  if(!(container instanceof HTMLElement))throw new TypeError('container must be an HTML element');
  let state={...initial},samples=[],playing=false,frame=0,previous=0,disposed=false,apparatusView='whole';
  const controller=new AbortController(),signal=controller.signal,reduced=matchMedia('(prefers-reduced-motion: reduce)');
  container.innerHTML=`${style}${lcApparatusStyle}<section class="lc-bench" dir="rtl"><div class="lc-toolbar"><h3>منضدة الدائرة المهتزة LC</h3><button data-lc-action="reset">إعادة التجربة</button></div><p>اشحن المكثف أولًا، ثم اعزل البطارية، ثم أغلق دائرة الملف والمكثف. تتبع القطبية والتيار والطاقة خلال دورة كاملة.</p>
  <div class="lc-controls"><label class="lc-control"><span>الحث الذاتي L</span><output data-lc-output="inductanceMH"></output><input data-lc-key="inductanceMH" type="range" min="0.001" max="1000" step="any" value="200" aria-label="الحث الذاتي بالملي هنري"></label><label class="lc-control"><span>سعة المكثف C</span><output data-lc-output="capacitanceUF"></output><input data-lc-key="capacitanceUF" type="range" min="1" max="5000" step="any" value="100" aria-label="سعة المكثف بالميكروفاراد"></label><label class="lc-control"><span>لحظة الاهتزاز θ</span><output data-lc-output="angle"></output><input data-lc-key="angle" type="range" min="0" max="360" step="1" value="0" aria-label="زاوية دورة اهتزاز LC بالدرجات"></label></div>
  <div class="lc-actions"><button data-lc-action="charge">١ · أتمّ الشحن من البطارية</button><button data-lc-action="isolate">٢ · افتح a واعزل البطارية</button><button data-lc-action="connect">٣ · أغلق b وصِل LC</button><button data-lc-action="example">مثال الكتاب: <bdi>16 μH</bdi> و<bdi>4.9 mF</bdi></button></div>
  <p class="lc-note"><span class="lc-status" data-lc-status></span> <span data-lc-hint></span></p>
  <div class="lc-pan" role="group" aria-label="مناظر منضدة LC"><button data-lc-pan="whole" aria-pressed="true">الجهاز كاملًا</button><button data-lc-pan="battery" aria-pressed="false">البطارية والمفتاحان</button><button data-lc-pan="capacitor" aria-pressed="false">تفاصيل المكثف</button><button data-lc-pan="coil" aria-pressed="false">تفاصيل الملف</button></div><div class="lc-stage lca-stage" data-lc-stage role="region" aria-label="جهاز LC وقراءات الشحنة والتيار والطاقة">${lcApparatusMarkup()}</div>
  <ul class="lc-legend"><li>نقيس شحنة اللوح <bdi>A</bdi> الذي كان موجبًا أولًا. لا تتبدل تسمية اللوح عندما تصبح شحنته سالبة.</li><li>السهم الذهبي للتيار الاصطلاحي. حلقات المجال حول الملف توضح وجوده وتزداد وضوحًا مع مقدار التيار <bdi>|I|</bdi>؛ لا تعيّن الحلقات المرسومة جهة المجال. رموز الشحنة والمجال نوعية، بلا عدد إلكترونات أو مقدار مجال بوحدات SI.</li><li>يفتح <bdi>a</bdi> قبل غلق <bdi>b</bdi>، فلا يبقى مسار مغلق من البطارية أثناء الاهتزاز. العازل بين لوحي المكثف بلا جسر موصل.</li></ul>
  <div class="lc-quarters"><button data-lc-action="play" aria-pressed="false">شغّل الاهتزاز ببطء</button><button data-lc-action="next">ربع دورة</button>${[0,90,180,270].map((a,j)=>`<button data-lc-quarter="${a}">${['البداية 0','ربع T/4','نصف T/2','ثلاثة أرباع 3T/4'][j]}</button>`).join('')}</div>
  <div class="lc-readings" data-lc-readings aria-live="polite"></div><div class="lc-energy"><div class="lc-energy-labels"><span data-lc-electric-label></span><span data-lc-magnetic-label></span></div><div class="lc-energy-bar" role="img" data-lc-energy-bar><span class="lc-energy-electric" data-lc-electric-bar></span><span class="lc-energy-magnetic" data-lc-magnetic-bar></span></div><p class="lc-energy-total" data-lc-energy-total></p></div><div data-lc-chart></div>
  <div class="lc-toolbar"><h4>دفتر أرباع الدورة</h4><div class="lc-actions"><button data-lc-action="record">سجّل اللحظة</button><button data-lc-action="record-quarters">سجّل الأرباع الأربعة</button><button data-lc-action="clear">امسح الدفتر</button></div></div><div class="lc-scroll" data-lc-ledger tabindex="0" role="region" aria-label="دفتر الشحنة والتيار والطاقة؛ مرّر أفقيًا لقراءة الأعمدة"></div>
  <p class="lc-note">المصدر: كتاب الطالب ص١٠٠–١٠١. النموذج مثالي بلا مقاومة أو فقد. في الدائرة الواقعية تبدد المقاومة طاقةً فيضعف الاهتزاز؛ نذكر ذلك نوعيًا ولا نخترع ثابت اضمحلال. نعرض حالة تمام الشحن فقط، بلا تيار أو زمن شحن محسوب. <bdi>q₀</bdi> و<bdi>I₀</bdi> قيمتان عظميان مرجعيتان؛ القراءات نسب، وليست كولومًا أو أمبيرًا. تغيير <bdi>L/C</bdi> يبدأ إعدادًا جديدًا قبل الشحن. التردد المحسوب حقيقي للنموذج، وإيقاع الحركة بطيء مستقل عنه.</p></section>`;
  const root=container.querySelector('.lc-bench'),q=s=>root.querySelector(s),frequency=()=>resonantFrequency(state.inductanceMH*1e-3,state.capacitanceUF*1e-6);
  function stop(){playing=false;cancelAnimationFrame(frame);frame=0;previous=0;}
  function ledger(){q('[data-lc-ledger]').innerHTML=samples.length?`<table><caption>لقطات مستقلة؛ θ=0 عند المكثف المشحون قبل بدء الاهتزاز</caption><thead><tr><th>الحالة</th><th>L (mH)</th><th>C (μF)</th><th>f (Hz)</th><th>θ (°)</th><th>q/q₀</th><th>I/I₀</th><th>طاقة كهربية %</th><th>طاقة مغناطيسية %</th></tr></thead><tbody>${samples.map(s=>`<tr><td>${stageTitle[s.stage]}</td>${[s.inductanceMH,s.capacitanceUF,s.frequency,s.angle,s.chargeFraction,s.dischargeCurrentFraction,s.electricEnergyFraction*100,s.magneticEnergyFraction*100].map(v=>`<td><bdi dir="ltr">${fmt(v)}</bdi></td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="lc-empty">الدفتر فارغ. بعد توصيل LC سجّل الأرباع، ثم قارن انتقال الطاقة وانقلاب القطبية.</p>';}
  function render(){
    const s=stateReading(state),f=frequency(),oscillating=state.stage==='oscillate';
    updateLCApparatus(q('[data-lc-stage]'),state,s,apparatusView);q('[data-lc-chart]').innerHTML=chart(state,s);
    for(const button of root.querySelectorAll('[data-lc-pan]'))button.setAttribute('aria-pressed',String(button.dataset.lcPan===apparatusView));
    q('[data-lc-readings]').innerHTML=read('frequency','تردد الاهتزاز الطبيعي f',f,'Hz')+read('period','الزمن الدوري T',1000*periodSeconds(f),'ms')+read('charge','شحنة اللوح A · <bdi>q/q₀</bdi>',s.chargeFraction)+read('current','تيار التفريغ · <bdi>I/I₀</bdi>',s.dischargeCurrentFraction)+read('electric','نسبة الطاقة الكهربية',100*s.electricEnergyFraction,'%')+read('magnetic','نسبة الطاقة المغناطيسية',100*s.magneticEnergyFraction,'%');
    q('[data-lc-readings]').setAttribute('aria-live',playing?'off':'polite');
    q('[data-lc-status]').textContent=stageTitle[state.stage]+'.';
    q('[data-lc-hint]').textContent=state.stage==='empty'?'اضبط L وC، ثم أتمّ شحن المكثف.':state.stage==='charge'?'بلغ المكثف تمام الشحن وتوقف تيار البطارية؛ افتح a قبل توصيل الملف.':state.stage==='stored'?'البطارية مفصولة والمكثف يحتفظ بشحنته؛ أغلق b لبدء الاهتزاز.':'تنتقل الطاقة بين المجال الكهربي والمجال المغناطيسي. المجموع ثابت في هذا النموذج.';
    for(const [key,unit] of [['inductanceMH','mH'],['capacitanceUF','μF'],['angle','°']]){const e=q(`[data-lc-key="${key}"]`);e.value=String(state[key]);e.setAttribute('aria-valuetext',`${fmt(state[key])} ${unit}`);q(`[data-lc-output="${key}"]`).textContent=`${fmt(state[key])} ${unit}`;}
    q('[data-lc-key="angle"]').disabled=!oscillating;
    q('[data-lc-action="charge"]').disabled=state.stage!=='empty';q('[data-lc-action="isolate"]').disabled=state.stage!=='charge';q('[data-lc-action="connect"]').disabled=state.stage!=='stored';
    for(const e of root.querySelectorAll('[data-lc-quarter],[data-lc-action="next"],[data-lc-action="play"],[data-lc-action="record-quarters"]'))e.disabled=!oscillating;
    q('[data-lc-action="record"]').disabled=state.stage==='empty';q('[data-lc-action="play"]').textContent=playing?'أوقف الاهتزاز':reduced.matches?'تقدّم ربع دورة دون حركة':'شغّل الاهتزاز ببطء';q('[data-lc-action="play"]').setAttribute('aria-pressed',String(playing));
    for(const e of root.querySelectorAll('[data-lc-quarter]'))e.setAttribute('aria-pressed',String(oscillating&&Math.abs(state.angle-Number(e.dataset.lcQuarter))<1e-8));
    const electric=s.electricEnergyFraction*100,magnetic=s.magneticEnergyFraction*100;
    q('[data-lc-electric-label]').textContent=`كهربية في المكثف: ${fmt(electric,1)}%`;q('[data-lc-magnetic-label]').textContent=`مغناطيسية في الملف: ${fmt(magnetic,1)}%`;
    q('[data-lc-electric-bar]').style.width=`${electric}%`;q('[data-lc-magnetic-bar]').style.width=`${magnetic}%`;q('[data-lc-energy-bar]').setAttribute('aria-label',`طاقة كهربية ${fmt(electric)} بالمئة، ومغناطيسية ${fmt(magnetic)} بالمئة`);
    q('[data-lc-energy-total]').textContent=state.stage==='empty'?'لا طاقة ابتدائية مخزونة قبل الشحن.':'المجموع ١٠٠٪ من الطاقة المخزونة أولًا؛ لا إضافة للطاقة من البطارية بعد فتح a.';
  }
  function sample(angle=state.angle){const config={...state,angle};samples.push({...config,...stateReading(config),frequency:frequency()});}
  function animate(time){if(!playing||disposed||!container.isConnected){stop();return;}if(time-previous>=70){const dt=previous?Math.min((time-previous)/1000,.2):0;previous=time;state.angle=(state.angle+dt*90)%360;render();}frame=requestAnimationFrame(animate);}
  root.addEventListener('input',event=>{const key=event.target.dataset.lcKey;if(!key)return;stop();state[key]=Number(event.target.value);if(key!=='angle'){state.angle=0;state.stage='empty';}render();},{signal});
  root.addEventListener('click',event=>{
    const deviceSwitch=event.target.closest('[data-lca-switch]');
    if(deviceSwitch){
      if(deviceSwitch.getAttribute('aria-disabled')==='true')return;
      const action=deviceSwitch.dataset.lcaSwitch==='a'?(state.stage==='empty'?'charge':'isolate'):'connect';
      q(`[data-lc-action="${action}"]`).click();return;
    }
    const pan=event.target.closest('[data-lc-pan]')?.dataset.lcPan;if(pan){apparatusView=pan;render();return;}
    const quarter=event.target.closest('[data-lc-quarter]');if(quarter&&!quarter.disabled){stop();state.angle=Number(quarter.dataset.lcQuarter);render();return;}
    const button=event.target.closest('[data-lc-action]');if(!button||button.disabled)return;const action=button.dataset.lcAction;
    if(action==='play'){if(playing)stop();else if(reduced.matches)state.angle=(Math.floor(state.angle/90)*90+90)%360;else{playing=true;previous=0;frame=requestAnimationFrame(animate);}}
    else if(action==='next'){stop();state.angle=(Math.floor(state.angle/90)*90+90)%360;}
    else if(action==='charge'){stop();state.stage='charge';state.angle=0;}
    else if(action==='isolate'){stop();state.stage='stored';}
    else if(action==='connect'){stop();state.stage='oscillate';state.angle=0;}
    else if(action==='example'){stop();state={...initial,inductanceMH:.016,capacitanceUF:4900};apparatusView='whole';}
    else if(action==='reset'){stop();state={...initial};apparatusView='whole';samples=[];ledger();}
    else if(action==='record'){sample();ledger();}
    else if(action==='record-quarters'){for(const a of [0,90,180,270])sample(a);ledger();}
    else if(action==='clear'){samples=[];ledger();}
    render();
  },{signal});
  root.addEventListener('keydown',event=>{const control=event.target.closest('[data-lca-switch]');if(control&&(event.key==='Enter'||event.key===' ')){event.preventDefault();control.dispatchEvent(new MouseEvent('click',{bubbles:true}));}},{signal});
  reduced.addEventListener('change',()=>{if(reduced.matches){stop();render();}},{signal});
  ledger();render();
  return()=>{disposed=true;stop();controller.abort();};
}
