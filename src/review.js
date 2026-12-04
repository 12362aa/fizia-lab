const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
import { detailedRevision, renderRevisionTopic } from './chapter-revision.js';
import { installExamPapers } from './exam-papers.js';

const digits=value=>new Intl.NumberFormat('ar-EG').format(value);
const normalized=value=>String(value??'').replace(/\s+/g,' ').trim();
const TRAINING_NOTE='أسئلة أصلية للتعلّم: نصفها اختيار من متعدد ونصفها مقالي، ولا تمثل مواصفة رسمية لامتحان ٢٠٢٧.';

function hash(text) {
  let value=2166136261;
  for(const character of text){value^=character.codePointAt(0);value=Math.imul(value,16777619);}
  return (value>>>0).toString(36);
}

/** Reuse the chapter questions and their reviewed model answers; no new physics is generated. */
export function collectQuestionBank(chapters) {
  if(!Array.isArray(chapters))throw new TypeError('chapters must be an array');
  return chapters.map((chapter,index)=>{
    const id=String(chapter.id||`chapter-${index+1}`),seen=new Set(),questions=[];
    const sources=[{content:chapter,href:`#${id}`,title:chapter.title},...(Array.isArray(chapter.lessons)?chapter.lessons:[]).map((lesson,lessonIndex)=>({content:lesson,href:`#lesson-${id}-${lessonIndex+1}`,title:lesson.title}))];
    for(const source of sources)for(const raw of Array.isArray(source.content?.quiz)?source.content.quiz:[]){
      const prompt=normalized(raw?.prompt);if(!prompt||seen.has(prompt))continue;
      const isMCQ=raw.type==='mcq';
      const modelAnswer=normalized(raw.modelAnswer||raw.answer||'');
      if(isMCQ&&(!Array.isArray(raw.options)||raw.options.length<2||!raw.options.every(option=>typeof option==='string'&&option.trim())||!Number.isInteger(raw.answerIndex)||raw.answerIndex<0||raw.answerIndex>=raw.options.length))continue;
      if(!isMCQ&&!modelAnswer)continue;
      seen.add(prompt);
      questions.push({...raw,type:isMCQ?'mcq':'written',prompt,modelAnswer,id:`${id}-${hash(prompt)}`,chapterId:id,chapterNumber:chapter.number||index+1,chapterTitle:String(chapter.title||id),sourceTitle:String(source.title||chapter.title||id),sourceHref:source.href});
    }
    return {id,title:String(chapter.title||id),number:chapter.number||index+1,questions,pairCount:Math.min(questions.filter(q=>q.type==='mcq').length,questions.filter(q=>q.type==='written').length)};
  });
}

/** Fixed models rotate through the question bank while preserving equal types in EACH chapter. */
export function createPracticeExam(chapters,{chapterIds=null,model='A',pairsPerChapter=1}={}) {
  if(!['A','B','C'].includes(model))throw new RangeError('model must be A, B or C');
  if(![1,2].includes(pairsPerChapter))throw new RangeError('pairsPerChapter must be 1 or 2');
  if(chapterIds!==null&&!Array.isArray(chapterIds))throw new TypeError('chapterIds must be an array or null');
  const banks=collectQuestionBank(chapters),selected=chapterIds===null?banks:banks.filter(bank=>chapterIds.includes(bank.id));
  const questions=[],included=[],skipped=[],offset=['A','B','C'].indexOf(model)*pairsPerChapter;
  for(const bank of selected){
    if(bank.pairCount===0){skipped.push(bank.id);continue;}
    const pairs=Math.min(pairsPerChapter,bank.pairCount);
    included.push(bank.id);
    for(const type of ['mcq','written']){
      const pool=bank.questions.filter(question=>question.type===type);
      for(let i=0;i<pairs;i++)questions.push(pool[(offset+i)%pool.length]);
    }
  }
  const ordered=[...questions.filter(q=>q.type==='mcq'),...questions.filter(q=>q.type==='written')];
  return {model,chapterIds:included,skippedChapterIds:skipped,questions:ordered,mcqCount:ordered.filter(q=>q.type==='mcq').length,writtenCount:ordered.filter(q=>q.type==='written').length,id:`practice-${hash(`${model}:${ordered.map(q=>`${q.id}:${q.type==='mcq'?JSON.stringify([q.options,q.answerIndex,q.explanation]):q.modelAnswer}`).join('|')}`)}`};
}

