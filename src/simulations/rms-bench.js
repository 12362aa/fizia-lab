import { generatorEmf } from '../physics/chapter3.js';
import { sineHeatingComparison } from '../physics/rms-bench.js';
import { rmsApparatus } from './rms-apparatus.js';

const initial = { peak: 10, dc: 10, resistance: 4, cycles: 10, angle: 90 };
const format = (n, digits = 3) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: digits }).format(Math.abs(n) < 1e-12 ? 0 : n);
const modes = ['تجربة فاراداي', 'قاعدة لنز', 'الحث المتبادل', 'الحث الذاتي', 'التيارات الدوامية', 'القضيب المتحرك', 'المولد', 'القيمة الفعالة', 'المحول', 'المحرك'];
const ids = ['faraday','lenz','mutual','self','eddy','rod','generator','rms','transformer','motor'];
const controls = [
  ['peak','التيار المتردد الأعظمي I_max','A',0,20,0.5],
  ['dc','التيار المستمر I_DC','A',0,20,'any'],
  ['resistance','مقاومة كل حمل R','Ω',1,20,1],
  ['cycles','عدد دورات القياس الكاملة','دورة',1,10,1],
  ['angle','طور التيار المتردد θ','°',0,360,1],
];
const style = `<style>
.rms-bench{padding:clamp(12px,3vw,26px);color:var(--ink);min-width:0}.rms-toolbar,.rms-actions{display:flex;gap:9px;align-items:center;flex-wrap:wrap;justify-content:space-between}.rms-bench button,.rms-bench select{min-height:44px;padding:8px 12px;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;cursor:pointer}.rms-bench button:focus-visible,.rms-bench select:focus-visible,.rms-bench input:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.rms-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:10px;margin:15px 0}.rms-control{display:grid;gap:8px;background:var(--surface-soft);border:1px solid var(--line);border-radius:12px;padding:12px;font-size:13px}.rms-control output{color:var(--accent);font-weight:800}.rms-control input{direction:ltr;width:100%;min-height:32px;accent-color:var(--accent)}.rms-circuits{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.rms-circuit,.rms-chart{border:1px solid var(--line);background:var(--surface-soft);border-radius:14px;overflow:hidden;margin:0}.rms-circuit h4{margin:12px 12px 0}.rms-circuit svg,.rms-chart svg{display:block;width:100%;height:auto;color:var(--ink);direction:ltr}.rms-circuit svg text{font:18px Tahoma,Arial,sans-serif;fill:currentColor}.rms-chart svg text{font:16px Tahoma,Arial,sans-serif;fill:currentColor}.rms-chart{margin-top:14px}.rms-chart figcaption{padding:8px 12px;font-size:13px}.rms-ac{color:var(--accent)}.rms-dc{color:#b87820}.rms-reading-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:8px;margin:12px 0}.rms-reading{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:11px}.rms-reading span{display:block;color:var(--ink-soft);font-size:12px}.rms-reading strong{display:block;font-size:18px;color:var(--accent);margin-top:4px}.rms-note{padding:12px 14px;background:var(--accent-soft);border-radius:12px;line-height:1.8;font-size:13px}.rms-ledger{overflow-x:auto;overscroll-behavior-inline:contain}.rms-ledger table{border-collapse:collapse;width:100%;min-width:620px;font-size:13px}.rms-ledger th,.rms-ledger td{padding:9px;text-align:center;border-bottom:1px solid var(--line)}.rms-ledger caption{font-weight:700;text-align:right}.rms-empty{color:var(--ink-soft);font-size:13px}.rms-toolbar label{display:grid;gap:6px}@media(max-width:650px){.rms-circuits{grid-template-columns:minmax(0,1fr)}}@media(prefers-reduced-motion:reduce){.rms-bench *{animation:none!important;transition:none!important}}
</style>`;
const reading = (id, label, value, unit) => `<div class="rms-reading"><span>${label}</span><strong data-reading="${id}"><bdi>${format(value)}</bdi> <small>${unit}</small></strong></div>`;

