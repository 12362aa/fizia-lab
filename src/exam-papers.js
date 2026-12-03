import { EXAM_PAPERS } from './data/exam-papers.js';
import { examFigures } from './exam-figures.js';
import { escapePhysicsText } from './physics-text.js';

const digits = new Intl.NumberFormat('ar-EG');
const num = value => digits.format(value);
const letters = ['أ', 'ب', 'ج', 'د'];
const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const keyFor = paper => `fizia-paper-${paper.id}-${paper.version}`;
const subkey = (question, part) => `written-${question}-${part}`;

export function paperMarks(paper) {
  const written = paper.problems.reduce((total, problem) =>
    total + problem.parts.reduce((sum, part) => sum + part.criteria.length, 0), 0);
  return { choices: paper.choices.length, written, total: paper.choices.length + written };
}

export function paperTimeLeft(attempt, now = Date.now()) {
  return Number.isFinite(attempt.deadline) ? Math.max(0, attempt.deadline - now) : null;
}

export function gradePaper(paper, attempt) {
  const correct = paper.choices.filter((question, index) => attempt.answers[`choice-${index}`] === question.answer).length;
  let written = 0;
  for (const [questionIndex, problem] of paper.problems.entries()) {
    for (const [partIndex, part] of problem.parts.entries()) {
      const key = subkey(questionIndex, partIndex);
      written += part.criteria.filter((_, index) => attempt.reviewed[`${key}-${index}`] === true).length;
    }
  }
  return { correct, written, total: correct + written };
}

function load(paper) {
  try {
    const saved = JSON.parse(localStorage.getItem(keyFor(paper)));
    if (!saved || typeof saved !== 'object' || !saved.answers || !saved.reviewed) return null;
    return {
      deadline: Number.isFinite(saved.deadline) ? saved.deadline : null,
      status: ['submitted', 'expired'].includes(saved.status) ? saved.status : 'active',
      answers: saved.answers,
      reviewed: saved.reviewed,
    };
  } catch {
    return null;
  }
}

