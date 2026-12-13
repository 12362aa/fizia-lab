import { installReview } from './review.js';
import { detailedRevision, renderRevisionTopic } from './chapter-revision.js';
import { bindLabFocus } from './lab-focus.js';
import { installHomeExperience } from './home-experience.js';
import { bindLabAudio } from './lab-audio.js';

const DEFAULT_CHAPTERS = [
  { id: 'chapter-1', title: 'التيار الكهربي وقانون أوم وقانونا كيرتشوف', unit: 1, status: 'under-review' },
  { id: 'chapter-2', title: 'التأثير المغناطيسي للتيار الكهربي', unit: 1, status: 'under-review' },
  { id: 'chapter-3', title: 'الحث الكهرومغناطيسي', unit: 1, status: 'under-review' },
  { id: 'chapter-4', title: 'دوائر التيار المتردد', unit: 1, status: 'under-review' },
  { id: 'chapter-5', title: 'ازدواجية الموجة والجسيم', unit: 2, status: 'under-review' },
  { id: 'chapter-6', title: 'الأطياف الذرية', unit: 2, status: 'under-review' },
  { id: 'chapter-7', title: 'الليزر', unit: 2, status: 'under-review' },
  { id: 'chapter-8', title: 'الإلكترونيات الحديثة', unit: 2, status: 'under-review' },
];

const STATUS_LABELS = {
  verified: 'موثّق ومراجع',
  'under-review': 'قيد التوثيق',
  draft: 'مسودة للمراجعة',
  unavailable: 'لم يُتحقق بعد',
};
const STATUS_ALIASES = {
  'قيد التوثيق': 'under-review',
  'متاح للتجربة': 'draft',
  'مسودة للمراجعة': 'draft',
  'موثّق ومراجع': 'verified',
  'موثق ومراجع': 'verified',
  'لم يُتحقق بعد': 'unavailable',
};
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escId = (value) => String(value ?? '').replace(/[^a-zA-Z0-9_-]/g, '-');
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

let chapterData = DEFAULT_CHAPTERS.map(normalizeChapter);
let currentChapterId = null;
let searchTerm = '';
let disposeSimulation = null;
let simulationGeneration = 0;
function clearSimulation() {
  simulationGeneration += 1;
  disposeSimulation?.();
  disposeSimulation = null;
  $('#film-view').hidden = true;
  $('#film-view').replaceChildren();
  $('.film-entry').removeAttribute('aria-current');
}
let reviewUI = null;
const storage = {
  read(key, fallback) {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch { return fallback; }
  },
  write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing may disable storage. */ }
  },
};

function normalizeChapter(raw, index) {
  if (!raw || typeof raw !== 'object') return null;
  const rawUnit = typeof raw.unit === 'string' ? raw.unit : '';
  const rawStatus = raw.status || 'under-review';
  return {
    ...raw,
    id: escId(raw.id || `chapter-${index + 1}`),
    title: String(raw.title || `الفصل ${index + 1}`),
    unit: Number(raw.unit) === 2 || /الحديثة|الثانية/.test(rawUnit) ? 2 : 1,
    status: STATUS_LABELS[rawStatus] ? rawStatus : (STATUS_ALIASES[rawStatus] || 'under-review'),
    lessons: Array.isArray(raw.lessons) ? raw.lessons.map((lesson) => typeof lesson === 'string' ? { title: lesson } : lesson).filter(Boolean) : [],
    summary: Array.isArray(raw.summary) ? raw.summary : [],
    commonMistakes: Array.isArray(raw.commonMistakes) ? raw.commonMistakes : [],
    quiz: Array.isArray(raw.quiz) ? raw.quiz : [],
    sources: Array.isArray(raw.sources) ? raw.sources : [],
  };
}