function circuit(ac, current, power, resistance) {
  const sign = Math.sign(current);
  const source = ac ? '<path d="M43 123q9-24 18 0t18 0"/>' : '<path d="M52 111h16m-8-8v16M52 136h16"/>';
  const arrow = sign ? `<path d="${sign > 0 ? 'M125 48h65m-9-6 9 6-9 6' : 'M190 48h-65m9-6-9 6 9 6'}" stroke="var(--accent)" stroke-width="4" fill="none"/>` : '';
  return `<section class="rms-circuit"><h4>${ac ? 'مصدر متردد جيبي' : 'مصدر مستمر قابل للضبط'}</h4><svg viewBox="0 0 360 230" role="img" aria-label="دائرة ${ac ? 'مترددة' : 'مستمرة'} مغلقة بمقاومة أومية مماثلة للحمل الآخر">
  <g fill="none" stroke="currentColor" stroke-width="3"><path d="M60 92V60H280V93M280 153V185H60V150"/><circle cx="60" cy="122" r="30"/>${source}<path d="M270 93h20v60h-20z"/></g>${arrow}
  <text x="175" y="27" text-anchor="middle">${ac ? 'i = I_max sin θ' : 'I_DC ثابت'}</text><text x="242" y="123" text-anchor="end">R = ${format(resistance)} Ω</text><text x="175" y="216" text-anchor="middle">${format(current)} A · ${format(power)} W</text>
  </svg></section>`;
}

function chart(state) {
  const max = Math.max(state.peak, state.dc, 1), x = angle => 45 + angle / 360 * 410, y = current => 125 - current / max * 82;
  const points = Array.from({length:181},(_,i)=>`${x(i*2)},${y(generatorEmf(state.peak,i*2))}`).join(' ');
  return `<figure class="rms-chart"><svg viewBox="0 0 500 265" role="img" aria-label="التيار المتردد الجيبي والتيار المستمر على محور واحد خلال دورة كاملة">
  <path d="M45 25V223M45 125H470" stroke="currentColor" fill="none"/><polyline points="${points}" fill="none" stroke="var(--accent)" stroke-width="3"/>
  <path d="M45 ${y(state.dc)}H455" stroke="#b87820" stroke-width="3" stroke-dasharray="8 5"/><circle cx="${x(state.angle)}" cy="${y(generatorEmf(state.peak,state.angle))}" r="5" fill="var(--accent)"/>
  <text x="20" y="22">I (A)</text><text x="20" y="48">${format(max,1)}</text><text x="15" y="216">−${format(max,1)}</text>
  ${[0,90,180,270,360].map(a=>`<text x="${x(a)}" y="245" text-anchor="middle">${a}°</text>`).join('')}
  </svg><figcaption><span class="rms-ac">الخط المتصل: التيار الجيبي</span> · <span class="rms-dc">المتقطع: التيار المستمر</span>. متوسط المتردد صفر، ومتوسط مربعه ${state.peak===0?'صفر في هذه الحالة':'موجب'}.</figcaption></figure>`;
}

