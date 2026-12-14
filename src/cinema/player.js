import {films} from './films.js';
import {renderer} from './frame.js';
import {soundtrack} from './sound.js';
import {cues} from './cues.js';

const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const pad=n=>String(n).padStart(2,'0');
const clock=t=>(t>=3600?Math.floor(t/3600)+':':'')+pad(Math.floor(t/60)%60)+':'+pad(Math.floor(t%60));
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const prose=t=>safe(t).replace(/\[\[(.+?)\]\]/g,'<bdi dir="ltr">$1</bdi>');
const fold=t=>t.replace(/[\u064b-\u065fـ\[\]]/g,'').replace(/[إآأ]/g,'ا').replace(/ى/g,'ي').toLowerCase();
const intros=f=>f.scenes.filter(s=>s.intro);
const lessonCount=f=>ar(intros(f).length)+(intros(f).length>10?' درسًا':' دروس');
const position=n=>'fizia-cinema-time-'+n;
const ids=['التيار','المجال','الفيض','الطور','الفوتون','الطيف','الليزر','الإشارة'];
const anchor=(f,lesson)=>'#film-'+f.number+(lesson?'-'+lesson:'');
const asset=n=>new URL('./covers/'+n+'.webp',import.meta.url).href;
function hall(root,storage){
  const last=films[storage.read('fizia-cinema-last',0)-1];
  const time=f=>Math.max(0,Math.min(f.duration,+storage.read(position(f.number),0)||0));
  const continueFilm=last&&time(last)>1&&time(last)<last.duration;
  root.innerHTML=`<header class="reel-hero">
    <div><a href="#home">فيزيا لاب</a> / قاعة العرض
    <h1>الفيزياء في حركة</h1>
    <p>تابع مسار الشحنة، واقرأ المؤشر، وأوقف المشهد قبل ظهور الحل.</p>
    ${continueFilm?`<a class="reel-resume" href="${anchor(last)}">▶ أكمل فيلم ${ids[last.number-1]} من <bdi>${clock(time(last))}</bdi></a>`:''}</div>
    <svg viewBox="0 0 270 130" aria-hidden="true"><defs><pattern id="ph-grid" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M15 0H0V15" fill="none" stroke="#c1fffe" opacity=".19"/></pattern></defs>
    <rect fill="url(#ph-grid)" width="270" height="130"/><path d="M0 65H270" stroke="#b6cbf366"/>
    ${[0,1].map((k)=>`<path fill="none" stroke="${k?'#f9b465':'#7ff9ef'}" stroke-width="2.5" d="${Array.from({length:271},(_,x)=>(x?'L':'M')+x+' '+(65+(k?26:47)*Math.sin(x/21+k*1.57))).join('')}"/>`).join('')}
    <path class="scanline" d="M1 1V129" stroke="#fff" stroke-width="2"/></svg></header>
    <div class="reel-band"><b>أفلام الفصول الثمانية</b><span>${ar(films.flatMap(intros).length)} درسًا · ${ar(films.flatMap(f=>f.scenes).filter(s=>s.quiz).length)} وقفة سؤال</span></div>
    <div class="reel-grid">${films.map(f=>{
      const n=f.number,t=time(f);
      return `<a href="${anchor(f)}" class="reel-card" style="--tint:${f.accent}">
        <div class="reel-image"><img width="880" height="480" alt="" src="${asset(n)}"><i style="width:${100*t/f.duration}%"></i></div>
        <div class="reel-info"><small>الفصل ${ar(n)} · ${lessonCount(f)}</small><bdi>${clock(f.duration)}</bdi></div>
        <strong>${safe(f.title)}</strong>
        <span class="reel-go"><span aria-hidden="true">▶</span> ${t>=f.duration?'أعد المشاهدة':t>1?'كمّل من <bdi>'+clock(t)+'</bdi>':'شاهد الفيلم'}</span>
      </a>`;
    }).join('')}</div>`;
}
const button=(id,t,label=t)=>`<button type="button" data-do="${id}" aria-label="${label}" title="${label}">${t}</button>`;
const option=(value,label)=>`<option value="${value}">${label}</option>`;
export function openCinema(root,n,lesson,storage){
  const film=films[n-1];
  if(!film){hall(root,storage);return null}
  const {duration,scenes}=film,chapters=intros(film);
  const start=chapters[lesson-1],stored=Number(storage.read(position(n),0));
  let t=start?.start??(stored>0&&stored<duration?stored:0);
  const events=cues.filter(e=>e.film===n);
  const actions=new Map();
  for(const [index,event] of events.entries()){
    if(!actions.has(event.scene))actions.set(event.scene,[]);
    actions.get(event.scene).push({index,event});
  }
  const recorded=events.some(e=>e.real);
  const key='fizia-cinema-favs-'+n,settings='fizia-cinema-prefs';
  const prefs=storage.read(settings,{})||{};
  const rates=[.5,.75,1,1.25,1.5,2];
  let rate=rates.includes(prefs.rate)?prefs.rate:1;
  let mode=['real','off','all'].includes(prefs.mode)?prefs.mode:'all';
  let volume=Number.isInteger(prefs.volume)&&prefs.volume>=0&&prefs.volume<=100?prefs.volume:100;
  let hold=!!prefs.hold, repeat=false;
  const marks=storage.read(key,[]);
  const saved=new Set(Array.isArray(marks)?marks.filter(i=>scenes[i]):[]);
  const $=s=>root.querySelector(s),get=id=>$('[data-do="'+id+'"]');
  const ctrl=new AbortController(),listen=(target,event,fn)=>target.addEventListener(event,fn,{signal:ctrl.signal});
  root.innerHTML=`<div class="reel-bar"><a href="#films">→ قاعة الأفلام</a><span>الفصل ${ar(n)}</span>
    <select aria-label="تغيير الفيلم" id="reel-change">${films.map(f=>option(f.number,ar(f.number)+' · '+ids[f.number-1])).join('')}</select></div>
    <h1 class="reel-title">${safe(film.title)}</h1>
    <div class="reel-stage" style="--tint:${film.accent}">
      <div class="reel-picture" role="group"><div class="reel-crop"><canvas width="1280" height="720" role="img" aria-label="رسم متحرك" aria-describedby="reel-caption"></canvas></div>
        <p class="reel-loading" role="status">تجهيز الرسوم والمعادلات…</p></div>
      <div class="reel-panel">
      <div class="reel-seek" dir="ltr"><bdi id="reel-elapsed"></bdi><div><div class="reel-notches">${chapters.slice(1).map(s=>`<i style="left:${s.start/duration*100}%"></i>`).join('')}</div>
        <input id="reel-time" aria-label="موضع العرض بالثواني" type="range" min="0" max="${duration}" step=".1" value="${t}"></div><bdi>${clock(duration)}</bdi></div>
      <div class="reel-buttons">
        ${button('play','▶ تشغيل','تشغيل')}${button('prev','⟶','المشهد السابق')}${button('again','↻','أعد المشهد')}${button('next','⟵','المشهد التالي')}
        <select id="reel-rate" dir="ltr" aria-label="سرعة العرض">${rates.map(v=>option(v,v+'×')).join('')}</select>
        <select id="reel-audio" aria-label="نوع المؤثرات">${option('all','كل المؤثرات')+option('real','التسجيلات فقط')+option('off','كتم الصوت')}</select>
        ${button('zoom','تكبير الرسم')}${button('full','⛶','ملء الشاشة')}
      </div>
      <div class="reel-inline">${button('answer','اكشف الإجابة')}<span id="reel-event"></span></div>
      <div id="reel-caption" dir="rtl"></div>
      <div class="reel-quiet" hidden>الفصل ده فيه تمثيل تعليمي فقط. اختَر «كل المؤثرات» لسماعه.</div>
      <div class="reel-warning" hidden role="status">تعذّر تحميل بعض الأصوات. العرض المرئي مستمر.</div>
      </div>
    </div>
    <div class="reel-strip">
      <label>مستوى الصوت <input id="reel-volume" type="range" dir="ltr" min="0" max="100" value="${volume}"><output for="reel-volume">${ar(volume)}٪</output></label>
      <label><input id="reel-hold" type="checkbox"> توقّف قبل الحل</label>
      ${button('repeat','تكرار المشهد')}${button('save','☆ احفظ المشهد')}${button('read','تكبير الشرح')}
      <a id="reel-lesson">افتح الدرس في المعمل ←</a>
    </div>
    <div class="reel-current"><strong></strong> <span></span></div>
    <div class="reel-shelf">
      <div class="reel-tools"><label>ابحث في الفيلم<input type="search" id="reel-find" placeholder="اكتب كلمة من الشرح"></label>
        <label>عرض<select id="reel-kind">${[['chapters','فهرس الدروس'],['all','كل المشاهد'],['live','حركة الأجهزة والظواهر'],['foley','دليل المؤثرات'],['example','أمثلة محلولة'],['quiz','أسئلة'],['saved','محفوظاتي']].map(a=>option(...a)).join('')}</select></label></div>
      <div id="reel-list" aria-label="انتقل إلى المشهد"></div>
    </div>
    <details class="reel-help"><summary>عن الرسم والصوت ومفاتيح المشغّل</summary>
    <p>الأبعاد والسرعات في الرسوم تقريبية لتتبّع الظاهرة. القيم والوحدات مذكورة في المشهد. يتغيّر المثال عند الانتقال إلى المسألة، فاقرأ معطياتها أولًا.</p>
    <p>اختر «دليل المؤثرات» في فهرس الفيلم وابحث عن حركة محددة للرجوع إلى اللحظة التي تسبقها. يظل اختيارك للصوت ساريًا عند التنقل.</p>
    <p>اختَر «التسجيلات فقط» لسماع أصوات الأجهزة دون التمثيل التعليمي للظواهر الصامتة. يحفظ المتصفّح موضعك وتفضيلاتك على هذا الجهاز عند إتاحة التخزين.</p>
    <p>المسافة للتشغيل والإيقاف. السهمان للتنقّل خمس ثوانٍ، وعند تحديد شريط الزمن ينتقل السهم عُشر ثانية. اضغط <bdi>M</bdi> للكتم و<bdi>F</bdi> لملء الشاشة.</p></details>`;
  const stage=$('.reel-stage'),canvas=$('canvas'),seek=$('#reel-time'),elapsed=$('#reel-elapsed');
  const kind=$('#reel-kind'),find=$('#reel-find'),list=$('#reel-list'),caption=$('#reel-caption');
  const select=$('#reel-audio'),audio=soundtrack(events,()=>{if(!ctrl.signal.aborted)$('.reel-warning').hidden=false});
  const on=(btn,fn)=>listen(get(btn),'click',fn);
  function reading(v){
    stage.classList.toggle('reading',v);flag('read',v);
    get('read').textContent=v?'إخفاء الشرح المكبّر':'تكبير الشرح';
    get('read').title=get('read').textContent;
    get('read').setAttribute('aria-label',get('read').textContent);
  }
  function transcript(s,answer){
    const ref=s.reference||(!s.intro&&s.context),prior=s.prior?.at(-1);
    caption.innerHTML=(ref?'<small>'+prose(ref)+'</small>':'')+
      (prior?'<small>من الخطوة السابقة · '+prose(prior)+'</small>':'')+
      prose(answer?s.answer:s.text);
    if(!s.formula||ref)return;
    for(const formula of s.formula.split(/\\qq?uad/).map(x=>x.trim()).filter(x=>x&&x!==';')){
      const line=document.createElement('div');
      line.dir='ltr';line.className='reel-law';
      if(window.katex)window.katex.render(formula,line,{throwOnError:false,strict:'ignore'});
      else line.textContent=formula;
      caption.append(line);
    }
  }
  let paint,playing=false,frameId=0,origin=performance.now(),from=t,prev=-1,stamp='',lastSaved=-1,lastTick=-100;
  let current,pausedAt=-1,lastMode=mode==='off'?'all':mode;
  const where=time=>scenes.findLast(s=>s.start<=time)||scenes[0];
  const now=()=>playing?Math.min(duration,from+(performance.now()-origin)*rate/1000):t;
  const persist=()=>{storage.write(position(n),t);storage.write('fizia-cinema-last',n)};
  const preferences=()=>storage.write(settings,{mode,rate,hold,volume});
  function flag(b,v){get(b).setAttribute('aria-pressed',String(v))}
  function mark(){
    const marked=saved.has(current.id);
    get('save').textContent=marked?'★ محفوظ':'☆ احفظ المشهد';
    get('save').setAttribute('aria-label',marked?'أزِل من محفوظاتي':'احفظ المشهد');
    flag('save',marked);
  }
  let selected;
  function highlight(){
    const id=kind.value==='chapters'&&!find.value?chapters[current.lesson-1].id:current.id;
    const row=kind.value==='foley'?nearestAction():list.querySelector('[data-id="'+id+'"]');
    if(row===selected)return;
    selected?.removeAttribute('aria-current');
    selected=row;selected?.setAttribute('aria-current','true');
  }
  function nearestAction(){
    const group=actions.get(current.id)||[];
    const entry=group.find(x=>x.event.end>t)??group.at(-1);
    return entry&&list.querySelector('[data-cue="'+entry.index+'"]');
  }
  function fill(){
    const term=fold(find.value.trim());
    if(kind.value==='foley'){
      list.innerHTML=events.map((e,i)=>{
        const s=scenes[e.scene],type=e.real?'تسجيل جهاز':'تمثيل تعليمي';
        if(term&&!fold([s.heading,e.label,type].join(' ')).includes(term))return '';
        return `<button type="button" data-id="${s.id}" data-cue="${i}"><bdi>${clock(e.start)}</bdi><span><b>${safe(e.label)}</b><small>${type} · ${safe(s.heading)}</small></span></button>`;
      }).join('')||'<p>لا توجد مؤثرات مطابقة.</p>';
      highlight();return;
    }
    const source=kind.value==='chapters'&&!term?chapters:scenes;
    list.innerHTML=source.filter(s=>(['chapters','all'].includes(kind.value)||(kind.value==='saved'?saved.has(s.id):s[kind.value]))&&
      (!term||fold([s.heading,s.tag,s.text,s.topic].join(' ')).includes(term))).map(s=>`<button type="button" data-id="${s.id}"><bdi>${clock(s.start)}</bdi>
      <span><b>${safe(s.heading)}</b>${s.intro?'':' · '+safe(s.tag)+'<small>'+prose(s.text)+'</small>'}</span></button>`).join('')||'<p>لا توجد مشاهد مطابقة.</p>';
    highlight();
  }
  function render(){
    current=where(t);
    const s=current,p=(t-s.start)/s.d,answer=s.quiz&&p>=.5;
    paint?.(s,p);
    const id=s.id+(answer?'a':'q');
    if(id!==stamp){
      stamp=id;
      get('answer').hidden=!s.quiz||!!answer;
      $('#reel-lesson').href=film.link(s.lesson).replace('./index.html','');
      $('.reel-current strong').textContent=s.heading;
      $('.reel-current span').textContent=' · '+(answer?'الإجابة':s.tag)+' · '+s.pages;
      transcript(s,answer);
      canvas.setAttribute('aria-label',s.heading+'، '+s.topic+'، '+(answer?'الإجابة':s.tag));
      mark();highlight();
    }
    const cued=mode==='off'?null:actions.get(s.id)?.findLast(({event:e})=>t>=e.start&&t<e.end+.45&&(e.real||mode==='all'))?.event;
    const message=cued?(cued.real?'تسجيل · ':'تمثيل تعليمي · ')+cued.label:'';
    if($('#reel-event').textContent!==message)$('#reel-event').textContent=message;
    if(prev!==Math.floor(t*10)){
      if(kind.value==='foley')highlight();
      prev=Math.floor(t*10);seek.value=String(t);elapsed.textContent=clock(t);
      seek.setAttribute('aria-valuetext',clock(t)+' من '+clock(duration));
      seek.style.setProperty('--played',100*t/duration+'%');
    }
    if(playing){
      audio.update(t,rate,mode,now);
      if(Math.abs(lastSaved-t)>3){persist();lastSaved=t}
    }
  }
  function showState(){
    const text=playing?'إيقاف':t===duration?'من البداية':pausedAt===current.id?'أظهر الحل':'تشغيل';
    get('play').textContent=(playing?'Ⅱ ':'▶ ')+text;
    get('play').setAttribute('aria-label',text);get('play').title=text;
    stage.dataset.playing=String(playing);
  }
  function sync(){
    from=t;origin=performance.now();lastTick=-100;audio.reset();
    render();showState();persist();
  }
  function pause(){
    playing=false;cancelAnimationFrame(frameId);audio.reset();persist();showState();
  }
  function seekTo(pos){
    t=Math.max(0,Math.min(duration,pos));pausedAt=-1;
    if(t===duration)pause();
    sync();
  }
  function tick(ms){
    if(!playing)return;
    if(ms-lastTick>=1000/26){
      lastTick=ms;
      const next=now(),s=current,middle=s.start+s.d/2,end=s.start+s.d;
      if(hold&&s.quiz&&t<middle&&next>=middle){
        t=middle-.05;pausedAt=s.id;pause();render();return;
      }
      if(repeat&&next>=end){seekTo(s.start)}
      else{
        t=next;render();
        if(t>=duration){pause();return}
      }
    }
    frameId=requestAnimationFrame(tick);
  }
  function play(){
    if(!paint)return;
    if(playing){pause();return}
    if(mode!=='off')audio.enable();
    if(t>=duration)t=0;
    if(pausedAt===current.id)t=current.start+current.d/2;
    pausedAt=-1;playing=true;sync();frameId=requestAnimationFrame(tick);
  }
  function sound(next){
    mode=next;select.value=mode;
    $('.reel-quiet').hidden=recorded||mode!=='real';
    if(mode!=='off'){lastMode=mode;if(playing)audio.enable()}
    preferences();sync();
  }
  async function full(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else if(stage.requestFullscreen)await stage.requestFullscreen();
      else stage.classList.toggle('expanded');
    }catch{stage.classList.toggle('expanded')}
    resize();
  }
  function resize(){
    const v=document.fullscreenElement===stage||stage.classList.contains('expanded');
    get('full').setAttribute('aria-label',v?'الخروج من ملء الشاشة':'ملء الشاشة');
    get('full').title=get('full').getAttribute('aria-label');
    stage.style.setProperty('--panel',Math.ceil($('.reel-panel').getBoundingClientRect().height)+'px');
  }
  $('#reel-change').value=n;
  $('#reel-rate').value=rate;select.value=mode;$('#reel-hold').checked=hold;
  get('play').disabled=true;flag('repeat',repeat);reading(false);
  $('.reel-quiet').hidden=recorded||mode!=='real';
  render();fill();showState();
  listen($('#reel-change'),'change',e=>{location.hash='film-'+e.target.value});
  listen($('#reel-rate'),'change',e=>{rate=Number(e.target.value);preferences();sync()});
  audio.volume(volume/100);
  listen($('#reel-volume'),'input',e=>{
    volume=Number(e.target.value);
    audio.volume(volume/100);
    $('output[for="reel-volume"]').value=ar(volume)+'٪';
    preferences();
  });
  listen(select,'change',()=>sound(select.value));
  listen($('#reel-hold'),'change',e=>{hold=e.target.checked;preferences()});
  listen(seek,'input',()=>seekTo(Number(seek.value)));
  listen(find,'input',fill);listen(kind,'change',fill);
  listen(list,'click',e=>{
    const entry=e.target.closest('[data-id]');
    if(!entry)return;
    const event=events[Number(entry.dataset.cue)],scene=scenes[Number(entry.dataset.id)];
    // In rapid sequences the lead-in must never replay the preceding action.
    const previous=event&&events[Number(entry.dataset.cue)-1];
    seekTo(event?Math.max(scene.start,previous?.end??0,event.start-.85):scene.start);
    stage.scrollIntoView({block:'nearest',behavior:'instant'});
    get('play').focus({preventScroll:true});
  });
  on('play',play);listen(canvas,'click',play);
  on('read',()=>reading(!stage.classList.contains('reading')));
  on('again',()=>seekTo(current.start));
  on('prev',()=>seekTo(scenes[current.id-1]?.start??0));
  on('next',()=>seekTo(scenes[current.id+1]?.start??duration));
  on('answer',()=>seekTo(current.start+current.d/2));
  on('repeat',()=>{repeat=!repeat;flag('repeat',repeat)});
  on('save',()=>{
    if(saved.has(current.id))saved.delete(current.id);else saved.add(current.id);
    storage.write(key,[...saved]);mark();if(kind.value==='saved')fill();
  });
  on('full',full);
  const picture=$('.reel-picture');
  function zoom(v){
    stage.classList.toggle('zoomed',v);
    picture.tabIndex=v?0:-1;
    picture.setAttribute('aria-label',v?'الرسم المكبّر، حرّكه باللمس أو بأسهم الاتجاهات':'إطار الفيلم');
    flag('zoom',v);
    const btn=get('zoom');
    btn.textContent=v?'الإطار كاملًا':'تكبير الرسم';
    btn.setAttribute('aria-label',btn.textContent);btn.title=btn.textContent;
    if(v){
      picture.scrollLeft=(picture.scrollWidth-picture.clientWidth)/2;
      picture.scrollTop=0;
    }
    resize()
  }
  zoom(false);
  on('zoom',()=>zoom(!stage.classList.contains('zoomed')));
  const observer=new ResizeObserver(resize);observer.observe($('.reel-panel'));
  listen(document,'fullscreenchange',resize);
  listen(document,'keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented)return;
    if(e.key==='Escape'&&stage.classList.contains('expanded')){stage.classList.remove('expanded');resize();return}
    if(e.target.closest('select,input,textarea,summary,[contenteditable]'))return;
    if(e.target===picture&&e.key.startsWith('Arrow'))return;
    if(e.code==='KeyZ')zoom(!stage.classList.contains('zoomed'));
    else if(e.code==='Space'&&!e.target.closest('button,a'))play();
    else if(e.code==='ArrowRight')seekTo(t+5);
    else if(e.code==='ArrowLeft')seekTo(t-5);
    else if(e.code==='KeyM')sound(mode==='off'?lastMode:'off');
    else if(e.code==='KeyF')full();
    else return;
    e.preventDefault();
  });
  listen(document,'visibilitychange',()=>{if(document.hidden&&playing)pause()});
  listen(window,'pagehide',()=>{if(playing)pause()});
  renderer(canvas,film).then(p=>{
    if(ctrl.signal.aborted)return;
    paint=p;render();$('.reel-loading').remove();get('play').disabled=false;
  }).catch(()=>{
    if(!ctrl.signal.aborted)$('.reel-loading').innerHTML='تعذّر تجهيز الرسم. <a href="#films">ارجع للقاعة وحاول تاني</a>';
  });
  return ()=>{
    if(playing)pause();
    ctrl.abort();observer.disconnect();audio.dispose();cancelAnimationFrame(frameId);
    if(document.fullscreenElement===stage)document.exitFullscreen().catch(()=>{});
  };
}
