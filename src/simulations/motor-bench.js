import { motorPhase } from '../physics/chapter3.js';
import { motorApparatusStyle, motorApparatusMarkup, updateMotorApparatus } from './motor-apparatus.js';

const fmt = (value, digits = 2) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: digits }).format(value);
const modes = [['faraday','تجربة فاراداي'],['lenz','قاعدة لنز'],['mutual','الحث المتبادل'],['self','الحث الذاتي'],['eddy','التيارات الدوامية'],['rod','القضيب المتحرك'],['generator','المولد'],['rms','القيمة الفعالة'],['transformer','المحول'],['motor','المحرك المستمر']];

const style = `<style>
  .motor-lab{--motor-ink:var(--ink,#20312f);--motor-soft:var(--ink-soft,#586764);--motor-line:var(--line,#c5d2ce);--motor-paper:var(--surface,#fff);--motor-accent:var(--accent,#148276);--motor-strong:var(--accent-strong,#075b55);--motor-fill:var(--accent-soft,#edf6f3);display:grid;gap:1rem;color:var(--motor-ink);font-family:inherit;min-width:0}
  .motor-lab p{margin:0;line-height:1.7}.motor-lab h4{margin:0 0 .45rem;font-size:1rem}
  .motor-toolbar,.motor-buttons,.motor-views{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}.motor-toolbar{justify-content:space-between;padding-bottom:.8rem;border-bottom:1px solid var(--motor-line)}.motor-tag{color:var(--motor-strong);font-weight:700}
  .motor-mode{display:grid;gap:.35rem;min-width:0}.motor-mode select{font:inherit;color:var(--motor-ink);background:var(--motor-paper);padding:.5rem .65rem;border:1px solid var(--motor-line);border-radius:.6rem;max-width:100%;min-height:44px}
  .motor-lab button{min-height:44px;padding:.5rem .75rem;border:1px solid var(--motor-line);border-radius:.65rem;background:var(--motor-paper);color:var(--motor-ink);font:inherit;cursor:pointer;touch-action:manipulation}.motor-lab button:hover{border-color:var(--motor-accent)}.motor-lab button[aria-pressed="true"]{color:var(--motor-strong);background:var(--motor-fill);border-color:var(--motor-accent)}
  .motor-lab :is(button,input,[tabindex]):focus-visible{outline:3px solid #e4a93a;outline-offset:3px}
  .motor-angle{display:grid;gap:.5rem;padding:.7rem .85rem;border:1px solid var(--motor-line);border-radius:.8rem;background:var(--motor-paper)}.motor-angle>span{display:flex;align-items:baseline;justify-content:space-between;gap:.6rem}.motor-angle output{color:var(--motor-strong);font-weight:700;white-space:nowrap}.motor-angle input{width:100%;accent-color:var(--motor-accent);min-height:30px}
  .motor-help{display:none;background:var(--motor-fill);padding:.65rem .8rem;border-radius:.7rem;color:var(--motor-strong);font-size:.9rem}.motor-views{display:none}.motor-views button{flex:1}
  .motor-stage{border:1px solid var(--motor-line);border-radius:1rem;background:var(--motor-paper);overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;min-width:0;max-width:100%;touch-action:pan-x pan-y;scrollbar-color:var(--motor-accent) var(--motor-fill)}.motor-stage svg{display:block;width:100%;height:auto}
  .motor-svg-label{fill:var(--motor-ink);font-family:inherit;font-size:16px;font-weight:650;text-anchor:middle;dominant-baseline:middle}.motor-svg-small{fill:var(--motor-soft);font-family:inherit;font-size:13px;font-weight:600;text-anchor:middle;dominant-baseline:middle}.motor-wire{fill:none;stroke:var(--motor-accent);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.motor-coil{fill:none;stroke:#b77e34;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}.motor-force{fill:none;stroke:#bf5149;stroke-width:3}.motor-field{stroke:var(--motor-accent);stroke-width:1.7;opacity:.7}.motor-brush{fill:#80948e;stroke:var(--motor-ink);stroke-width:1.5}
  .motor-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:.6rem}.motor-reading{display:grid;gap:.3rem;min-width:0;background:var(--motor-fill);border-radius:.7rem;padding:.7rem .8rem}.motor-reading span{font-size:.85rem;color:var(--motor-soft)}.motor-reading strong{color:var(--motor-strong);font-size:1.05rem;overflow-wrap:anywhere}
  .motor-note{padding:.8rem 1rem;border-inline-start:4px solid var(--motor-accent);border-radius:.7rem;background:var(--motor-fill)}.motor-caption{font-size:.88rem;color:var(--motor-soft)}
  .motor-legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:.7rem}.motor-card{padding:.8rem;border:1px solid var(--motor-line);border-radius:.8rem;background:var(--motor-paper)}
  .motor-phases{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.45rem}.motor-phases button{display:grid;gap:.2rem;justify-items:center;padding:.6rem .35rem;font-size:.9rem}.motor-phases span{font-size:.8rem;color:var(--motor-soft)}
  .motor-construction{display:grid;gap:.9rem;border-top:1px solid var(--motor-line);padding-top:1rem;min-width:0}.motor-construction h3{margin:0;font-size:1.15rem}.motor-detail-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:1rem}.motor-detail{display:grid;align-content:start;gap:.8rem;padding:1rem;border:1px solid var(--motor-line);border-radius:.85rem;background:var(--motor-paper);min-width:0}.motor-detail>h4{margin:0}.motor-detail .motor-buttons button{flex:1}.motor-detail-figure{margin:0;min-width:0}.motor-detail-figure svg{display:block;width:100%;max-width:340px;height:auto;margin:auto}.motor-detail-figure figcaption{font-size:.9rem;line-height:1.65;margin-top:.5rem}.motor-detail-readout{padding:.65rem .8rem;background:var(--motor-fill);border-radius:.6rem;line-height:1.65}.motor-detail label{display:grid;gap:.4rem}.motor-detail select{width:100%;min-width:0;min-height:44px;padding:.5rem .6rem;color:var(--motor-ink);background:var(--motor-paper);border:1px solid var(--motor-line);border-radius:.6rem;font:inherit}.motor-detail-pair{display:grid;grid-template-columns:1fr;gap:.75rem}.motor-detail-pair .motor-detail-figure svg{max-width:280px}.motor-detail-svg{font:600 18px Tajawal,Tahoma,Arial,sans-serif;fill:var(--motor-ink);text-anchor:middle;dominant-baseline:middle}.motor-detail .motor-caption{font-size:.88rem}.motor-core-loop{fill:none;stroke:#bf5149;stroke-width:2.7}.motor-detail-current{fill:var(--motor-accent)}
  @media(max-width:1120px){.motor-detail-pair{grid-template-columns:1fr}}
  @media(max-width:760px){.motor-help,.motor-views{display:flex}.motor-stage svg{width:800px;min-width:800px}.motor-svg-small{font-size:15px}.motor-svg-label{font-size:17px}}
  @media(max-width:520px){.motor-toolbar{align-items:flex-start}.motor-toolbar .motor-buttons{width:100%}.motor-toolbar .motor-buttons button{flex:1}.motor-phases{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(prefers-reduced-motion:reduce){.motor-lab *{animation-duration:.001ms!important;transition-duration:.001ms!important;scroll-behavior:auto!important}}
</style>`;

