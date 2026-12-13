import {codeOf} from './films.js';
const styles=[
  ['#092331','#14273c','#6a4226','الشحنة والتيار'],
  ['#261b2d','#102b3b','#b26035','خطوط المجال'],
  ['#0a292b','#0d2435','#19725d','تغيّر الفيض'],
  ['#101a40','#232342','#633797','فرق الطور'],
  ['#27183d','#1a2c49','#cc6538','كمّات الطاقة'],
  ['#09182d','#122144','#3367a6','بصمة العنصر'],
  ['#240d27','#141c3a','#ad2553','الضوء المترابط'],
  ['#12272b','#142635','#488f62','مسار الإشارة']
];
const min=Math.min, max=Math.max, tau=2*Math.PI;
const clamp=p=>max(0,min(1,p));
const ar=n=>String(n).replace(/[0-9]/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
const arabic=(text)=>text.split(/(\[\[.*?\]\])/g).map((s,i)=>i%2?'\u2066'+s.slice(2,-2)+'\u2069':
  s.replace(/[+\-−(]?[A-Za-z0-9ΩμΦθλπΔρ][A-Za-z0-9.,()_₀-₉⁰¹²³⁻⁴-⁹ΩμΦθλπΔρ/%×·=−+^]*(?:\s*[+\-−=×/<>≈]\s*[+\-−]?[A-Za-z0-9.,()_₀-₉⁰¹²³⁻⁴-⁹ΩμΦθλπΔρ/%×·=−+^]+)*(?:\s+(?:[kcmμ]?[AVWHFTΩ]|Wb|Hz|nm|s|J|eV|m)\b)?/gu,math=>'\u2066'+math.replace(/\.$/,'')+'\u2069'+(math.endsWith('.')?'.':''))).join('')
  .replace(/(\p{Script=Arabic})\s*(\d+)(?=\p{Script=Arabic})/gu,'$1 $2 ');
function font(c,size,bold=true){ c.font=(bold?'700 ':'400 ')+size+'px Tajawal, Tahoma, Arial'; }
function fill(c,col,x,y,w,h,r=0){
  c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function label(c,text,size,x,y,color='#fff',width=1230,align='right',bold=true){
  c.textBaseline='middle';c.direction='rtl';c.textAlign=align;c.fillStyle=color;font(c,size,bold);
  c.fillText(text,x,y,width);
}
function wrap(c,text,w){
  const lines=[];let last='';
  for(const x of text.match(/\u2066[^\u2069]*\u2069[.،؟؛]?|[^\s\u2066]+/gu)??[]){
    let a=last?last+' '+x:x;
    if(last && c.measureText(a).width>w){lines.push(last);last=x;}
    else last=a;
  }
  if(last)lines.push(last);return lines;
}
function paragraph(c,text,x,y,w,h,size,col,center=false){
  text=arabic(text);
  let ls;
  for(;size>=15;size--){
    font(c,size);ls=wrap(c,text,w);
    if(ls.length*size*1.34<=h)break;
  }
  ls.forEach((line,i)=>label(c,line,size,x,y+h/2+(i-(ls.length-1)/2)*size*1.34+2,col,w,center?'center':'right'));
}
function lines(c,color,width,fn){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();fn();c.stroke();
}
// Chapter sets. Painted once, separately from the foreground and the captions.
function set(c,n,tint){
  const [a,b,d]=styles[n-1];
  let grad=c.createLinearGradient(0,80,1090,720);grad.addColorStop(0,a);grad.addColorStop(1,b);fill(c,grad,0,0,1280,720);
  grad=c.createRadialGradient(65,30,0,65,30,800);grad.addColorStop(0,d+'b6');grad.addColorStop(1,d+'00');fill(c,grad,0,0,1280,720);
  c.save();c.globalAlpha=.105;
  if(n===1||n===8){
    for(let j=0;j<13;j++){
      const Y=17+j*36;
      lines(c,tint,n===1?1:2,()=>{
        for(let i=0;i<10;i++){
          let X=46+i*115+(j%2)*30;
          if(n===1){c.moveTo(X,Y);c.lineTo(X+14,Y);c.lineTo(X+30,Y+16);c.lineTo(X+96,Y+16);}
          else{c.moveTo(X,Y);c.lineTo(X-30*(j%2?1:-1),Y+36);c.moveTo(X,Y);c.lineTo(X+115,Y);}
        }
      });
      for(let i=0;i<10;i++)fill(c,tint,44+i*115+(j%2)*30,Y-2,n===1?4:7,n===1?4:7,2);
    }
  }
  if(n===2||n===3){
    for(let i=1;i<22;i++)lines(c,tint,1.2,()=>c.ellipse(n===2?190:735,n===2?585:155,29*i,(n===2?17:26)*i,n===2?-.55:.22,0,tau));
  }
  if(n===4||n===5){
    for(let i=0;i<19;i++)lines(c,tint,1,()=>{
      for(let x=0;x<1150;x+=4)c.lineTo(x,n===4?210+i*11+Math.sin(x/159+i*.17)*215:525-i*11-Math.sin(x/270+i*.03)*330+48*Math.sin(x/56+i*.18));
    });
  }
  if(n===6||n===7){
    for(let i=0;i<74;i++){
      const v=(i*137.53)%900;
      if(n===6)fill(c,'hsl('+i*7+' 90% 74%)',v,0,i%4+1,550);
      else lines(c,tint,1,()=>{c.moveTo(0,460+v/3);c.lineTo(1200,-140+v/8);});
    }
  }
  c.restore();
}
function layer(){
  let canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;return canvas;
}
// The earlier derivation is already shown in full on its own frame.
// In the margin keep the result and unit at a readable size.
const previousResults={
 '2-43':'[[B ≈ 2.51×10⁻⁴ T]]',
 '3-243':'[[emf_max ≈ 41.89 V]]',
 '5-86':'[[E_photon = 3.975×10⁻¹⁹ J]] و [[KEmax = 1.325×10⁻¹⁹ J]].',
 '5-87':'[[vmax ≈ 5.396×10⁵ m/s]]. مجموع دالة الشغل وطاقة الحركة يساوي طاقة الفوتون.',
 '5-99':'الميل يساوي [[h = 6.625×10⁻³⁴ J·s]]. القسمة على [[Hz]] تعادل الضرب في ثانية.',
 '5-100':'[[ν_c = 4×10¹⁴ Hz]]',
 '5-150':'[[P_L ≈ 1.10417×10⁻²⁷ kg·m/s]] و [[m ≈ 3.68056×10⁻³⁶ kg]].',
 '5-164':'[[E = 6.625×10⁻²⁶ J]] ثم [[Φ_L ≈ 6.03774×10²⁹ photon/s]].',
 '7-12':'[[ν = ΔE/h = 5.00×10¹⁴ Hz]]'
};
export function laws(s){return s.formula.split(/\\qq?uad/).map(x=>x.trim()).filter(x=>x&&x!==';').map(codeOf)}
export async function renderer(canvas,film){
  const n=film.number,a=film.accent, pictures=new Map();
  const mod=n<=2?import('./current.js'):n<=4?import('./induction.js'):import('./modern.js');
  await Promise.all([...new Set(film.scenes.flatMap(laws))].map(async code=>{
    let i=new Image();i.src=new URL('./laws/'+code+'.png',import.meta.url);await i.decode();pictures.set(code,i);
  }));
  const {draw}=await mod;
  await Promise.all([document.fonts.load('700 32px Tajawal'),document.fonts.load('400 22px Tajawal')]);
  canvas.width=1280;canvas.height=720;
  const c=canvas.getContext('2d',{alpha:false}),base=layer(),fixed=layer();
  set(base.getContext('2d'),n,a);
  let previous='',u=styles[n-1][3];
  function plate(s,answer) {
    const g=fixed.getContext('2d');
    g.drawImage(base,0,0);
    const tag=s.quiz&&answer?'مفتاح الإجابة':s.tag;
    fill(g,'#071222ba',0,0,1280,69);
    fill(g,a,1246,21,4,27,2);
    label(g,s.heading,32,1225,38,'#f5faff',760);
    label(g,'فيزيا لاب     /     '+ar(n).padStart(2,'٠')+'     /     '+u,23,31,38,a,380,'left');
    fill(g,'#030b1860',16,78,881,481,18);
    fill(g,'#081324c5',913,78,351,481,17);
    fill(g,a+'20',934,93,309,49,9);
    label(g,tag,23,1088,120,a,286,'center');
    const ref=s.reference||(!s.intro&&s.context), prior=s.prior?.at(-1);
    if(ref){
      label(g,s.quiz?'معطيات المثال':'المسألة',21,1238,170,a,292);
      paragraph(g,ref,1238,189,301,prior?186:224,23,'#f1f7ff');
      if(prior){
        fill(g,'#ffffff30',936,382,300,1);
        label(g,'من الخطوة السابقة',19,1238,404,'#a1b7cc',300);
        const reminder=s.key==='3-lenz'&&prior.length>145
          ?'من جهة المغناطيس عند الابتعاد، وجه الملف جنوبي والتيار مع عقارب الساعة.'
          :prior;
        paragraph(g,previousResults[n+'-'+s.id]||reminder,1236,420,299,89,20,'#e5f2fc');
      }else if(!s.quiz)paragraph(g,s.topic,1237,423,299,88,20,'#b6cee4');
    }else{
      paragraph(g,s.topic,1089,151,298,90,25,'#eff9ff',true);
      const images=laws(s).map(x=>pictures.get(x)), height=238/images.length;
      images.forEach((eq,j)=>{
        const scale=min(310/eq.width,(height-10)/eq.height,.76);
        const w=eq.width*scale,h=eq.height*scale;
        g.imageSmoothingQuality='high';
        g.drawImage(eq,1089-w/2,249+(j+.5)*height-h/2,w,h);
      });
    }
    label(g,s.pages,18,1089,534,'#abc6df',310,'center');
    fill(g,'#050e1cef',0,572,1280,148);
    fill(g,a,1243,600,5,85,2);
    paragraph(g,answer?s.answer:s.text,1217,580,1170,130,35,answer?'#c4f7dc':'#f4f9ff');
  }
  return function paint(s,p){
    const answer=s.quiz&&p>=.5, key=s.id+'-'+Boolean(answer);
    if(key!==previous){plate(s,answer);previous=key;}
    c.drawImage(fixed,0,0);
    c.save();c.translate(16,78);c.beginPath();c.roundRect(0,0,880,480,15);c.clip();
    c.textBaseline='alphabetic';c.direction='ltr';c.textAlign='start';
    const numerical=/[0-9٠-٩]|ثابت|تغيّر|النصف|ضاعف|نقصان/.test(s.text);
    const problem=[3,4].includes(n)&&(s.example||s.prior)&&!['4-rl','4-rc','4-rlc','4-resonance','3-lenz','3-eddy','3-motor'].includes(s.key);
    if((s.quiz&&n>=3&&(numerical||s.reference||s.key==='3-lenz'))||problem) {
      workbench(c,s,p,a,pictures);
    } else draw(c,s,p);
    c.restore();
    fill(c,'#ffffff24',0,568,1280,4);fill(c,answer?'#94face':a,0,568,1280*clamp(p),4);
    if(s.quiz&&!answer){
      fill(c,'#152a41',947,492,283,6,3);
      fill(c,a,947,492,(1-clamp(2*p))*283,6,3);
    }
  }
}
// Worked solutions and questions keep their own data instead of retaining
// the numeric readings of a different experimental run.
function workbench(c,s,p,tint,imgs){
  const result=s.quiz&&p>=.5, phase=s.quiz?p*2-Number(result):p;
  const pen=result?'#aaf8ce':tint;
  const main=s.quiz?result?s.answer:s.text:s.text;
  const given=s.reference||s.context||s.text;
  let tokens=[...new Set([...main.matchAll(/\[\[(.+?)\]\]/g)].map(x=>x[1]))];
  const eqs=laws(s).map(k=>imgs.get(k)), heading=result?'راجع استنتاجك':s.quiz?'فكّر قبل الكشف':s.example?'استخرج المعطيات':'من القانون إلى النتيجة';
  fill(c,'#0a152871',15,13,850,454,20);
  for(let y=30;y<460;y+=28)for(let x=30;x<855;x+=28)fill(c,'#d5ebff21',x,y,2,2);
  label(c,heading,26,827,55,pen,460);
  let tick=Math.ceil((1-phase)*s.d*(s.quiz?.5:1));
  if(s.quiz&&!result)label(c,ar(tick)+' ث',24,55,55,pen,130,'left');
  let width=763/eqs.length;
  eqs.forEach((img,i)=>{
    let scale=min((width-22)/img.width,80/img.height,.87);
    c.save();c.globalAlpha=.56+.44*clamp(phase*6-i*.5);
    c.drawImage(img,58+(i+.5)*width-img.width*scale/2,130-img.height*scale/2,img.width*scale,img.height*scale);c.restore();
  });
  if(s.key==='3-faraday'||s.key==='3-self'||s.key==='3-mutual'){
    const flat=(s.quiz&&/ظل|ثابت/.test(s.text))||s.text.startsWith('بعد استقرار التيار'),flux=s.key==='3-faraday';
    const up=(s.key==='3-self'&&!/انخفض/.test(s.text))||(s.quiz&&/زاد/.test(s.text));
    const a=flat?260:up?385:255,b=flat?a:up?255:385;
    const z=clamp(phase*1.32);
    lines(c,'#a0bbd9',2,()=>{c.moveTo(88,215);c.lineTo(88,408);c.lineTo(490,408);});
    label(c,flux?'Φₘ':'I',24,72,215,'#d9eafb',61);
    label(c,'t',24,509,420,'#d9eafb',45);
    lines(c,pen,5,()=>{c.moveTo(88,a);c.lineTo(88+382*z,a+(b-a)*z);});
    fill(c,pen,81+382*z,a-7+(b-a)*z,14,14,7);
    paragraph(c,flat?'القيمة ثابتة مع الزمن':up?'القيمة تزداد مع الزمن':'القيمة تتناقص مع الزمن',252,420,360,33,19,pen,true);
    if(s.quiz&&!flat&&!/زاد/.test(s.text)){
      // No sign of the change is specified in this question.
      fill(c,'#101e2f',35,198,495,262,10);
      paragraph(c,flux?'نحسب مقدار التغيّر لكل لفة خلال الزمن المعطى':s.topic,279,234,415,166,28,pen,true);
    }
    if(s.key==='3-faraday'&&main.startsWith('[[|ΔΦₘ|')){
      paragraph(c,'[[|ΔΦₘ| = |0.002 − 0.006|]] لكل لفة، أي [[0.004 Wb]]. نضرب في عدد اللفات مرة واحدة فقط.',831,200,270,240,22,'#eff6ff');
    }else paragraph(c,main,831,200,270,240,23,'#eff6ff');
  }else{
    const facts=(s.quiz&&!result)||s.example?main:given;
    if(!tokens.length)tokens=[...new Set([...facts.matchAll(/\[\[(.+?)\]\]/g)].map(x=>x[1]))];
    if(!tokens.length)tokens=[s.topic];
    const list=tokens.slice(0,4),w=770/list.length;
    const stacked=list.length>1&&list.some(token=>token.length>=(list.length===4?14:list.length===3?18:28));
    for(let j=0;j<list.length;j++){
      let x=825-w*(j+.5),t=clamp(phase*5-j*.55);
      c.save();c.globalAlpha=.35+.65*t;
      if(stacked){
        const h=143/list.length,y=171+h*j+(1-t)*7;
        fill(c,pen+'13',58,y,764,h-4,8);
        fill(c,pen,813,y+3,4,(h-10)*t,2);
        c.direction='ltr';c.textBaseline='middle';c.textAlign='center';c.fillStyle=pen;
        font(c,list.length===4?25:29);
        c.fillText(list[j],440,y+h/2-1,737);c.restore();continue;
      }
      fill(c,pen+'13',x-w/2+4,212+(1-t)*18,w-8,78,11);
      const token=list[j];
      c.direction='ltr';c.textBaseline='middle';c.textAlign='center';c.fillStyle=pen;font(c,token===s.topic?25:32);c.fillText(token,x,254+(1-t)*18,w-26);
      fill(c,pen,x-w/2+14,290,t*(w-28),3);c.restore();
    }
    paragraph(c,s.quiz&&result?s.text:s.prior?.at(-1)||(tokens[0]===s.topic?s.text:s.topic),440,321,755,107,27,'#d9e6f8',true);
  }
  if(s.quiz&&result)fill(c,pen,50,460,780*clamp(phase*1.4),3);
}
