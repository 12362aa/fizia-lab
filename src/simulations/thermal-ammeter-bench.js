import {waveThermalStyle,thermalApparatus,patchWaveThermal} from './wave-thermal-apparatus.js';
import { thermalMeterReading } from '../physics/thermal-ammeter.js';

const fmt = (value, digits=3) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits:digits }).format(Math.abs(value)<1e-10?0:value);
const initial = { source:'ac', magnitudeA:10, polarity:1, phaseDegrees:90, connected:true };
const reading = (key, title, value, unit='') => `<div class="ta-reading"><span>${title}</span><strong data-ta-reading="${key}"><bdi dir="ltr">${fmt(value)} ${unit}</bdi></strong></div>`;
const text = (x,y,value,color='currentColor',size=18) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}">${value}</text>`;
const line = (path,color='currentColor',width=3) => `<path d="${path}" stroke="${color}" stroke-width="${width}" fill="none"/>`;
const point = (x,y,r,angle) => ({ x:x+r*Math.cos(angle*Math.PI/180), y:y+r*Math.sin(angle*Math.PI/180) });
const ACCENT='var(--accent)', HEAT='var(--ta-heat)', THREAD='var(--ta-thread)';
const style = `<style>
.ta-bench{padding:clamp(12px,3vw,24px);color:var(--ink);min-width:0;--ta-heat:#a95918;--ta-thread:#78589d}.ta-bench button,.ta-bench select{min-height:44px;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);padding:8px 12px;border-radius:10px;cursor:pointer;max-width:100%}.ta-bench button:disabled{opacity:.55;cursor:default}.ta-bench :is(button,input,select,[tabindex]):focus-visible{outline:3px solid var(--accent);outline-offset:3px}.ta-toolbar,.ta-actions{display:flex;flex-wrap:wrap;gap:9px;align-items:center}.ta-toolbar{justify-content:space-between}.ta-toolbar label{display:grid;gap:5px}.ta-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:10px;margin-block:15px}.ta-control{border:1px solid var(--line);background:var(--surface-soft);padding:12px;border-radius:12px;display:grid;gap:7px;font-size:13px}.ta-control input{width:100%;direction:ltr;min-height:32px;accent-color:var(--accent)}.ta-control output{font-weight:800;color:var(--accent)}.ta-stage,.ta-scroll{overflow-x:auto;overscroll-behavior-inline:contain;border:1px solid var(--line);border-radius:14px;background:var(--surface-soft);direction:ltr}.ta-stage svg{display:block;min-width:1000px;width:100%;height:auto;color:var(--ink)}.ta-stage svg text,.ta-circuit svg text,.ta-graph svg text{font-family:Tahoma,Arial,sans-serif}.ta-stage svg text{direction:rtl;unicode-bidi:plaintext}.ta-stage-nav{display:flex;gap:8px;flex-wrap:wrap;margin-block:10px}.ta-stage-nav button{flex:1;min-width:120px}.ta-reading-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:9px;margin-block:12px}.ta-reading{padding:12px;border:1px solid var(--line);background:var(--surface-soft);border-radius:12px;display:grid;gap:7px}.ta-reading span{font-size:12px;color:var(--ink-soft)}.ta-reading strong{color:var(--accent);font-size:19px}.ta-note{padding:12px 14px;background:var(--accent-soft);border-radius:12px;font-size:13px;line-height:1.9}.ta-detail-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-block:12px}.ta-circuit,.ta-graph{margin:0;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--surface-soft)}.ta-circuit svg,.ta-graph svg{width:100%;height:auto;display:block;min-width:470px;direction:ltr}.ta-circuit figcaption,.ta-graph figcaption{padding:10px 12px;font-size:13px;line-height:1.8}.ta-scroll table{border-collapse:collapse;min-width:700px;width:100%;direction:rtl;font-size:13px}.ta-scroll th,.ta-scroll td{border-bottom:1px solid var(--line);padding:10px;text-align:center}.ta-scroll caption{padding:10px;text-align:right;font-weight:800}.ta-empty{padding:12px;direction:rtl;font-size:13px;color:var(--ink-soft)}.ta-key{display:flex;flex-wrap:wrap;gap:10px;padding:0;list-style:none;font-size:13px;line-height:1.8}.ta-key li{padding:8px 10px;border:1px solid var(--line);border-radius:9px}.ta-status{font-weight:800;color:var(--accent)}html[data-theme=dark] .ta-bench{--ta-heat:#f4bb79;--ta-thread:#c7ade9}@media(max-width:750px){.ta-detail-grid{grid-template-columns:minmax(0,1fr)}}@media(prefers-reduced-motion:reduce){.ta-bench *{animation:none!important;transition:none!important}}
</style>`;