async function loadCurriculum() {
  // The curriculum stays a local ES module. A small global form is accepted for offline previews.
  try {
    const module = await import('./data/curriculum.js');
    const provided = module.CURRICULUM ?? module.default ?? window.FIZIA_DATA?.chapters;
    if (Array.isArray(provided) && provided.length) chapterData = provided.map(normalizeChapter).filter(Boolean);
  } catch (error) {
    if (Array.isArray(window.FIZIA_DATA?.chapters) && window.FIZIA_DATA.chapters.length) {
      chapterData = window.FIZIA_DATA.chapters.map(normalizeChapter).filter(Boolean);
    } else {
      console.info('Curriculum details are not installed yet; verified chapter index remains visible.', error);
      const notice = $('#source-status');
      if (notice) {
        notice.textContent = 'تعذّر تحميل الدروس. أعد تحميل الصفحة للمحاولة.';
        notice.setAttribute('role', 'status');
      }
    }
  }
}

function chapterCountLabel(count) {
  const digits = new Intl.NumberFormat('ar-EG').format(count);
  return `${digits} ${count === 1 ? 'فصل' : 'فصول'}`;
}

function reviewedChapters() { return storage.read('fizia-reviewed-chapters', []); }

function updateProgress() {
  const reviewed = reviewedChapters();
  const total = chapterData.length;
  const current = reviewed.filter((id) => chapterData.some((chapter) => chapter.id === id)).length;
  const percent = total ? (current / total) * 100 : 0;
  const progress = $('.progress-track');
  $('#progress-value').textContent = `${new Intl.NumberFormat('ar-EG').format(current)} / ${new Intl.NumberFormat('ar-EG').format(total)}`;
  $('#progress-fill').style.width = `${percent}%`;
  progress.setAttribute('aria-valuemax', String(total));
  progress.setAttribute('aria-valuenow', String(current));
  $$('.chapter-link, .chapter-card').forEach((element) => {
    const isReviewed = reviewed.includes(element.dataset.chapterId);
    const marker = element.querySelector('.chapter-check');
    if (marker) {
      marker.textContent = isReviewed ? '✓' : '';
      if (isReviewed) marker.setAttribute('aria-label', 'تم تسجيل مراجعة هذا الفصل');
      else marker.removeAttribute('aria-label');
    }
    element.classList.toggle('is-reviewed', isReviewed);
  });
}

function renderNavigation() {
  const nav = $('#chapter-nav');
  nav.replaceChildren();
  chapterData.forEach((chapter, index) => {
    const anchor = document.createElement('a');
    anchor.className = 'chapter-link';
    anchor.href = `#${chapter.id}`;
    anchor.dataset.chapterId = chapter.id;
    anchor.innerHTML = `<span class="chapter-number">${new Intl.NumberFormat('ar-EG').format(index + 1)}</span><span>${escapeHtml(chapter.title)}</span><span class="chapter-check"></span>`;
    nav.append(anchor);
  });

  const home = $('#home-chapters');
  home.replaceChildren();
  chapterData.forEach((chapter, index) => {
    const link = document.createElement('a');
    link.className = 'chapter-card';
    link.href = `#${chapter.id}`;
    link.dataset.chapterId = chapter.id;
    link.innerHTML = `<span class="chapter-card-top"><span class="card-index">${new Intl.NumberFormat('ar-EG').format(index + 1)}</span><span class="card-open" aria-hidden="true">↗</span></span><strong>${escapeHtml(chapter.title)}</strong><small>الفصل ${new Intl.NumberFormat('ar-EG').format(index + 1)} · ${chapter.unit === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'}</small>`;
    home.append(link);
  });
  $('#chapter-count').textContent = chapterCountLabel(chapterData.length);
  const first = chapterData[0];
  $('#start-learning').href = first ? `#${first.id}` : '#home';
  updateProgress();
}

function htmlParagraph(text) {
  if (Array.isArray(text)) return text.map((line) => `<p>${escapeHtml(line)}</p>`).join('');
  if (typeof text === 'string' && text.trim()) return `<p>${escapeHtml(text)}</p>`;
  return '';
}

function sectionCard(id, title, content, ordinal) {
  if (!content) return '';
  return `<section class="lesson-card" id="${id}"><h2><span class="section-index">${new Intl.NumberFormat('ar-EG').format(ordinal)}</span>${escapeHtml(title)}</h2>${content}</section>`;
}