/** Only MCQs are scored automatically. Written answers always need comparison with the model. */
export function gradePracticeExam(exam,responses={}) {
  if(!Array.isArray(exam?.questions))throw new TypeError('exam must contain questions');
  let correct=0,answered=0;const results={};
  for(const question of exam.questions.filter(q=>q.type==='mcq')){
    const value=responses[question.id],hasAnswer=Number.isInteger(value)&&value>=0&&value<question.options.length;
    const isCorrect=hasAnswer&&value===question.answerIndex;
    if(hasAnswer)answered++;if(isCorrect)correct++;
    results[question.id]={answered:hasAnswer,correct:isCorrect};
  }
  return {correct,answered,total:Object.keys(results).length,results};
}

function formulaMarkup(formula) {
  if(typeof formula!=='string'||!formula.trim())return '';
  try {if(window.katex)return `<div class="review-equation" dir="ltr">${window.katex.renderToString(formula,{throwOnError:false,strict:'warn',trust:false})}</div>`;}catch{/* Keep a readable source formula if KaTeX is not ready. */}
  return `<div class="review-equation" dir="ltr"><code>${escapeHtml(formula)}</code></div>`;
}

function readSaved(key,fallback) {try {const value=localStorage.getItem(key),parsed=value?JSON.parse(value):fallback;return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:fallback;}catch{return fallback;}}
function save(key,value) {try {localStorage.setItem(key,JSON.stringify(value));}catch{/* The exercise stays usable with storage blocked. */}}