// These two drawings compare construction only. Their geometry is not a field,
// eddy-current, thermal, torque, or rotational-dynamics calculation.
function coreDiagram(laminated) {
  const discs = laminated ? Array.from({length:7},(_,i)=>{
    const y=46+i*29;
    return `<g data-motor-core-disc><path d="M71 ${y}V${y+6}C71 ${y+20} 249 ${y+20} 249 ${y+6}V${y}" fill="#90a5a2" stroke="var(--motor-ink)" stroke-width="1.1"/><ellipse cx="160" cy="${y}" rx="89" ry="10" fill="#bfd0cb" stroke="var(--motor-ink)" stroke-width="1.1"/></g>`;
  }).join('') : `<path d="M71 62V208C71 239 249 239 249 208V62" fill="#90a5a2" stroke="var(--motor-ink)" stroke-width="1.5"/><ellipse cx="160" cy="62" rx="89" ry="22" fill="#bfd0cb" stroke="var(--motor-ink)" stroke-width="1.5"/>`;
  return `<svg viewBox="0 0 320 280" role="img" aria-label="${laminated?'قلب مكون من أقراص رقيقة تفصل بينها طبقات عازلة؛ تحد من التيارات الدوامية':'قلب مصمت للمقارنة؛ يتيح مسارات دوامية أوسع عند تغير الفيض'}">
    <path d="M160 17V253" stroke="var(--motor-soft)" stroke-width="2" stroke-dasharray="5 5"/>
    ${discs}
    ${laminated?[46,104,162].map(y=>`<ellipse data-motor-eddy-loop cx="160" cy="${y}" rx="33" ry="4" class="motor-core-loop"/><path d="M191 ${y-2}l-2 7-7-3" class="motor-core-loop"/>`).join(''):`<path data-motor-eddy-loop d="M124 89C108 119 109 188 144 203C177 219 211 189 210 150C208 118 196 104 180 101" class="motor-core-loop"/><path d="M185 96l-9 4 7 6" class="motor-core-loop"/>`}
    <path d="M252 208H286" stroke="var(--motor-ink)" stroke-width="1.4"/>
    <text x="160" y="263" class="motor-detail-svg">${laminated?'أقراص معزولة كهربائيًا':'كتلة موصلة متصلة'}</text>
  </svg>`;
}