export function mountRmsBench(container) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  const controller = new AbortController(), signal = controller.signal;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let state = {...initial}, samples = [], measurement = null, playing = false, frame = 0, previousTime = 0, diagram = false, knobDrag = null;
  container.innerHTML = `${style}<section class="rms-bench" dir="rtl"><div class="rms-toolbar"><label>تجربة الفصل<select id="c3-mode">${modes.map((title,i)=>`<option value="${ids[i]}"${i===7?' selected':''}>${title}</option>`).join('')}</select></label><div class="rms-actions"><button data-action="play" aria-pressed="false">شغّل العرض ببطء</button><button data-action="quarter">ربع دورة</button><button data-action="reset">إعادة ضبط</button></div></div>
  <p>قارن تسخين مقاومتين متماثلتين خلال الزمن نفسه. اضبط المصدر المستمر حتى تتساوى طاقتا الحرارة، ثم قارن تياره بالقيمة الفعالة.</p>
  <div class="rms-controls">${controls.map(([key,label,unit,min,max,step])=>`<label class="rms-control" for="rms-${key}"><span>${label}</span><output id="rms-output-${key}"></output><input id="rms-${key}" data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${state[key]}"></label>`).join('')}</div>
  <div class="rms-actions"><button data-action="match">اجعل المستمر مساويًا للقيمة الفعالة</button><button data-action="measure">قِس الحرارة وسجّل النتيجة</button></div>
  <div class="rms-actions rms-view-options" role="group" aria-label="عرض تجربة التسخين"><button data-action="apparatus" aria-pressed="true">منضدة التسخين</button><button data-action="diagram" aria-pressed="false">مخطط الدائرتين</button></div>
  <p class="rms-apparatus-note">اسحب مقبض المصدر لأعلى أو لأسفل، أو حدّده واستخدم الأسهم. اضبط المستمر يدويًا وقِس، وقارن الشريطين على المقياس نفسه. الوهج يتبع القدرة اللحظية؛ الشريطان يعرضان الطاقة خلال دورات كاملة.</p>
  <div data-heat-comparison></div><div class="rms-circuits" data-circuits></div><div data-chart></div><div class="rms-reading-grid" data-readings aria-live="polite"></div><p class="rms-note" data-note></p>
  <div class="rms-toolbar"><h4>دفتر مقارنة التسخين</h4><button data-action="clear">امسح الدفتر</button></div><div class="rms-ledger" data-ledger tabindex="0" role="region" aria-label="دفتر قياسات التسخين؛ استخدم السهمين لتمرير الجدول"></div>
  <p class="rms-note">القياس خلال عدد صحيح من الدورات بتردد 50 Hz؛ الزمن = عدد الدورات ÷ التردد. نحسب طاقة الحرارة Q من متوسط I²R، ولا نحسب درجة حرارة أو فقدًا حراريًا. الحركة بطيئة للتوضيح، وترددها المرئي لا يمثل 50 Hz. تقتصر علاقة I_eff = I_max/√2 هنا على الموجة الجيبية.</p></section>`;
  const root = container.querySelector('.rms-bench'), q = selector => root.querySelector(selector);
  const result = () => sineHeatingComparison(state.peak,state.dc,state.resistance,state.cycles);
  function stop() {
    playing = false; if(frame)cancelAnimationFrame(frame); frame = 0; previousTime = 0;
    q('[data-readings]').setAttribute('aria-live','polite');
  }
  function renderLedger() {
    q('[data-ledger]').innerHTML = samples.length ? `<table><caption>نفس المقاومة والزمن لكل زوج من القياسات</caption><thead><tr><th>I_max (A)</th><th>I_DC (A)</th><th>R (Ω)</th><th>t (s)</th><th>Q_AC (J)</th><th>Q_DC (J)</th></tr></thead><tbody>${samples.map(s=>`<tr><td>${format(s.peak)}</td><td>${format(s.dc)}</td><td>${format(s.resistance)}</td><td>${format(s.durationS)}</td><td>${format(s.acHeatJ)}</td><td>${format(s.dcHeatJ)}</td></tr>`).join('')}</tbody></table>` : '<p class="rms-empty">لا توجد قياسات بعد. اضبط المصدرين ثم اضغط «قِس الحرارة وسجّل النتيجة».</p>';
  }
  function paintApparatus(markup) {
    const circuits=q('[data-circuits]');
    if(!circuits.querySelector('[data-rms-apparatus]')) { circuits.innerHTML=markup; return; }
    const template=document.createElement('template');template.innerHTML=markup;
    // Keep controls and their focus stable while the phase changes each frame.
    for(const id of ['ac','dc']) {
      const old=circuits.querySelector(`[data-rms-apparatus="${id}"]`), next=template.content.querySelector(`[data-rms-apparatus="${id}"]`);
      const oldSvg=old.querySelector('svg'), nextSvg=next.querySelector('svg');
      oldSvg.setAttribute('aria-label',nextSvg.getAttribute('aria-label'));
      oldSvg.querySelector('.rma-heater-glow').setAttribute('style',nextSvg.querySelector('.rma-heater-glow').getAttribute('style'));
      const oldTexts=oldSvg.querySelectorAll('text'),newTexts=nextSvg.querySelectorAll('text');
      oldTexts.forEach((text,index)=>{if(text.textContent!==newTexts[index].textContent)text.textContent=newTexts[index].textContent;});
      const knob=oldSvg.querySelector('[data-rms-knob]'),newKnob=nextSvg.querySelector('[data-rms-knob]');
      for(const attr of ['aria-valuenow','aria-valuetext'])knob.setAttribute(attr,newKnob.getAttribute(attr));
      knob.querySelector('.rma-knob-line').setAttribute('transform',newKnob.querySelector('.rma-knob-line').getAttribute('transform'));
      // Only sign changes replace the direction overlay. An unchanged path keeps its animation clock.
      const oldFlow=oldSvg.querySelector('.rma-flow'),newFlow=nextSvg.querySelector('.rma-flow');
      if(oldFlow?.getAttribute('class')!==newFlow?.getAttribute('class')){
        oldFlow?.remove();oldSvg.querySelectorAll('.rma-current-arrow').forEach(el=>el.remove());
        if(newFlow){oldSvg.querySelector('.rma-wire').after(newFlow.cloneNode(true));nextSvg.querySelectorAll('.rma-current-arrow').forEach(el=>oldSvg.querySelector('.rma-flow').after(el.cloneNode(true)));}
      }
      old.querySelector('.rma-heat-readout').innerHTML=next.querySelector('.rma-heat-readout').innerHTML;
    }
  }
  function render() {
    const r = result(), instant = generatorEmf(state.peak,state.angle), instantPower = instant ** 2 * state.resistance;
    const heatScale=measurement?Math.max(measurement.acHeatJ,measurement.dcHeatJ):0;
    q('[data-heat-comparison]').innerHTML=measurement ? `<section class="rms-heat-comparison" aria-labelledby="rms-heat-comparison-title">
      <h4 id="rms-heat-comparison-title">قارن طاقتي الحرارة على مقياس واحد</h4>
      <p>المقاومة والزمن متساويان: <bdi dir="ltr">R = ${format(state.resistance)} Ω</bdi>، <bdi dir="ltr">t = ${format(measurement.durationS)} s</bdi>.</p>
      ${[['ac','المتردد',measurement.acHeatJ],['dc','المستمر',measurement.dcHeatJ]].map(([id,label,heat])=>`<div class="rms-heat-row"><strong>${label} <bdi dir="ltr">${id.toUpperCase()}</bdi></strong><span class="rms-common-energy-track" role="img" aria-label="طاقة حرارة ${label} ${format(heat)} جول"><i data-common-heat="${id}" style="width:${heatScale?heat/heatScale*100:0}%"></i></span><output><bdi dir="ltr">${format(heat)} J</bdi></output></div>`).join('')}
      <small>${heatScale ? 'طول الشريطين يقارن الطاقة خلال زمن القياس نفسه.' : 'كلا التيارين صفر؛ طاقتا الحرارة صفر.'} تغيير لحظة الدورة لا يغيّر قياس الدورات الكاملة.</small>
    </section>` : '';
    if(diagram) q('[data-circuits]').innerHTML=circuit(true,instant,instantPower,state.resistance) + circuit(false,state.dc,r.dcPowerW,state.resistance);
    else paintApparatus(rmsApparatus(true,state,instant,instantPower,measurement,heatScale) + rmsApparatus(false,state,state.dc,r.dcPowerW,measurement,heatScale));
    root.classList.toggle('rms-motion-paused',!playing);
    q('[data-action="apparatus"]').setAttribute('aria-pressed',String(!diagram));
    q('[data-action="diagram"]').setAttribute('aria-pressed',String(diagram));
    q('.rms-apparatus-note').hidden=diagram;
    q('[data-chart]').innerHTML = chart(state);
    q('[data-readings]').innerHTML = reading('effective','القيمة الفعالة I_eff',r.effectiveA,'A') + reading('instant','التيار المتردد اللحظي',instant,'A') + reading('ac-power','متوسط قدرة المتردد',r.acAveragePowerW,'W') + reading('dc-power','قدرة المستمر',r.dcPowerW,'W') + reading('duration','زمن القياس الحقيقي',r.durationS,'s') + (measurement ? reading('ac-heat','طاقة حرارة المتردد المقيسة',measurement.acHeatJ,'J') + reading('dc-heat','طاقة حرارة المستمر المقيسة',measurement.dcHeatJ,'J') : '');
    q('[data-note]').textContent = measurement ? `خلال ${format(r.durationS)} s: طاقة المتردد ${format(measurement.acHeatJ)} J، وطاقة المستمر ${format(measurement.dcHeatJ)} J. ${Math.abs(measurement.acHeatJ-measurement.dcHeatJ)<1e-8?'تساوى التسخين؛ التيار المستمر يساوي القيمة الفعالة.':measurement.dcHeatJ>measurement.acHeatJ?'حرارة المستمر أكبر؛ قلل تياره للمقارنة.':'حرارة المتردد أكبر؛ زد تيار المستمر للمقارنة.'}` : `لم تُقَس الحرارة بعد هذا الضبط. ${state.peak===0?'التيار المتردد صفري، لذلك تنعدم قدرته الحرارية.':'ينعكس اتجاه المتردد، وتبقى قدرته الحرارية غير سالبة في نصفي الدورة.'} اضغط زر القياس للمقارنة.`;
    for (const [key,,unit] of controls) { q(`#rms-${key}`).value=String(state[key]); q(`#rms-${key}`).setAttribute('aria-valuetext',`${format(state[key])} ${unit}`); q(`#rms-output-${key}`).textContent=`${format(state[key])} ${unit}`; }
    q('[data-action="play"]').textContent=playing?'أوقف الحركة':'شغّل العرض ببطء'; q('[data-action="play"]').setAttribute('aria-pressed',String(playing));
  }
  function tick(time) { if(!playing||!container.isConnected){stop();return;} const dt=previousTime?Math.min((time-previousTime)/1000,0.1):0; previousTime=time;state.angle=(state.angle+dt*90)%360;render();frame=requestAnimationFrame(tick); }
  root.addEventListener('input',event=>{const key=event.target.dataset.key;if(!key)return;stop();state[key]=Number(event.target.value);if(key!=='angle')measurement=null;render();},{signal});
  root.addEventListener('click',event=>{
    const action=event.target.closest('button[data-action]')?.dataset.action;if(!action)return;
    if(action==='play'){if(playing)stop();else if(reduced.matches){state.angle=(state.angle+90)%360;}else{playing=true;q('[data-readings]').setAttribute('aria-live','off');frame=requestAnimationFrame(tick);}}
    else if(action==='quarter'){stop();state.angle=(state.angle+90)%360;}
    else if(action==='reset'){stop();state={...initial};samples=[];measurement=null;diagram=false;renderLedger();}
    else if(action==='match'){stop();state.dc=result().effectiveA;measurement=null;}
    else if(action==='measure'){measurement=result();samples.push({...state,...measurement});renderLedger();}
    else if(action==='clear'){samples=[];renderLedger();}
    else if(action==='diagram'||action==='apparatus'){diagram=action==='diagram';}
    render();
  },{signal});
  function adjustKnob(key,value){const divisions=key==='peak'?2:10;stop();state[key]=Math.min(20,Math.max(0,Math.round(value*divisions)/divisions));measurement=null;render();}
  root.addEventListener('keydown',event=>{
    const key=event.target.closest('[data-rms-knob]')?.dataset.rmsKnob;
    if(!key)return;
    const step=key==='peak'?.5:.1;
    const delta={ArrowUp:step,ArrowRight:step,ArrowDown:-step,ArrowLeft:-step,PageUp:1,PageDown:-1}[event.key];
    if(delta===undefined&&event.key!=='Home'&&event.key!=='End')return;
    event.preventDefault();adjustKnob(key,event.key==='Home'?0:event.key==='End'?20:state[key]+delta);
    q(`[data-rms-knob="${key}"]`)?.focus({preventScroll:true});
  },{signal});
  root.addEventListener('pointerdown',event=>{
    const key=event.target.closest('[data-rms-knob]')?.dataset.rmsKnob;
    if(!key||event.button!==0)return;
    event.preventDefault();knobDrag={key,y:event.clientY,value:state[key],pointer:event.pointerId};root.setPointerCapture(event.pointerId);
  },{signal});
  root.addEventListener('pointermove',event=>{if(knobDrag&&event.pointerId===knobDrag.pointer)adjustKnob(knobDrag.key,knobDrag.value+(knobDrag.y-event.clientY)/10);},{signal});
  const endKnob=event=>{if(knobDrag?.pointer!==event.pointerId)return;knobDrag=null;if(root.hasPointerCapture(event.pointerId))root.releasePointerCapture(event.pointerId);};
  root.addEventListener('pointerup',endKnob,{signal});root.addEventListener('pointercancel',endKnob,{signal});
  reduced.addEventListener('change',()=>{if(reduced.matches){stop();render();}},{signal});
  renderLedger();render();
  return ()=>{stop();controller.abort();};
}
