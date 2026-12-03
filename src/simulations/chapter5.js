import * as p from '../physics/chapter5.js';

const number = (v, digits = 3) => new Intl.NumberFormat('ar-EG', {maximumFractionDigits:digits}).format(v);
const sci = v => v === 0 ? '0' : v.toExponential(3).replace('e', ' × 10^');
const modes = {thermal:'الجسم الأسود وبلانك',crt:'الانبعاث الحراري وأنبوبة الكاثود',photoelectric:'التأثير الكهروضوئي',compton:'كومبتون: قبل التصادم وبعده',photon:'خواص الفوتون والحزمة',matter:'دي برولي والمجهر الإلكتروني'};
const text = (x,y,t,size=17) => `<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor" font-size="${size}px">${t}</text>`;
const arrow = (x1,y1,x2,y2,color='var(--accent)') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="3" marker-end="url(#c5-arrow)"/>`;
const svg = (title,body) => `<svg class="lab-svg" viewBox="0 0 640 350" role="img" aria-label="${title}"><title>${title}</title><defs><marker id="c5-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--accent)"/></marker></defs>${body}</svg>`;
const field = (key,label,min,max,step,value,unit) => `<label class="lab-field" for="c5-${key}"><span>${label}<output data-value="${key}"></output></span><input id="c5-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-input="${key}" data-unit="${unit}" aria-label="${label} (${unit})"></label>`;
const select = (key,label,values) => `<label class="lab-field" for="c5-${key}"><span>${label}</span><select id="c5-${key}" data-input="${key}" aria-label="${label}">${values.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label>`;
const reading = (label,value,unit='') => `<div class="lab-reading"><span>${label}</span><strong><bdi>${value}</bdi> <small>${unit}</small></strong></div>`;
const wave = (x,y,width,period=30,color='var(--accent)') => {
  let d=`M${x} ${y}`;
  for(let k=0;k<width;k+=period) d+=`q${period/4} -12 ${period/2} 0t${period/2} 0`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="3"/>`;
};

export function mountChapter5Simulation(container, options={}) {
  if (!(container instanceof HTMLElement)) throw new TypeError('container must be an HTML element');
  const controller = new AbortController();
  let mode = options.mode || options.lesson?.simulation?.mode || 'photoelectric';
  if (!(mode in modes)) mode='photoelectric';
  let paused=false;
  function render() {
    const controls={
      thermal:field('temperature','درجة الحرارة المطلقة T',3000,6000,500,6000,'K')+field('quantum','عدد الكم n',0,5,1,2,'بلا وحدة')+field('frequency','تردد المهتز ν (×10¹⁴)',1,10,1,6,'Hz'),
      crt:select('heater','فتيلة تسخين الكاثود',[['on','تسخين: انبعاث إلكترونات'],['off','بدون تسخين في هذا النموذج']])+field('voltage','جهد التعجيل V',0,1000,50,200,'V')+field('deflect','موضع البقعة التعليمي',-1,1,0.1,0,'نسبي'),
      photoelectric:field('frequency','تردد الضوء ν (×10¹⁴)',1,12,0.25,6,'Hz')+field('threshold','التردد الحرج ν_c (×10¹⁴)',3,8,0.25,5,'Hz')+field('intensity','شدة الإضاءة النسبية',0,10,1,5,'نسبي'),
      compton:select('stage','مرحلة المشاهدة',[['before','قبل التصادم: إلكترون حر ساكن'],['after','بعد التصادم: انتقال طاقة وكمية حركة']]),
      photon:field('wavelength','الطول الموجي λ',400,1000,20,500,'nm')+field('power','قدرة الحزمة P_w',0,10,0.5,1,'W'),
      matter:field('voltage','جهد تعجيل الإلكترون من السكون',0,1000,10,100,'V')+field('momentum','كمية حركة جسيم P_L (×10⁻²⁵)',1,20,1,5,'kg·m/s'),
    };
    container.innerHTML=`<div class="physics-lab c5-lab ${paused?'lab-paused':''}" dir="rtl"><style>.c5-lab .lab-reading strong{font-size:clamp(14px,2vw,19px);overflow-wrap:anywhere}.c5-lab .c5-electron{animation:c5-flight 2.4s linear infinite}.c5-lab .c5-electron:nth-child(2n){animation-delay:-1.2s}.c5-lab .c5-beam-point{animation:c5-pulse 2s linear infinite}@keyframes c5-flight{from{transform:translateX(0)}to{transform:translateX(280px)}}@keyframes c5-pulse{0%,35%,100%{opacity:.2}50%{opacity:1}}@media(prefers-reduced-motion:reduce){.c5-lab .c5-electron,.c5-lab .c5-beam-point{animation:none}}</style><div class="lab-toolbar"><label for="c5-mode">التجربة<select id="c5-mode" class="lab-mode" aria-label="اختيار تجربة الفصل الخامس">${Object.entries(modes).map(([key,label])=>`<option value="${key}" ${key===mode?'selected':''}>${label}</option>`).join('')}</select></label><button type="button" class="small-button" data-action="reset">إعادة ضبط</button><button type="button" class="small-button" data-action="pause" aria-pressed="${paused}">${paused?'تشغيل الحركة':'إيقاف الحركة'}</button></div><div class="lab-controls">${controls[mode]}</div><div class="lab-scene"></div><div class="lab-readings" aria-live="polite" aria-atomic="true"></div><p class="lab-observation"></p><p class="lab-footnote">الرسوم تخطيطية، والحركة مبطأة للتوضيح. حدود المنزلقات للتجربة، وليست حدود الأجهزة الطبيعية.</p></div>`;
    update();
  }
  function update() {
    const values={};
    container.querySelectorAll('[data-input]').forEach(el=>{
      values[el.dataset.input]=el.type==='range'?Number(el.value):el.value;
      if(el.type==='range'){
        const label=`${number(Number(el.value))} ${el.dataset.unit}`;
        container.querySelector(`[data-value="${el.dataset.input}"]`).textContent=label;
        el.setAttribute('aria-valuetext',label);
      }
    });
    let drawing='',readings='',observation='';
    if(mode==='thermal') {
      const ratio=p.thermalPeakRatio(values.temperature,6000),peakX=65+130*ratio,height=65+0.02*(values.temperature-3000);
      const curve=`M65 280 C85 278 ${peakX-42} ${280-height} ${peakX} ${280-height} S${peakX+60} 245 550 270`;
      const energy=p.quantizedEnergy(values.frequency*1e14,values.quantum);
      drawing=svg('رسم تخطيطي لقمة إشعاع الجسم الأسود: الطول الموجي يزيد إلى اليمين',arrow(65,280,580,280)+arrow(65,280,65,40)+`<path d="${curve}" fill="none" stroke="var(--accent)" stroke-width="4"/><path d="M195 280V130" stroke="currentColor" stroke-dasharray="5 5" opacity=".45"/><circle cx="${peakX}" cy="${280-height}" r="6" fill="var(--accent)"/>`+text(195,315,'قمة المرجع 6000 K')+text(450,315,'λ يزداد إلى اليمين')+text(340,36,'منحنى نوعي؛ ليس قياسًا للشدة')+text(peakX,250,'λ_m'));
      readings=reading('λ_m / λ_m عند 6000 K',number(ratio),'نسبة')+reading('طاقة المهتز E = nhν',sci(energy),'J')+reading('طاقة الكم hν',sci(p.photonEnergy(values.frequency*1e14)),'J');
      observation='قلّل T: تنتقل القمة إلى طول موجي أكبر. لا نضيف ثابتًا عدديًا لقانون فين؛ نسبة القمتين فقط محسوبة. طاقة المهتز تتغير بخطوات hν عندما يتغير n الصحيح.';
    }
    if(mode==='crt') {
      const moving=values.heater==='on' && values.voltage>0,result=p.acceleratedElectron(values.voltage),targetY=175+values.deflect*60;
      const particles=moving?Array.from({length:6},(_,i)=>{
        const x=180+i*70,y=x<=350?175:175+(targetY-175)*(x-350)/218;
        return `<circle class="c5-beam-point" cx="${x}" cy="${y}" r="4" fill="var(--accent)" style="animation-delay:${i*0.25}s"/>`;
      }).join(''):'';
      drawing=svg('أنبوبة كاثود: كاثود سالب وأنود موجب وحزمة إلكترونات إلى شاشة فلورية',`<path d="M70 115H360L575 60V295L360 235H70Z" fill="var(--surface)" stroke="currentColor" stroke-width="2"/><rect x="115" y="145" width="15" height="60" fill="${values.heater==='on'?'#c66b24':'var(--muted)'}"/><path d="M180 115V153M180 197V235" stroke="currentColor" stroke-width="5"/><path d="M568 70V285" stroke="var(--accent)" stroke-width="7"/>${moving?`<path d="M130 175H350L568 ${targetY}" fill="none" stroke="var(--accent)" opacity=".5" stroke-width="5"/><circle cx="568" cy="${targetY}" r="10" fill="#e1b84a"/>`:''}${particles}${text(115,96,'كاثود −')}${text(200,96,'أنود +')}${text(420,320,'الإلكترونات إلى الشاشة؛ التيار الاصطلاحي عكسها')}`);
      readings=reading('طاقة الحركة المكتسبة eV',moving?sci(result.kineticEnergyJ):'0','J')+reading('سرعة الإلكترون في النموذج',moving?sci(result.speedMps):'0','m/s');
      observation=values.heater==='off'?'بدون تسخين لا نعرض إلكترونات منبعثة في هذا النموذج. جهد التعجيل وحده ليس مصدر الانبعاث الحراري.':values.voltage===0?'الفتيلة ساخنة، لكن جهد التعجيل صفر؛ لا نعرض حزمة متجهة نحو الأنود في هذا النموذج.':'التسخين يحرر إلكترونات، والأنود الموجب يعجلها. تظهر البقعة المضيئة عند اصطدامها بالشاشة. منزلق الموضع يوضح التحكم في البقعة دون حساب مجال الانحراف.';
    }
    if(mode==='photoelectric') {
      const f=values.frequency*1e14,fc=values.threshold*1e14,work=p.photonEnergy(fc),result=p.photoelectricEffect(f,work);
      const flying=result.released&&result.kineticEnergyJ>0&&values.intensity>0,count=flying?values.intensity:0;
      drawing=svg('فوتونات تسقط على معدن؛ الإلكترونات تظهر فقط عندما تكفي طاقة الفوتون',`<rect x="270" y="70" width="30" height="215" rx="8" fill="var(--muted)"/>${text(285,320,'سطح المعدن')}${text(110,45,'فوتونات واردة')}${text(470,45,'إلكترونات منطلقة')}${values.intensity>0?Array.from({length:Math.min(values.intensity,6)},(_,i)=>wave(60,90+i*30,170,Math.max(15,80/values.frequency))).join(''):''}${Array.from({length:Math.min(count,6)},(_,i)=>`<circle class="c5-electron" cx="310" cy="${90+i*30}" r="5" fill="var(--accent)" style="animation-duration:${Math.max(0.7,2.8-result.kineticEnergyJ/1e-19*0.25)}s;animation-delay:${-i*0.3}s"/>`).join('')}${text(465,290,!values.intensity?'الضوء مغلق':!result.released?'لا انبعاث':!result.kineticEnergyJ?'عند العتبة: KE_max = 0':'طاقة زائدة تتحول إلى حركة')}`);
      readings=reading('طاقة الفوتون hν',sci(result.photonEnergyJ),'J')+reading('دالة الشغل E_w',sci(work),'J')+reading('أقصى طاقة حركية',sci(result.kineticEnergyJ),'J')+reading('معدل الانبعاث المرئي',flying?number(values.intensity):'0','نسبي');
      observation='التردد الحرج قابل للتغيير لاختيار سطح افتراضي؛ لا ننسبه لمعدن بعينه. تحت ν_c لا تنبعث إلكترونات مهما زادت الشدة. فوق العتبة تزيد الشدة عدد الإلكترونات فقط؛ أقصى طاقة حركية يحددها التردد. عند العتبة تكون الطاقة الحركية صفرًا.';
    }
    if(mode==='compton') {
      const after=values.stage==='after';
      drawing=svg('مشهد مفاهيمي لكومبتون قبل التصادم وبعده؛ لا يمثل حلًا عدديًا لزاوية',`<circle cx="320" cy="185" r="13" fill="var(--accent)"/>${text(320,225,after?'موضع التصادم':'إلكترون حر ساكن')}${wave(50,185,230,22)}${arrow(60,207,260,207)}${text(150,145,'فوتون ساقط')}${after?`<g transform="translate(340 170) rotate(-28)">${wave(0,0,225,42)}${arrow(15,25,220,25)}</g>${arrow(340,200,525,280)}<circle cx="535" cy="285" r="12" fill="var(--accent)"/>${text(490,80,'فوتون: ν أقل، λ أكبر')}${text(470,330,'إلكترون اكتسب حركة')}`:''}`);
      readings=reading('طاقة المنظومة','محفوظة')+reading('كمية الحركة الكلية','محفوظة');
      observation='هذه مقارنة مفاهيمية: يفقد الفوتون جزءًا من طاقته ويكتسب الإلكترون حركة، وتتغير اتجاهاتهما. الرسم لا يعطي زاوية أو طاقة نهائية عددية؛ لا نضيف معادلة إزاحة زاوية خارج نص الفصل.';
    }
    if(mode==='photon') {
      const wavelength=values.wavelength*1e-9,f=p.frequencyFromWavelength(wavelength),energy=p.photonEnergy(f),flux=p.photonFlux(values.power,f),force=p.reflectedBeamForce(values.power);
      drawing=svg('حزمة فوتونات تنعكس عموديًا عن سطح وتؤثر عليه بقوة',`<path d="M520 65V290" stroke="currentColor" stroke-width="12"/>${values.power>0?wave(70,125,430,values.wavelength/15):''}${values.power>0?wave(70,225,430,values.wavelength/15):''}${values.power>0?arrow(100,155,490,155):''}${values.power>0?arrow(490,255,100,255):''}${text(295,90,'سقوط عمودي')}${text(295,310,'انعكاس كامل إلى الخلف')}${values.power>0?arrow(540,185,610,185):''}${text(580,160,'F')}`);
      readings=reading('التردد ν',sci(f),'Hz')+reading('طاقة فوتون واحد',sci(energy),'J')+reading('كمية حركة الفوتون P_L',sci(p.photonMomentum(wavelength)),'kg·m/s')+reading('الكتلة المكافئة E/c²',sci(p.photonEquivalentMass(f)),'kg')+reading('عدد الفوتونات في الثانية',sci(flux),'s⁻¹')+reading('القوة على السطح',sci(force),'N');
      observation='الكتلة هنا مكافئة لطاقة الفوتون وفق اصطلاح الكتاب؛ لا تعني كتلة سكون. زيادة قدرة الحزمة عند ثبات λ تزيد عدد الفوتونات والقوة، ولا تغير طاقة الفوتون الواحد. نفترض انعكاسًا كاملًا عموديًا.';
    }
    if(mode==='matter') {
      const result=p.acceleratedElectron(values.voltage),other=p.deBroglieWavelength(values.momentum*1e-25),period=values.voltage?Math.max(10,80/Math.sqrt(values.voltage/100)):80;
      drawing=svg('مقارنة طول موجي مصاحب لإلكترون معجل وجسيم له كمية حركة محددة',`${text(315,40,'إلكترون معجّل: زيادة V تقلل λ')}${values.voltage>0?wave(70,110,500,period):text(320,110,'عند V = 0 لا نحسب طولًا موجيًا محدودًا')}${text(320,195,'جسيم: زيادة كمية الحركة تقلل الطول الموجي')}${wave(70,245,500,100/values.momentum)}${text(320,325,'الموجتان رسم نسبي، وليستا صورة لمسار الإلكترون')}`);
      readings=reading('سرعة الإلكترون',sci(result.speedMps),'m/s')+reading('λ للإلكترون',result.wavelengthM?sci(result.wavelengthM):'غير محدود في النموذج','m')+reading('λ للجسيم من P_L',sci(other),'m');
      observation='المجهر الإلكتروني يستخدم حزمة إلكترونات وعدسات مغناطيسية. زيادة جهد التعجيل من السكون ترفع كمية الحركة وتقلل طول دي برولي، ما يساعد على تمييز تفاصيل أدق. نستعمل هنا علاقة الكتاب غير النسبية ضمن جهد عرض محدود.';
    }
    container.querySelector('.lab-scene').innerHTML=drawing;
    container.querySelector('.lab-readings').innerHTML=readings;
    container.querySelector('.lab-observation').textContent=observation;
  }
  container.addEventListener('input',event=>{if(event.target.matches('[data-input]'))update();},{signal:controller.signal});
  container.addEventListener('change',event=>{
    if(event.target.matches('.lab-mode')){mode=event.target.value;render();}
    else if(event.target.matches('[data-input]'))update();
  },{signal:controller.signal});
  container.addEventListener('click',event=>{
    const button=event.target.closest('[data-action]');if(!button)return;
    if(button.dataset.action==='reset'){render();container.querySelector('.lab-mode').focus();}
    if(button.dataset.action==='pause'){
      paused=!paused;container.querySelector('.physics-lab').classList.toggle('lab-paused',paused);
      button.setAttribute('aria-pressed',String(paused));button.textContent=paused?'تشغيل الحركة':'إيقاف الحركة';
    }
  },{signal:controller.signal});
  render();
  return ()=>controller.abort();
}