function circuit(state, result) {
  const dc=state.source==='dc';
  const source=dc?line(`M70 158v18M${state.polarity>0?51:59} 176h${state.polarity>0?38:22}M${state.polarity>0?59:51} 194h${state.polarity>0?22:38}M70 194v18`) : `<circle cx="70" cy="185" r="27" fill="none" stroke="currentColor" stroke-width="3"/>${line('M49 185q10-20 21 0t21 0')}`;
  const switchPath=state.connected?'M150 80h50':'M150 80l45-28';
  return `<figure class="ta-circuit"><div class="ta-scroll" tabindex="0" role="region" aria-label="دائرة معايرة الأميتر؛ مرّر أفقيًا على الهاتف"><svg viewBox="0 0 520 340" role="img" aria-label="الأميتر الحراري على التوالي، ومعه أميتر ملف متحرك عند المعايرة بالمستمر">
  ${line('M70 158V80H150M200 80H260M316 80H450V285H70V212')}${line(switchPath)}
  <circle cx="288" cy="80" r="28" fill="var(--surface)" stroke="currentColor" stroke-width="3"/>${text(288,87,'H',ACCENT,22)}
  ${text(288,32,'الأميتر الحراري',ACCENT,16)}
  ${dc?`<rect x="417" y="155" width="66" height="62" rx="10" fill="var(--surface)" stroke="currentColor" stroke-width="3"/>${text(450,183,'A',ACCENT,20)}${text(450,205,`${state.polarity<0?'−':''}${fmt(result.effectiveA)}`,'currentColor',15)}${text(351,169,'ملف متحرك','currentColor',15)}${text(351,192,'للمعايرة بالمستمر','currentColor',14)}`:line('M450 150v70')}
  ${source}${dc?text(35,181,state.polarity>0?'+':'−','currentColor',19)+text(35,201,state.polarity>0?'−':'+','currentColor',19):text(70,240,'AC','currentColor',19)}
  ${text(259,320,dc?'الجهازان على التوالي عند المعايرة':'H يقيس الفعالة بعد استقرار الحرارة','currentColor',17)}
  </svg></div><figcaption>المصدر يضبط التيار الكلي المار بالجهاز. مجزئ <bdi>R</bdi> الداخلي ثابت؛ لا نفترض قيمة لمقاومته أو لنسبة تقسيمه.</figcaption></figure>`;
}

