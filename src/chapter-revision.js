import { CHAPTER1_REVISION } from './data/chapter1-revision.js';
import { escapePhysicsText } from './physics-text.js';

export function detailedRevision(chapterId) {
  return chapterId === 'chapter-1' ? CHAPTER1_REVISION : [];
}

export function renderRevisionTopic(topic, renderFormula, escapeHtml, showLessonLink = true) {
  return `<details class="revision-topic">
    <summary>${escapeHtml(topic.title)}</summary>
    <div class="revision-topic-body">
      ${renderFormula(topic.formula)}
      <h4>كيف تتغير الكميات؟</h4>
      <ul>${topic.relationships.map(text => `<li>${escapePhysicsText(text)}</li>`).join('')}</ul>
      <h4>مسألة محلولة</h4><p>${escapePhysicsText(topic.example)}</p>
      <ol>${topic.steps.map(text => `<li>${escapePhysicsText(text)}</li>`).join('')}</ol>
      <h4>جرّب بنفسك</h4><p>${escapePhysicsText(topic.check)}</p>
      <details class="revision-answer"><summary>اعرض الإجابة</summary><p>${escapePhysicsText(topic.answer)}</p></details>
      <footer><small>كتاب الطالب · ${escapeHtml(topic.pages)}</small>
        ${showLessonLink ? `<a href="#lesson-chapter-1-${topic.lesson}">افتح الدرس والتجربة ←</a>` : ''}
      </footer>
    </div>
  </details>`;
}