export function installReview(chapters) {
  if(!Array.isArray(chapters))throw new TypeError('chapters must be an array');
  const main=document.querySelector('#main-content');if(!main)throw new Error('main-content is required');
  if(!document.querySelector('#review-styles')){
    const link=document.createElement('link');link.id='review-styles';link.rel='stylesheet';link.href=new URL('./review.css',import.meta.url).href;document.head.append(link);
  }
  const previous=document.querySelector('#review-view');previous?.remove();
  const container=document.createElement('section');container.id='review-view';container.className='review-page';container.hidden=true;container.setAttribute('aria-label','المراجعة والامتحانات التدريبية');main.append(container);
  const navigation=document.querySelector('#chapter-nav');
  if(navigation&&!navigation.querySelector('[href="#review"]')){
    const links=document.createElement('div');links.className='review-nav-links';links.innerHTML='<a href="#review" class="course-extra-link"><span aria-hidden="true">∑</span> المراجعة العامة</a><a href="#exam" class="course-extra-link"><span aria-hidden="true">✓</span> امتحانات تدريبية</a>';navigation.append(links);
  }
  const grid=document.querySelector('#home-chapters');
  if(grid&&!document.querySelector('#review-home-links')){
    const links=document.createElement('div');links.id='review-home-links';links.className='review-home-links';links.innerHTML='<a href="#review"><strong>لمّ الأفكار في مكان واحد</strong><span>قوانين الفصول وأخطاؤها الشائعة ومداخل إلى تجاربها ←</span></a><a href="#exam"><strong>جرّب امتحانًا تدريبيًا</strong><span>نماذج متوازنة وإجابات مشروحة ومراجعة ذاتية ←</span></a>';grid.after(links);
  }
  const banks=collectQuestionBank(chapters),controller=new AbortController();
  let page='review',reviewChapter='all',reviewQuery='';
  const config=readSaved('fizia-practice-settings',{});
  let selectedIds=Array.isArray(config.chapterIds)?config.chapterIds.filter(id=>banks.some(bank=>bank.id===id&&bank.pairCount>0)):banks.filter(bank=>bank.pairCount>0).map(bank=>bank.id);
  if(selectedIds.length===0)selectedIds=banks.filter(bank=>bank.pairCount>0).map(bank=>bank.id);
  let model=['A','B','C'].includes(config.model)?config.model:'A',pairs=[1,2].includes(config.pairs)?config.pairs:1;
  let exam=null,attempt=null,disposePapers=null;
  function header(title,intro){return `<header class="review-hero"><p class="breadcrumb"><a href="#home">الرئيسية</a><span aria-hidden="true">/</span><span>${title}</span></p><p class="eyebrow">فيزيا لاب · اربط وراجع</p><h1 class="chapter-heading" tabindex="-1">${title}</h1><p>${intro}</p><nav class="review-tabs" aria-label="المراجعة والتدريب"><a href="#review"${page==='review'?' aria-current="page"':''}>المراجعة العامة</a><a href="#exam"${page==='exam'?' aria-current="page"':''}>الامتحانات التدريبية</a></nav></header>`;}
  function chapterCard(chapter,index) {
    const lessons=Array.isArray(chapter.lessons)?chapter.lessons:[];
    const summaries=Array.isArray(chapter.summary)?chapter.summary:[],mistakes=Array.isArray(chapter.commonMistakes)?chapter.commonMistakes:[];
    const formula=chapter.explanation?.formula||chapter.formula;
    const topics=detailedRevision(chapter.id);
    if(topics.length) {
      return `<article class="review-chapter-card has-detailed-revision">
        <header><span class="review-chapter-number">${digits(index+1)}</span><div><h2>${escapeHtml(chapter.title)}</h2><a class="review-text-link" href="#${escapeHtml(chapter.id)}">افتح الفصل وتجربته ←</a></div></header>
        <div class="review-topics"><h3>العلاقات والمسائل المحلولة</h3>${topics.map(topic=>renderRevisionTopic(topic,formulaMarkup,escapeHtml,chapter.id)).join('')}</div>
        <details class="review-details"><summary>أخطاء شائعة</summary><ul>${mistakes.map(item=>`<li>${escapeHtml(item)}</li>`).join('')}</ul></details>
      </article>`;
    }
    return `<article class="review-chapter-card"><header><span class="review-chapter-number">${digits(index+1)}</span><div><h2>${escapeHtml(chapter.title)}</h2><a class="review-text-link" href="#${escapeHtml(chapter.id)}">افتح الفصل وتجربته ←</a></div></header>${formulaMarkup(formula)}${summaries.length?`<ul class="review-summary">${summaries.map(item=>`<li>${escapeHtml(item)}</li>`).join('')}</ul>`:'<p>ملخص هذا الفصل قيد الإعداد.</p>'}${mistakes.length?`<details class="review-details"><summary>قبل الحل: أخطاء شائعة</summary><ul>${mistakes.map(item=>`<li>${escapeHtml(item)}</li>`).join('')}</ul></details>`:''}${lessons.length?`<details class="review-details"><summary>راجع الدروس والقوانين <span>(${digits(lessons.length)})</span></summary><div class="review-lessons">${lessons.map((lesson,lessonIndex)=>`<section><h3><a href="#lesson-${escapeHtml(chapter.id)}-${lessonIndex+1}">${escapeHtml(lesson.title)} ←</a></h3>${formulaMarkup(lesson.explanation?.formula||lesson.formula)}${Array.isArray(lesson.summary)?`<ul>${lesson.summary.map(item=>`<li>${escapeHtml(item)}</li>`).join('')}</ul>`:''}</section>`).join('')}</div></details>`:''}</article>`;
  }
  function reviewCards() {
    const term=reviewQuery.trim().toLocaleLowerCase('ar');
    const matches=chapters.map((chapter,index)=>({chapter,index})).filter(({chapter})=>{
      if(reviewChapter!=='all'&&chapter.id!==reviewChapter)return false;
      if(!term)return true;
      const lessonText=(chapter.lessons||[]).flatMap(lesson=>[lesson.title,...(lesson.summary||[])]);
      const topicText=detailedRevision(chapter.id).flatMap(topic=>[topic.title,...topic.relationships,topic.example]);
      return [chapter.title,...(chapter.summary||[]),...(chapter.commonMistakes||[]),...lessonText,...topicText].join(' ').toLocaleLowerCase('ar').includes(term);
    });
    container.querySelector('#review-result-count').textContent=`${digits(matches.length)} من ${digits(chapters.length)} فصول`;
    container.querySelector('#review-cards').innerHTML=matches.length?matches.map(({chapter,index})=>chapterCard(chapter,index)).join(''):'<div class="review-empty"><strong>لا توجد نتيجة بهذه الكلمة</strong><p>جرّب كلمة من اسم درس أو قانون، أو اختر كل الفصول.</p></div>';
  }
  function renderReview() {
    container.innerHTML=header('المراجعة العامة','استرجع القانون ومعناه، ثم ارجع للتجربة التي توضحه. افتح بطاقة الدروس لتراجع الوحدات والأفكار داخل كل فصل.')+`<div class="review-filter"><label for="review-chapter-filter">الفصول<select id="review-chapter-filter"><option value="all">كل الفصول</option>${chapters.map(chapter=>`<option value="${escapeHtml(chapter.id)}"${reviewChapter===chapter.id?' selected':''}>${escapeHtml(chapter.title)}</option>`).join('')}</select></label><label for="review-query">ابحث في المراجعة<input id="review-query" type="search" value="${escapeHtml(reviewQuery)}" placeholder="مثال: الرنين أو الامتصاص"></label><p id="review-result-count" role="status"></p></div><div class="review-card-grid" id="review-cards"></div>`;
    reviewCards();
  }
  function setupMarkup() {
    return `<section class="exam-setup" aria-labelledby="exam-setup-title"><h2 id="exam-setup-title">كوّن نموذجك</h2><p class="review-training-note">${TRAINING_NOTE}</p><fieldset class="exam-chapter-options"><legend>الفصول الداخلة في التدريب</legend><div>${banks.map(bank=>`<label><input type="checkbox" value="${escapeHtml(bank.id)}" data-exam-chapter ${selectedIds.includes(bank.id)?'checked':''} ${bank.pairCount===0?'disabled':''}><span>${digits(bank.number)}. ${escapeHtml(bank.title)}${bank.pairCount===0?' — الأسئلة قيد الإعداد':''}</span></label>`).join('')}</div></fieldset><div class="exam-all-buttons"><button type="button" data-exam-select="all">اختر كل الفصول</button><button type="button" data-exam-select="none">ألغِ الاختيار</button></div><div class="exam-setup-options"><label for="exam-model">النموذج<select id="exam-model"><option value="A"${model==='A'?' selected':''}>نموذج أ</option><option value="B"${model==='B'?' selected':''}>نموذج ب</option><option value="C"${model==='C'?' selected':''}>نموذج ج</option></select></label><label for="exam-length">حجم التدريب<select id="exam-length"><option value="1"${pairs===1?' selected':''}>سؤالان لكل فصل: اختيار + مقالي</option><option value="2"${pairs===2?' selected':''}>أربعة لكل فصل: اختياران + مقاليان</option></select></label></div><p id="exam-setup-feedback" class="exam-inline-feedback" role="status"></p><button type="button" class="primary-button" id="exam-start">ابدأ النموذج <span aria-hidden="true">←</span></button><p class="review-storage-note">إجاباتك تُحفظ على هذا الجهاز إن أتاح المتصفح التخزين. لا تُرسل إلى أي خادم. التصحيح الآلي لأسئلة الاختيار فقط؛ راجع المقالي مع الإجابة النموذجية.</p></section>`;
  }
  function loadAttempt() {
    const saved=readSaved(`fizia-${exam.id}`,{}),responses={};
    for(const question of exam.questions){const value=saved.responses?.[question.id];if(question.type==='mcq'&&Number.isInteger(value)&&value>=0&&value<question.options.length)responses[question.id]=value;else if(question.type==='written'&&typeof value==='string')responses[question.id]=value.slice(0,12000);}
    attempt={responses,submitted:saved.submitted===true,selfReviewed:Array.isArray(saved.selfReviewed)?saved.selfReviewed.filter(id=>exam.questions.some(q=>q.id===id&&q.type==='written')):[]};
  }
  function persistAttempt(){if(exam&&attempt)save(`fizia-${exam.id}`,attempt);}
  function questionMarkup(question,index,grade) {
    const value=attempt.responses[question.id],submitted=attempt.submitted,feedback=grade.results[question.id];
    const choices=question.type==='mcq'?`<fieldset class="exam-options"><legend class="sr-only">اختيارات السؤال ${digits(index+1)}</legend>${question.options.map((option,optionIndex)=>`<label class="exam-option${submitted&&optionIndex===question.answerIndex?' is-correct-option':''}"><input type="radio" name="${question.id}" value="${optionIndex}" data-question="${question.id}"${value===optionIndex?' checked':''}${submitted?' disabled':''}><span>${escapeHtml(option)}</span></label>`).join('')}</fieldset>`:`<label for="answer-${question.id}" class="sr-only">إجابة السؤال ${digits(index+1)}</label><textarea id="answer-${question.id}" class="exam-written" data-question="${question.id}" maxlength="12000" placeholder="اكتب الفكرة وخطواتك ووحداتك هنا"${submitted?' readonly':''}>${escapeHtml(typeof value==='string'?value:'')}</textarea>`;
    const solution=submitted?`<div class="exam-solution${question.type==='mcq'?(feedback.correct?' is-correct':' is-incorrect'):''}">${question.type==='mcq'?`<strong>${feedback.correct?'إجابة صحيحة':feedback.answered?'الإجابة تحتاج مراجعة':'لم تُجب عن السؤال'}</strong><p>الإجابة: ${escapeHtml(question.options[question.answerIndex])}</p>`:'<strong>إجابة نموذجية للمقارنة</strong>'}${question.modelAnswer?`<p>${escapeHtml(question.modelAnswer)}</p>`:''}${question.explanation?`<p>${escapeHtml(question.explanation)}</p>`:''}${question.type==='written'?`<label class="exam-self-review"><input type="checkbox" data-self-review="${question.id}"${attempt.selfReviewed.includes(question.id)?' checked':''}><span>قارنت إجابتي بالنموذج وراجعت خطواتها</span></label>`:''}<a href="${escapeHtml(question.sourceHref)}" class="review-text-link">ارجع إلى ${escapeHtml(question.sourceTitle)} ←</a></div>`:'';
    return `<article class="exam-question" id="practice-${question.id}"><p class="exam-question-context">الفصل ${digits(question.chapterNumber)} · ${escapeHtml(question.sourceTitle)}</p><h3><span class="exam-question-index">${digits(index+1)}</span>${escapeHtml(question.prompt)}</h3>${choices}${solution}</article>`;
  }
  function resultMarkup(grade) {
    if(!attempt.submitted)return '';
    const blank=grade.total-grade.answered,percentage=grade.total?Math.round(grade.correct/grade.total*100):0;
    return `<section class="exam-results" aria-labelledby="exam-result-title" tabindex="-1"><p class="eyebrow">نتيجة الاختيار من متعدد</p><h2 id="exam-result-title">${digits(grade.correct)} / ${digits(grade.total)} إجابات صحيحة <span>(${digits(percentage)}٪)</span></h2><p>${blank?`لم تُجب عن ${digits(blank)} من أسئلة الاختيار. `:''}النتيجة تخص الاختيار من متعدد وحده. لا توجد درجة آلية للمقالي.</p><p id="exam-self-review-progress" role="status">راجعت ${digits(attempt.selfReviewed.length)} من ${digits(exam.writtenCount)} إجابات مقالية بنفسك.</p></section>`;
  }
  function renderAttempt(focusResults=false) {
    const grade=gradePracticeExam(exam,attempt.responses),answered=exam.questions.filter(q=>q.type==='mcq'?Number.isInteger(attempt.responses[q.id]):normalized(attempt.responses[q.id]).length>0).length;
    container.querySelector('#exam-workspace').innerHTML=`<section class="exam-paper" aria-labelledby="exam-paper-title"><header class="exam-paper-heading"><div><p class="eyebrow">نموذج ${exam.model==='A'?'أ':exam.model==='B'?'ب':'ج'} · ${digits(exam.chapterIds.length)} فصول</p><h2 id="exam-paper-title">${digits(exam.questions.length)} سؤالًا للتدريب</h2><p>${digits(exam.mcqCount)} اختيار + ${digits(exam.writtenCount)} مقالي</p></div><button type="button" id="exam-config-link" class="review-text-link">غيّر إعدادات النموذج ↑</button></header><p class="exam-answered" role="status">سجلت إجابة عن ${digits(answered)} من ${digits(exam.questions.length)} سؤالًا.</p>${resultMarkup(grade)}<form id="practice-exam-form"><h2 class="exam-part-title">الجزء الأول: الاختيار من متعدد</h2>${exam.questions.filter(q=>q.type==='mcq').map((q,index)=>questionMarkup(q,index,grade)).join('')}<h2 class="exam-part-title">الجزء الثاني: الإجابة المقالية</h2>${exam.questions.filter(q=>q.type==='written').map((q,index)=>questionMarkup(q,index+exam.mcqCount,grade)).join('')}<div class="exam-actions">${attempt.submitted?'<button type="button" class="primary-button" id="exam-edit">ارجع لإجاباتك</button>':'<button type="submit" class="primary-button">صحّح الاختيار واعرض نماذج المقالي</button>'}<button type="button" id="exam-clear">امسح إجابات هذا النموذج</button></div></form></section>`;
    if(focusResults)container.querySelector('.exam-results')?.focus();
  }
  function startExam() {
    const selected=[...container.querySelectorAll('[data-exam-chapter]:checked')].map(input=>input.value);
    if(selected.length===0){container.querySelector('#exam-setup-feedback').textContent='اختر فصلًا واحدًا على الأقل.';container.querySelector('[data-exam-chapter]:not(:disabled)')?.focus();return;}
    selectedIds=selected;model=container.querySelector('#exam-model').value;pairs=Number(container.querySelector('#exam-length').value);
    exam=createPracticeExam(chapters,{chapterIds:selectedIds,model,pairsPerChapter:pairs});
    if(exam.questions.length===0){container.querySelector('#exam-setup-feedback').textContent='لا توجد أزواج أسئلة جاهزة للفصول المختارة بعد.';return;}
    save('fizia-practice-settings',{chapterIds:selectedIds,model,pairs});loadAttempt();
    container.querySelector('#exam-setup-feedback').textContent=`جهزنا ${digits(exam.questions.length)} سؤالًا، نصفها اختيار ونصفها مقالي.`;
    renderAttempt();container.querySelector('#exam-paper-title')?.scrollIntoView({block:'start',behavior:'smooth'});
    container.querySelector('#exam-paper-title').setAttribute('tabindex','-1');container.querySelector('#exam-paper-title').focus({preventScroll:true});
  }
  function renderExam() {
    disposePapers?.();
    container.innerHTML=header('امتحانات تدريبية','حل ورقة امتحان مستقلة، أو كوّن تدريبًا قصيرًا من أسئلة الدروس التي تختارها.')+'<div id="exam-paper-root"></div>'+setupMarkup()+'<div id="exam-workspace"></div>';
    disposePapers=installExamPapers(container.querySelector('#exam-paper-root'));
    if(exam&&attempt)renderAttempt();
  }
  function updateAnswered() {
    if(!exam||!attempt)return;
    const answered=exam.questions.filter(q=>q.type==='mcq'?Number.isInteger(attempt.responses[q.id]):normalized(attempt.responses[q.id]).length>0).length;
    const target=container.querySelector('.exam-answered');if(target)target.textContent=`سجلت إجابة عن ${digits(answered)} من ${digits(exam.questions.length)} سؤالًا.`;
  }
  container.addEventListener('input',event=>{
    if(event.target.id==='review-query'){reviewQuery=event.target.value;reviewCards();}
    if(event.target.matches('textarea[data-question]')&&attempt&&!attempt.submitted){attempt.responses[event.target.dataset.question]=event.target.value;persistAttempt();updateAnswered();}
  },{signal:controller.signal});
  container.addEventListener('change',event=>{
    if(event.target.id==='review-chapter-filter'){reviewChapter=event.target.value;reviewCards();}
    if(event.target.matches('input[type="radio"][data-question]')&&attempt&&!attempt.submitted){attempt.responses[event.target.dataset.question]=Number(event.target.value);persistAttempt();updateAnswered();}
    if(event.target.dataset.selfReview&&attempt){const reviewed=new Set(attempt.selfReviewed);if(event.target.checked)reviewed.add(event.target.dataset.selfReview);else reviewed.delete(event.target.dataset.selfReview);attempt.selfReviewed=[...reviewed];persistAttempt();container.querySelector('#exam-self-review-progress').textContent=`راجعت ${digits(attempt.selfReviewed.length)} من ${digits(exam.writtenCount)} إجابات مقالية بنفسك.`;}
  },{signal:controller.signal});
  container.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.dataset.examSelect){container.querySelectorAll('[data-exam-chapter]:not(:disabled)').forEach(input=>{input.checked=button.dataset.examSelect==='all';});}
    if(button.id==='exam-start')startExam();
    if(button.id==='exam-config-link'){const title=container.querySelector('#exam-setup-title');title.setAttribute('tabindex','-1');title.scrollIntoView({block:'start',behavior:'smooth'});title.focus({preventScroll:true});}
    if(button.id==='exam-edit'&&attempt){attempt.submitted=false;attempt.selfReviewed=[];persistAttempt();renderAttempt();container.querySelector('#practice-exam-form input')?.focus();}
    if(button.id==='exam-clear'&&attempt){attempt={responses:{},submitted:false,selfReviewed:[]};persistAttempt();renderAttempt();container.querySelector('#practice-exam-form input')?.focus();}
  },{signal:controller.signal});
  container.addEventListener('submit',event=>{
    if(event.target.id==='practice-exam-form'){event.preventDefault();attempt.submitted=true;persistAttempt();renderAttempt(true);}
  },{signal:controller.signal});
  return {
    show(requestedPage='review'){
      page=requestedPage==='exam'?'exam':'review';
      for(const id of ['home-view','chapter-view','search-view']){const view=document.getElementById(id);if(view)view.hidden=true;}
      document.querySelectorAll('.chapter-link').forEach(link=>link.removeAttribute('aria-current'));
      document.querySelectorAll('.course-extra-link').forEach(link=>{if(link.getAttribute('href')===`#${page}`)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
      container.hidden=false;page==='exam'?renderExam():renderReview();window.scrollTo({top:0});container.querySelector('h1')?.focus({preventScroll:true});
    },
    hide(){disposePapers?.();disposePapers=null;container.hidden=true;document.querySelectorAll('.course-extra-link').forEach(link=>link.removeAttribute('aria-current'));},
    dispose(){disposePapers?.();controller.abort();container.remove();},
  };
}
