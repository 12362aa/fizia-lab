import { modernId,modernStyle,mt,mp,ma,mk,mf,mr,patchModern,bindModernKnobs,syncModernControls } from './modern-bench-kit.js';
import { comptonPlaybackState } from '../physics/compton-bench.js';

const phaseOf=p=>comptonPlaybackState(p*100).phase;
const names={before:'الفوتون يقترب · الإلكترون حر ساكن',collision:'التصادم · انتقال طاقة وكمية حركة',after:'الفوتون تشتت · الإلكترون يرتد'};
const lerp=(a,b,t)=>a+(b-a)*t;
function photon(x,y,angle,after){
 let d='M-26 0';for(let i=-25;i<=26;i++)d+=`L${i} ${7*Math.sin((i+26)*Math.PI*2/(after?25:14))}`;
 return `<g data-co-photon transform="translate(${x} ${y}) rotate(${angle})">${mp(d,'mb-ray','stroke-width="3"')}<circle r="20" fill="var(--mb-ray)" opacity=".07"/></g>`;
}
function detector(x,y,label,angle,hit){
 return `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M-39-29h73l12 10v58h-85Z" class="mb-side"/><rect x="-45" y="-35" width="79" height="62" rx="8" class="mb-case"/><ellipse cx="-45" cy="-4" rx="8" ry="25" class="mb-screen"/><rect x="-21" y="-24" width="43" height="19" rx="4" fill="${hit?'var(--mb-ray)':'var(--surface)'}"/><path d="M-8 28v18h42" class="mb-wire"/></g>${mt(x,y+58,label,'',11)}`;
}
function apparatus(state,compact,view){
 const w=compact?360:980,h=compact?575:550,sx=compact?61:137,sy=compact?227:247,cx=compact?175:480,cy=sy,dx=compact?286:822,dy=compact?95:115,ex=compact?282:825,ey=compact?365:390;
 const p=state.progress/100,playback=comptonPlaybackState(state.progress),phase=playback.phase,u=playback.outgoingFraction,isAfter=playback.after;
 let b=`<defs><radialGradient id="co-electron"><stop stop-color="#d5faff"/><stop offset=".35" stop-color="#3dacc0"/><stop offset="1" stop-color="#155b76"/></radialGradient></defs><rect x="7" y="7" width="${w-14}" height="${h-14}" rx="20" fill="var(--surface-soft)"/><path d="M15 ${h-46}H${w-15}v24H15Z" class="mb-side"/>`;
 b+=`<path d="M${sx-47} ${sy-53}h89l12 12v100H${sx-47}Z" class="mb-case"/><path d="M${sx+42} ${sy-53}l12 12v100l-12-10Z" class="mb-side"/><rect x="${sx-36}" y="${sy-37}" width="62" height="27" rx="4" class="mb-screen"/><path d="M${sx+54} ${sy-16}h16v33h-16Z" class="mb-side"/>`;
 b+=mt(sx-3,sy-19,'X / γ','mb-number',16)+mt(sx,sy+78,'مصدر فوتونات','',compact?13:18);
 b+=`<circle cx="${cx}" cy="${cy}" r="43" fill="var(--mb-blue)" fill-opacity=".08" stroke="var(--mb-edge)" stroke-width="2"/><path d="M${cx-30} ${cy+33}v40h60v-40" class="mb-wire"/>`;
 b+=mp(`M${sx+72} ${sy}H${cx-20}`,'mb-ray','stroke-dasharray="5 6" opacity=".35"')+mp(`M${cx+18} ${cy-12}L${dx-51} ${dy+20}`,'mb-ray','stroke-dasharray="5 6" opacity=".35"')+mp(`M${cx+18} ${cy+12}L${ex-40} ${ey-20}`,'mb-blue','stroke-dasharray="5 6" opacity=".35"');
 b+=detector(dx,dy,'رصد الفوتون المتشتت',-24,p>.94)+detector(ex,ey,'رصد الإلكترون المرتد',24,p>.94);
 if(!isAfter)b+=photon(lerp(sx+74,cx,playback.incomingFraction),cy,0,false);
 else b+=photon(lerp(cx,dx-48,u),lerp(cy,dy+20,u),-24,true);
 const electronX=isAfter?lerp(cx,ex-40,u):cx,electronY=isAfter?lerp(cy,ey-20,u):cy;
 b+=`<circle data-co-electron cx="${electronX}" cy="${electronY}" r="10" fill="url(#co-electron)" stroke="var(--mb-edge)"/>`+mt(electronX,electronY+5,'−','',14);
 if(phase==='collision')b+=`<circle cx="${cx}" cy="${cy}" r="34" fill="var(--mb-ray)" opacity=".22"/>`;
 b+=mt(cx,cy+(compact?-56:-66),phase==='before'?'إلكترون حر ساكن':'موضع التصادم','',compact?12:18);
 if(isAfter)b+=mt(compact?270:725,compact?48:53,'ν′ أقل · λ′ أكبر','mb-number',compact?12:18)+mt(compact?210:610,compact?441:450,'الإلكترون اكتسب حركة','',compact?12:17);
 b+=mk(compact?77:225,compact?480:420,'progress','موضع المشاهدة التعليمية',state.progress,0,100,1,'%')+mt(compact?77:225,compact?533:474,'حرّك الحدث بيدك','',13);
 b+=mt(compact?208:620,compact?560:493,'الاتجاهات تخطيطية · لا زوايا عددية','',compact?10:14);
 const box=view==='collision'?[cx-78,cy-105,160,210]:[0,0,w,h];
 return `<svg viewBox="${box.join(' ')}" role="group" aria-label="مصدر أشعة وموضع إلكترون حر وكاشفا الفوتون المتشتت والإلكترون المرتد؛ تمثيل مفاهيمي لكومبتون">${b}</svg>`;
}
export function mountComptonBench(container){
 const controller=new AbortController(),{signal}=controller,uid=modernId(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const state={progress:0};let frame=0,last=null,running=false,frozen=false,disposed=false,view='whole',records=[],resumeAfterFreeze=false;
 container.innerHTML=modernStyle+`<section class="mb-lab compton-bench" dir="rtl"><h3>منضدة كومبتون: تتبع التصادم</h3><p>أطلق فوتونًا نحو إلكترون حر، أو حرّك الحدث بيدك. راقب ما يحمله الفوتون بعد التصادم وما يكتسبه الإلكترون.</p><div class="mb-actions"><button data-co-action="fire">أطلق فوتونًا</button><button data-co-action="pause" aria-pressed="false">ثبّت الحدث</button><button data-co-action="reset">إعادة التجربة</button></div><div class="mb-controls">${mf(uid,'progress','موضع المشاهدة التعليمية',0,100,1,0,'%')}</div><div class="mb-actions"><button data-co-stage="before">قبل التصادم</button><button data-co-stage="collision">أثناء التصادم</button><button data-co-stage="after">بعد التصادم</button><button data-co-view="whole">المنضدة كاملة</button><button data-co-view="collision">قرّب التصادم</button></div><figure class="mb-panel"><div class="mb-stage" data-co-stage-host></div><figcaption>الحدث مبطأ، ولا تمثل سرعة العلامات سرعة الفوتون أو الإلكترون. الأجهزة تمثيل وظيفي للرصد، والاتجاهات تخطيطية وليست حلًا عدديًا للتصادم.</figcaption></figure><p class="mb-note" data-co-status aria-live="polite"></p><div class="mb-readings" data-co-readings></div><section class="mb-panel"><header><h4>ماذا انتقل إلى الإلكترون؟</h4></header><div class="mb-scroll mb-chart" data-co-balance tabindex="0"></div><figcaption>تمثيل نوعي لتوزيع الطاقة فقط؛ أطوال الشرائط لا تعطي نسبة مقاسة. كمية الحركة محفوظة متجهًا للمنظومة، ولا نستخرج مركباتها من أطوال الأسهم التخطيطية.</figcaption></section><div class="mb-actions"><button data-co-action="record">سجّل الملاحظة</button><button data-co-action="clear">امسح الدفتر</button></div><div class="mb-ledger" data-co-ledger tabindex="0"></div><p class="mb-source">المرجع ص114/PDF120. يبين الكتاب انخفاض تردد الفوتون وزيادة طوله الموجي وتغير الاتجاه مع ارتداد الإلكترون وحفظ طاقة المنظومة وكمية حركتها. لا يعرض قانون إزاحة كومبتون الزاوي؛ لا نحسب هنا زاوية أو ترددًا نهائيًا من شكل الجهاز. في الفراغ تبقى سرعة الفوتون c قبل التصادم وبعده.</p></section>`;
 const root=container.querySelector('.compton-bench'),q=s=>root.querySelector(s),host=q('[data-co-stage-host]');
 function stop(){running=false;last=null;cancelAnimationFrame(frame);frame=0;}
 function ledger(){q('[data-co-ledger]').innerHTML=records.length?`<table><thead><tr><th>الحالة</th><th>الفوتون</th><th>الإلكترون</th></tr></thead><tbody>${records.map(p=>`<tr><td>${names[phaseOf(p)]}</td><td>${!comptonPlaybackState(p*100).after?'ساقط: E=hν وP_L=E/c':'متشتت: ν′<ν وλ′>λ وE′<E'}</td><td>${!comptonPlaybackState(p*100).after?'ساكن أولًا':'اكتسب طاقة حركة وكمية حركة'}</td></tr>`).join('')}</tbody></table>`:'<p class="mb-source">سجّل قبل التصادم وبعده للمقارنة.</p>';}
 function draw(){
  if(disposed)return;const {phase,after}=comptonPlaybackState(state.progress);
  syncModernControls(root,state,{progress:'%'});patchModern(host,apparatus(state,host.clientWidth<520,view));
  q('[data-co-status]').textContent=names[phase]+(reduced.matches?' · تقليل الحركة: استخدم الأزرار أو المنزلق.':'');
  root.dataset.phase=phase;root.dataset.progress=state.progress;q('[data-co-action="pause"]').setAttribute('aria-pressed',String(!running));q('[data-co-action="pause"]').textContent=running?'ثبّت الحدث':'تابع الحدث';
  q('[data-co-readings]').innerHTML=mr('photon','طاقة الفوتون',after?'أقل من الساقط':'E = hν','')+mr('electron','الإلكترون',after?'اكتسب طاقة حركة':'حر ساكن أولًا','')+mr('speed','سرعة الفوتون في الفراغ','c ثابتة','')+mr('system','طاقة المنظومة وكمية حركتها','محفوظتان','');
  q('[data-co-balance]').innerHTML=`<svg viewBox="0 0 620 220" role="img" aria-label="طاقة الفوتون الساقط تساوي طاقة الفوتون المتشتت وطاقة حركة الإلكترون، بدون نسب كمية">${mt(310,28,'الفوتون الساقط → فوتون متشتت + حركة إلكترون','',17)}<rect x="65" y="57" width="490" height="34" rx="7" fill="var(--mb-ray)"/>${mt(310,80,'طاقة ساقطة E = hν','',16)}${after?`<rect x="65" y="128" width="305" height="34" rx="7" fill="var(--mb-ray)"/><rect x="378" y="128" width="177" height="34" rx="7" fill="var(--mb-blue)"/>${mt(216,151,'E′ = hν′','',16)}${mt(466,151,'KE للإلكترون','',16)}` : mt(310,148,'قبل التصادم: لا طاقة حركة للإلكترون الأولي','',16)}${mt(310,204,'الأطوال للتوضيح؛ ليست قسمة كمية للطاقة','',14)}</svg>`;
 }
 function tick(t){if(!running||disposed||frozen)return;if(last!==null)state.progress=Math.min(100,state.progress+(t-last)/40);last=t;draw();if(state.progress<100)frame=requestAnimationFrame(tick);else{stop();draw();}}
 function play(){if(frozen||reduced.matches)return;stop();running=true;frame=requestAnimationFrame(tick);draw();}
 function setProgress(v){stop();state.progress=v;draw();}
 bindModernKnobs(root,(_,v)=>setProgress(v),signal);
 root.addEventListener('input',e=>{if(e.target.dataset.mbKey==='progress')setProgress(Number(e.target.value));},{signal});
 root.addEventListener('click',e=>{const stage=e.target.closest('[data-co-stage]')?.dataset.coStage;if(stage){setProgress({before:0,collision:45,after:100}[stage]);return;}const next=e.target.closest('[data-co-view]')?.dataset.coView;if(next){view=next;draw();return;}const action=e.target.closest('[data-co-action]')?.dataset.coAction;if(action==='fire'){state.progress=0;if(reduced.matches)setProgress(100);else play();}else if(action==='pause'){if(running)stop();else{if(state.progress>=100)state.progress=0;play();}draw();}else if(action==='reset'){stop();state.progress=0;records=[];view='whole';ledger();draw();}else if(action==='record'){records.push(state.progress/100);if(records.length>20)records.shift();ledger();}else if(action==='clear'){records=[];ledger();}},{signal});
 container.addEventListener('c5-freeze',e=>{if(e.detail){resumeAfterFreeze=running;frozen=true;stop();}else{frozen=false;if(resumeAfterFreeze)play();resumeAfterFreeze=false;}draw();},{signal});reduced.addEventListener('change',()=>{if(reduced.matches)stop();draw();},{signal});
 const resize=new ResizeObserver(draw);resize.observe(host);ledger();draw();
 return()=>{disposed=true;stop();resize.disconnect();controller.abort();container.replaceChildren();};
}