function timeline(remaining) {
  const seconds = Math.ceil(remaining / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function installExamPapers(root) {
  const controller = new AbortController();
  const { signal } = controller;
  let paper = null;
  let attempt = null;
  let timer = null;

  function persist() {
    try { localStorage.setItem(keyFor(paper), JSON.stringify(attempt)); } catch { /* The current attempt remains usable. */ }
  }

  function focusHeading(selector) {
    const heading = root.querySelector(selector);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start' });
  }

  function renderList(focus = false) {
    clearInterval(timer);
    paper = null;
    attempt = null;
    root.innerHTML = `<section class="paper-catalog" aria-labelledby="paper-catalog-title">
      <header><h2 id="paper-catalog-title" tabindex="-1">أوراق امتحان</h2>
        <p>أسئلة أصلية ومسائل متعددة الخطوات. مدد الامتحانات وتوزيع الدرجات للتدريب.</p></header>
      <div class="paper-catalog-grid">${EXAM_PAPERS.map(item => {
        const saved = load(item);
        const marks = paperMarks(item);
        return `<article class="paper-card">
          <p class="paper-card-scope">${item.scope}</p><h3>${item.title}</h3>
          <p>${num(item.choices.length)} اختيار · ${num(item.problems.length)} مقالي · ${num(marks.total)} درجة · ${num(item.minutes)} دقيقة</p>
          <div class="paper-buttons">
            ${saved ? `<button class="primary-button" data-paper-open="${item.id}" type="button">${saved.status === 'active' ? 'افتح محاولتك' : 'راجع محاولتك'}</button>`
              : `<button class="primary-button" data-paper-open="${item.id}" data-timed="yes" type="button">ابدأ بالمؤقت</button>
                 <button data-paper-open="${item.id}" type="button">ابدأ بدون مؤقت</button>`}
          </div>
        </article>`;
      }).join('')}</div>
    </section>`;
    if (focus) focusHeading('#paper-catalog-title');
  }

  function choiceMarkup(question, index, locked) {
    const key = `choice-${index}`;
    return `<article class="paper-question">
      <fieldset class="paper-choice">
        <legend><strong>${num(index + 1)}.</strong> ${escapePhysicsText(question.prompt)}</legend>
        <div class="exam-options">${question.options.map((option, optionIndex) =>
          `<label class="exam-option${locked && question.answer === optionIndex ? ' is-correct-option' : ''}">
          <input type="radio" name="${key}" value="${optionIndex}" data-paper-answer="${key}"${attempt.answers[key] === optionIndex ? ' checked' : ''}${locked ? ' disabled' : ''}>
          <span>${letters[optionIndex]}. ${escapePhysicsText(option)}</span></label>`).join('')}</div>
      </fieldset>
      ${locked ? `<div class="exam-solution">
        <strong>${attempt.answers[key] === question.answer ? 'إجابة صحيحة' : `الإجابة الصحيحة ${letters[question.answer]}`}</strong>
        <p>${escapePhysicsText(question.solution)}</p>
      </div>` : ''}
    </article>`;
  }

  function problemMarkup(problem, index, locked) {
    return `<article class="paper-question paper-problem">
      <h4>${num(index + 1)}. ${escapePhysicsText(problem.prompt)}</h4>
      ${examFigures[problem.figure] ?? ''}
      ${problem.parts.map((part, partIndex) => {
        const key = subkey(index, partIndex);
        return `<div class="paper-subproblem">
          <label for="paper-${key}"><strong>${letters[partIndex]}.</strong> ${escapePhysicsText(part.prompt)}
            <span class="paper-part-marks">${num(part.criteria.length)} درجة</span></label>
          <textarea id="paper-${key}" data-paper-answer="${key}" class="exam-written" maxlength="8000"
            placeholder="اكتب القانون والتعويض والوحدة أو التعليل." ${locked ? 'readonly' : ''}>${safe(attempt.answers[key])}</textarea>
          ${locked ? `<div class="exam-solution paper-marking"><strong>خطوات التصحيح</strong>
            <p>علّم الخطوات التي كتبتها. كل خطوة هنا بدرجة.</p>
            ${part.criteria.map((text, criterionIndex) => {
              const mark = `${key}-${criterionIndex}`;
              return `<label><input type="checkbox" data-paper-mark="${mark}"${attempt.reviewed[mark] ? ' checked' : ''}><span>${escapePhysicsText(text)}</span></label>`;
            }).join('')}</div>` : ''}
        </div>`;
      }).join('')}
    </article>`;
  }

  function updateScore() {
    const score = gradePaper(paper, attempt);
    const marks = paperMarks(paper);
    root.querySelector('[data-paper-score]').textContent =
      `الاختيار ${num(score.correct)}/${num(marks.choices)} · المقالي بتصحيحك ${num(score.written)}/${num(marks.written)} · المجموع ${num(score.total)}/${num(marks.total)}`;
  }

  function updateProgress() {
    const answered = Object.values(attempt.answers).filter(value => typeof value === 'number' || (typeof value === 'string' && value.trim())).length;
    root.querySelector('.paper-progress').textContent = `بنود الإجابة المكتملة ${num(answered)}`;
  }

  function lockIfExpired() {
    if (attempt.status === 'active' && paperTimeLeft(attempt) === 0) {
      attempt.status = 'expired';
      persist();
      renderPaper('#paper-results');
      return true;
    }
    return false;
  }

  function renderPaper(focus = '#authored-paper-title') {
    clearInterval(timer);
    const locked = attempt.status !== 'active';
    const marks = paperMarks(paper);
    root.innerHTML = `<section class="paper-sheet" aria-labelledby="authored-paper-title">
      <header class="paper-heading">
        <div><p class="paper-card-scope">${paper.scope}</p><h2 id="authored-paper-title" tabindex="-1">${paper.title}</h2>
        <p>${num(marks.total)} درجة · ${num(paper.minutes)} دقيقة مقترحة</p></div>
        <div class="paper-buttons"><button data-paper-action="back" type="button">أوراق الامتحان</button>
          ${locked ? '' : '<button data-paper-action="print" type="button">اطبع ورقة الأسئلة</button>'}</div>
      </header>
      ${locked ? `<section id="paper-results" class="exam-results" tabindex="-1"><h3>${attempt.status === 'expired' ? 'انتهى الوقت وحُفظت إجاباتك' : 'نتيجة ورقة الامتحان'}</h3>
        <p data-paper-score role="status"></p><p>تُصحّح الاختيارات تلقائيًا. راجع الإجابات المقالية بالخطوات الظاهرة وحدد الدرجات التي حققتها.</p></section>`
        : `<div class="paper-status"><p class="paper-progress"></p>
          ${attempt.deadline === null ? '<span>بدون مؤقت</span>' : '<div>الوقت المتبقي <time dir="ltr" data-paper-timer role="timer"></time></div>'}</div>`}
      <div class="paper-content">
        <h3>الاختيار من متعدد <span>${num(marks.choices)} درجات</span></h3>
        ${paper.choices.map((question, index) => choiceMarkup(question, index, locked)).join('')}
        <h3>المسائل المقالية <span>${num(marks.written)} درجة</span></h3>
        ${paper.problems.map((problem, index) => problemMarkup(problem, index, locked)).join('')}
      </div>
      <div class="paper-buttons paper-end">
        ${locked ? '<button data-paper-action="restart" type="button">ابدأ محاولة جديدة</button>'
          : '<button data-paper-action="submit" class="primary-button" type="button">سلّم الورقة واعرض التصحيح</button>'}
      </div>
    </section>`;
    if (locked) {
      updateScore();
    } else {
      updateProgress();
      const countdown = root.querySelector('[data-paper-timer]');
      if (countdown) {
        countdown.textContent = timeline(paperTimeLeft(attempt));
        timer = setInterval(() => {
          if (!lockIfExpired()) countdown.textContent = timeline(paperTimeLeft(attempt));
        }, 300);
      }
    }
    if (focus) focusHeading(focus);
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.paperOpen) {
      paper = EXAM_PAPERS.find(item => item.id === button.dataset.paperOpen);
      if (!paper) return;
      attempt = load(paper) ?? {
        deadline: button.dataset.timed === 'yes' ? Date.now() + paper.minutes * 60 * 1000 : null,
        status: 'active', answers: {}, reviewed: {},
      };
      persist();
      if (!lockIfExpired()) renderPaper();
      return;
    }
    if (!paper || !attempt) return;
    switch (button.dataset.paperAction) {
      case 'back':
        renderList(true);
        break;
      case 'submit':
        if (!lockIfExpired() && window.confirm('تسليم الورقة وعرض التصحيح؟')) {
          if (lockIfExpired()) break;
          attempt.status = 'submitted';
          persist();
          renderPaper('#paper-results');
        }
        break;
      case 'restart':
        if (window.confirm('ستُمسح إجابات هذه المحاولة. تبدأ من جديد؟')) {
          try { localStorage.removeItem(keyFor(paper)); } catch { /* Storage is optional. */ }
          renderList(true);
        }
        break;
      case 'print':
        if (!lockIfExpired()) window.print();
        break;
    }
  }, { signal });

  function recordAnswer(event) {
    const field = event.target;
    if (!field.dataset.paperAnswer || attempt?.status !== 'active' || lockIfExpired()) return;
    attempt.answers[field.dataset.paperAnswer] = field.type === 'radio' ? Number(field.value) : field.value;
    persist();
    updateProgress();
  }

  root.addEventListener('input', event => {
    if (event.target.matches('textarea')) recordAnswer(event);
  }, { signal });
  root.addEventListener('change', event => {
    const field = event.target;
    if (field.type === 'radio') recordAnswer(event);
    if (field.dataset.paperMark && attempt?.status !== 'active') {
      attempt.reviewed[field.dataset.paperMark] = field.checked;
      persist();
      updateScore();
    }
  }, { signal });
  renderList();
  return () => {
    controller.abort();
    clearInterval(timer);
  };
}
