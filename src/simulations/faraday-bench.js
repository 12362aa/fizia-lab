import * as physics from '../physics/chapter3.js';
import { drawFaradayApparatus,drawFaradayField,drawFaradayAnalysis } from './faraday-apparatus.js';

const DEFAULTS = { turns: 100, delta: 0.2, time: 0.4, resistance: 10, fullScale: 20, pole: 'N', motion: 1, circuit: 'closed' };
const MODES = [
  ['faraday','تجربة فاراداي'], ['lenz','قاعدة لنز'], ['mutual','الحث المتبادل'], ['self','الحث الذاتي'],
  ['eddy','التيارات الدوامية'], ['rod','القضيب المتحرك'], ['generator','المولد'], ['rms','القيمة الفعالة'],
  ['transformer','المحول والكفاءة'], ['motor','المحرك المستمر'],
];
const LESSONS = { mutual:3, self:4, eddy:5, rod:6, generator:7, rms:8, transformer:9, motor:10 };
const CONTROLS = [
  ['turns','عدد لفات الملف N','لفة',10,500,10],
  ['delta','مقدار تغير الفيض لكل لفة |ΔΦₘ|','mWb',0,2,0.05],
  ['time','الفترة المقاسة للتغير Δt','s',0.1,5,0.1],
  ['resistance','مقاومة الدائرة R','Ω',1,100,1],
  ['fullScale','مدى الجلفانومتر I_g','mA',1,100,1],
];
const format = (value,digits=3) => new Intl.NumberFormat('ar-EG',{maximumFractionDigits:digits}).format(Object.is(value,-0)?0:value);
const style = '<style>' +
'.c3-faraday{color:var(--ink);padding:clamp(12px,3vw,26px)}.c3-faraday-toolbar{display:flex;flex-wrap:wrap;gap:12px;align-items:end;justify-content:space-between;margin-bottom:16px}.c3-faraday-toolbar label,.c3-faraday-field{display:grid;gap:6px;font-weight:700}.c3-faraday select,.c3-faraday button{font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;min-height:44px;padding:8px 12px}.c3-faraday button{cursor:pointer}.c3-faraday button:disabled{opacity:.55;cursor:not-allowed}.c3-faraday button:focus-visible,.c3-faraday select:focus-visible,.c3-faraday input:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.c3-faraday-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:10px}.c3-faraday-field{background:var(--surface-soft);border:1px solid var(--line);border-radius:12px;padding:11px;font-size:13px}.c3-faraday-field output{color:var(--accent);font-weight:800}.c3-faraday-field input{width:100%;min-height:30px;accent-color:var(--accent);direction:ltr}.c3-faraday-actions{display:flex;flex-wrap:wrap;gap:8px}.c3-faraday .primary{background:var(--accent);color:#fff;font-weight:800}.c3-faraday-visual{margin-top:16px;border:1px solid var(--line);border-radius:16px;background:var(--surface-soft);overflow:hidden}.c3-faraday-visual svg{display:block;width:100%;height:auto;color:var(--ink)}.c3-faraday-visual svg text{font:22px Tahoma,Arial,sans-serif;fill:currentColor}.c3-faraday .wire{fill:none;stroke:currentColor;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}.c3-faraday .coil-wire{fill:none;stroke:#c48b31;stroke-width:6}.c3-faraday .magnet-n{fill:#bf594c}.c3-faraday .magnet-s{fill:#477f9c}.c3-faraday .magnet-label{font-weight:800;fill:#fff}.c3-faraday .rail{stroke:var(--line);stroke-width:7}.c3-faraday .field-guide{fill:none;stroke:#687f9a;stroke-width:2;stroke-dasharray:6 7;opacity:.7}.c3-faraday .flow{stroke:var(--accent);stroke-width:5;stroke-dasharray:8 11;animation:c3-current-flow 1s linear infinite}.c3-faraday .scale{fill:var(--surface);stroke:currentColor;stroke-width:4}.c3-faraday .needle{stroke:var(--accent);stroke-width:5;stroke-linecap:round;transition:transform .08s linear}.c3-faraday .pivot{fill:var(--accent)}.c3-faraday .state{font-weight:800;fill:var(--accent)}.c3-faraday-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:9px;margin:14px 0}.c3-faraday-reading{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:11px}.c3-faraday-reading span{display:block;font-size:12px;color:var(--ink-soft)}.c3-faraday-reading strong{display:block;margin-top:4px;color:var(--accent);font-size:18px}.c3-faraday-note{background:var(--accent-soft);border-radius:12px;padding:12px 14px;font-size:13px;line-height:1.8}.c3-faraday-table-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:12px;margin-top:12px}.c3-faraday table{border-collapse:collapse;width:100%;min-width:720px;background:var(--surface);font-size:13px}.c3-faraday th,.c3-faraday td{padding:9px;border-bottom:1px solid var(--line);text-align:center}.c3-faraday th{background:var(--surface-soft)}.c3-faraday .table-toolbar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.c3-faraday .quiet{font-size:12px;color:var(--ink-soft)}@keyframes c3-current-flow{to{stroke-dashoffset:-38}}@media(prefers-reduced-motion:reduce){.c3-faraday .flow{animation:none}.c3-faraday .needle{transition:none}}' +
'.c3-faraday-visual{overflow-x:auto;direction:ltr;overscroll-behavior-inline:contain;scrollbar-width:thin}.c3-faraday-visual:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.c3-faraday-pan-hint,.c3-faraday-pan-nav{display:none;margin:5px 2px 0!important;font-size:12px!important;color:var(--ink-soft)}@media(max-width:500px){.c3-faraday-visual svg{width:560px;max-width:none}.c3-faraday-pan-hint{display:block}.c3-faraday-pan-nav{display:flex;flex-wrap:wrap;gap:8px}}</style>';

