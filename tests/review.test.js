import test from 'node:test';
import assert from 'node:assert/strict';
import {collectQuestionBank,createPracticeExam,gradePracticeExam} from '../src/review.js';
import {CURRICULUM} from '../src/data/curriculum.js';

const question=(n,type='mcq')=>type==='mcq'?{type,prompt:`اختيار ${n}`,options:['أ','ب','ج'],answerIndex:n%3,explanation:'شرح صحيح'}:{type,prompt:`مقالي ${n}`,modelAnswer:`إجابة ${n}`};
const fixture=[
  {id:'chapter-1',title:'الأول',number:1,quiz:[question(1),question(1,'written')],lessons:[{title:'درس',quiz:[question(2),question(2,'written'),question(3),question(3,'written')]}]},
  {id:'chapter-2',title:'الثاني',number:2,quiz:[question(4),question(4,'written'),question(5),question(5,'written')]},
];

test('question bank deduplicates chapter/lesson prompts and excludes incomplete answers',()=>{
  const chapters=[{...fixture[0],lessons:[...fixture[0].lessons,{title:'مكرر',quiz:[question(1),{type:'mcq',prompt:'مفتاح غير صالح',options:['أ','ب'],answerIndex:2},{type:'written',prompt:'بلا نموذج'},{type:'mcq',prompt:'بلا اختيارات',answerIndex:0}]}]}];
  const [bank]=collectQuestionBank(chapters);
  assert.equal(bank.questions.length,6);assert.equal(bank.pairCount,3);
  assert.equal(bank.questions[0].sourceHref,'#chapter-1');
  assert.equal(bank.questions.find(q=>q.prompt==='اختيار 2').sourceHref,'#lesson-chapter-1-1');
  assert.equal(new Set(bank.questions.map(q=>q.id)).size,bank.questions.length);
});
test('fixed models are reproducible and rotate through the source questions',()=>{
  const a=createPracticeExam(fixture,{model:'A'}),again=createPracticeExam(fixture,{model:'A'}),b=createPracticeExam(fixture,{model:'B'});
  assert.deepEqual(a,again);assert.notDeepEqual(a.questions.map(q=>q.id),b.questions.map(q=>q.id));
  assert.equal(a.mcqCount,2);assert.equal(a.writtenCount,2);
  assert.ok(a.questions.slice(0,a.mcqCount).every(q=>q.type==='mcq'));
  assert.ok(a.questions.slice(a.mcqCount).every(q=>q.type==='written'));
});
test('larger models maintain half MCQ half written in every selected chapter without repetition',()=>{
  for(const model of ['A','B','C']){
    const exam=createPracticeExam(fixture,{model,pairsPerChapter:2});
    assert.equal(exam.questions.length,8);assert.equal(exam.mcqCount,exam.writtenCount);
    assert.equal(new Set(exam.questions.map(q=>q.id)).size,exam.questions.length);
    for(const chapterId of exam.chapterIds){const questions=exam.questions.filter(q=>q.chapterId===chapterId);assert.equal(questions.filter(q=>q.type==='mcq').length,questions.filter(q=>q.type==='written').length);}
  }
});
test('selection and an incomplete chapter cannot produce an unbalanced paper',()=>{
  const chapters=[...fixture,{id:'chapter-3',title:'غير مكتمل',quiz:[question(9)]}];
  const exam=createPracticeExam(chapters,{chapterIds:['chapter-2','chapter-3'],pairsPerChapter:2});
  assert.deepEqual(exam.chapterIds,['chapter-2']);assert.deepEqual(exam.skippedChapterIds,['chapter-3']);
  assert.equal(exam.mcqCount,2);assert.equal(exam.writtenCount,2);
  assert.equal(createPracticeExam(chapters,{chapterIds:[]}).questions.length,0);
});
test('grading scores only valid MCQ responses and distinguishes blanks from wrong choices',()=>{
  const exam=createPracticeExam(fixture),mcqs=exam.questions.filter(q=>q.type==='mcq'),written=exam.questions.find(q=>q.type==='written');
  const responses={[mcqs[0].id]:mcqs[0].answerIndex,[mcqs[1].id]:(mcqs[1].answerIndex+1)%3,[written.id]:'إجابة طويلة لا تصحح آليًا'};
  const grade=gradePracticeExam(exam,responses);assert.equal(grade.correct,1);assert.equal(grade.answered,2);assert.equal(grade.total,2);assert.equal(grade.results[written.id],undefined);
  const blanks=gradePracticeExam(exam,{[mcqs[0].id]:'1',[mcqs[1].id]:99});assert.equal(blanks.correct,0);assert.equal(blanks.answered,0);
});
test('saved-attempt identity changes when the answer order or model solution changes',()=>{
  const before=createPracticeExam(fixture);
  const changed=structuredClone(fixture);changed[0].quiz[0].options=['ب','أ','ج'];
  assert.notEqual(createPracticeExam(changed).id,before.id);
  const written=structuredClone(fixture);written[0].quiz[1].modelAnswer='إجابة نموذجية معدلة';
  assert.notEqual(createPracticeExam(written).id,before.id);
});
test('actual curriculum models preserve original answer keys and linked sources',()=>{
  const bank=collectQuestionBank(CURRICULUM),ready=bank.filter(chapter=>chapter.pairCount>0);
  assert.ok(ready.length>0);
  for(const model of ['A','B','C'])for(const pairsPerChapter of [1,2]){
    const exam=createPracticeExam(CURRICULUM,{model,pairsPerChapter});assert.equal(exam.mcqCount,exam.writtenCount);
    assert.equal(exam.chapterIds.length,ready.length);
    const correct=Object.fromEntries(exam.questions.filter(q=>q.type==='mcq').map(q=>[q.id,q.answerIndex]));
    const grade=gradePracticeExam(exam,correct);assert.equal(grade.correct,grade.total);
    assert.ok(exam.questions.every(question=>/^#(chapter-|lesson-chapter-)/.test(question.sourceHref)));
  }
});
test('invalid model and pair settings are rejected',()=>{
  assert.throws(()=>createPracticeExam(fixture,{model:'random'}),RangeError);
  assert.throws(()=>createPracticeExam(fixture,{pairsPerChapter:3}),RangeError);
  assert.throws(()=>createPracticeExam(fixture,{chapterIds:'chapter-1'}),TypeError);
  assert.throws(()=>collectQuestionBank(null),TypeError);
});
