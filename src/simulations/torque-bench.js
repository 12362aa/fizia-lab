import { torqueBenchReading } from '../physics/torque-bench.js';
import { bindLabMotion, circuitRange, circuitToolbar, renderRangeReadings } from './circuit-controls.js';
import { drawTorqueApparatus, drawTorqueGraph, drawTorquePlan } from './torque-drawing.js';

const formatter = new Intl.NumberFormat('en', { maximumFractionDigits: 4, useGrouping: false });
const num = value => formatter.format(value === 0 ? 0 : value).replaceAll('\u061c','');
const q = (value,unit) => `<bdi dir="ltr">${num(value)} ${unit}</bdi>`;
const defaults = { currentA:10,fieldT:.25,turns:500,areaM2:.2,angleDeg:30 };
const controls = [
  ['currentA','التيار واتجاهه <bdi>I</bdi>','A',-10,10,.1],
  ['fieldT','كثافة الفيض واتجاهه <bdi>B</bdi>','T',-1,1,.01],
  ['turns','عدد اللفات <bdi>N</bdi>','لفة',1,500,1],
  ['areaM2','مساحة وجه الملف <bdi>A</bdi>','m²',.01,.5,.01],
  ['angleDeg','وضع عمود الملف من يمين المنضدة','°',0,180,1],
];

