import test from 'node:test';
import assert from 'node:assert/strict';
import { homeLessons } from '../src/home-experience.js';
import { CURRICULUM } from '../src/data/curriculum.js';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('the fallback chapter index has no fabricated lesson destinations when curriculum loading fails',()=>{
  const fallback=Array.from({length:8},(_,i)=>({id:`chapter-${i+1}`,title:`الفصل ${i+1}`,unit:i<4?1:2}));
  assert.deepEqual(homeLessons(fallback),[]);
  assert.deepEqual(homeLessons([{id:'chapter-1',lessons:null},{id:'chapter-2',lessons:{}}]),[]);
});

test('normal curriculum keeps all67 exact lesson destinations for resume and discovery',()=>{
  const lessons=homeLessons(CURRICULUM);
  assert.equal(lessons.length,67);
  assert.equal(new Set(lessons.map(l=>l.hash)).size,67);
  for(const chapter of CURRICULUM)for(const [i,lesson] of chapter.lessons.entries()){
    assert.deepEqual(lessons.find(l=>l.hash===`#lesson-${chapter.id}-${i+1}`),{hash:`#lesson-${chapter.id}-${i+1}`,title:lesson.title});
  }
});

test('an index chapter without details does not shift later chapter lesson links',()=>{
  assert.deepEqual(homeLessons([{id:'chapter-1'},{id:'chapter-2',lessons:[{title:'درس موثق'}]}]),[{hash:'#lesson-chapter-2-1',title:'درس موثق'}]);
});

test('the actual app initial fallback provides safe chapter collections and search destinations without lesson details',()=>{
  const source=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
  const dataStart=source.indexOf('const DEFAULT_CHAPTERS =');
  const declarationsEnd=source.indexOf('async function loadCurriculum()');
  assert.ok(dataStart>=0&&declarationsEnd>dataStart);
  // Execute the app's actual initial fallback declarations, without booting
  // DOM/render mocks or duplicating the normalization implementation. Actual
  // import failure and rendered routes still require the browser integration QA.
  const context=vm.createContext({console:{info(){}}});
  vm.runInContext(source.slice(dataStart,declarationsEnd)+'\nglobalThis.__fallback=chapterData;',context);
  const fallback=JSON.parse(JSON.stringify(context.__fallback));
  assert.equal(fallback.length,8);
  for(const chapter of fallback){
    assert.deepEqual(chapter.lessons,[]);
    assert.deepEqual(chapter.commonMistakes,[]);
    assert.deepEqual(chapter.summary,[]);
    assert.deepEqual(chapter.quiz,[]);
    assert.deepEqual(chapter.sources,[]);
    assert.equal(chapter.status,'under-review');
  }
  assert.deepEqual(homeLessons(fallback),[]);
  const searchStart=source.indexOf('function getSearchItems()');
  const searchEnd=source.indexOf('function renderSearch(',searchStart);
  vm.runInContext(source.slice(searchStart,searchEnd)+'\nglobalThis.__items=getSearchItems();',context);
  assert.equal(context.__items.length,8);
  for(const [index,item] of Array.from(context.__items).entries())assert.equal(item.href,`#chapter-${index+1}`);
});

test('curriculum import rejection gives a useful visible status while a valid offline fallback keeps normal status',async()=>{
  const source=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
  const start=source.indexOf('const DEFAULT_CHAPTERS ='),end=source.indexOf('function chapterCountLabel(');
  const declarations=source.slice(start,end).replace("await import('./data/curriculum.js')","await Promise.reject(new Error('test transport failure'))");
  for(const available of [false,true]){
    const notice={textContent:'نراجع المحتوى على مصادره',setAttribute(name,value){this[name]=value;}};
    const context=vm.createContext({console:{info(){}},window:available?{FIZIA_DATA:{chapters:[{id:'chapter-1',title:'متاح محليًا',lessons:[{title:'درس مثبت'}]}]}}:{},document:{querySelector(selector){return selector==='#source-status'?notice:null;}}});
    await vm.runInContext(declarations+'\nloadCurriculum().then(()=>{globalThis.__chapters=chapterData;});',context);
    if(available){assert.equal(notice.textContent,'نراجع المحتوى على مصادره');assert.equal(context.__chapters[0].lessons.length,1);}
    else{assert.match(notice.textContent,/تعذّر تحميل الدروس/);assert.match(notice.textContent,/أعد تحميل الصفحة/);assert.equal(notice.role,'status');assert.equal(context.__chapters.length,8);}
  }
});
