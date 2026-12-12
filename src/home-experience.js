const symbols=['I · V','B','ΔΦ','∿','hν','Eₙ','LASER','0 / 1'];
const topics=['الشحنة والدوائر والقياس','المجال والقوة والعزم','من تغيّر الفيض إلى التيار','القيم والأطوار والرنين','الضوء والمادة','انتقالات الذرة والأطياف','الانبعاث والتكبير الضوئي','من شبه الموصل إلى البوابات'];
// The chapter index remains usable when the separate curriculum module fails
// to load. Those fallback entries intentionally contain no lesson details.
export function homeLessons(chapters){
  return chapters.flatMap(c=>(Array.isArray(c.lessons)?c.lessons:[]).map((lesson,i)=>({hash:`#lesson-${c.id}-${i+1}`,title:lesson.title})));
}
export function signalPath(amplitude,period){
  const a=Number(amplitude),t=Number(period);
  if(!Number.isFinite(a)||!Number.isFinite(t)||a<0||a>5||t<=0)throw new RangeError('Invalid signal controls');
  return Array.from({length:201},(_,i)=>`${i?'L':'M'}${(40+i*2).toFixed(2)} ${(110-a*17*Math.sin(2*Math.PI*(i/25)/t)).toFixed(2)}`).join(' ');
}
export function installHomeExperience(chapters,storage){
  const $=s=>document.querySelector(s);
  const format=new Intl.NumberFormat('ar-EG');
  const lessons=homeLessons(chapters);
  document.querySelectorAll('.chapter-card').forEach((card,i)=>{
    card.dataset.unit=String(chapters[i].unit);
    const symbol=document.createElement('span');symbol.className='chapter-symbol';symbol.setAttribute('aria-hidden','true');symbol.textContent=symbols[i];
    card.querySelector('.card-open').replaceWith(symbol);
    const topic=document.createElement('span');topic.className='chapter-topic';topic.textContent=topics[i];card.append(topic);
    card.querySelector('small').textContent+=` · ${format.format(Array.isArray(chapters[i].lessons)?chapters[i].lessons.length:0)} دروس`;
  });
  $('#lesson-total').textContent=format.format(lessons.length);
  document.querySelectorAll('[data-unit-filter]').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('[data-unit-filter]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    const unit=button.dataset.unitFilter;
    document.querySelectorAll('.chapter-card').forEach(card=>{card.hidden=unit!=='all'&&card.dataset.unit!==unit;});
    $('#chapter-count').textContent=`${format.format(unit==='all'?chapters.length:chapters.filter(c=>String(c.unit)===unit).length)} فصول`;
  }));
  const refreshResume=()=>{const saved=storage.read('fizia-last-lesson','');const lesson=lessons.find(l=>l.hash===saved);$('#resume-learning').hidden=!lesson;if(lesson){$('#resume-learning').href=lesson.hash;$('#resume-title').textContent=lesson.title;}};
  const remember=()=>{if(lessons.some(l=>l.hash===location.hash))storage.write('fizia-last-lesson',location.hash);refreshResume();};
  window.addEventListener('hashchange',remember);remember();
  $('#discover-lesson').disabled=lessons.length===0;
  $('#discover-lesson').addEventListener('click',()=>{if(!lessons.length)return;const number=new Uint32Array(1);crypto.getRandomValues(number);location.hash=lessons[number[0]%lessons.length].hash;});
  const readButton=$('#reading-toggle');const setReading=value=>{document.documentElement.dataset.reading=value?'large':'normal';readButton.setAttribute('aria-pressed',String(value));readButton.setAttribute('aria-label',value?'حجم القراءة العادي':'تكبير نص الدروس');};
  setReading(storage.read('fizia-large-reading',false)===true);readButton.addEventListener('click',()=>{const value=readButton.getAttribute('aria-pressed')!=='true';setReading(value);storage.write('fizia-large-reading',value);});
  const motion=$('#motion-toggle');const preference=matchMedia('(prefers-reduced-motion: reduce)');let paused=storage.read('fizia-interface-motion',false)===true;
  const updateMotion=()=>{const stop=paused||preference.matches;document.documentElement.dataset.motion=stop?'paused':'running';motion.disabled=preference.matches;motion.setAttribute('aria-pressed',String(stop));motion.setAttribute('aria-label',preference.matches?'الحركة متوقفة حسب إعداد جهازك':stop?'تشغيل حركة الواجهة':'إيقاف حركة الواجهة');motion.querySelector('.tool-label').textContent=preference.matches?'عرض ثابت':stop?'تشغيل الحركة':'إيقاف الحركة';};
  motion.addEventListener('click',()=>{paused=!paused;storage.write('fizia-interface-motion',paused);updateMotion();});preference.addEventListener('change',updateMotion);updateMotion();
  let round=-1;const targets=[[2,4],[4,2],[3,6]];const amplitude=$('#signal-amplitude'),period=$('#signal-period');
  const draw=()=>{$('#signal-path').setAttribute('d',signalPath(amplitude.value,period.value));$('#signal-peak').textContent=`${amplitude.value} V`;$('#signal-period-value').textContent=`${period.value} s`;};
  amplitude.addEventListener('input',draw);period.addEventListener('input',draw);draw();
  $('#signal-challenge').addEventListener('click',()=>{round=(round+1)%targets.length;$('#signal-target').hidden=false;$('#signal-target').removeAttribute('hidden');$('#signal-target').setAttribute('d',signalPath(...targets[round]));$('#signal-check').hidden=false;$('#signal-challenge').textContent='موجة تانية';$('#signal-feedback').textContent=`الجولة ${format.format(round+1)} من٣: طابق الخط الأزرق مع الخط النحاسي المتقطع. جرّب المقبضين.`;});
  $('#signal-check').addEventListener('click',()=>{if(round<0)return;const [a,t]=targets[round];const peak=Number(amplitude.value)===a,cycle=Number(period.value)===t;$('#signal-feedback').textContent=peak&&cycle?'ممتاز! طابقت القيمة العظمى والزمن الدوري. جرّب موجة تانية.':!peak&&!cycle?'عدّل ارتفاع الموجة والمسافة الزمنية بين قمتين.':!peak?'الزمن الدوري مضبوط؛ عدّل القيمة العظمى.':'القيمة العظمى مضبوطة؛ عدّل الزمن الدوري.';});
}
