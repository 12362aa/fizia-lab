import { drawEddyApparatus, drawEddyComparison, eddyApparatusStyle } from './eddy-apparatus.js';
const chapterModes = [['faraday','تجربة فاراداي'],['lenz','قاعدة لنز'],['mutual','الحث المتبادل'],['self','الحث الذاتي'],['eddy','التيارات الدوامية'],['rod','القضيب المتحرك'],['generator','المولد'],['rms','القيمة الفعالة'],['transformer','المحول'],['motor','المحرك']];
const esc = value => String(value).replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[character]);
const number = value => new Intl.NumberFormat('ar-EG').format(value);
const initial = Object.freeze({ changing: false, trend:'increase', material: 'solid', application: 'transformer' });
const materialName = state => state.material === 'solid' ? 'كتلة معدنية مصمتة' : 'شرائح معدنية معزولة';
const applicationName = state => state.application === 'furnace' ? 'فرن الحث' : 'قلب المحول';
function observation(state) {
  if (!state.changing) return 'القطعة ساكنة والفيض ثابت؛ لا تُستحث تيارات دوامية بسبب هذا الفيض الثابت.';
  return state.material === 'solid'
    ? 'تسمح الكتلة المصمتة بمسارات مغلقة واسعة للتيارات الدوامية؛ ينشأ عنها تسخين.'
    : 'تمنع فواصل العزل مرور التيار بين الشرائح؛ تنحصر المسارات المغلقة داخل كل شريحة، فتحد الشرائح من التيارات الدوامية وفقدها.';
}
const style = `<style>
.eddy-bench .ea-live-current,.eddy-bench .ea-directional-current{fill:none;stroke:#ad4b15;stroke-width:2;stroke-dasharray:4 6;animation:eb-current-travel 1.1s linear infinite}.eddy-bench .ea-current-reverse{animation-direction:reverse}.eddy-bench .ea-current-direction{fill:#ad4b15}.eddy-bench .ea-material-heat{fill:none;stroke:#bc5d18;stroke-width:2;animation:eb-heat 1.5s ease-in-out infinite alternate}.eddy-bench .ea-material-caption{font-size:12px;fill:#3f594b;stroke:none}.eddy-bench .ea-sample-change{fill:#e3c575;stroke:#776843;stroke-width:1.5}.eddy-bench [data-eddy-source],.eddy-bench [data-eddy-sample-switch]{cursor:pointer;touch-action:manipulation}.eddy-bench [data-eddy-source]:focus-visible,.eddy-bench [data-eddy-sample-switch]:focus-visible{outline:3px solid #f7cc64;outline-offset:4px}.eb-direction-note{margin:10px 0;padding:12px;background:var(--eb-tint);border-radius:10px;line-height:1.8}[data-theme="dark"] .eddy-bench .ea-live-current,[data-theme="dark"] .eddy-bench .ea-directional-current{stroke:#994113}[data-theme="dark"] .eddy-bench .ea-current-direction{fill:#994113}@keyframes eb-current-travel{to{stroke-dashoffset:40}}@keyframes eb-heat{from{opacity:.35}to{opacity:.9}}
.eddy-bench{--eb-ink:var(--ink,#20352d);--eb-muted:var(--ink-soft,#52675b);--eb-paper:var(--surface,#fff);--eb-soft:var(--surface-soft,#f3f8f4);--eb-line:var(--line,#cad8cd);--eb-accent:var(--accent,#16816e);--eb-tint:var(--accent-soft,#e5f3e9);display:grid;gap:14px;min-width:0;color:var(--eb-ink);font-family:inherit}.eb-toolbar,.eb-buttons{display:flex;gap:9px;align-items:center;flex-wrap:wrap}.eb-toolbar{justify-content:space-between}.eb-toolbar h3,.eb-notebook h4{margin:0}.eddy-bench button,.eddy-bench select{font:inherit;color:var(--eb-ink);background:var(--eb-paper);border:1px solid var(--eb-line);border-radius:10px;padding:8px 12px;min-height:44px;cursor:pointer}.eddy-bench button[aria-pressed="true"]{background:var(--eb-tint);border-color:var(--eb-accent);font-weight:700}.eddy-bench button:focus-visible,.eddy-bench select:focus-visible,.eddy-bench textarea:focus-visible,.eb-scroll:focus-visible,.eb-table-wrap:focus-visible{outline:3px solid #d29426;outline-offset:3px}.eb-select-label{display:grid;gap:5px;min-width:0}.eb-select-label select{min-width:0;width:100%}.eb-intro,.eb-note,.eb-limits,.eb-caption{margin:0;line-height:1.75}.eb-note{background:var(--eb-tint);border-inline-start:4px solid var(--eb-accent);border-radius:8px;padding:12px 14px}.eb-limits,.eb-caption{font-size:.86rem;color:var(--eb-muted)}.eb-limits{padding:12px;background:var(--eb-paper);border:1px solid var(--eb-line);border-radius:10px}.eb-group{border:1px solid var(--eb-line);border-radius:12px;background:var(--eb-paper);padding:12px;min-width:0}.eb-group legend{font-weight:700;padding:0 7px}.eb-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:10px}.eb-group .eb-buttons{margin-top:8px}.eb-scroll{max-width:100%;min-width:0;overflow-x:auto;overscroll-behavior-inline:contain;direction:ltr;border:1px solid var(--eb-line);border-radius:14px;background:var(--eb-soft)}.eb-drawing{display:block;width:100%;min-width:480px;max-height:420px}.eb-label{font:16px Tahoma,Arial,sans-serif;fill:var(--eb-ink);direction:rtl;unicode-bidi:plaintext;text-anchor:middle}.eb-small{font-size:13px;fill:var(--eb-muted)}.eb-metal{fill:var(--eb-tint);stroke:#8b9a8f;stroke-width:2}.eb-insulator{fill:#d4a64b;opacity:.8}.eb-loop{fill:none;stroke:#bd6d30;stroke-width:3.5}.eb-field{font:24px Arial,sans-serif;fill:#5b8997;text-anchor:middle;opacity:.7}.eb-changing .eb-field{animation:eb-field-pulse 1.6s ease-in-out infinite alternate}.eb-changing .eb-loop{animation:eb-loop-pulse 1.6s ease-in-out infinite alternate}.eb-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:9px}.eb-card{padding:11px;background:var(--eb-tint);border-radius:11px;min-width:0}.eb-card span{display:block;font-size:.84rem;color:var(--eb-muted)}.eb-card strong{display:block;font-size:1rem;margin-top:5px}.eb-application{border:1px solid var(--eb-line);border-radius:12px;padding:12px;background:var(--eb-paper)}.eb-application h4{margin:0 0 8px}.eb-application p{margin:0;line-height:1.75}.eb-notebook{display:grid;gap:12px;border:1px solid var(--eb-line);border-radius:12px;padding:12px;background:var(--eb-paper);min-width:0}.eb-observation-label{display:grid;gap:6px;font-size:.92rem}.eddy-bench textarea{resize:vertical;min-height:85px;max-width:100%;width:100%;font:inherit;background:var(--eb-soft);color:var(--eb-ink);border:1px solid var(--eb-line);border-radius:8px;padding:10px}.eb-table-wrap{overflow-x:auto;max-width:100%;min-width:0;overscroll-behavior-inline:contain}.eb-table{border-collapse:collapse;width:100%;min-width:800px;font-size:.86rem}.eb-table th,.eb-table td{padding:8px;border-bottom:1px solid var(--eb-line);text-align:right;vertical-align:top}.eb-table th{background:var(--eb-tint)}.eb-table td:nth-last-child(-n+2){min-width:220px;overflow-wrap:anywhere}.eb-empty{margin:0;color:var(--eb-muted)}.eb-status{min-height:1.5em;color:var(--eb-accent);margin:0;font-size:.9rem}@keyframes eb-field-pulse{from{opacity:.35}to{opacity:.9}}@keyframes eb-loop-pulse{from{opacity:.55}to{opacity:1}}@media(max-width:520px){.eb-toolbar{align-items:flex-start}.eb-toolbar>.eb-select-label{width:100%}.eb-buttons{align-items:stretch}.eb-buttons button{flex:1}.eb-group{padding:10px}.eb-group .eb-buttons{display:grid;grid-template-columns:minmax(0,1fr)}}@media(prefers-reduced-motion:reduce){.eddy-bench *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
${eddyApparatusStyle}
.ev-decrease .ev-field{animation-direction:reverse}
</style>`;