function constructionDiagrams(coils, contactStep, closed, sourceSign=1) {
  const selected=contactStep%coils, rotation=contactStep*180/coils;
  const colors=['#b77e34','#667bb0','#9c68a3','#778f43','#b96b55','#4d8994'];
  const at=(radius,degrees)=>({x:140+radius*Math.cos(degrees*Math.PI/180),y:140+radius*Math.sin(degrees*Math.PI/180)});
  const coilMarkup=Array.from({length:coils},(_,i)=>{
    const angle=i*180/coils-rotation, p=at(88,angle), opposite=at(88,angle+180), label=at(107,angle);
    return `<g data-motor-detail-coil="${i+1}" data-at-maximum="${i===selected}"><path d="M${opposite.x} ${opposite.y}L${p.x} ${p.y}" stroke="${i===selected?'var(--motor-accent)':colors[i]}" stroke-width="${i===selected?8:4}" opacity="${i===selected?1:.7}"/><circle cx="${label.x}" cy="${label.y}" r="11" fill="var(--motor-paper)"/><text x="${label.x}" y="${label.y}" class="motor-detail-svg">${fmt(i+1,0)}</text></g>`;
  }).join('');
  const segments=Array.from({length:2*coils},(_,i)=>{
    const coil=i%coils, center=i*180/coils-rotation, half=90/coils-3;
    const a=at(102,center-half), b=at(102,center+half), c=at(75,center+half), d=at(75,center-half), label=at(87,center);
    return `<g data-motor-detail-segment="${i+1}" data-coil="${coil+1}" data-contact="${coil===selected}"><path d="M${a.x} ${a.y}A102 102 0 0 1 ${b.x} ${b.y}L${c.x} ${c.y}A75 75 0 0 0 ${d.x} ${d.y}Z" fill="${coil===selected?'var(--motor-accent)':colors[coil]}" opacity="${coil===selected?1:.6}" stroke="var(--motor-paper)" stroke-width="2"/><text x="${label.x}" y="${label.y}" class="motor-detail-svg" style="fill:${coil===selected?'var(--motor-paper)':'var(--motor-ink)'};font-size:18px">${fmt(coil+1,0)}${i<coils?'أ':'ب'}</text></g>`;
  }).join('');
  return `<figure class="motor-detail-figure"><svg viewBox="0 0 280 280" role="img" aria-label="مقطع عمودي على محور الدوران؛ كل خط يمثل مستوى ملف، والملف ${fmt(selected+1,0)} موازٍ للمجال في وضع أقصى عزم">
    <circle cx="140" cy="140" r="87" fill="var(--motor-fill)" stroke="var(--motor-line)"/>
    <path d="M17 140H263" stroke="var(--motor-accent)" stroke-width="1.5" stroke-dasharray="4 4"/>
    <path d="M258 135l7 5-7 5" fill="none" stroke="var(--motor-accent)" stroke-width="2"/>
    <text x="18" y="116" class="motor-detail-svg">N</text><text x="262" y="116" class="motor-detail-svg">S</text>
    ${coilMarkup}<circle cx="140" cy="140" r="7" fill="var(--motor-soft)"/>
  </svg><figcaption>مستويات الملفات من جهة المحور. الخط البارز للملف ${fmt(selected+1,0)} الموازِي للمجال؛ موضع أقصى عزم عند مرور التيار.</figcaption></figure>
  <figure class="motor-detail-figure"><svg viewBox="0 0 280 280" role="img" aria-label="مبدل من ${fmt(coils*2,0)} قطعة معزولة؛ قطعتا الملف ${fmt(selected+1,0)} تلامسان الفرشتين الثابتتين">
    ${segments}<circle cx="140" cy="140" r="10" fill="var(--motor-soft)"/>
    <rect x="14" y="129" width="28" height="22" rx="3" class="motor-brush"/><rect x="238" y="129" width="28" height="22" rx="3" class="motor-brush"/>
    <text x="27" y="111" class="motor-detail-svg">F₁</text><text x="253" y="111" class="motor-detail-svg">F₂</text>
    <text x="26" y="172" class="motor-detail-svg">${sourceSign>0?'+':'−'}</text><text x="254" y="172" class="motor-detail-svg">${sourceSign>0?'−':'+'}</text>
    <path d="M27 151V244H108M172 244H254V151" fill="none" stroke="var(--motor-accent)" stroke-width="3"/>
    <path d="M108 232V256M119 237V251M119 244H139M${closed?'139 244H172':'139 244L164 226'}" stroke="var(--motor-ink)" stroke-width="2.5" fill="none"/>
  </svg><figcaption>كل رقم يتكرر على قطعتين متقابلتين متصلتين بطرفَي الملف نفسه؛ أ، ب لتمييز الطرفين. الفرشتان ثابتتان.</figcaption></figure>`;
}