function reading(label,value,unit='') {
  return '<div class="c3-faraday-reading"><span>'+label+'</span><strong><bdi>'+value+'</bdi> <small>'+unit+'</small></strong></div>';
}

export function mountFaradayBench(container,options={}) {
  if(!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  let mode=options.mode||options.lesson?.simulation?.mode||'faraday';
  if(!['faraday','lenz'].includes(mode)) mode='faraday';
  let values={...DEFAULTS};
  const controller=new AbortController(),signal=controller.signal;
  let position=0,playing=false,frame=0,lastFrame=0,elapsed=0,trial=null,records=[],drag=null,zoomed=false,handMoving=false,handTimer=0,qualitative=false,lastCompact=null;
  const stop=()=>{playing=false;if(frame)cancelAnimationFrame(frame);frame=0;lastFrame=0;elapsed=0;trial=null;handMoving=false;clearTimeout(handTimer);handTimer=0;if(drag){const id=drag.pointerId;drag=null;if(container.hasPointerCapture(id))container.releasePointerCapture(id);}};
  const measuredEvent=()=>{
    const deltaFluxWb=physics.magnetFluxChange(values.pole,values.motion,values.delta*1e-3),emf=physics.faradayEmf(values.turns,deltaFluxWb,values.time);
    return {deltaFluxWb,emf,current:values.circuit==='closed'?physics.inducedCurrent(emf,values.resistance):0,duration:values.time};
  };
  const directionEvent=()=>{
    // A unit signed change asks the existing Faraday model for the direction only.
    // No field, flux magnitude or time is inferred from the illustrative hand position.
    const change=physics.magnetFluxChange(values.pole,values.motion,1),emf=physics.faradayEmf(1,change,1);
    return {deltaFluxWb:Math.sign(change),emf:Math.sign(emf),current:values.circuit==='closed'?Math.sign(emf):0,duration:0};
  };
  function patch(before,after){
    if(before.nodeType!==after.nodeType||before.nodeName!==after.nodeName){before.replaceWith(after.cloneNode(true));return;}
    if(before.nodeType===Node.TEXT_NODE){if(before.textContent!==after.textContent)before.textContent=after.textContent;return;}
    if(before.nodeType!==Node.ELEMENT_NODE)return;
    for(const attr of [...before.attributes])if(!after.hasAttribute(attr.name))before.removeAttribute(attr.name);
    for(const attr of after.attributes)if(before.getAttribute(attr.name)!==attr.value)before.setAttribute(attr.name,attr.value);
    if(before.childNodes.length!==after.childNodes.length){before.replaceChildren(...[...after.childNodes].map(el=>el.cloneNode(true)));return;}
    [...before.childNodes].forEach((child,index)=>patch(child,after.childNodes[index]));
  }
  const modeLabel=()=>mode==='lenz'?'تجربة توضح قاعدة لنز':'تجربة فاراداي';
  function build() {
    const optionsHTML=MODES.map(([id,label])=>'<option value="'+id+'"'+(id===mode?' selected':'')+'>'+label+'</option>').join('');
    const sliders=CONTROLS.map(([key,label,unit,min,max,step])=>'<label class="c3-faraday-field" for="c3-'+key+'"><span>'+label+'</span><output id="c3-output-'+key+'"></output><input id="c3-'+key+'" data-key="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+values[key]+'"></label>').join('');
    container.innerHTML=style+'<section class="c3-faraday" dir="rtl">' +
      '<div class="c3-faraday-toolbar"><label for="c3-mode">تجربة الفصل<select id="c3-mode">'+optionsHTML+'</select></label>' +
      '<div class="c3-faraday-actions"><button type="button" class="primary" data-action="move" aria-pressed="false">حرك المغناطيس</button><button type="button" data-action="home">أعده إلى البداية</button><button type="button" data-action="reset">إعادة ضبط التجربة</button></div></div>' +
      '<p class="c3-faraday-note">استكشف باليد: حرك المغناطيس وراقب اتجاه الإبرة والملف؛ توقف بيدك لترى اختفاء الحث. لتسجيل قيم عددية، اضبط القياس أدناه ثم نفّذ شوط القياس.</p><h3 class="fx-measure-title">إعداد القياس المضبوط</h3><div class="c3-faraday-controls">'+sliders+
      '<label class="c3-faraday-field" for="c3-pole"><span>القطب المواجه للملف</span><select id="c3-pole" data-key="pole"><option value="N">شمالي N</option><option value="S">جنوبي S</option></select></label>' +
      '<label class="c3-faraday-field" for="c3-motion"><span>اتجاه الحركة</span><select id="c3-motion" data-key="motion"><option value="1">إدخال إلى الملف</option><option value="-1">إخراج من الملف</option></select></label>' +
      '<label class="c3-faraday-field" for="c3-circuit"><span>حالة الدائرة</span><select id="c3-circuit" data-key="circuit"><option value="closed">مغلقة — يمر تيار</option><option value="open">مفتوحة — لا يمر تيار</option></select></label></div>' +
      '<section class="fx-lab-console"><div class="fx-live-bar" data-faraday-live></div><div class="fx-view-actions"><button type="button" data-action="zoom">كبّر التفاصيل</button><button type="button" data-action="measure-event">نفّذ القياس المضبوط</button><button type="button" data-action="stop-event">أوقف التغير</button></div><div class="fx-detail-nav" hidden><button type="button" data-action="focus-coil">الملف</button><button type="button" data-action="focus-meter">العداد</button><button type="button" data-action="focus-magnet">المغناطيس</button></div><div class="c3-faraday-visual" tabindex="0" role="region" aria-label="منضدة فاراداي تجمع المغناطيس والملف والجلفانومتر"></div><p class="fx-drag-instruction">حرك المغناطيس وراقب الاتجاه. استكشاف اليد نوعي ولا يسجّل أعدادًا؛ الإفلات يبقي المغناطيس في موضعه. بالكيبورد: السهمان لتحريكه، وEnter لشوط قياس. الأزرق مجال المغناطيس، والبرتقالي مجال الملف المستحث. خطوط المجال تبين الاتجاه ولا تسافر مع التيار.</p></section><div class="c3-faraday-readings" data-readings aria-live="polite"></div><p class="c3-faraday-note" data-note></p>' +
      '<div class="table-toolbar"><div><h3>دفتر قياسات التجربة</h3><p class="quiet">يسجل كل حدث مكتمل متوسط القراءة؛ الحدث الموقوف لا يضاف.</p></div><button type="button" data-action="clear">امسح القياسات</button></div>' +
      '<div class="c3-faraday-table-wrap"><table><caption>قراءات الحث عند تغير الفيض خلال الحركة</caption><thead><tr><th>م</th><th>القطب</th><th>الحركة</th><th>N</th><th>ΔΦₘ (mWb/لفة)</th><th>Δt (s)</th><th>emf (V)</th><th>I (A)</th></tr></thead><tbody data-records></tbody></table></div>' +
      '<p class="quiet">الرموز والوحدات تتبع الكتاب. الفيض لكل لفة قراءة مدخلة للمقارنة؛ لا يحسب النموذج مجال مغناطيس حقيقي من موضعه. مؤشر الجلفانومتر خطي داخل مداه المختار ويتوقف عند نهايتي التدريج.</p></section>';
    const root=container.querySelector('.c3-faraday'),lab=root.querySelector('.fx-lab-console'),toolbar=root.querySelector('.c3-faraday-toolbar');
    root.insertBefore(lab,toolbar.nextSibling);
    const settings=document.createElement('details');settings.className='fx-settings';settings.innerHTML='<summary>إعداد القياس: اللفات والفيض والزمن والمقاومة</summary>';
    settings.append(root.querySelector('.fx-measure-title'),root.querySelector('.c3-faraday-controls'));lab.after(settings);
    const stage=lab.querySelector('.c3-faraday-visual');stage.after(lab.querySelector('[data-faraday-live]'));
    lab.insertAdjacentHTML('beforeend','<details class="fx-analysis-details"><summary>تفسير الفيض واتجاه التيار والوجه المستحث</summary><div data-faraday-analysis></div></details>');
    lab.querySelector('.fx-view-actions').insertAdjacentHTML('beforeend','<button type="button" data-action="reverse-pole">اعكس قطب المغناطيس</button><button type="button" data-action="reverse-motion">اعكس اتجاه الحركة</button>');
    update();
  }
  function renderRecords() {
    const body=container.querySelector('[data-records]');if(!body)return;
    body.innerHTML=records.map((r,index)=>'<tr><th scope="row">'+(index+1)+'</th><td>'+r.pole+'</td><td>'+(r.motion===1?'إدخال':'إخراج')+'</td><td>'+format(r.turns,0)+'</td><td>'+format(r.deltaFluxWb*1000)+'</td><td>'+format(r.duration)+'</td><td>'+format(r.emf)+'</td><td>'+format(r.current)+'</td></tr>').join('')||'<tr><td colspan="8">لم تسجل حركة مكتملة بعد.</td></tr>';
  }
  function update() {
    const root=container.querySelector('.c3-faraday');if(!root)return;
    const live=playing||handMoving,active=playing&&trial?trial:handMoving?directionEvent():{deltaFluxWb:0,emf:0,current:0,duration:0};
    // Hand exploration uses the calculated direction only. Numeric means belong to the measured event.
    const displayedCurrent=qualitative&&active.current?Math.sign(active.current)*values.fullScale*.00065:active.current;
    const deflection=physics.galvanometerDeflection(displayedCurrent,values.fullScale*1e-3);
    const face=active.current!==0?physics.lenzFace(values.pole,values.motion):{pole:null};
    const noFaceLabel=!live?'لا قطب مستحث أثناء السكون':values.circuit==='open'?'لا قطب مستحث — الدائرة مفتوحة':'لا قطب مستحث — تغير الفيض صفر';
    const compact=matchMedia('(max-width:600px)').matches;
    root.querySelector('.c3-faraday-visual').classList.toggle('fx-zoomed',zoomed);
    const next=drawFaradayApparatus({compact,position,pole:values.pole,motion:values.motion,closed:values.circuit==='closed',playing:live,dragging:!!drag,active,deflection,fullScale:values.fullScale,face:face.pole,zoomed,qualitative});
    const stage=root.querySelector('.c3-faraday-visual'),template=document.createElement('template');template.innerHTML=next;
    if(stage.firstElementChild&&lastCompact===compact)patch(stage.firstElementChild,template.content.firstElementChild);else stage.replaceChildren(template.content);lastCompact=compact;
    root.querySelector('[data-faraday-analysis]').innerHTML=drawFaradayAnalysis({compact,active,face:face.pole,pole:values.pole,motion:values.motion,closed:values.circuit==='closed',playing:live});
    const liveCurrent=Math.abs(active.current)>=1?format(active.current)+' A':format(active.current*1000)+' mA';
    root.querySelector('[data-faraday-live]').innerHTML='<div><span>'+(qualitative?'emf أثناء استكشاف اليد':'القوة الدافعة المتوسطة')+'</span><strong dir="'+(qualitative?'rtl':'ltr')+'">'+(qualitative?(active.emf?'موجودة · نوعي':'لا حث'):format(active.emf)+' V')+'</strong></div><div><span>تيار الدائرة</span><strong dir="'+(qualitative?'rtl':'ltr')+'">'+(qualitative?(active.current>0?'عكس الساعة':active.current<0?'مع الساعة':'لا تيار'):liveCurrent)+'</strong></div><div class="fx-face-live"><span>الوجه من جهة المغناطيس</span><strong>'+(face.pole||'لا قطب مستحث')+'</strong></div>';
    root.querySelector('[data-action="zoom"]').textContent=zoomed?'المشهد كامل':'كبّر التفاصيل';
    root.querySelector('.fx-detail-nav').hidden=!zoomed;
    const selectMode=root.querySelector('#c3-mode');if(selectMode)selectMode.value=mode;
    for(const [key,label,unit] of CONTROLS){const input=root.querySelector('#c3-'+key),output=root.querySelector('#c3-output-'+key);if(input)input.value=String(values[key]);if(output)output.textContent=format(values[key])+' '+unit;}
    for(const key of ['pole','motion','circuit']){const input=root.querySelector('#c3-'+key);if(input)input.value=String(values[key]);}
    const data=[
      ['تغير الفيض في اللفة ΔΦₘ',qualitative?(active.deltaFluxWb?'يتغير · نوعي':'لا تغير'):format(active.deltaFluxWb*1000),qualitative?'':'mWb'],
      ['القوة الدافعة المتوسطة emf',qualitative?(active.emf?'موجودة · نوعي':'لا حث'):format(active.emf),qualitative?'':'V'],
      ['التيار المستحث',qualitative?(active.current?'اتجاه نوعي':values.circuit==='open'?'لا تيار — الدائرة مفتوحة':'لا تيار'):values.circuit==='open'?'0 — الدائرة مفتوحة':format(active.current),qualitative?'':'A'],
      ['اتجاه التيار من جهة المغناطيس',!active.current?'لا تيار':active.current>0?'عكس عقارب الساعة':'مع عقارب الساعة',''],
      ['انحراف الجلفانومتر',qualitative?(active.current>0?'يمين الصفر':active.current<0?'يسار الصفر':'عند الصفر'):format(deflection.angleDeg),qualitative?'':'°'],
    ];
    const readings=root.querySelector('[data-readings]');
    if(readings){readings.setAttribute('aria-live',playing?'off':'polite');readings.innerHTML=data.map(([label,value,unit])=>reading(label,value,unit)).join('')+'<div class="c3-faraday-reading"><span>الوجه القريب المستحث</span><strong data-face-label>'+(face.pole||noFaceLabel)+'</strong></div><div class="c3-faraday-reading"><span>مدى المؤشر</span><strong>'+(deflection.overRange?'تجاوز المدى':'داخل التدريج')+'</strong></div>';}
    const note=root.querySelector('[data-note]');
    if(note){
      const fluxText=values.pole==='N'?'فيض القطب الشمالي يخترق الملف في اتجاه بعيد عن جهة المغناطيس.':'فيض القطب الجنوبي يخترق الملف نحو جهة المغناطيس.';
      note.textContent=modeLabel()+': الإشارة الموجبة للفيض نحو المشاهد من جهة المغناطيس، والتيار الموجب عكس عقارب الساعة من الجهة نفسها. '+(live?fluxText+' '+(qualitative?'أنت تستكشف الاتجاه بيدك؛ انحراف الإبرة نوعي، ولا نقيس تغير الفيض أو زمن حركة يدك. ':'يعرض الشوط متوسط القياس المضبوط؛ الحركة أبطأ للملاحظة ولا تعيّن Δt من زمن العرض. ')+(active.emf===0?'تغير الفيض المختار صفر، فلا جهد أو تيار أو قطب مستحث.':values.circuit==='open'?'توجد emf مع فتح الدائرة لكن لا يمر تيار؛ لذلك لا يتكون قطب مستحث للملف.':'الدائرة مغلقة فيمر التيار ويتحرك المؤشر، وتبين قاعدة لنز وجه الملف ومقاومته لتغير الفيض.'):'عند سكون المغناطيس لا يتغير الفيض، فتكون emf والتيار صفرًا ويعود المؤشر للصفر. '+(deflection.overRange?'التيار أكبر من مدى الجلفانومتر؛ وسّع مداه أو زد المقاومة.':'اختر القطب والاتجاه، وغيّر N أو |ΔΦₘ| أو Δt، ثم قارن القياسات.'));
    }
    const moveButton=root.querySelector('[data-action="move"]');
    if(moveButton){moveButton.disabled=playing?false:(values.motion===1?position>=1:position<=0);moveButton.textContent=playing?'أوقف الحركة':'نفّذ شوط القياس';moveButton.setAttribute('aria-pressed',String(playing));}
    if(stage)stage.setAttribute('aria-label','منضدة '+modeLabel()+': المغناطيس '+(live?'يتحرك':'ساكن')+'، والقطب المواجه '+values.pole);
    renderRecords();
  }
  function complete() {
    if(trial){records.unshift({...trial});if(records.length>12)records.pop();}
    stop();update();
  }
  function renderMotion() {
    const compact=matchMedia('(max-width:600px)').matches;
    const x=(compact?22:70)+(compact?143:232)*position,y=(compact?158:194)-23;
    container.querySelector('[data-magnet]')?.setAttribute('transform',`translate(${x} ${y})`);
    container.querySelector('[data-motion-arrow]')?.setAttribute('d',`M${x+36+(values.motion<0?60:0)} ${y-20}h${values.motion*56}`);
    container.querySelector('[data-faraday-field]').innerHTML=drawFaradayField({compact,position,pole:values.pole});
    if(trial)container.querySelector('[data-faraday-opposition]')?.setAttribute('transform',`translate(${(compact?143:232)*(position-trial.startPosition)} 0)`);
  }
  function focusPart(part) {
    const stage=container.querySelector('.c3-faraday-visual'),svg=stage.querySelector('svg'),compact=svg.classList.contains('fx-compact');
    if(part==='magnet') {
      const magnet=stage.querySelector('[data-magnet]').getBoundingClientRect(),viewport=stage.getBoundingClientRect();
      stage.scrollLeft+=magnet.left+magnet.width/2-(viewport.left+stage.clientLeft+stage.clientWidth/2);
      return;
    }
    const coordinate=part==='coil'?(compact?315:450):part==='meter'?(compact?210:672):(compact?92:140);
    stage.scrollLeft=Math.max(0,coordinate/svg.viewBox.baseVal.width*svg.getBoundingClientRect().width-stage.clientWidth/2);
  }
  function tick(time) {
    if(!playing||!container.isConnected){stop();update();return;}
    if(!lastFrame){lastFrame=time;frame=requestAnimationFrame(tick);return;}
    elapsed+=Math.max(0,(time-lastFrame)/1000);lastFrame=time;
    const fraction=Math.min(elapsed/trial.visualDuration,1);
    position=trial.startPosition+(trial.targetPosition-trial.startPosition)*fraction;
    renderMotion();if(fraction>=1){position=trial.targetPosition;complete();return;}
    frame=requestAnimationFrame(tick);
  }
  function begin() {
    const target=values.motion===1?1:0,span=Math.abs(target-position);if(span===0)return;
    qualitative=false;const {deltaFluxWb,duration,emf,current}=measuredEvent();
    trial={startPosition:position,targetPosition:target,duration,visualDuration:Math.max(2,duration),deltaFluxWb,emf,current,pole:values.pole,motion:values.motion,turns:values.turns};
    if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){position=target;complete();return;}
    playing=true;elapsed=0;lastFrame=0;update();frame=requestAnimationFrame(tick);
  }
  container.addEventListener('input',event=>{
    const key=event.target.dataset?.key;if(!key||event.target.type!=='range')return;
    if(playing)stop();values[key]=Number(event.target.value);update();
  },{signal});
  container.addEventListener('change',event=>{
    if(event.target.id==='c3-mode'){
      const next=event.target.value;
      if(LESSONS[next]){location.hash='#lesson-chapter-3-'+LESSONS[next];return;}
      if(next==='faraday'||next==='lenz'){stop();mode=next;position=0;values={...DEFAULTS};update();}
    }else if(event.target.dataset?.key){
      if(playing)stop();const key=event.target.dataset.key;values[key]=(key==='motion'||event.target.type==='range')?Number(event.target.value):event.target.value;update();
    }
  },{signal});
  container.addEventListener('click',event=>{
    const button=event.target.closest('button[data-action]');if(!button)return;
    if(button.dataset.action==='move'){if(playing){stop();update();}else begin();}
    else if(button.dataset.action==='reverse-pole'){stop();values.pole=values.pole==='N'?'S':'N';update();}
    else if(button.dataset.action==='reverse-motion'){stop();values.motion*=-1;position=values.motion===1?0:1;update();}
    else if(button.dataset.action==='home'){stop();position=0;update();}
    else if(button.dataset.action==='reset'){stop();position=0;values={...DEFAULTS};records=[];qualitative=false;update();}
    else if(button.dataset.action==='clear'){records=[];update();}
    else if(button.dataset.action==='zoom'){zoomed=!zoomed;update();if(zoomed)focusPart('coil');else container.querySelector('.c3-faraday-visual').scrollLeft=0;}
    else if(button.dataset.action.startsWith('focus-'))focusPart(button.dataset.action.slice(6));
    else if(button.dataset.action==='measure-event'){stop();position=values.motion===1?0:1;begin();}
    else if(button.dataset.action==='stop-event'){stop();update();}
  },{signal});
  const startDrag=event=>{
    if(!event.isPrimary||event.button!==0||!event.target.closest('[data-faraday-grip]'))return;
    event.preventDefault();stop();qualitative=true;drag={pointerId:event.pointerId,startX:event.clientX,original:position};container.setPointerCapture(event.pointerId);event.target.closest('[data-faraday-grip]').focus({preventScroll:true});update();
  };
  container.addEventListener('pointerdown',startDrag,{signal});
  container.addEventListener('pointermove',event=>{
    if(!drag||drag.pointerId!==event.pointerId)return;
    const svg=container.querySelector('.fx-apparatus'),scale=svg.getBoundingClientRect().width/svg.viewBox.baseVal.width;
    const next=Math.max(0,Math.min(1,drag.original+(event.clientX-drag.startX)/(scale*150))),change=next-position;
    if(Math.abs(change)<.0001)return;
    values.motion=change>0?1:-1;position=next;handMoving=true;clearTimeout(handTimer);handTimer=setTimeout(()=>{handMoving=false;update();},150);update();
  },{signal});
  container.addEventListener('pointerup',event=>{
    if(!drag||drag.pointerId!==event.pointerId)return;
    drag=null;handMoving=false;clearTimeout(handTimer);if(container.hasPointerCapture(event.pointerId))container.releasePointerCapture(event.pointerId);update();
  },{signal});
  container.addEventListener('pointercancel',()=>{drag=null;handMoving=false;clearTimeout(handTimer);update();},{signal});
  container.addEventListener('touchstart',event=>{if(event.target.closest('[data-faraday-grip]'))event.preventDefault();},{signal,passive:false});
  container.addEventListener('click',event=>{if(event.target.closest('[data-faraday-switch]')){stop();values.circuit=values.circuit==='closed'?'open':'closed';update();}},{signal});
  container.addEventListener('keydown',event=>{
    const control=event.target.closest('[data-faraday-switch]');if(control&&['Enter',' '].includes(event.key)){event.preventDefault();control.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}
    if(!event.target.matches('[data-faraday-grip]')||!['ArrowRight','ArrowLeft','Enter',' '].includes(event.key))return;
    event.preventDefault();if(['Enter',' '].includes(event.key)){stop();position=values.motion===1?0:1;begin();return;}
    stop();qualitative=true;values.motion=event.key==='ArrowRight'?1:-1;const next=Math.max(0,Math.min(1,position+values.motion*.06));handMoving=next!==position;position=next;handTimer=setTimeout(()=>{handMoving=false;update();},180);update();
  },{signal});
  window.addEventListener('resize',()=>update(),{signal});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{
    if(event.matches&&playing&&trial){position=trial.targetPosition;complete();}
  },{signal});
  build();
  return()=>{stop();controller.abort();};
}