/** Qualitative comparison from ministry p64 and p76; no current, heat or damping magnitudes inferred. */
export function mountEddyBench(container) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  const controller = new AbortController(), {signal} = controller;
  const uid=`eddy-${Math.random().toString(36).slice(2,9)}`;
  let state={...initial}, records=[],zoomed=false;
  const compact=matchMedia('(max-width:760px)');
  container.innerHTML=`${style}<section class="eddy-bench" dir="rtl" aria-label="منضدة التيارات الدوامية والشرائح المعزولة">
    <div class="eb-toolbar"><h3>منضدة التيارات الدوامية</h3><label class="eb-select-label">تجربة الفصل<select id="c3-mode">${chapterModes.map(([value,title])=>`<option value="${value}"${value==='eddy'?' selected':''}>${title}</option>`).join('')}</select></label><button type="button" data-action="reset">إعادة ضبط</button></div>
    <p class="eb-intro">أبقِ القطعة ساكنة، ثم بدّل بين ثبات الفيض وتغيّره. قارن كتلة متصلة بشرائح يفصلها عازل كهربائي، وسجّل أثر التقسيم على المسارات المتاحة للتيار.</p>
    <div class="eb-controls"><fieldset class="eb-group"><legend>منبع الفيض</legend><p class="eb-caption">التغير هنا من المجال؛ لا نحرك القطعة المعدنية. اضغط مقبض المصدر على الجهاز للتغيير أو التثبيت.</p><div class="eb-buttons"><button type="button" data-action="change" aria-pressed="false">ابدأ تغيّر الفيض</button><button type="button" data-action="steady" aria-pressed="true">ثبّت الفيض</button></div><div class="eb-buttons"><button type="button" data-trend="increase" aria-pressed="true">فيض للداخل يزداد</button><button type="button" data-trend="decrease" aria-pressed="false">فيض للداخل ينقص</button></div></fieldset><fieldset class="eb-group"><legend>بنية القطعة المعدنية</legend><div class="eb-buttons"><button type="button" data-material="solid" aria-pressed="true">كتلة مصمتة</button><button type="button" data-material="laminated" aria-pressed="false">شرائح معزولة</button></div></fieldset></div>
    <div class="ea-view-toolbar"><button type="button" data-action="zoom">كبّر جهاز المجال</button></div><div class="eb-scroll" data-stage tabindex="0" role="region" aria-label="مصدر المجال والقطعة المعدنية الساكنة"></div><div data-comparison-stage></div>
    <p class="eb-caption">تظهر الدوامات على العينة نفسها؛ واضغط «استبدل العينة» لمقارنة الشرائح. المقاطع أدناه عمودية على الفيض × إلى داخلها، وتوضح جهة التيار وفق لنز عند زيادة هذا الفيض أو نقصانه. الحركة والمسارات والتسخين تمثيل نوعي مبطأ متكرر للحالة المختارة؛ لا تقيس العلامات شدة التيار أو ترددًا أو درجة حرارة. لا تُمثل خطوط المنظر المجسم اتجاهًا مستقلًا عن مرجع المقطع.</p>
    <div class="eb-cards" data-cards aria-live="polite" aria-atomic="true"></div><p class="eb-note" data-observation></p>
    <fieldset class="eb-group"><legend>قارن وظيفة التسخين في التطبيقين</legend><div class="eb-buttons"><button type="button" data-application="furnace" aria-pressed="false">فرن الحث: تسخين مقصود</button><button type="button" data-application="transformer" aria-pressed="true">المحول: فقد غير مرغوب</button></div></fieldset><section class="eb-application" data-application-note></section>
    <p class="eb-limits">هذا نموذج نوعي، من كتاب الطالب ص٦٤ وص٧٦. عند ثبات الفيض والقطعة ساكنة لا تُستحث دوامات من ذلك الفيض؛ هذا لا يصف تبريد قطعة ساخنة سابقًا. الشرائح المعزولة تحد من الدوامات ولا تلغيها كلها، ولا تلغي فواقد أسلاك المحول أو بقية فواقد القلب. لا نحسب درجة حرارة أو معدل تسخين أو نسبة فقد، ولا نستنتج سرعة أو تخميدًا من الرسم.</p>
    <section class="eb-notebook" aria-label="دفتر ملاحظات التيارات الدوامية"><div class="eb-toolbar"><h4>دفتر ملاحظات الطالب</h4><div class="eb-buttons"><button type="button" data-action="record">سجّل الملاحظة</button><button type="button" data-action="clear">امسح الدفتر</button></div></div><label class="eb-observation-label" for="${uid}-note">استنتاجك عن الحالة الحالية (اختياري)<textarea id="${uid}-note" data-student-note maxlength="300" placeholder="ما الذي تغيّر عند تقسيم المعدن أو تثبيت الفيض؟"></textarea></label><div class="eb-table-wrap" data-records tabindex="0" role="region" aria-label="دفتر الملاحظات؛ مرره أفقيًا عند الحاجة"></div><p class="eb-status" data-status role="status"></p><p class="eb-caption">احتفظ بحالتين للمقارنة: غيّر بنية المعدن وحدها مع استمرار تغيّر الفيض، ثم ثبّت الفيض. يحتفظ الدفتر بآخر ٢٠ ملاحظة.</p></section>
  </section>`;
  const root=container.querySelector('.eddy-bench'), q=selector=>root.querySelector(selector);
  function render() {
    const focused=document.activeElement?.closest('[data-eddy-source],[data-eddy-sample-switch]');
    const focusSelector=focused&&root.contains(focused)?focused.hasAttribute('data-eddy-source')?'[data-eddy-source]':'[data-eddy-sample-switch]':null;
    q('[data-stage]').innerHTML=drawEddyApparatus({...state,compact:compact.matches});q('[data-stage]').classList.toggle('ea-zoomed',zoomed);q('[data-comparison-stage]').innerHTML=drawEddyComparison(state);q('[data-action="zoom"]').textContent=zoomed?'المشهد كامل':'كبّر جهاز المجال';
    q('[data-cards]').innerHTML=`<div class="eb-card"><span>حالة الفيض</span><strong data-reading="field">${state.changing?'متغير مع الزمن':'ثابت غير صفري'}</strong></div><div class="eb-card"><span>بنية المعدن</span><strong data-reading="material">${materialName(state)}</strong></div><div class="eb-card"><span>حالة مسارات التيار المستحث</span><strong data-reading="paths">${!state.changing?'لا دوامات مستحثة':state.material==='solid'?'مسارات مغلقة واسعة':'مسارات مغلقة أضيق داخل كل شريحة'}</strong></div>`;
    q('[data-observation]').textContent=observation(state);
    q('[data-action="change"]').setAttribute('aria-pressed',String(state.changing));q('[data-action="steady"]').setAttribute('aria-pressed',String(!state.changing));
    root.querySelectorAll('[data-material]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.material===state.material)));
    root.querySelectorAll('[data-trend]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.trend===state.trend)));
    root.querySelectorAll('[data-application]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.application===state.application)));
    const application=state.application==='furnace'
      ? 'يستفاد من تسخين الفلز الناتج عن التيارات الدوامية في أفران الحث لصهر الفلزات. نحتاج تغيرًا في الفيض لحدوث هذا الحث؛ لا نستنتج من الرسم زمن الصهر أو درجة الحرارة.'
      : 'في المحول، تسخين القلب بالتيارات الدوامية يستهلك جزءًا من الطاقة المطلوب نقلها. لذلك يستخدم قلب من شرائح معزولة للحد من هذا الفقد. لا تعني هذه المعالجة اختفاء سائر الفواقد.';
    q('[data-application-note]').innerHTML=`<h4>${state.application==='furnace'?'التسخين المفيد في فرن الحث':'الفقد الدوامي في قلب المحول'}</h4><p>${application}</p><p class="eb-caption">${state.changing?'الحالة الحالية توضح تولد الدوامات مع تغيّر الفيض.':'الحالة الحالية ثابتة: لا يمثل الرسم الآن تسخينًا دواميًا مستمرًا.'}</p>`;
    if(focusSelector)q(focusSelector)?.focus({preventScroll:true});
  }
  function renderRecords() {
    q('[data-records]').innerHTML=records.length?`<table class="eb-table"><thead><tr><th>م</th><th>الفيض</th><th>البنية</th><th>التطبيق</th><th>الملاحظة النوعية</th><th>استنتاج الطالب</th></tr></thead><tbody>${records.map((record,index)=>`<tr><th scope="row">${number(index+1)}</th><td>${record.changing?'متغير':'ثابت'}</td><td>${materialName(record)}</td><td>${applicationName(record)}</td><td>${esc(record.observation)}</td><td>${esc(record.note||'—')}</td></tr>`).join('')}</tbody></table>`:'<p class="eb-empty">لا توجد ملاحظات مسجلة. اختر حالة ثم سجّل ما تلاحظه.</p>';
  }
  root.addEventListener('click',event=>{
    if(event.target.closest('[data-eddy-source]')){state.changing=!state.changing;render();return;}
    if(event.target.closest('[data-eddy-sample-switch]')){state.material=state.material==='solid'?'laminated':'solid';render();return;}
    const button=event.target.closest('button');if(!button)return;
    if(button.dataset.material)state.material=button.dataset.material;
    else if(button.dataset.trend){state.trend=button.dataset.trend;state.changing=true;}
    else if(button.dataset.application)state.application=button.dataset.application;
    else switch(button.dataset.action){
      case 'zoom':zoomed=!zoomed;break;
      case 'change':state.changing=true;break;
      case 'steady':state.changing=false;break;
      case 'reset':state={...initial};q('[data-student-note]').value='';q('[data-status]').textContent='عادت المنضدة إلى الحالة الابتدائية؛ بقي الدفتر للمقارنة.';break;
      case 'record':records.push({...state,observation:observation(state),note:q('[data-student-note]').value.trim()});records=records.slice(-20);renderRecords();q('[data-status]').textContent=`سُجلت الملاحظة رقم ${number(records.length)}.`;break;
      case 'clear':records=[];renderRecords();q('[data-status]').textContent='مُسح دفتر الملاحظات.';break;
      default:return;
    }
    render();
  },{signal});
  root.addEventListener('keydown',event=>{
    const target=event.target.closest('[data-eddy-source],[data-eddy-sample-switch]');
    if(target&&(event.key==='Enter'||event.key===' ')){event.preventDefault();target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}
  },{signal});
  compact.addEventListener('change',render,{signal});
  render();renderRecords();
  return ()=>controller.abort();
}