export function mountTorqueBench(container,modes) {
  const controller=new AbortController(),{signal}=controller;
  const state={ connected:true,showGuides:true,view:'apparatus',angle:30,zoomed:false };
  let snapshot,reading,frame=0,drag=null,samples=[],held=null;
  container.innerHTML=`<div class="circuit-lab torque-lab">
    ${circuitToolbar(modes,'torque','اختيار تجربة الفصل الثاني')}
    <p class="circuit-intro">لفّ الملف بين القطبين، ثم اعكس التيار أو المجال. ستبقى القوتان متساويتين، لكن البعد بين خطَّي عملهما هو الذي يغيّر العزم.</p>
    <div class="torque-bench-head"><div><span class="torque-eyebrow">منضدة عزم الازدواج</span><h3>قوتان تصنعان دورانًا</h3></div>
      <div class="torque-live-readout"><span>العزم الحالي</span><strong data-torque-quick></strong></div></div>
    <div class="circuit-console torque-console">
      <div class="circuit-view-options" role="group" aria-label="زاوية مشاهدة تجربة العزم">
        <button type="button" class="small-button" data-torque-view="apparatus" aria-pressed="true">الجهاز من الجانب المائل</button>
        <button type="button" class="small-button" data-torque-view="plan" aria-pressed="false">من أعلى محور الدوران</button>
        <button type="button" class="small-button" data-torque-action="centre">قرّب الملف</button>
      </div>
      <div class="torque-scene-scroll" dir="ltr" tabindex="0" aria-label="منضدة العزم؛ حرّك أفقيًا لرؤية المصدر والقطبين"><div class="torque-apparatus" dir="ltr"></div></div>
      <div class="torque-plan" dir="ltr" hidden></div>
      <p class="torque-stage-caption" data-torque-caption></p>
      <div class="circuit-view-options torque-operations">
        <button type="button" class="small-button" data-torque-action="power" aria-pressed="true">التيار موصّل</button>
        <button type="button" class="small-button" data-torque-action="reverse-current">اعكس التيار</button>
        <button type="button" class="small-button" data-torque-action="reverse-field">اعكس المجال</button>
        <label><input type="checkbox" data-torque-guides checked> أظهر خطَّي عمل القوتين</label>
      </div>
    </div>
    <div class="torque-position-control">
      <div class="torque-handwheel" dir="ltr" role="slider" tabindex="0" aria-label="مقبض تدوير الملف" aria-valuemin="0" aria-valuemax="180" aria-valuenow="30">
        <svg viewBox="0 0 260 164" aria-hidden="true"><path d="M23 140A107 107 0 0 1 237 140" class="tq-dial-rim"/>
          ${[0,30,60,90,120,150,180].map(angle=>{const t=angle*Math.PI/180,x=130+107*Math.cos(t),y=140-107*Math.sin(t);return `<path d="M${x} ${y}l${-8*Math.cos(t)} ${8*Math.sin(t)}" class="tq-dial-tick"/><text x="${130+89*Math.cos(t)}" y="${144-89*Math.sin(t)}" text-anchor="middle" class="tq-dial-label">${angle}</text>`;}).join('')}
          <g data-torque-dial-hand><path d="M130 140H237" class="tq-dial-pointer"/><circle cx="237" cy="140" r="11" class="tq-dial-grip"/></g><circle cx="130" cy="140" r="12" class="tq-dial-hub"/></svg>
      </div>
      <div class="torque-position-copy"><h4>أدر الملف بيدك</h4><p>اسحب المقبض أو استخدم مفاتيح الأسهم. هذا ضبط وضع الملف؛ اقرأ زاوية <bdi>θ</bdi> الفعلية بعد عكس التيار أو المجال.</p>
        <div class="torque-angle-presets" role="group" aria-label="أوضاع مقارنة الملف">
          ${[[0,'0° · وضع البداية'],[30,'30° · وضع مائل'],[90,'90° · أكبر عزم'],[180,'180° · نصف لفة']].map(([a,l])=>`<button type="button" class="small-button" data-torque-angle="${a}">${l}</button>`).join('')}
        </div>
        <button type="button" class="primary-button torque-release" data-torque-action="release">اعرض اتجاه الدوران نحو الاتزان</button>
        <p class="torque-release-status" role="status"></p>
      </div>
    </div>
    <div class="circuit-controls">${controls.map(([key,label,unit,min,max,step])=>circuitRange('torque-'+key,label,unit,min,max,step,defaults[key])).join('')}</div>
    <div class="circuit-readings" data-torque-readings></div>
    <div class="torque-explain-grid">
      <section class="torque-derivation"><h3>من القوتين إلى العزم</h3><div data-torque-derivation></div></section>
      <section class="torque-angle-card"><h3>زاويتان لنفس الوضع</h3><div data-torque-angles></div><p>الزاوية في قانون العزم بين <strong>العمود على مستوى الملف</strong> والمجال. عندما يوازي المستوىُ المجالَ يكون العزم أعظم ما يمكن.</p></section>
    </div>
    <p class="circuit-insight" data-torque-insight></p>
    <section class="torque-notebook" aria-labelledby="torque-notebook-title"><h3 id="torque-notebook-title">دفتر تجربة العزم</h3><p>ثبّت التيار والمجال والمساحة واللفات، ثم سجّل أوضاعًا مختلفة. قارن ثبات القوتين وتغيّر ذراع الازدواج.</p>
      <div class="cell-actions"><button type="button" class="primary-button" data-torque-action="record">سجّل القراءة</button><button type="button" class="small-button" data-torque-action="hold">ثبّت للمقارنة</button><button type="button" class="small-button" data-torque-action="clear">امسح القراءات</button></div>
      <p class="torque-record-status" role="status"></p><p data-torque-comparison></p>
      <div class="torque-chart" dir="ltr"></div><p class="torque-chart-key">● القراءة الحالية · ○ القراءات المسجلة للإعداد نفسه</p>
      <div class="torque-table-scroll"><table class="circuit-table"><caption>القراءات عند ثبات إعداد الملف</caption><thead><tr><th scope="col"><bdi>θ (°)</bdi></th><th scope="col"><bdi>F (N)</bdi></th><th scope="col"><bdi>d (m)</bdi></th><th scope="col"><bdi>τ (N·m)</bdi></th><th scope="col">اتجاه العزم من أعلى</th></tr></thead><tbody></tbody></table></div>
    </section>
    <p class="lab-footnote">ملف مربع في مجال منتظم. اللفات وأحجام الجهاز وأطوال الأسهم تمثيلية؛ أطوال ضلع الملف وذراع الازدواج في القراءات محسوبة من المساحة. عرض الدوران إرشادي من وضع إلى وضع، ولا يقيس زمن الحركة. المرجع: ص ٣٦–٣٨، ومثال ص ٥٢.</p>
  </div>`;
  const lab=container.firstElementChild,find=s=>lab.querySelector(s);
  const fields=Object.fromEntries(controls.map(([key])=>[key,find('#torque-'+key)]));
  const resetMotion=bindLabMotion(lab,signal),dial=find('.torque-handwheel'),scroll=find('.torque-scene-scroll');
  const direction=r=>r.signedTorqueNm<0?'مع عقارب الساعة':r.signedTorqueNm>0?'عكس عقارب الساعة':'لا عزم دوران';
  const status=find('.torque-record-status'),releaseStatus=find('.torque-release-status');
  const setupKey=()=>[reading.currentA,snapshot.fieldT,snapshot.areaM2,snapshot.turns].join('/');
  function stopRelease(){cancelAnimationFrame(frame);frame=0;find('[data-torque-action="release"]').textContent='اعرض اتجاه الدوران نحو الاتزان';}
  function centre(){scroll.scrollLeft=Math.max(0,(scroll.scrollWidth-scroll.clientWidth)/2);}
  function notebook(){
    const rows=samples.filter(s=>s.setup===setupKey());
    find('.torque-chart').innerHTML=drawTorqueGraph(snapshot,reading,rows);
    find('tbody').innerHTML=rows.length?rows.map(r=>`<tr><td dir="ltr">${num(r.thetaDeg)}</td><td dir="ltr">${num(r.forceN)}</td><td dir="ltr">${num(r.leverM)}</td><td dir="ltr">${num(r.torqueNm)}</td><td>${direction(r)}</td></tr>`).join(''):'<tr><td colspan="5">سجّل أول قراءة، ثم غيّر وضع الملف.</td></tr>';
    find('[data-torque-comparison]').innerHTML=held?`القراءة المثبتة: ${q(held.torqueNm,'N·m')} عند ${q(held.thetaDeg,'°')}، والحالية ${q(reading.torqueNm,'N·m')}.${held.setup!==setupKey()?' غيّرت أحد العوامل الأخرى أيضًا؛ المقارنة ليست للزاوية وحدها.':` القوتان في الحالتين ${q(reading.forceN,'N')} لكل منهما؛ الذي تغيّر هو ذراع الازدواج.`}`:'ثبّت قراءة لتقارن أثر وضع آخر مباشرة.';
  }
  function update(){
    snapshot={...Object.fromEntries(Object.entries(fields).map(([key,input])=>[key,input.valueAsNumber])),connected:state.connected};
    reading=torqueBenchReading(snapshot);state.angle=snapshot.angleDeg;
    find('.torque-apparatus').innerHTML=drawTorqueApparatus(snapshot,reading,state.showGuides);
    find('.torque-plan').innerHTML=drawTorquePlan(snapshot,reading,state.showGuides);
    scroll.hidden=state.view!=='apparatus';find('.torque-plan').hidden=state.view!=='plan';
    for(const button of lab.querySelectorAll('[data-torque-view]'))button.setAttribute('aria-pressed',String(button.dataset.torqueView===state.view));
    find('[data-torque-action="centre"]').hidden=state.view!=='apparatus';find('[data-torque-action="centre"]').textContent=state.zoomed?'المشهد كامل':'قرّب الملف';scroll.classList.toggle('torque-zoomed',state.zoomed);
    find('[data-torque-caption]').textContent=state.view==='apparatus'?'الملف على محور رأسي بين قطبين؛ التيار يمر في ضلعين متعاكسين، فتؤثر عليهما قوتان متساويتان متعاكستان. اختر «قرّب الملف» لرؤية تفاصيله.':'النظر من أعلى: الخط النحاسي يمثل مستوى الملف، والسهم الأخضر عموده. المسافة الأفقية بين خطَّي عمل القوتين هي ذراع الازدواج.';
    find('[data-torque-dial-hand]').setAttribute('transform',`rotate(${-snapshot.angleDeg} 130 140)`);
    dial.setAttribute('aria-valuenow',snapshot.angleDeg);dial.setAttribute('aria-valuetext',`وضع عمود الملف ${snapshot.angleDeg} درجة من اليمين`);
    const power=find('[data-torque-action="power"]');power.setAttribute('aria-pressed',String(state.connected));power.textContent=state.connected?'التيار موصّل':'التيار مفصول';
    renderRangeReadings(lab,num);find('[data-torque-quick]').innerHTML=q(reading.torqueNm,'N·m');
    find('[data-torque-readings]').innerHTML=[['عزم الازدواج',q(reading.torqueNm,'N·m')],['اتجاه العزم من أعلى',direction(reading)],['مقدار كل قوة',q(reading.forceN,'N')],['ذراع الازدواج d',q(reading.leverM,'m')],['طول ضلع الملف',q(reading.sideM,'m')],['عزم ثنائي القطب <bdi>|m<sub>d</sub>|</bdi>',q(reading.momentAm2,'A·m²')]].map(([label,value])=>`<div><span>${label}</span><strong>${value}</strong></div>`).join('');
    find('[data-torque-derivation]').innerHTML=`<ol><li>قوة المجال على كل ضلع كامل اللفات: <bdi dir="ltr">F = B I ℓ N</bdi> → ${q(reading.forceN,'N')}.</li><li>المسافة العمودية بين خطَّي العمل: <bdi dir="ltr">d = ℓ sin θ</bdi> → ${q(reading.leverM,'m')}.</li><li>عزم الازدواج يساوي <strong>إحدى القوتين × ذراع الازدواج</strong>: <bdi dir="ltr">τ = F d = B I A N sin θ</bdi> → ${q(reading.torqueNm,'N·m')}.</li></ol>`;
    find('[data-torque-angles]').innerHTML=reading.thetaDeg===null?'<p>الزاوية بين المتجهين غير معرّفة عند انعدام التيار أو المجال.</p>':`<div><span>بين العمود والمجال <bdi>θ</bdi></span><strong>${q(reading.thetaDeg,'°')}</strong></div><div><span>الزاوية الحادة بين المستوى والمجال</span><strong>${q(reading.planeAngleDeg,'°')}</strong></div>`;
    find('[data-torque-insight]').textContent=reading.forceN===0?'عند فصل التيار أو انعدام المجال تنعدم القوتان والعزم. يبقى وضع الملف كما ضبطته.':reading.leverM===0?'القوتان موجودتان، لكن خطَّي عملهما منطبقان: ذراع الازدواج صفر، والعزم صفر. لا تجمع مقدار القوتين لتكوين عزم.':snapshot.angleDeg===90?'المستوى يوازي المجال والعمود يتعامد معه؛ ذراع الازدواج يساوي طول ضلع الملف، والعزم أعظم ما يمكن.':'تغيّر وضع الملف يغيّر البعد بين خطَّي العمل. مقدار كل قوة ثابت مع الوضع عند ثبات التيار والمجال وأبعاد الملف؛ هذا البعد هو الذي يغيّر العزم.';
    notebook();
  }
  function setAngle(angle){fields.angleDeg.value=Math.round(Math.min(180,Math.max(0,angle)));status.textContent='';update();}
  function release(){
    if(frame){stopRelease();releaseStatus.textContent='توقف عرض الدوران عند الوضع الحالي.';return;}
    if(reading.signedTorqueNm===0){releaseStatus.textContent='العزم في هذا الوضع صفر؛ غيّر الوضع قليلًا لتشاهد اتجاه الدوران.';return;}
    const from=snapshot.angleDeg,target=reading.signedTorqueNm<0?0:180;
    if(lab.classList.contains('circuit-paused')){setAngle(target);releaseStatus.textContent='وصل العمود إلى وضع الاتزان في اتجاه المجال. يمكنك المقارنة بين الوضعين دون حركة.';return;}
    const start=performance.now();find('[data-torque-action="release"]').textContent='أوقف عرض الدوران';
    releaseStatus.textContent='راقب اقتراب عمود الملف من اتجاه المجال؛ هذه حركة إرشادية بين الوضعين.';
    function step(now){if(lab.classList.contains('circuit-paused')){stopRelease();releaseStatus.textContent='توقف عرض الدوران عند الوضع الحالي.';return;}const t=Math.min(1,(now-start)/1900),e=1-(1-t)**2;setAngle(from+(target-from)*e);if(t<1)frame=requestAnimationFrame(step);else{frame=0;stopRelease();releaseStatus.textContent='عند الاتزان يصير عمود الملف في اتجاه المجال ويختفي ذراع الازدواج.';}}
    frame=requestAnimationFrame(step);
  }
  lab.addEventListener('input',event=>{
    if(event.target.matches('input[type="range"]')){stopRelease();releaseStatus.textContent='';status.textContent='';update();}
    if(event.target.matches('[data-torque-guides]')){state.showGuides=event.target.checked;update();}
  },{signal});
  lab.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.dataset.torqueAngle!==undefined){stopRelease();setAngle(Number(button.dataset.torqueAngle));return;}
    if(button.dataset.torqueView){state.view=button.dataset.torqueView;update();if(state.view==='apparatus')centre();return;}
    const action=button.dataset.torqueAction;
    if(action==='release'){release();return;}
    if(action==='centre'){state.zoomed=!state.zoomed;update();centre();return;}
    if(action==='power'){stopRelease();state.connected=!state.connected;update();}
    if(action==='reverse-current'||action==='reverse-field'){stopRelease();const key=action==='reverse-current'?'currentA':'fieldT';fields[key].value=-fields[key].valueAsNumber;update();}
    if(action==='record'||action==='hold'){
      if(reading.thetaDeg===null){status.textContent='وصّل التيار واختر مجالًا غير صفري لتسجيل زاوية معرّفة.';return;}
      const record={...reading,setup:setupKey()};
      if(action==='hold'){held=record;status.textContent='ثُبّتت القراءة للمقارنة.';}
      else if(samples.some(s=>s.setup===record.setup&&s.thetaDeg===record.thetaDeg)){status.textContent='هذه الزاوية مسجّلة للإعداد نفسه بالفعل.';return;}
      else{samples.push(record);status.textContent='سُجّلت القراءة مع القوة وذراع الازدواج.';}
      notebook();
    }
    if(action==='clear'){samples=[];held=null;status.textContent='مُسحت القراءات والمقارنة.';notebook();}
    if(button.dataset.boardAction==='reset'){stopRelease();for(const[key,input]of Object.entries(fields))input.value=defaults[key];state.connected=true;state.showGuides=true;state.view='apparatus';state.zoomed=false;find('[data-torque-guides]').checked=true;samples=[];held=null;status.textContent='';releaseStatus.textContent='';resetMotion();update();centre();}
    if(button.dataset.boardAction==='pause'&&lab.classList.contains('circuit-paused'))stopRelease();
  },{signal});
  const move=event=>{const svg=dial.querySelector('svg'),m=svg.getScreenCTM();if(!m)return;const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(m.inverse());setAngle(Math.atan2(Math.max(0,140-p.y),p.x-130)*180/Math.PI);};
  dial.addEventListener('pointerdown',event=>{if(!event.isPrimary||event.button!==0)return;stopRelease();dial.setPointerCapture(event.pointerId);drag=event.pointerId;move(event);},{signal});
  dial.addEventListener('pointermove',event=>{if(event.pointerId===drag)move(event);},{signal});
  dial.addEventListener('lostpointercapture',()=>{drag=null;},{signal});
  dial.addEventListener('keydown',event=>{const keys={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10};if(Object.hasOwn(keys,event.key)){event.preventDefault();stopRelease();setAngle(state.angle+keys[event.key]);}else if(event.key==='Home'||event.key==='End'){event.preventDefault();stopRelease();setAngle(event.key==='Home'?0:180);}},{signal});
  update();requestAnimationFrame(centre);
  return()=>{stopRelease();controller.abort();};
}