function renderSimulation(chapter) {
  const sim = chapter.simulation;
  const description = typeof sim === 'string' ? sim : sim?.description;
  const mountId = escId(typeof sim === 'object' ? sim?.mountId : '');
  const number = Number(chapter.number || chapter.id.replace('chapter-', ''));
  if (chapter.simulation && number >= 1 && number <= 8) {
    const targetId = mountId || `simulation-chapter-${number}`;
    const generation = simulationGeneration;
    queueMicrotask(async () => {
      const mount = document.getElementById(targetId);
      if (!mount?.isConnected || generation !== simulationGeneration) return;
      try {
        const module = await import(`./simulations/chapter${number}.js`);
        if (mount.isConnected && generation === simulationGeneration) {
          const disposeLab = module[`mountChapter${number}Simulation`](mount, { mode: sim?.mode, lesson: chapter });
          const disposeFocus = bindLabFocus(mount, chapter.title);
          const disposeAudio = bindLabAudio(mount, { chapterNumber: number, mode: sim?.mode, title: chapter.title });
          disposeSimulation = () => { disposeAudio(); disposeFocus(); disposeLab?.(); };
          mount.addEventListener('change', (event) => {
            if (!event.target.matches('select[data-mode], select.lab-mode, #c3-mode, #c6-mode')) return;
            const index = chapter.lessons.findIndex((entry) => entry.simulation?.mode === event.target.value);
            if (index >= 0) window.location.hash = `lesson-${chapter.id}-${index + 1}`;
          });
        }
      } catch (error) {
        if (generation !== simulationGeneration) return;
        console.error(`Chapter ${number} simulation could not be mounted.`, error);
        if (mount.isConnected) mount.innerHTML = '<div class="sim-placeholder"><strong>المحاكاة غير متاحة حاليًا</strong><p>جرّب تحديث الصفحة بعد اكتمال ملف المحاكاة.</p></div>';
      }
    });
    return `<div class="simulation-surface"><div class="sim-mount" id="${targetId}"><div class="sim-placeholder"><span class="sim-orbit" aria-hidden="true">⌁</span><strong>جارٍ تجهيز التجربة</strong><p>نحمّل عناصر التحكم ومعادلاتها.</p></div></div></div>`;
  }
  if (typeof sim === 'object' && typeof sim?.render === 'function') {
    const mount = document.createElement('div');
    mount.className = 'simulation-surface';
    mount.id = mountId || `simulation-${chapter.id}`;
    queueMicrotask(() => sim.render(mount));
    return mount.outerHTML;
  }
  if (description) return `<div class="simulation-surface" id="${mountId || `simulation-${chapter.id}`}"><div class="sim-placeholder"><span class="sim-orbit" aria-hidden="true">⌁</span><strong>${escapeHtml(sim?.title || 'المحاكاة')}</strong><p>${escapeHtml(description)}</p></div></div>`;
  return `<div class="simulation-surface"><div class="sim-placeholder"><span class="sim-orbit" aria-hidden="true">⌁</span><strong>المحاكاة قيد الإعداد</strong><p>هنا ستظهر تجربة تفاعلية بعد مراجعة نموذجها وقيمها واتجاهاتها.</p></div></div>`;
}

function renderFormula(formula) {
  if (typeof formula !== 'string' || !formula.trim()) return '';
  const escaped = escapeHtml(formula);
  if (!window.katex) return `<div class="equation" dir="ltr"><code>${escaped}</code></div>`;
  try {
    return `<div class="equation" dir="ltr">${window.katex.renderToString(formula, { throwOnError: false, strict: 'warn' })}</div>`;
  } catch {
    return `<div class="equation" dir="ltr"><code>${escaped}</code></div>`;
  }
}

