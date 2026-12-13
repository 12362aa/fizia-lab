import { CURRICULUM } from '../data/curriculum.js';
import { detailedRevision } from '../chapter-revision.js';
import { takes as first } from './takes12.js';
import { takes as middle } from './takes34.js';
import { takes as modern } from './takes5678.js';

export const takes={...first,...middle,...modern};
const colors=['#69e2f1','#ffc268','#96eeb5','#b3aeff','#ffb78e','#72deff','#ff99b5','#b1e98c'];
// The film is driven by the curriculum text and its own storyboard.
// Equations inside brackets must stay intact in right-to-left captions.
export function caption(raw) {
  if(raw==='μF=10⁻⁶F.')return 'عند التعويض بالسعة، حوّل الميكروفاراد إلى فاراد. كل [[1 μF = 10⁻⁶ F]].';
  if(raw==='mH=10⁻³ H.')return 'عند التعويض بمعامل الحث الذاتي، حوّل الملّي هنري إلى هنري. كل [[1 mH = 10⁻³ H]].';
  return raw.replaceAll('العلاقةللمجال','العلاقة للمجال').replaceAll('حولسلك','حول سلك')
    .replaceAll('فيأي','في أي').replaceAll('غيرمنتظمة','غير منتظمة')
    .replaceAll('منالحلقتين','من الحلقتين').replaceAll('بإعادةالتعويض','بإعادة التعويض')
    .replaceAll('مصدرمثالي','مصدر مثالي').replaceAll('إشارتاالمصدرين','إشارتا المصدرين')
    .replace('في دفتر المعمل ', '').replace('منحنى المعمل','منحنى القوة مع المسافة')
    .replace('قارن في الدفتر','قارن').replace('رسم المعمل مثالي','نفترض هنا محولًا مثاليًا')
    .replace('المقارنة في المعمل','المقارنة').replace('الحساب المستقل في المعمل','هذا الحساب')
    .replace('في المعمل عند إغلاق','عند إغلاق')
    .replace(/بعض نهايات بالمر.*?(حساسية العين|حساسية العين البشرية|حساسية[^.]*)(\.|$)/,'عند طرف سلسلة بالمر نجد خطوطًا قرب [[397 nm]] و[[389 nm]]. لا تتعامل مع اللون المرسوم كحدّ دقيق لرؤية العين.')
    .replace(/لا يعرض المعمل.*?(\.|$)/,'لا نستخرج المسافة بين الذرات من رسم توضيحي.')
    .replace('الأعداد في نافذة المعمل','الأعداد التوضيحية').replace('القياس في المعمل يعزل','نعزل في هذا المثال')
    .replace('مرآة المنضدة في المعمل','المرآة')
    .replaceAll('منصفر','من صفر').replaceAll('إلىواحد','إلى واحد')
    .replace(/([\u0621-\u064A])(?=\[\[|[A-Za-z0-9])/g,'$1 ')
    .replace(/(\]\]|[A-Za-z0-9])(?=[\u0621-\u064A])/g,'$1 ')
    .replace(/\s+([.،؟؛])/g,'$1').replace(/\s+/g,' ').trim();
}
function parts(text){
  const paragraphs = caption(text).match(/(?:\[\[.*?\]\]|[^.؟![]|\.(?=\d)|\[(?!\[))+[.؟!]?/g) || [];
  let lines = [];
  for(const part of paragraphs){
    const words = part.trim().match(/\[\[.*?\]\]|[^\s[]+|\[(?!\[)/g)||[];
    const last = lines.at(-1);
    if (last && last.length+part.length < 131) lines[lines.length-1]+=' '+part.trim();
    else if(part.length<=190)lines.push(part.trim());
    else {
      let line='';
      for(let i=0;i<words.length;i++){
        const w=words[i];
        if(line.length>75 && (/[،؛:]$/.test(line)||line.length+w.length>142) && words.slice(i).join(' ').length>35){
          lines.push(line);line='';
        }
        line+=(line?' ':'')+w;
      }
      if(line)lines.push(line);
    }
  }
  return lines.filter(Boolean);
}
export function codeOf(law) {
  let code=2166136261;
  for(const ch of law) code=Math.imul(code^ch.charCodeAt(0),16777619);
  return (code>>>0).toString(36);
}
function film(c){
  let elapsed=0;
  const scenes=[];
  c.lessons.forEach((l,i)=>{
    const lesson=i+1, key=c.number+'-'+l.simulation.mode;
    const topics=detailedRevision(c.id).filter(t=>t.lesson===lesson);
    let topic=topics[0];
    let take=0;
    const add=(tag,text,extra={})=>{
      text=caption(text);
      if(extra.answer)extra.answer=caption(extra.answer);
      if(extra.context)extra.context=caption(extra.context);
      const shot=extra.step??(take++%3);
      const d=extra.quiz?2*Math.ceil(Math.max(extra.answer.length,text.length)/12+4):Math.max(8,Math.ceil(text.length/11)+2);
      const scene={id:scenes.length,shot,start:elapsed,d,lesson,heading:l.title,tag,text,key,pages:topic.pages,topic:topic.title,formula:topic.formula,...extra};
      if(key==='8-logic')scene.formula='Y_{AND}=A\\cdot B\\qquad \\begin{array}{c|cccc} AB&00&01&10&11\\\\ Y_{OR}&0&1&1&1\\end{array}\\qquad Y_{NOT}=\\overline{A}';
      scenes.push(scene);
      elapsed+=d;
    };
    add('قبل التجربة',l.hook,{intro:true,context:c.title});
    takes[key].steps.forEach((step,j)=>add(['راقب الجهاز','غيّر متغيّرًا','قارن النتيجة'][j],step.say,{live:true,step:j}));
    for(const text of parts(l.explanation.text||l.explanation))add('تفسير التجربة',text,{formula:l.explanation.formula||topic.formula});
    for(const t of topics){
      topic=t;
      for(const r of t.relationships)for(const text of parts(r))add('اقرأ العلاقة',text);
      add('مسألة محلولة',t.example,{example:true});
      t.steps.forEach((text,index)=>add('الخطوة '+(index+1)+' من '+t.steps.length,text,{context:t.example,prior:t.steps.slice(0,index).map(caption)}));
      add('جرّب بنفسك',t.check,{quiz:true,answer:t.answer,reference:caption(t.example)});
    }
    topic=topics[0];
    for(const text of parts(l.application))add('تطبيق',text);
    for(const text of l.commonMistakes)for(const part of parts(text))add('انتبه',part);
    const q=l.quiz.find(q=>q.type==='written');
    add('اختبار الدرس',q.prompt,{quiz:true,answer:q.modelAnswer});
  });
  return {number:c.number,title:c.title,description:c.intro,scenes,duration:elapsed,accent:colors[c.number-1],link:n=>'./index.html#lesson-'+c.id+'-'+n};
}
export const films=CURRICULUM.map(film);