function graph(state, result) {
  const x=a=>45+a/360*420,y=i=>147-i/15*88;
  const wave=Array.from({length:181},(_,j)=>{const a=j*2;return `${x(a)},${y(state.connected?(state.source==='ac'?state.magnitudeA*Math.sin(a*Math.PI/180):state.polarity*state.magnitudeA):0)}`;}).join(' ');
  return `<figure class="ta-graph"><div class="ta-scroll" tabindex="0" role="region" aria-label="منحنى التيار اللحظي والقراءة الفعالة"><svg viewBox="0 0 520 340" role="img" aria-label="اتجاه التيار اللحظي مقابل القيمة الفعالة الثابتة بعد الاتزان">
  ${line('M45 35V255M45 147H475','currentColor',1)}
  ${[0,90,180,270,360].map(a=>line(`M${x(a)} 40V252`,'var(--line)',1)+text(x(a),281,`${a}°`,'currentColor',15)).join('')}
  <polyline points="${wave}" fill="none" stroke="${THREAD}" stroke-width="3"/>
  ${line(`M45 ${y(result.effectiveA)}H465`,ACCENT,2)}
  <circle cx="${x(state.phaseDegrees)}" cy="${y(result.instantaneousA)}" r="5" fill="${THREAD}"/>
  ${text(120,24,'i (A)',THREAD,16)}${text(391,24,'I الفعالة',ACCENT,16)}
  ${text(22,66,'15','currentColor',14)}${text(22,152,'0','currentColor',14)}${text(20,239,'−15','currentColor',14)}
  ${text(260,315,'المؤشر الحراري لا يتبع إشارة الموجة','currentColor',17)}
  </svg></div><figcaption>البنفسجي للتيار اللحظي. الأخضر قيمة القراءة المنتظرة بعد الاتزان. حركة الدورة بطيئة للتوضيح، ولا تمثل تردد المصدر الحقيقي.</figcaption></figure>`;
}