export function mountMotorBench(container) {
  const controller = new AbortController(), { signal } = controller;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let angleDeg = 0, closed = true, playing = false, frame = 0, lastTime = null;
  let laminated = true, constructionCoils = 1, contactStep = 0, constructionKey = '';
  let sourceSign=1, fieldSign=1, deviceView='whole', drag=null, samples=[];
  container.innerHTML = `${style}${motorApparatusStyle}<section class="motor-lab" dir="rtl" aria-label="منضدة مراحل المحرك الكهربي المستمر">
    <header class="motor-toolbar"><label class="motor-mode" for="c3-mode"><span class="motor-tag">تجربة الفصل الثالث</span><select id="c3-mode" aria-label="اختيار تجربة الفصل الثالث">${modes.map(([id,title])=>`<option value="${id}"${id==='motor'?' selected':''}>${title}</option>`).join('')}</select></label><div class="motor-buttons"><button type="button" data-motor-action="play" aria-pressed="false">شغّل ببطء</button><button type="button" data-motor-action="quarter">ربع دورة</button><button type="button" data-motor-action="reset">إعادة ضبط</button></div></header>
    <p>ابدأ ومستوى الملف موازٍ للمجال، ثم تتبع التيار والقوتين حتى موضع انعدام العزم. شاهد كيف يبدّل النصفان اتصال الفرشتين.</p>
    <label class="motor-angle" for="motor-angle"><span>زاوية الدوران من وضع العزم الأعظمي <output for="motor-angle" data-motor-angle-output dir="ltr"></output></span><input id="motor-angle" type="range" min="0" max="360" step="1" value="0"></label>
    <div class="motor-buttons"><button type="button" data-motor-action="switch" aria-pressed="true">افتح المفتاح</button><button type="button" data-motor-action="reverse-source">اعكس البطارية</button><button type="button" data-motor-action="reverse-field">اعكس القطبين</button></div>
    <p class="motor-help" id="motor-scroll-help">شاهد الجهاز كاملًا، ثم كبّر الملف أو المبدل لفحص التفاصيل. يحتفظ التكبير بزاوية الملف وحالة الدائرة والدفتر.</p>
    <div class="motor-views" role="group" aria-label="عرض أجزاء المحرك"><button type="button" data-motor-action="whole" aria-pressed="true">الجهاز كاملًا</button><button type="button" data-motor-action="rotor" aria-pressed="false">الملف والقوى</button><button type="button" data-motor-action="circuit" aria-pressed="false">المبدل والدائرة</button></div>
    <div class="motor-stage motor-device-stage" dir="ltr" role="region" aria-label="جهاز المحرك وقراءته الحية" aria-describedby="motor-scroll-help" data-motor-stage>${motorApparatusMarkup()}</div>
    <p class="motor-caption" data-motor-projection-note></p>
    <div class="motor-readings" aria-live="polite" aria-atomic="true">
      <div class="motor-reading"><span>العزم نسبةً إلى نهايته العظمى</span><strong data-motor-reading="torque" dir="ltr"></strong></div>
      <div class="motor-reading"><span>التيار في الجانب AB</span><strong data-motor-reading="current"></strong></div>
      <div class="motor-reading"><span>وضع الملف</span><strong data-motor-reading="plane"></strong></div>
      <div class="motor-reading"><span>اتصال المبدل</span><strong data-motor-reading="commutator"></strong></div>
    </div>
    <p class="motor-note" data-motor-note></p>
    <div class="motor-phases" role="group" aria-label="الأوضاع الأربعة خلال دورة المحرك">
      ${[0,90,180,270].map(angle=>`<button type="button" data-motor-phase="${angle}">${fmt(angle,0)}°<span>${angle%180===0?'عزم أعظمي':'عزم صفر'}</span></button>`).join('')}
    </div>
    <div class="motor-legend">
      <article class="motor-card"><h4>القوة واليد اليسرى</h4><p>المجال من N إلى S. تتحدد القوة على كل جانب من اتجاه تياره والمجال بقاعدة فلمنج لليد اليسرى. القوتان المتعاكستان تكوّنان ازدواجًا حول محور الملف.</p></article>
      <article class="motor-card"><h4>المبدل واستمرار الدوران</h4><p>يتبادل نصفا المبدل الاتصال بالفرشتين كل نصف دورة، فينعكس التيار داخل الملف ويظل عزم الازدواج في اتجاه الدوران نفسه. عند انعدام العزم يواصل الملف في المحرك الحقيقي بقصوره الذاتي.</p></article>
    </div>
    <section class="motor-notebook" aria-labelledby="motor-notebook-title"><h3 id="motor-notebook-title">دفتر قياسات الدوران</h3><p>ثبّت المصدر والمجال، ثم سجّل مقدار العزم النسبي عند زوايا مختلفة. المقارنة مع النهاية العظمى لنفس التيار والمجال ومساحة الملف؛ لا يحسب هذا النموذج عزمًا بوحدة N·m أو سرعة.</p><div class="motor-buttons"><button type="button" data-motor-action="record">سجّل الوضع</button><button type="button" data-motor-action="clear-records">امسح القياسات</button></div><p data-motor-record-status aria-live="polite">لم تسجل قياسات بعد.</p><div class="motor-notebook-scroll" tabindex="0" role="region" aria-label="قياسات المحرك"><table><thead><tr><th>الزاوية</th><th>العزم النسبي</th><th>تيار AB</th><th>المصدر والمجال</th></tr></thead><tbody data-motor-records></tbody></table></div><div class="motor-samples" data-motor-samples aria-label="مقارنة مقادير العزم المسجلة"></div></section>
    <section class="motor-construction" aria-labelledby="motor-construction-title">
      <h3 id="motor-construction-title">من الملف البسيط إلى تركيب المحرك</h3>
      <p>افحص تركيب القلب، ثم قارن عدد الملفات وقطع المبدل. هذان المشهدان يشرحان البنية، ولا يحسبان سرعة أو تسخينًا أو عزمًا لمحرك متعدد الملفات.</p>
      <div class="motor-detail-grid">
        <article class="motor-detail" aria-labelledby="motor-core-title"><h4 id="motor-core-title">لماذا أقراص حديدية معزولة؟</h4>
          <div class="motor-buttons" role="group" aria-label="مقارنة بناء القلب"><button type="button" data-motor-action="laminated" aria-pressed="true">أقراص معزولة</button><button type="button" data-motor-action="solid" aria-pressed="false">مصمت للمقارنة</button></div>
          <figure class="motor-detail-figure"><div data-motor-core-detail></div><figcaption>الملفات تُلف حول قلب من الحديد المطاوع، والقلب يدور معها. فصل الأقراص الرقيقة بالعازل يحد من التيارات الدوامية عند تغير الفيض.</figcaption></figure>
          <p class="motor-detail-readout" data-motor-core-note aria-live="polite"></p>
          <p class="motor-caption">الخطوط الحمراء مسارات نوعية للمقارنة فقط؛ لا تمثل مقدار تيار دوامي أو اتجاهه اللحظي. الأقراص مرسومة متباعدة لإظهار العزل.</p>
        </article>
        <article class="motor-detail" aria-labelledby="motor-many-title"><h4 id="motor-many-title">ملفات أكثر ومبدل متعدد القطع</h4>
          <label for="motor-construction-coils">اختر التركيب<select id="motor-construction-coils"><option value="1">ملف واحد · قطعتان</option><option value="6">ستة ملفات · ١٢ قطعة</option></select></label>
          <div class="motor-buttons"><button type="button" data-motor-action="next-contact">زوج التلامس التالي</button><button type="button" data-motor-action="contact-reset">موضع البداية</button></div>
          <p class="motor-detail-readout" data-motor-construction-note aria-live="polite"></p>
          <div class="motor-detail-pair" data-motor-construction-figures></div>
          <p class="motor-caption">ستة ملفات مثال توضيحي لعلاقة عدد القطع بعدد الملفات، وليست عددًا مفروضًا للمحرك. عند تعدد الملفات تكون الزوايا بين مستوياتها صغيرة ومتساوية؛ يشرح الكتاب استخدامها للمحافظة على العزم عند نهايته العظمى. العرض يختار أوضاع التلامس المتعاقبة فقط، ولا يرسم منحنى عزم بين هذه الأوضاع.</p>
        </article>
      </div>
    </section>
    <p class="motor-caption">المرجع: كتاب الطالب، ص٧٨–٧٩ (PDF84–85). العرض البطيء والانتقال بربع دورة يبيّنان مراحل العمل؛ لا يتنبآن بسرعة محرك أو تسارعه. عند فتح المفتاح ينعدم التيار والقوتان والعزم، ولا يحسب العرض حركة التباطؤ. قيمة العزم نسبية عند ثبات تيار ومجال ومساحة الملف.</p>
  </section>`;
  const lab=container.querySelector('.motor-lab'), find=selector=>lab.querySelector(selector);

  function render() {
    const phase=motorPhase(angleDeg), sign=closed?phase.currentSign*sourceSign:0, torque=closed?phase.relativeTorque:0;
    updateMotorApparatus(find('[data-motor-stage]'),{angleDeg,closed,sourceSign,fieldSign,view:deviceView});
    find('#motor-angle').value=String(angleDeg);
    find('#motor-angle').setAttribute('aria-valuetext',`${fmt(angleDeg,0)} درجة من وضع العزم الأعظمي`);
    find('[data-motor-angle-output]').textContent=`${fmt(angleDeg,0)}°`;
    find('[data-motor-reading="torque"]').textContent=`${fmt(torque*100)} %`;
    find('[data-motor-reading="current"]').textContent=sign>0?'من B إلى A ↑':sign<0?'من A إلى B ↓':'التيار صفر';
    find('[data-motor-reading="plane"]').textContent=phase.angleDeg%180===0?'موازٍ للمجال':phase.atCommutation?'عمودي على المجال':'بين الوضعين';
    find('[data-motor-reading="commutator"]').textContent=!closed?'المصدر مفصول':phase.atCommutation?'الفرشتان عند الفجوتين':phase.currentSign>0?'التلامس الأول':'تبادل النصفين';
    find('button[data-motor-action="switch"]').textContent=closed?'افتح المفتاح':'أغلق المفتاح';
    find('button[data-motor-action="switch"]').setAttribute('aria-pressed',String(closed));
    find('button[data-motor-action="reverse-source"]').setAttribute('aria-pressed',String(sourceSign<0));
    find('button[data-motor-action="reverse-field"]').setAttribute('aria-pressed',String(fieldSign<0));
    for(const view of ['whole','rotor','circuit'])find(`[data-motor-action="${view}"]`).setAttribute('aria-pressed',String(view===deviceView));
    find('[data-motor-projection-note]').textContent=`إسقاط مائل للجهاز: المجال ${fieldSign>0?'من N يسارًا إلى S يمينًا':'من N يمينًا إلى S يسارًا'}. القوة ⊙ نحوك، والقوة ⊗ بعيدًا عنك. محور الدوران رأسي؛ وضع الكتاب مرسوم من جهة أخرى. المقبض يُستخدم لتتبّع الأوضاع يدويًا.`;
    find('[data-motor-action="play"]').textContent=playing?'أوقف العرض':reduced.matches?'ربع دورة دون حركة':'شغّل ببطء';
    find('[data-motor-action="play"]').setAttribute('aria-pressed',String(playing));
    find('.motor-readings').setAttribute('aria-live',playing?'off':'polite');
    for(const button of lab.querySelectorAll('[data-motor-phase]'))button.setAttribute('aria-pressed',String(Number(button.dataset.motorPhase)===phase.angleDeg));
    find('[data-motor-note]').textContent=!closed?'المفتاح مفتوح: لا يمر تيار ولا تؤثر قوتا المجال على جانبي الملف، فينعدم عزم الازدواج. يمكنك فحص الأوضاع يدويًا.':phase.atCommutation?'الملف الآن عمودي على المجال، وعزم الازدواج صفر. الفرشتان عند الفجوتين؛ بعد هذا الموضع يتبادل اتصال النصفين وينعكس التيار داخل الملف. عبور الموضع في المحرك الحقيقي بالقصور الذاتي.':`القوة على AB ${sign*fieldSign>0?'بعيدًا عنك ⊗':'نحوك ⊙'}، وعلى CD ${sign*fieldSign>0?'نحوك ⊙':'بعيدًا عنك ⊗'}. ${phase.angleDeg%180===0?'مستوى الملف موازٍ للمجال؛ العزم أعظمي.':'يتغير ذراع الازدواج مع دوران الملف.'} ${phase.currentSign<0?'انعكس تيار الملف بعد تبادل اتصال الفرشتين، واستمر العزم في اتجاهه.':''} ${sourceSign*fieldSign<0?'عكس البطارية وحدها أو المجال وحده يعكس اتجاه العزم؛ عكسهما معًا يعيد الاتجاه الأول.':''}`;
    renderConstruction();
  }

  function renderConstruction() {
    const key=`${laminated}/${constructionCoils}/${contactStep}/${closed}/${sourceSign}`;
    if(key===constructionKey)return;
    constructionKey=key;
    find('[data-motor-core-detail]').innerHTML=coreDiagram(laminated);
    find('[data-motor-action="laminated"]').setAttribute('aria-pressed',String(laminated));
    find('[data-motor-action="solid"]').setAttribute('aria-pressed',String(!laminated));
    find('[data-motor-core-note]').textContent=laminated?'أقراص رقيقة معزولة: العازل يفصل المسارات بين الأقراص، فيحد من التيارات الدوامية. لا يعني ذلك انعدامها تمامًا.':'قلب مصمت للمقارنة: المعدن متصل عبر الكتلة، فتتاح مسارات دوامية أوسع. قارن ذلك بتقسيمه إلى أقراص معزولة.';
    find('#motor-construction-coils').value=String(constructionCoils);
    find('[data-motor-construction-figures]').innerHTML=constructionDiagrams(constructionCoils,contactStep,closed,sourceSign);
    const selected=contactStep%constructionCoils+1, firstAtPositive=(contactStep>=constructionCoils)!==(sourceSign<0);
    find('[data-motor-construction-note]').textContent=`${fmt(constructionCoils,0)} ${constructionCoils===1?'ملف':'ملفات'} ← ${fmt(2*constructionCoils,0)} ${constructionCoils===1?'قطعتان متقابلتان':'قطعة معزولة'}. الزوج المتلامس الآن للملف ${fmt(selected,0)}؛ الطرف ${firstAtPositive?'أ':'ب'} عند الفرشاة الموجبة. ${closed?'المفتاح مغلق، والملف المختار في وضع أقصى عزم.':'المفتاح مفتوح؛ التلامس الميكانيكي قائم لكن التيار والعزم صفر.'}`;
  }

  function stop() {
    playing=false;if(frame)cancelAnimationFrame(frame);frame=0;lastTime=null;
  }
  function quarter() {stop();angleDeg=(angleDeg+90)%360;render();}
  function tick(time) {
    if(!playing||!lab.isConnected){stop();return;}
    const dt=lastTime===null?0:Math.min((time-lastTime)/1000,.08);lastTime=time;
    angleDeg=(angleDeg+dt*24*sourceSign*fieldSign+360)%360;render();frame=requestAnimationFrame(tick);
  }
  lab.addEventListener('input',event=>{if(event.target.id==='motor-angle'){stop();angleDeg=Number(event.target.value);render();}},{signal});
  lab.addEventListener('change',event=>{if(event.target.id==='motor-construction-coils'){stop();constructionCoils=Number(event.target.value);contactStep=0;render();}},{signal});
  lab.addEventListener('click',event=>{
    const phaseButton=event.target.closest('[data-motor-phase]');
    if(phaseButton){stop();angleDeg=Number(phaseButton.dataset.motorPhase);render();return;}
    const action=event.target.closest('[data-motor-action]')?.dataset.motorAction;
    switch(action){
      case 'quarter':quarter();break;
      case 'reset':stop();angleDeg=0;closed=true;sourceSign=1;fieldSign=1;deviceView='whole';laminated=true;constructionCoils=1;contactStep=0;render();break;
      case 'switch':stop();closed=!closed;render();break;
      case 'reverse-source':stop();sourceSign*=-1;render();break;
      case 'reverse-field':stop();fieldSign*=-1;render();break;
      case 'play':
        if(playing){stop();render();break;}
        if(reduced.matches){quarter();break;}
        if(!closed){find('[data-motor-note]').textContent='أغلق المفتاح أولًا لعرض مراحل العمل تحت تأثير التيار. يمكنك استخدام ربع دورة للفحص اليدوي.';break;}
        playing=true;render();frame=requestAnimationFrame(tick);break;
      case 'whole':case 'rotor':case 'circuit':deviceView=action;render();break;
      case 'laminated':laminated=true;renderConstruction();break;
      case 'solid':laminated=false;renderConstruction();break;
      case 'next-contact':stop();contactStep=(contactStep+1)%(2*constructionCoils);render();break;
      case 'contact-reset':stop();contactStep=0;render();break;
      case 'record':{
        stop();render();const phase=motorPhase(angleDeg),current=closed?phase.currentSign*sourceSign:0;
        samples.push({angle:phase.angleDeg,torque:closed?phase.relativeTorque:0,current,closed,sourceSign,fieldSign});if(samples.length>12)samples.shift();renderRecords();break;
      }
      case 'clear-records':samples=[];renderRecords();break;
    }
  },{signal});
  function renderRecords(){
    find('[data-motor-record-status]').textContent=samples.length?`${fmt(samples.length,0)} قياس محفوظ. قارن بين الزوايا مع ثبات حالة المصدر والمجال؛ علامة ○ تعني دائرة مفتوحة.`:'لم تسجل قياسات بعد.';
    find('[data-motor-records]').innerHTML=samples.map(s=>`<tr><td dir="ltr">${fmt(s.angle,1)}°</td><td dir="ltr">${fmt(s.torque*100,1)}٪</td><td>${s.current>0?'B→A':s.current<0?'A→B':'صفر'}</td><td>${s.closed?'●':'○'} · ${s.sourceSign>0?'+ يسار':'− يسار'} · N${s.fieldSign>0?' يسار':' يمين'}</td></tr>`).join('');
    find('[data-motor-samples]').innerHTML=samples.map(s=>`<div class="motor-sample"><span dir="ltr">${fmt(s.angle,1)}°</span><div class="motor-sample-track"><span style="width:${s.torque*100}%"></span></div><strong dir="ltr">${fmt(s.torque*100,1)}٪</strong></div>`).join('');
  }
  const crank=find('[data-motor-crank]');
  const setManual=value=>{stop();angleDeg=((value%360)+360)%360;render();};
  const pointerX=event=>{const svg=find('[data-motor-machine]');return new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse()).x;};
  crank.addEventListener('pointerdown',event=>{if(event.button!==0)return;event.preventDefault();stop();drag={id:event.pointerId,x:pointerX(event),angle:angleDeg};crank.setPointerCapture(event.pointerId);crank.focus();render();},{signal});
  crank.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.id)return;event.preventDefault();setManual(drag.angle+(pointerX(event)-drag.x)*1.5);},{signal});
  const endDrag=event=>{if(!drag||event.pointerId!==drag.id)return;drag=null;if(crank.hasPointerCapture(event.pointerId))crank.releasePointerCapture(event.pointerId);};
  crank.addEventListener('pointerup',endDrag,{signal});crank.addEventListener('pointercancel',endDrag,{signal});
  crank.addEventListener('keydown',event=>{
    let next=angleDeg;
    if(event.key==='ArrowRight'||event.key==='ArrowUp')next+=5;else if(event.key==='ArrowLeft'||event.key==='ArrowDown')next-=5;else if(event.key==='PageUp')next+=90;else if(event.key==='PageDown')next-=90;else if(event.key==='Home')next=0;else if(event.key==='End')next=359;else return;
    event.preventDefault();setManual(next);
  },{signal});
  lab.addEventListener('keydown',event=>{const button=event.target.closest('svg [role="button"][data-motor-action]');if(button&&(event.key==='Enter'||event.key===' ')){event.preventDefault();button.dispatchEvent(new MouseEvent('click',{bubbles:true}));}},{signal});
  reduced.addEventListener('change',()=>{if(reduced.matches)stop();render();},{signal});
  render();
  return()=>{stop();controller.abort();};
}