function renderQuiz(items) {
  if (!items.length) return '';
  return items.map((question, index) => {
    const id = `quiz-${index + 1}`;
    const isMCQ = question.type === 'mcq' && Array.isArray(question.options);
    const controls = isMCQ
      ? `<fieldset class="quiz-options" aria-label="اختيارات السؤال"><legend class="sr-only">اختار إجابتك</legend>${question.options.map((option, optionIndex) => `<label class="quiz-option"><input type="radio" name="${id}" value="${optionIndex}"><span>${escapeHtml(option)}</span></label>`).join('')}</fieldset><button type="button" class="small-button quiz-check" data-answer-index="${Number.isInteger(question.answerIndex) ? question.answerIndex : ''}" data-feedback="${escapeHtml(question.explanation || '')}">تحقّق من إجابتي</button>`
      : `<textarea class="text-answer" aria-label="إجابتك عن السؤال ${index + 1}" placeholder="اكتب خطوات الحل أو فكرتك هنا"></textarea><button type="button" class="small-button quiz-reveal">اعرض الإجابة النموذجية</button>`;
    const answerText = question.modelAnswer || question.answer || '';
    return `<article class="quiz-item"><h3><span class="quiz-kind">${isMCQ ? 'اختيار من متعدد' : 'إجابة قصيرة'}</span>${escapeHtml(question.prompt || '')}</h3>${controls}<p class="quiz-feedback" role="status" hidden></p><p class="quiz-answer">${escapeHtml(answerText)}${question.explanation ? `<br>${escapeHtml(question.explanation)}` : ''}</p></article>`;
  }).join('');
}

function renderSources(sources) {
  const checked = sources.filter((source) => source && source.url && /^https?:\/\//.test(source.url));
  if (!checked.length) return `<p>المصادر التفصيلية لهذا الفصل قيد التوثيق.</p>`;
  return `<div class="source-list">${checked.map((source) => `<a class="source-link" href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(source.label || source.title || 'مرجع خارجي')}</span><small>${escapeHtml(source.kind || source.status || 'للاطلاع')}</small></a>`).join('')}</div>`;
}

