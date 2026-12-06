import { CHAPTER1_REVISION } from './data/chapter1-revision.js';
import { CHAPTER2_REVISION } from './data/chapter2-revision.js';
import { CHAPTER3_REVISION } from './data/chapter3-revision.js';
import { CHAPTER4_REVISION } from './data/chapter4-revision.js';
import { CHAPTER5_REVISION } from './data/chapter5-revision.js';
import { CHAPTER6_REVISION } from './data/chapter6-revision.js';
import { CHAPTER7_REVISION } from './data/chapter7-revision.js';
import { CHAPTER8_REVISION } from './data/chapter8-revision.js';
import { escapePhysicsText } from './physics-text.js';

const REVISION_BY_CHAPTER = {
  'chapter-1': CHAPTER1_REVISION,
  'chapter-2': CHAPTER2_REVISION,
  'chapter-3': CHAPTER3_REVISION,
  'chapter-4': CHAPTER4_REVISION,
  'chapter-5': CHAPTER5_REVISION,
  'chapter-6': CHAPTER6_REVISION,
  'chapter-7': CHAPTER7_REVISION,
  'chapter-8': CHAPTER8_REVISION,
};

export function detailedRevision(chapterId) {
  return REVISION_BY_CHAPTER[chapterId] ?? [];
}

export function renderRevisionTopic(topic, renderFormula, escapeHtml, chapterId) {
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
        ${chapterId ? `<a href="#lesson-${escapeHtml(chapterId)}-${topic.lesson}">افتح الدرس والتجربة ←</a>` : ''}
      </footer>
    </div>
  </details>`;
}