export function mountThermalAmmeterBench(container, options={}) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  let state={...initial}, view='full', cover=false,drag=null,samples=[], displayHeat=thermalMeterReading(initial).relativeHeating, playing=false, frame=0, previous=0, disposed=false;
  const controller=new AbortController(), signal=controller.signal, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  container.innerHTML=`${style}${waveThermalStyle}<section class="ta-bench" dir="rtl"><div class="ta-toolbar"><h3>منضدة الأميتر الحراري ومعايرته</h3><label>المصدر<select data-ta-source><option value="ac">متردد جيبي</option><option value="dc">مستمر للمعايرة</option></select></label></div>
  <p>اضبط التيار وشاهد انتقال الحركة من السلك إلى الخيط والبكرة ثم المؤشر. قارن المصدرين عند تساوي متوسط التأثير الحراري.</p>
  <div class="ta-controls"><label class="ta-control"><span data-ta-magnitude-label>التيار الأعظمي I_max</span><output data-ta-output="magnitude"></output><input data-ta-key="magnitudeA" type="range" min="0" max="14.142135623730951" step="any" value="10" aria-label="التيار الأعظمي بالأمبير"></label><label class="ta-control"><span>لحظة الدورة θ</span><output data-ta-output="phase"></output><input data-ta-key="phaseDegrees" type="range" min="0" max="360" step="1" value="90" aria-label="لحظة الدورة بالدرجات"></label></div>
  <div class="ta-actions"><button data-ta-action="power" aria-pressed="true">افصل التيار</button><button data-ta-action="reverse">اعكس المستمر</button><button data-ta-action="play" aria-pressed="false">حرّك الدورة ببطء</button><button data-ta-action="quarter">ربع دورة</button><button data-ta-action="match">نفس التسخين بالمستمر</button><button data-ta-action="settle">أظهر الاتزان مباشرة</button><button data-ta-action="reset">إعادة ضبط</button></div>
  <div class="ta-stage-nav"><button data-ta-pan="wire">السلك وآلية الحركة</button><button data-ta-pan="dial">المؤشر والتدريج</button><button data-ta-action="cover" aria-pressed="false">أغلق غطاء الجهاز</button></div>
  <div class="ta-stage" data-ta-stage tabindex="0" role="region" aria-label="تركيب الأميتر؛ مرّر أفقيًا للوصول إلى التدريج على الهاتف"></div>
  <ul class="ta-key"><li><bdi>AB</bdi>: سلك سبيكة الإيريديوم–البلاتين، و<bdi>H</bdi> نقطة ربط خيط الحرير.</li><li><bdi>P</bdi>: بكرة يديرها الخيط، و<bdi>S</bdi>: زنبرك يشده باستمرار.</li><li><bdi>R</bdi>: مجزئ على التوازي؛ الأميتر كله على التوالي بالدائرة.</li></ul>
  <div class="ta-reading-grid" data-ta-readings aria-live="polite"></div><p class="ta-note" data-ta-observation></p>
  <div class="ta-detail-grid"><div data-ta-circuit></div><div data-ta-graph></div></div>
  <div class="ta-toolbar"><h4>دفتر المعايرة والمقارنة</h4><div class="ta-actions"><button data-ta-action="record">سجّل القراءة المستقرة</button><button data-ta-action="clear">امسح الدفتر</button></div></div><div class="ta-scroll" data-ta-ledger tabindex="0" role="region" aria-label="دفتر معايرة الأميتر الحراري"></div>
  <p class="ta-note">المصدر: كتاب الطالب ص٩٠–٩١. مواضع التدريج هنا نموذج تعليمي يتناسب مع <bdi>I²</bdi>؛ لا يمثل أبعاد جهاز بعينه. نسبة تسخين السلك تُحسب بالنسبة إلى تيار معايرة <bdi>10 A</bdi> مع ثبات المجزئ. الحركة نحو الاتزان والعودة للصفر نوعية؛ لا نحسب درجة حرارة أو زمن استجابة. عند الاتزان تتساوى الحرارة المتولدة والمفقودة، ويتأثر الجهاز بحرارة الجو؛ يعالج الكتاب ذلك بتثبيت السلك معزولًا على لوحة لها معامل تمدده نفسه.</p></section>`;
  const root=container.querySelector('.ta-bench'),q=s=>root.querySelector(s), result=()=>thermalMeterReading(state);
  const steady=()=>Math.abs(displayHeat-result().relativeHeating)<1e-5;
  function renderLedger(){q('[data-ta-ledger]').innerHTML=samples.length?`<table><caption>قراءات بعد اتزان السلك؛ لا تعتمد على إشارة التيار</caption><thead><tr><th>المصدر</th><th>I_max أو |I_DC| (A)</th><th>القطبية</th><th>قراءة H (A)</th><th>I² (A²)</th><th>التسخين النسبي</th></tr></thead><tbody>${samples.map(s=>`<tr><td>${s.source==='ac'?'متردد':'مستمر'}</td><td>${fmt(s.magnitudeA)}</td><td>${s.source==='ac'?'يتبادل':s.polarity>0?'+':'−'}</td><td>${fmt(s.effectiveA)}</td><td>${fmt(s.meanSquareA2)}</td><td>${fmt(s.relativeHeating)}</td></tr>`).join('')}</tbody></table>`:'<p class="ta-empty">لا قياسات بعد. استخدم المستمر لمعايرة التدريج، ثم قارن بتيار متردد له التأثير الحراري نفسه.</p>';}
  function render(){
    const r=result(),atRest=steady(),dc=state.source==='dc';
    patchWaveThermal(q('[data-ta-stage]'),thermalApparatus(state,r,displayHeat,atRest,view,cover));const svg=q('.tqa-apparatus'),box=svg.viewBox.baseVal;for(const c of svg.querySelectorAll('[role=slider],[role=button]')){const b=c.getBBox();c.setAttribute('tabindex',b.x>=box.x&&b.x+b.width<=box.x+box.width&&b.y>=box.y&&b.y+b.height<=box.y+box.height?'0':'-1');}q('[data-ta-action=cover]').textContent=cover?'اكشف آلية الجهاز':'أغلق غطاء الجهاز';q('[data-ta-action=cover]').setAttribute('aria-pressed',String(cover));
    q('[data-ta-circuit]').innerHTML=circuit(state,r);q('[data-ta-graph]').innerHTML=graph(state,r);
    q('[data-ta-readings]').innerHTML=reading('effective','القيمة المنتظرة عند الاتزان',r.effectiveA,'A')+reading('pointer','قراءة المؤشر الآن',10*Math.sqrt(Math.max(0,displayHeat)),'A')+reading('instant','التيار اللحظي الكلي',r.instantaneousA,'A')+reading('square','متوسط مربع التيار',r.meanSquareA2,'A²')+reading('relative','التأثير الحراري النسبي',r.relativeHeating);
    q('[data-ta-readings]').setAttribute('aria-live',playing||!atRest?'off':'polite');
    q('[data-ta-observation]').innerHTML=`<span class="ta-status">${atRest?'استقر المؤشر.':'المؤشر يتحرك نحو اتزان جديد؛ انتظر أو أظهره مباشرة.'}</span> ${!state.connected?'انعدم التيار والتسخين المتولد، لكن السلك يعود للصفر ببطء.':dc?'عكس قطبية المستمر يغير اتجاهه فقط؛ يبقى مربعه وموضع المؤشر المستقر كما هما. الأميتر ذو الملف المتحرك يُستخدم هنا مع المستمر فقط.':'يتغير اتجاه التيار كل نصف دورة؛ الأميتر الحراري يستقر على القيمة الفعالة ولا يلاحق الإشارة اللحظية.'}`;
    q('[data-ta-source]').value=state.source;
    const magnitude=q('[data-ta-key="magnitudeA"]');magnitude.max=String(dc?10:10*Math.SQRT2);magnitude.value=String(state.magnitudeA);magnitude.setAttribute('aria-label',dc?'مقدار التيار المستمر بالأمبير':'التيار الأعظمي بالأمبير');magnitude.setAttribute('aria-valuetext',`${fmt(state.magnitudeA)} A`);
    q('[data-ta-magnitude-label]').textContent=dc?'مقدار التيار المستمر |I_DC|':'التيار الأعظمي I_max';q('[data-ta-output="magnitude"]').textContent=`${fmt(state.magnitudeA)} A`;
    const phase=q('[data-ta-key="phaseDegrees"]');phase.value=String(state.phaseDegrees);phase.disabled=dc;phase.setAttribute('aria-valuetext',`${fmt(state.phaseDegrees)} درجة`);q('[data-ta-output="phase"]').textContent=`${fmt(state.phaseDegrees,0)}°`;
    q('[data-ta-action="power"]').textContent=state.connected?'افصل التيار':'صِل التيار';q('[data-ta-action="power"]').setAttribute('aria-pressed',String(state.connected));
    q('[data-ta-action="reverse"]').disabled=!dc;q('[data-ta-action="match"]').disabled=dc;
    q('[data-ta-action="play"]').disabled=dc;q('[data-ta-action="quarter"]').disabled=dc;
    q('[data-ta-action="play"]').textContent=playing?'أوقف الدورة':'حرّك الدورة ببطء';q('[data-ta-action="play"]').setAttribute('aria-pressed',String(playing));
    q('[data-ta-action="record"]').disabled=!atRest;
  }
  function animate(time){
    if(disposed||!container.isConnected){frame=0;return;}
    const elapsed=previous?Math.min((time-previous)/1000,.1):0;previous=time;
    const target=result().relativeHeating;let changed=false;
    if(Math.abs(displayHeat-target)>1e-5){displayHeat=reduced.matches?target:displayHeat+(target-displayHeat)*Math.min(1,elapsed*2);if(Math.abs(displayHeat-target)<1e-5)displayHeat=target;changed=true;}
    if(playing){state.phaseDegrees=(state.phaseDegrees+elapsed*90)%360;changed=true;}
    if(changed)render();frame=0;if(playing||!steady())schedule();else previous=0;
  }
  function schedule(){if(!frame&&!disposed)frame=requestAnimationFrame(animate);}
  function adjust(){if(reduced.matches)displayHeat=result().relativeHeating;render();if(playing||!steady())schedule();}

  const knobValue=(knob,value)=>{state.magnitudeA=Math.max(0,Math.min(Number(knob.dataset.max),Math.round(value*10)/10));playing=false;adjust();};
  root.addEventListener('pointerdown',e=>{const knob=e.target.closest('[data-wt-knob]');if(!knob||e.button!==0)return;e.preventDefault();playing=false;knob.focus();drag={knob,id:e.pointerId,x:e.clientX,value:Number(knob.getAttribute('aria-valuenow')),span:Number(knob.dataset.max)};root.setPointerCapture(e.pointerId);},{signal});
  root.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)knobValue(drag.knob,drag.value+(e.clientX-drag.x)/180*drag.span);},{signal});
  const release=e=>{if(drag?.id===e.pointerId){drag=null;if(root.hasPointerCapture(e.pointerId))root.releasePointerCapture(e.pointerId);}};root.addEventListener('pointerup',release,{signal});root.addEventListener('pointercancel',release,{signal});
  root.addEventListener('keydown',e=>{if(e.target.closest('[data-wt-switch]')&&['Enter',' '].includes(e.key)){e.preventDefault();state.connected=!state.connected;adjust();return;}const knob=e.target.closest('[data-wt-knob]');if(!knob)return;const v=Number(knob.getAttribute('aria-valuenow')),next={ArrowRight:v+.1,ArrowUp:v+.1,ArrowLeft:v-.1,ArrowDown:v-.1,Home:0,End:Number(knob.dataset.max)}[e.key];if(next!==undefined){e.preventDefault();if(e.key==='End'){state.magnitudeA=next;playing=false;adjust();}else knobValue(knob,next);}},{signal});
  root.addEventListener('input',e=>{const key=e.target.dataset.taKey;if(!key)return;state[key]=Number(e.target.value);if(key==='phaseDegrees')playing=false;adjust();},{signal});
  root.addEventListener('change',e=>{if(!e.target.matches('[data-ta-source]'))return;state.source=e.target.value;state.magnitudeA=state.source==='dc'?Math.min(10,state.magnitudeA):state.magnitudeA;playing=false;adjust();},{signal});
  root.addEventListener('click',e=>{
    const action=e.target.closest('[data-ta-action]')?.dataset.taAction,pan=e.target.closest('[data-ta-pan]')?.dataset.taPan;
    const directView=e.target.closest('[data-tqa-view]')?.dataset.tqaView;if(directView){view=directView;render();return;}if(e.target.closest('[data-wt-switch]')){state.connected=!state.connected;adjust();return;}if(pan){view=pan==='wire'?'mechanism':'dial';render();return;}
    if(!action)return;
    if(action==='power')state.connected=!state.connected;
    else if(action==='reverse')state.polarity*=-1;else if(action==='cover')cover=!cover;
    else if(action==='play'){if(reduced.matches)state.phaseDegrees=(state.phaseDegrees+90)%360;else playing=!playing;}
    else if(action==='quarter'){playing=false;state.phaseDegrees=(Math.floor(state.phaseDegrees/90)*90+90)%360;}
    else if(action==='match'){const effective=result().effectiveA;state.source='dc';state.magnitudeA=effective;playing=false;}
    else if(action==='settle')displayHeat=result().relativeHeating;
    else if(action==='reset'){state={...initial};view='full';cover=false;displayHeat=result().relativeHeating;samples=[];playing=false;renderLedger();}
    else if(action==='record'&&steady()){samples.push({...state,...result()});renderLedger();}
    else if(action==='clear'){samples=[];renderLedger();}
    adjust();
  },{signal});
  reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;displayHeat=result().relativeHeating;render();}},{signal});
  renderLedger();render();
  return ()=>{disposed=true;playing=false;cancelAnimationFrame(frame);controller.abort();container.replaceChildren();};
}