function renderChapter(chapter, lesson = null) {
  reviewUI?.hide();
  clearSimulation();
  currentChapterId = chapter.id;
  const chapterIndex = chapterData.findIndex((item) => item.id === chapter.id);
  const content = lesson ? { ...chapter, ...lesson, lessons: chapter.lessons, title: lesson.title || chapter.title, unit: chapter.unit } : chapter;
  const hook = content.hook || content.intro;
  const explanation = typeof content.explanation === 'string' ? content.explanation : content.explanation?.text;
  const formula = typeof content.explanation === 'object' ? content.explanation?.formula : content.formula;
  const revisionTopic = lesson && detailedRevision(chapter.id).find(topic => topic.lesson === chapter.lessons.indexOf(lesson) + 1);
  const application = typeof content.application === 'string' ? content.application : content.application?.text;
  const lessonLinks = chapter.lessons.length
    ? chapter.lessons.map((entry, index) => `<li><a href="#lesson-${chapter.id}-${index + 1}">${escapeHtml(entry.title || `الدرس ${index + 1}`)}</a></li>`).join('')
    : '<li>تفاصيل الدروس قيد المطابقة مع الكتاب.</li>';
  const reviewed = reviewedChapters().includes(chapter.id);
  const status = STATUS_LABELS[content.status] || STATUS_LABELS['under-review'];

  const sections = [
    sectionCard('section-hook', 'مدخل الفصل', htmlParagraph(hook) || '<p>سيُضاف المدخل بعد توثيق ترتيب الدروس.</p>', 1),
    sectionCard('section-simulation', 'المحاكاة الحية', renderSimulation(content), 2),
    sectionCard('section-explanation', 'اللي بيحصل ده معناه إيه؟', `${htmlParagraph(explanation) || '<p>الشرح المختصر قيد المراجعة.</p>'}${renderFormula(formula)}${revisionTopic ? renderRevisionTopic(revisionTopic, renderFormula, escapeHtml) : ''}`, 3),
    sectionCard('section-application', 'تطبيق من الواقع', htmlParagraph(application) || '<p>لم يُوثّق المثال التطبيقي بعد.</p>', 4),
    content.commonMistakes.length ? sectionCard('section-mistakes', 'أخطاء شائعة', `<ul class="mistake-list">${content.commonMistakes.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`, 5) : sectionCard('section-mistakes', 'أخطاء شائعة', '<p>قائمة الأخطاء الشائعة قيد الإعداد.</p>', 5),
    content.quiz.length ? sectionCard('section-quiz', 'اختبر نفسك', '<p class="training-note">تدريب أصلي متوازن بين الاختيار والإجابة المكتوبة؛ لا يمثل مواصفة رسمية لامتحان ٢٠٢٧.</p>'+renderQuiz(content.quiz), 6) : sectionCard('section-quiz', 'اختبر نفسك', '<p>الأسئلة قيد الإعداد والمراجعة.</p>', 6),
    content.summary.length ? sectionCard('section-summary', 'ملخص الفصل', `<ul class="summary-list">${content.summary.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`, 7) : sectionCard('section-summary', 'ملخص الفصل', '<p>بطاقة القوانين ستُضاف بعد تدقيق الرموز والوحدات.</p>', 7),
  ].join('');

  $('#chapter-view').innerHTML = `
    <header class="chapter-hero">
      <p class="breadcrumb"><a href="#home">الرئيسية</a><span aria-hidden="true">/</span><span>الوحدة ${chapter.unit === 1 ? 'الأولى' : 'الثانية'}</span></p>
      <p class="eyebrow">الفصل ${new Intl.NumberFormat('ar-EG').format(chapterIndex + 1)}</p>
      <h1 class="chapter-heading">${escapeHtml(content.title)}</h1>
      <a class="film-entry in-chapter" href="#film-${chapterIndex + 1}${lesson ? '-' + (chapter.lessons.indexOf(lesson)+1) : ''}"><span aria-hidden="true">▶</span> ${lesson ? 'شاهد الدرس في الفيلم' : 'شاهد فيلم الفصل'}</a>
      ${content.intro && content.hook ? `<p class="chapter-intro">${escapeHtml(content.intro)}</p>` : ''}
      <span class="chapter-status"><span class="status-dot" aria-hidden="true"></span>${escapeHtml(status)}</span>
    </header>
    ${chapter.lessons.length?`<nav class="lesson-tabs" aria-label="دروس الفصل"><a href="#${chapter.id}" ${!lesson?'aria-current="page"':''}>نظرة عامة</a>${chapter.lessons.map((entry,index)=>`<a href="#lesson-${chapter.id}-${index+1}" ${entry===lesson?'aria-current="page"':''}>${escapeHtml(entry.title)}</a>`).join('')}</nav>`:''}
    <div class="chapter-layout">
      <div class="lesson-content">${sections}</div>
      <aside class="lesson-aside" aria-label="معلومات الفصل">
        <section class="aside-card"><h2>في هذا الفصل</h2><ol>${lessonLinks}</ol></section>
        <section class="aside-card"><h2>مراجعتك</h2><label class="review-control"><input id="review-chapter" type="checkbox" ${reviewed ? 'checked' : ''}><span>سجّل أنني راجعت هذا الفصل<small>تذكير شخصي محفوظ على جهازك، وليس تقييمًا لمستوى فهمك.</small></span></label></section>
        <section class="aside-card aside-sources"><h2>المراجع</h2>${renderSources(chapter.sources)}</section>
      </aside>
    </div>`;
  $('#home-view').hidden = true;
  $('#search-view').hidden = true;
  $('#chapter-view').hidden = false;
  $$('.chapter-link').forEach((link) => link.toggleAttribute('aria-current', link.dataset.chapterId === chapter.id));
  bindQuiz();
  $('#review-chapter').addEventListener('change', (event) => {
    const reviewedIds = new Set(reviewedChapters());
    if (event.currentTarget.checked) reviewedIds.add(chapter.id); else reviewedIds.delete(chapter.id);
    storage.write('fizia-reviewed-chapters', [...reviewedIds]);
    updateProgress();
  });
  $('#course-sidebar').classList.toggle('chapter-has-lessons', chapter.lessons.length > 0);
  closeMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function bindQuiz() {
  $$('.quiz-check').forEach((button) => button.addEventListener('click', () => {
    const item = button.closest('.quiz-item');
    const feedback = $('.quiz-feedback', item);
    const selected = $('input[type="radio"]:checked', item);
    const answerIndexText = button.dataset.answerIndex;
    feedback.hidden = false;
    if (!selected) { feedback.textContent = 'اختار إجابة أولًا عشان تظهر نتيجة المحاولة.'; return; }
    if (answerIndexText === '' || !Number.isInteger(Number(answerIndexText))) { feedback.textContent = 'الإجابة الصحيحة لم تُوثّق بعد؛ راجع شرح السؤال عند توفره.'; return; }
    const answerIndex = Number(answerIndexText);
    const isCorrect = Number(selected.value) === answerIndex;
    feedback.textContent = isCorrect ? 'إجابة صحيحة.' : 'الإجابة غير صحيحة. راجع الفكرة ثم حاول مرة أخرى.';
    feedback.setAttribute('aria-live', 'polite');
    $('.quiz-answer', item).classList.add('is-visible');
  }));
  $$('.quiz-reveal').forEach((button) => button.addEventListener('click', () => {
    const answer = $('.quiz-answer', button.closest('.quiz-item'));
    answer.classList.add('is-visible');
    answer.focus?.();
  }));
}

function getSearchItems() {
  return chapterData.flatMap((chapter) => {
    const asText = (value) => Array.isArray(value) ? value.join(' ') : (typeof value === 'string' ? value : '');
    const items = [{ chapter, title: chapter.title, text: asText(chapter.intro) || asText(chapter.summary), href: `#${chapter.id}` }];
    chapter.lessons.forEach((lesson, index) => items.push({ chapter, title: lesson.title || 'درس', text: asText(lesson.intro) || asText(lesson.summary), href: `#lesson-${chapter.id}-${index + 1}` }));
    return items;
  });
}

function renderSearch(query) {
  reviewUI?.hide();
  clearSimulation();
  searchTerm = query.trim();
  if (searchTerm && window.location.hash !== '#search') history.replaceState(null, '', '#search');
  $('#home-view').hidden = true;
  $('#chapter-view').hidden = true;
  $('#search-view').hidden = false;
  $$('.chapter-link').forEach((link) => link.removeAttribute('aria-current'));
  const target = $('#search-view');
  if (!searchTerm) {
    target.innerHTML = '<div class="empty-state"><strong>اكتب كلمة للبحث</strong><p>هنبحث في أسماء الفصول والدروس الموجودة.</p></div>';
    return;
  }
  const term = searchTerm.toLocaleLowerCase('ar');
  const results = getSearchItems().filter((item) => `${item.title} ${item.text}`.toLocaleLowerCase('ar').includes(term));
  target.innerHTML = `<div class="search-heading"><p class="eyebrow">نتائج البحث</p><h1>بحث عن «${escapeHtml(searchTerm)}»</h1><p>${new Intl.NumberFormat('ar-EG').format(results.length)} نتيجة</p></div><div class="search-results">${results.length ? results.map((item) => `<a class="search-result" href="${escapeHtml(item.href)}"><small>${escapeHtml(item.chapter.title)}</small><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.text)}</p></a>`).join('') : '<div class="empty-state"><strong>ملقيناش نتيجة</strong><p>جرّب كلمة تانية أو افتح قائمة الفصول.</p></div>'}</div>`;
  closeMenu();
}

function closeMenu() {
  document.body.classList.remove('menu-open');
  $('#menu-toggle').setAttribute('aria-expanded', 'false');
}

function openMenu() {
  document.body.classList.add('menu-open');
  $('#menu-toggle').setAttribute('aria-expanded', 'true');
}

function route() {
  const hash = decodeURIComponent(window.location.hash.slice(1));
  reviewUI?.hide();
  const film = hash.match(/^film(?:s|-([1-8])(?:-(\d+))?)$/);
  if (film) {
    clearSimulation();
    const generation = simulationGeneration;
    currentChapterId = null;
    $('#site-search').value = '';
    for (const id of ['home','chapter','search']) $('#'+id+'-view').hidden = true;
    $$('.chapter-link').forEach(link => link.removeAttribute('aria-current'));
    $('.film-entry').setAttribute('aria-current','page');
    closeMenu();
    const root = $('#film-view');
    root.hidden = false;
    root.textContent = 'تجهيز العرض…';
    root.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
    import('./cinema/player.js').then(({openCinema}) => {
      if (generation === simulationGeneration) disposeSimulation = openCinema(root, +film[1], +film[2], storage);
    }).catch(() => {
      if (generation === simulationGeneration) root.innerHTML = '<p>تعذّر تحميل قاعة الأفلام. راجع اتصالك ثم أعد تحميل الصفحة.</p><a href="#home">الرئيسية</a>';
    });
    return;
  }
  if (hash === 'review' || hash === 'exam') {
    clearSimulation();
    currentChapterId = null;
    $('#site-search').value = '';
    reviewUI?.show(hash);
    closeMenu();
    return;
  }
  if (!hash || hash === 'home') {
    clearSimulation();
    currentChapterId = null;
    $('#home-view').hidden = false;
    $('#chapter-view').hidden = true;
    $('#search-view').hidden = true;
    $$('.chapter-link').forEach((link) => link.removeAttribute('aria-current'));
    closeMenu();
    return;
  }
  if (hash.startsWith('search')) { renderSearch($('#site-search').value); return; }
  const chapter = chapterData.find((item) => item.id === hash || item.id === hash.replace(/^#/, ''));
  if (chapter) { $('#site-search').value = ''; renderChapter(chapter); return; }
  if (hash.startsWith('lesson-')) {
    const match = hash.match(/^lesson-(.+)-(\d+)$/);
    if (match) {
      const chapter = chapterData.find((item) => item.id === match[1]);
      const lesson = chapter?.lessons?.[Number(match[2]) - 1];
      if (chapter && lesson) renderChapter(chapter, lesson);
    }
  }
}

function bindControls() {
  const themeButton = $('#theme-toggle');
  const currentTheme = storage.read('fizia-theme', 'light');
  document.documentElement.dataset.theme = currentTheme === 'dark' ? 'dark' : 'light';
  const updateThemeButton = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.setAttribute('aria-label', dark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن');
    $('.theme-label', themeButton).textContent = dark ? 'الوضع الفاتح' : 'الوضع الداكن';
    $('.theme-icon', themeButton).textContent = dark ? '☼' : '◐';
    $('meta[name="theme-color"]').content = dark ? '#0c1221' : '#f1f4fa';
  };
  updateThemeButton();
  themeButton.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    storage.write('fizia-theme', next);
    updateThemeButton();
  });

  $('#menu-toggle').addEventListener('click', () => document.body.classList.contains('menu-open') ? closeMenu() : openMenu());
  $('#sidebar-scrim').addEventListener('click', closeMenu);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault(); $('#site-search').focus();
    }
  });

  const search = $('#site-search');
  let searchTimer;
  search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      if (search.value.trim()) renderSearch(search.value);
      else if (window.location.hash.startsWith('#search')) window.location.hash = '#home';
      else if (['#review', '#exam'].includes(window.location.hash) || window.location.hash.startsWith('#film')) route();
      else if (currentChapterId) {
        const activeChapter = chapterData.find((chapter) => chapter.id === currentChapterId);
        if (activeChapter) renderChapter(activeChapter);
      } else {
        $('#search-view').hidden = true;
        $('#home-view').hidden = false;
      }
    }, 130);
  });
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      renderSearch(search.value);
      history.replaceState(null, '', '#search');
      $('#search-view').focus?.();
    }
    if (event.key === 'Escape') { search.value = ''; window.location.hash = '#home'; search.blur(); }
  });
  window.addEventListener('hashchange', route);
}

await loadCurriculum();
renderNavigation();
installHomeExperience(chapterData, storage);
reviewUI = installReview(chapterData);
bindControls();
route();
