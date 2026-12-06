import {
  ammeterCurrents, ammeterLoading, ammeterShunt, galvanometerDeflection, OHMMETER,
  ohmmeterReading, voltmeterCurrent, voltmeterLoading, voltmeterMultiplier,
} from '../physics/chapter2.js';
import { bindLabMotion, circuitRange, circuitToolbar, renderRangeReadings } from './circuit-controls.js';
import { conversionDiagram, galvanometerDiagram, meterFace, ohmmeterDiagram } from './meter-drawing.js';
import { conversionApparatus, galvanometerApparatus, meterPartDescriptions, ohmmeterApparatus } from './meter-apparatus.js';

const numbers = new Intl.NumberFormat('en', { maximumFractionDigits: 6, useGrouping: false });
const format = value => value === Infinity ? '∞' : numbers.format(Math.abs(value) < 1e-10 ? 0 : value);
const unit = (value, symbol) => `<bdi dir="ltr">${format(value)} ${symbol}</bdi>`;
const ohms = value => value === Infinity ? '<bdi>∞</bdi>' : unit(value, 'Ω');
const reading = (id, label, value) => `<div><span>${label}</span><strong data-meter-reading="${id}">${value}</strong></div>`;
const rSub = sub => `<bdi>R<sub>${sub}</sub></bdi>`;
const vSub = sub => `<bdi>V<sub>${sub}</sub></bdi>`;
const iSub = sub => `<bdi>I<sub>${sub}</sub></bdi>`;

const meterOptions = {
  galvanometer: {
    views: [['apparatus', 'الجهاز المجسّم'], ['top', 'من أعلى'], ['side', 'مقطع جانبي']],
    intro: 'مرّر تيارًا في الملف وراقب حركته حول القلب مع المؤشر. اعكس التيار ثم افصل المصدر وقارن مواضع الاتزان.',
    controls: [
      ['current', 'تيار الملف', 'μA', -400, 400, 10, 200],
      ['sensitivity', 'حساسية الجلفانومتر في التجربة', '°/μA', .05, .15, .01, .15],
    ],
  },
  ammeter: {
    views: [['apparatus', 'الجهاز على المنضدة'], ['internal', 'مخطط التحويل'], ['external', 'توصيل القياس']],
    intro: 'أدخل مجزئ التيار وراقب قسمة التيار بين الفرعين. جرّب إدخال الجهاز في مسار الحمل وقارن التيار قبل القياس وبعده.',
    rg: 2, ig: .005, unit: 'A',
    controls: [
      ['range', 'مدى الأميتر المطلوب', 'A', .01, 10, .01, 10],
      ['input', 'التيار المضبوط كنسبة من المدى', '%', 0, 100, 1, 100],
      ['load', 'المقاومة في فرع القياس', 'Ω', .1, 10, .1, 1],
    ],
  },
  voltmeter: {
    views: [['apparatus', 'الجهاز على المنضدة'], ['internal', 'مخطط التحويل'], ['external', 'توصيل القياس']],
    intro: 'أوصل المقاومة المضاعفة، وقارن الجهد على الملف بالجهد الكلي. بدّل طرفي الجهاز في دائرة القياس وراقب اتجاه تيار الملف.',
    rg: .1, ig: .001, unit: 'V',
    controls: [
      ['range', 'مدى الفولتميتر المطلوب', 'V', 1, 50, 1, 50],
      ['input', 'الجهد المضبوط كنسبة من المدى', '%', 0, 100, 1, 100],
      ['load', 'قيمة كل مقاومة في دائرة القياس', 'Ω', 100, 30000, 100, 1000],
    ],
  },
  ohmmeter: {
    views: [['apparatus', 'الجهاز على المنضدة'], ['circuit', 'مخطط الأوميتر'], ['display', 'المؤشر والعرض الرقمي']],
    intro: 'لامس طرفَي الأوميتر واضبط المقاومة المتغيرة حتى يصل المؤشر إلى صفر الأوم. بعد الضبط قِس مقاومة أو افتح الطرفين واقرأ التدريجين.',
    controls: [
      ['adjustment', 'مقاومة تصفير الجهاز', 'Ω', 0, OHMMETER.maxAdjustOhm, 5, 1000],
      ['battery', 'جهد البطارية', 'V', 1.2, 1.5, .01, 1.5],
      ['specimen', 'المقاومة الخارجية ' + rSub('x'), 'Ω', 0, 20000, 250, 3750],
    ],
  },
};

function buttons(mode) {
  if (mode === 'ohmmeter') return [
    ['short', 'لامس الطرفين'], ['sample', 'صِل المقاومة'], ['open', 'افتح الطرفين'],
  ];
  if (mode === 'galvanometer') return [['power', 'التيار موصّل'], ['reverse', 'اعكس التيار']];
  return [['power', 'التيار موصّل'], ['insert', mode === 'ammeter' ? 'المجزئ موصّل' : 'المضاعف موصّل'],
    ...(mode === 'voltmeter' ? [['reverse', 'بدّل الطرفين']] : [])];
}

function dialLabels(face, mode, limit) {
  if (mode === 'ohmmeter') return;
  const centered = mode === 'galvanometer';
  for (const tick of face.querySelectorAll('[data-meter-tick]')) {
    const fraction = Number(tick.dataset.meterTick) / 4;
    tick.textContent = format((centered ? 2 * fraction - 1 : fraction) * limit);
  }
}

function sensitivityGraph(sensitivity, now, samples) {
  const px = uA => 237 + uA * .441;
  const py = deg => 112 - deg * 1.38;
  const dot = ({ current, angle }, cls, radius) => `<circle cx="${px(current)}" cy="${py(angle)}" r="${radius}" class="${cls}"/>`;
  const edge = 400 * sensitivity;
  return `<svg viewBox="0 0 475 230" role="img" aria-label="زاوية الانحراف مقابل تيار الملف">
    <path class="magnetic-chart-axis" d="M60 ${py(0)}H413M237 28V196"/>
    <path class="magnetic-chart-curve" d="M${px(-400)} ${py(-edge)}L${px(400)} ${py(edge)}"/>
    ${samples.map(p => dot(p, 'magnetic-chart-sample', 6)).join('')}
    ${dot(now, 'magnetic-chart-live', 4)}
    <text x="60" y="139" text-anchor="middle">−400</text>
    <text x="222" y="131" text-anchor="end">0</text><text x="413" y="139" text-anchor="middle">400</text>
    <text x="467" y="105" text-anchor="end">I (μA)</text><text x="244" y="22">θ (°)</text>
    <text x="222" y="36" text-anchor="end">60</text><text x="222" y="199" text-anchor="end">−60</text>
  </svg>`;
}

export function mountMeterBench(container, modes, mode) {
  const config = meterOptions[mode];
  const gal = mode === 'galvanometer', ohm = mode === 'ohmmeter', ammeter = mode === 'ammeter';
  const controls = config.controls;
  const signalOwner = new AbortController();
  const { signal } = signalOwner;
  let view = config.views[0][0], power = true, inserted = true, reversed = false, probe = 'open';
  let drawnView, selectedPart = 'coil';
  let sceneZoomed = false;
  let knobDrag;
  let sample, sensitivityLive;
  const samples = [];
  container.innerHTML = `<div class="circuit-lab meter-lab">
    ${circuitToolbar(modes, mode, 'اختيار تجربة الفصل الثاني')}
    <p class="circuit-intro">${config.intro}</p>
    <div class="circuit-console meter-apparatus-console">
      <div class="circuit-view-options" role="group" aria-label="منظر جهاز القياس">
        ${config.views.map(([name,label]) => `<button type="button" class="small-button" data-meter-view="${name}">${label}</button>`).join('')}
      </div>
      <div class="ma-scene-zoom" role="group" aria-label="حجم مشهد الجهاز">
        <button type="button" class="small-button" data-meter-scene="overview" aria-pressed="true">الجهاز كامل</button>
        <button type="button" class="small-button" data-meter-scene="detail" aria-pressed="false">قرّب الأجزاء</button>
      </div>
      <div class="meter-workspace">
        <div class="meter-instrument">
          <div class="meter-face-frame">${meterFace(mode)}</div>
          <div class="meter-face-readout"><strong data-meter-live-value></strong><span data-meter-live-status></span></div>
          <div class="meter-posts" aria-hidden="true"><span class="is-positive">+</span><small>طرفا الجهاز</small><span class="is-negative">−</span></div>
        </div>
        <div class="circuit-stage" dir="ltr" tabindex="0" aria-label="مشهد الجهاز؛ يمكن التمرير أفقيًا إذا ضاق العرض"></div>
      </div>
      <p class="ma-stage-help">حرّك المشهد أفقيًا لرؤية الأطراف. <button type="button" class="small-button" data-meter-center>وسّط الجهاز</button>${ohm ? ' اسحب مقبض الضبط لأعلى أو أسفل، أو ركّز عليه واستخدم الأسهم.' : ''}${!gal ? ' الشرطات تتبع اتجاه التيار الاصطلاحي؛ حركتها توضيحية.' : ''}</p>
      ${gal ? `<div class="ma-part-selector" role="group" aria-label="استكشف أجزاء الجلفانومتر">
        ${Object.entries(meterPartDescriptions).map(([key,[title]]) => `<button type="button" class="small-button" data-meter-part="${key}">${title}</button>`).join('')}
        </div><div class="ma-part-explanation" data-meter-part-explanation></div>` : '<div class="ma-balance" data-meter-balance></div>'}
      <div class="circuit-view-options meter-operations" role="group" aria-label="توصيل جهاز القياس">
        ${buttons(mode).map(([name,label]) => `<button type="button" class="small-button" data-meter-action="${name}">${label}</button>`).join('')}
      </div>
    </div>
    <div class="circuit-controls">${controls.map(([name,...args]) => circuitRange('meter-' + name, ...args)).join('')}</div>
    ${ohm ? `<div class="meter-fine-adjust cell-actions" role="group" aria-label="ضبط دقيق لمقاومة التصفير">
      <button type="button" class="small-button" data-meter-action="more">زِد الضبط <bdi>5 Ω</bdi></button>
      <button type="button" class="small-button" data-meter-action="less">خفّض الضبط <bdi>5 Ω</bdi></button>
    </div>` : ''}
    <div class="circuit-readings" data-meter-readings></div>
    <p class="circuit-insight" data-meter-note></p>
    <section class="magnetic-notebook meter-notebook" aria-labelledby="meter-notebook-title">
      <h3 id="meter-notebook-title">${gal ? 'قِس الحساسية من القراءات' : ohm ? 'دفتر قياس المقاومة' : 'قارن الجهاز قبل التحويل وبعده'}</h3>
      <p>${gal ? 'سجّل قراءتين عند نفس الحساسية وقارن تغير الانحراف بتغير التيار.' : ohm ? 'قارن قيمة المقاومة الموصولة بما يشير إليه التدريج عند تغيير جهد البطارية أو ضبط الصفر.' : 'سجّل الإعداد، ثم افصل مقاومة التحويل أو غيّر المدى أو أدخل الجهاز في دائرة القياس. قارن تيار الملف والقراءة.'}</p>
      <div class="cell-actions">
        <button type="button" class="primary-button" data-meter-action="record">سجّل القراءة</button>
        <button type="button" class="small-button" data-meter-action="clear">امسح القراءات</button>
      </div>
      <p role="status" class="meter-record-status"></p>
      ${gal ? '<div class="magnetic-chart" dir="ltr"></div><p data-meter-slope></p>' : ''}
      <table class="circuit-table"><caption>القراءات المسجلة</caption>
        <thead><tr>${(gal ? ['التيار (μA)', 'الانحراف (°)', 'الحساسية (°/μA)']
          : ohm ? ['البطارية (V)', 'الطرفان أو المقاومة', 'التيار (μA)', 'ما يشير إليه التدريج']
          : ['حالة الجهاز', 'قبل القياس أو الدخل', 'تيار الملف', 'القيمة المقيسة']).map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
        <tbody></tbody>
      </table>
    </section>
  </div>`;
  const lab = container.firstElementChild;
  const q = selector => lab.querySelector(selector);
  const face = q('.meter-face-frame');
  const stage = q('.circuit-stage');
  lab.classList.toggle('ma-rebuilt-meter',gal||ohm);
  const compactScene=()=>!sceneZoomed && stage.clientWidth<480;
  const resetMotion = bindLabMotion(lab, signal);
  const fields = Object.fromEntries(controls.map(([name]) => [name, q('#meter-' + name)]));

  function drawApparatus(markup) {
    const movable = '.ma-frame path, .ma-coupled-pointer';
    const old = [...stage.querySelectorAll(movable)].map(el=>el.getAttribute('d'));
    stage.innerHTML = markup;
    if (lab.classList.contains('circuit-paused') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Short visual interpolation between equilibrium positions, not a model of the response time.
    [...stage.querySelectorAll(movable)].forEach((el,index)=>{
      const target=el.getAttribute('d');
      if (!old[index] || old[index]===target) return;
      const animation=document.createElementNS('http://www.w3.org/2000/svg','animate');
      for(const [key,value] of Object.entries({attributeName:'d',from:old[index],to:target,dur:'.28s',fill:'freeze'}))animation.setAttribute(key,value);
      el.append(animation);animation.beginElement();
    });
  }

  function paintDial(fraction, limit, value, status) {
    face.style.setProperty('--meter-angle', `${(Math.min(1, Math.max(0, fraction)) * 2 - 1) * 60}deg`);
    dialLabels(face, mode, limit);
    q('[data-meter-live-value]').innerHTML = value;
    q('[data-meter-live-status]').textContent = status;
  }

  function paintGalvanometer(v) {
    const current = power ? v.current : 0;
    const angle = galvanometerDeflection(current * 1e-6, v.sensitivity * 1e6);
    sensitivityLive = { current, angle, sensitivity: v.sensitivity };
    sample = sensitivityLive;
    paintDial((angle + 60) / 120, 60, unit(angle, '°'),
      current === 0 ? 'صفر المنتصف' : current > 0 ? 'انحراف يمينًا' : 'انحراف يسارًا');
    if (view === 'apparatus') {
      const compact=compactScene();
      drawApparatus(galvanometerApparatus(angle,current,selectedPart,compact)
        + `<button type="button" class="ma-source-switch" style="left:${compact?48.5:12.63}%;top:${compact?81.4:31.4}%" data-meter-source aria-pressed="${power}">${power ? 'افصل' : 'أوصِل'}</button>`);
    }
    else if (drawnView !== view) stage.innerHTML = galvanometerDiagram(view);
    stage.style.setProperty('--meter-rotation', `${angle}deg`);
    stage.style.setProperty('--meter-side-width', String(Math.cos(angle * Math.PI / 180)));
    for (const mark of stage.querySelectorAll('[data-meter-current-mark]')) {
      mark.textContent = current === 0 ? '0' : (current > 0) === (mark.dataset.meterCurrentMark === 'left') ? '⊙' : '⊗';
    }
    const [partTitle,partText] = meterPartDescriptions[selectedPart];
    q('[data-meter-part-explanation]').innerHTML = `<strong>${partTitle}</strong><p>${partText}</p>`;
    for (const b of lab.querySelectorAll('[data-meter-part]')) b.setAttribute('aria-pressed', String(b.dataset.meterPart === selectedPart));
    q('[data-meter-readings]').innerHTML = reading('current', 'التيار في الملف', unit(current, 'μA'))
      + reading('angle', 'زاوية الانحراف θ', unit(angle, '°'))
      + reading('sensitivity', 'الحساسية θ/I', unit(v.sensitivity, '°/μA'));
    q('[data-meter-note]').textContent = current === 0
      ? 'انعدم عزم المجال على الملف، فأعاده الزنبركان إلى الصفر. المجال الشعاعي باقٍ بين القطبين والقلب.'
      : 'يدور الملف والمؤشر معًا حتى يتزن عزم المجال مع عزم الزنبركين. حجم حركة الأجزاء في الرسم للتوضيح.';
  }

  function paintConversion(v) {
    const external = view === 'external';
    const { ig, rg } = config;
    const reference = power ? v.range * v.input / 100 : 0;
    const added = !inserted ? 0 : ammeter ? ammeterShunt(rg, ig, v.range) : voltmeterMultiplier(rg, ig, v.range);
    const equivalent = ammeter ? inserted ? ammeterCurrents(0, rg, added).equivalentOhm : rg : rg + added;
    const loaded = external
      ? ammeter ? ammeterLoading(reference, v.load, equivalent) : voltmeterLoading(reference, v.load, equivalent) : null;
    const measured = ammeter ? loaded?.currentA ?? reference : loaded?.voltageV ?? reference;
    const branches = ammeter && inserted ? ammeterCurrents(measured, rg, added) : null;
    const coilA = ammeter ? branches?.galvanometerA ?? measured : voltmeterCurrent(reversed ? -measured : measured, rg, added);
    const shuntA = branches?.shuntA ?? 0;
    const fraction = coilA / ig;
    const original = !inserted;
    const limit = original ? (ammeter ? ig * 1000 : ig * rg * 1000) : v.range;
    const dialModeUnit = original ? (ammeter ? 'mA' : 'mV') : config.unit;
    face.querySelector('.meter-dial-unit').textContent = dialModeUnit;
    const overload = Math.abs(fraction) > 1 + 1e-10;
    const meterValue = original ? measured * 1000 : measured;
    paintDial(fraction, limit, unit(ammeter || !reversed ? meterValue : -meterValue, dialModeUnit),
      overload ? 'تيار الملف يتجاوز حدّ المدى' : fraction < 0 ? 'قطبية معكوسة، المؤشر عند طرف الصفر'
        : original ? 'المدى الأصلي للجلفانومتر' : 'قراءة الجهاز بعد التحويل');
    const diagramState = {
      currentA: ammeter ? measured : loaded?.totalA ?? coilA,
      coilA, shuntA, connected: inserted, reversed, loadA: loaded?.loadA,
      volts: loaded ? `${format(loaded.supplyV)} V` : '', loadLabel: `${format(v.load)} Ω`,
      addedOhm: ammeter ? ammeterShunt(rg,ig,v.range) : voltmeterMultiplier(rg,ig,v.range),
      coilOhm: rg, angle: (Math.min(1,Math.max(0,fraction))*2-1)*60,
    };
    if(view === 'apparatus') drawApparatus(conversionApparatus(mode,diagramState)
      + `<div class="ma-conversion-control"><button type="button" class="ma-part-switch ${ammeter ? 'is-shunt' : 'is-multiplier'}" data-meter-part-switch aria-pressed="${inserted}">${inserted ? 'افصل' : 'أوصِل'} ${ammeter ? 'المجزئ' : 'المضاعف'}</button><span>${ammeter ? 'مفتاح فرع المجزئ' : 'توصيل مضاعف الجهد'}: ${inserted ? 'موصّل' : ammeter ? 'مفتوح' : 'متجاوز'}</span></div>`);
    else stage.innerHTML = conversionDiagram(mode,diagramState,external);
    const first = ammeter ? Math.abs(coilA) : Math.abs(coilA*rg);
    const second = ammeter ? Math.abs(shuntA) : Math.abs(coilA*added);
    const sum = first + second;
    const share = sum ? first / sum * 100 : 0;
    q('[data-meter-balance]').innerHTML = `<strong>${ammeter ? 'كيف يتوزّع التيار؟' : 'كيف يتوزّع الجهد؟'}</strong>
      <div class="ma-balance-bar" role="img" aria-label="حصة الملف ${format(share)} بالمائة، وحصة ${ammeter ? 'المجزئ' : 'المضاعف'} ${sum ? format(100-share) : 0} بالمائة">
      <span style="width:${share}%"></span><span style="width:${sum ? 100-share : 0}%"></span></div>
      <p><span>الملف: ${unit(first,ammeter ? 'A' : 'V')}</span><span>${ammeter ? 'المجزئ' : 'المضاعف'}: ${unit(second,ammeter ? 'A' : 'V')}</span></p>
      <small>${ammeter ? 'طول كل جزء يمثل حصته من تيار الدخل؛ قد تكون حصة الملف صغيرة جدًا.' : 'طول كل جزء يمثل حصته من الجهد الكلي. التيار نفسه يمر في الجزأين.'}</small>`;
    sample = { cells: [view === 'external' ? 'دائرة القياس' : inserted ? 'مقاومة التحويل موصّلة' : 'مقاومة التحويل مفصولة',unit(reference,config.unit),unit(coilA*1000,'mA'),unit(measured,config.unit)],
      key:[view,power,inserted,reversed,v.range,v.input,v.load].join('/') };
    fields.load.closest('label').hidden = !external;
    q('[data-meter-readings]').innerHTML = reading('added', ammeter ? 'مجزئ التيار ' + rSub('s') : 'مضاعف الجهد ' + rSub('m'),
      inserted ? ohms(added) : 'مفصول')
      + reading('equivalent', 'مقاومة الجهاز الكلية', ohms(equivalent))
      + reading('coil', 'تيار الملف الآن ' + iSub('g'), unit(coilA * 1000, 'mA'))
      + (ammeter ? reading('shunt', 'تيار المجزئ ' + iSub('s'), unit(shuntA, 'A'))
        + reading('drop', 'فرق الجهد على طرفي الجهاز', unit(coilA * rg, 'V'))
        : reading('coil-voltage', 'فرق الجهد على الملف ' + vSub('g'), unit(coilA * rg, 'V'))
        + reading('multiplier-voltage', 'فرق الجهد على المضاعف ' + vSub('m'), unit(coilA * added, 'V')))
      + (external ? reading('reference', 'قبل تركيب الجهاز', unit(reference, config.unit))
        + reading('measured', 'بعد تركيب الجهاز', unit(measured, config.unit)) : '');
    q('[data-meter-note]').textContent = external ? (ammeter
      ? 'الجهاز على التوالي مع الحمل. مقاومته ترفع مقاومة المسار، فينخفض التيار عن قيمته قبل التركيب.'
      : 'الجهاز على التوازي مع إحدى المقاومتين. كلما كبرت مقاومته قل التيار المسحوب وبقي جهد الحمل أقرب إلى قيمته الأصلية.')
      : !inserted ? (ammeter ? 'المجزئ مفصول. تيار الدخل كله يمر في ملف الجلفانومتر.'
        : 'المضاعف مفصول. فرق الجهد كله يقع على ملف الجلفانومتر.')
      : ammeter ? 'تيار الدخل ينقسم بين الملف والمجزئ، والجهد على فرعيهما واحد.'
        : 'التيار نفسه يمر في الملف والمضاعف، وفرق الجهد الكلي يساوي مجموع الهبوط عليهما.';
  }

  function paintOhmmeter(v) {
    const rx = probe === 'open' ? Infinity : probe === 'short' ? 0 : v.specimen;
    const m = ohmmeterReading(v.battery, v.adjustment, rx);
    const indicated = m.indicatedOhm === null ? 'خارج التدريج' : ohms(Math.round(m.indicatedOhm));
    sample = {
      cells: [unit(v.battery, 'V'), ohms(rx), unit(m.currentA * 1e6, 'μA'), indicated],
      key: [probe, v.battery, v.adjustment, rx].join('/'),
    };
    paintDial(m.fraction, 1, indicated, m.overload ? 'تجاوز تيار الملف نهاية التدريج'
      : m.zeroCorrect ? 'صفر الأوم مضبوط' : 'صفر الأوم يحتاج ضبطًا');
    if(view==='apparatus')drawApparatus(ohmmeterApparatus({currentA:m.currentA,probe,battery:v.battery,adjustment:v.adjustment,specimen:v.specimen,fraction:m.fraction},compactScene()));
    else stage.innerHTML = view === 'circuit' ? ohmmeterDiagram({
      currentA: m.currentA, probe,
      battery: `${format(v.battery)} V`, adjustment: `${format(v.adjustment)} Ω`,
    }) : `<div class="meter-display-example" dir="rtl">
      <div class="meter-display-shell"><span>العرض الرقمي</span><strong>${indicated}</strong></div>
      <p>الأرقام هنا تعرض قيمة التدريج نفسه. المؤشر التناظري يبيّن القيمة بموضعه على القوس.</p>
    </div>`;
    if (view === 'apparatus') {
      const compact=compactScene();
      stage.insertAdjacentHTML('beforeend', `<button type="button" class="ma-knob-hit" style="left:${compact?70:67.76}%;top:${compact?66.1:21.5}%" data-meter-adjust-knob role="slider" aria-label="مقبض تصفير الأوميتر؛ اسحب لأعلى أو استخدم الأسهم" aria-valuemin="0" aria-valuemax="${OHMMETER.maxAdjustOhm}" aria-valuenow="${v.adjustment}" aria-valuetext="${v.adjustment} أوم"></button>`);
    }
    fields.specimen.disabled = probe !== 'sample';
    q('[data-meter-balance]').innerHTML = `<strong>المسار ${probe === 'open' ? 'مفتوح' : 'مغلق'}</strong><p>${probe === 'open' ? 'الطرفان لا يتلامسان، لذلك لا يمر تيار من البطارية الداخلية.' : probe === 'short' ? 'الطرفان متلامسان. لفّ مقاومة التصفير حتى يبلغ التيار 400 μA.' : 'المقاومة المجهولة جزء من مسار القياس؛ زيادتها تقلل تيار الملف وتحرك المؤشر نحو اللانهاية.'}</p>`;
    q('[data-meter-readings]').innerHTML = reading('sample', 'المقاومة الموصولة ' + rSub('x'), ohms(rx))
      + reading('current', 'تيار الجهاز', unit(m.currentA * 1e6, 'μA'))
      + reading('internal', 'المقاومة الكلية داخل الجهاز', ohms(m.internalOhm))
      + reading('fraction', 'تيار الملف نسبةً إلى تيار نهاية التدريج', unit(m.fraction * 100, '%'));
    q('[data-meter-note]').textContent = !m.zeroReachable
      ? 'جهد البطارية في هذا الإعداد لا يتيح بلوغ نهاية التدريج حتى عند أقل مقاومة متغيرة.'
      : probe === 'open' ? 'الطرفان مفتوحان. التيار صفر، ويقف المؤشر عند اللانهاية.'
      : probe === 'short' ? (m.zeroCorrect ? 'المؤشر عند صفر الأوم. صِل المقاومة المجهولة لتقيسها.'
        : m.overload ? 'زِد المقاومة المتغيرة حتى يصل التيار إلى 400 μA.' : 'خفّض المقاومة المتغيرة حتى يصل التيار إلى 400 μA.')
      : v.battery !== OHMMETER.batteryV ? 'تغيّر جهد البطارية. قارن قيمة المقاومة الموصولة بالتدريج المطبوع لبطارية 1.5 V.'
      : m.zeroCorrect ? 'تزداد المقاومة كلما قل التيار. اقرأ القيمة على تدريج الأوم العلوي.'
      : 'ارجع إلى تلامس الطرفين واضبط صفر الأوم قبل اعتماد القياس.';
  }

  function updateNotebook() {
    if (gal) {
      const sensitivity = sensitivityLive.sensitivity;
      const points = samples.filter(p => p.sensitivity === sensitivity);
      q('.magnetic-chart').innerHTML = sensitivityGraph(sensitivity, sensitivityLive, points);
      const [first, second] = points.slice(-2);
      q('[data-meter-slope]').innerHTML = second
        ? 'ميل آخر نقطتين عند الإعداد الحالي ' + unit((second.angle - first.angle) / (second.current - first.current), '°/μA')
        : 'سجّل قراءتين بتيارين مختلفين عند الحساسية نفسها لاستخراج الميل.';
    }
    const rows = gal ? samples.map(p => [unit(p.current, 'μA'), unit(p.angle, '°'), unit(p.sensitivity, '°/μA')])
      : samples.map(p => p.cells);
    q('tbody').innerHTML = rows.length ? rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${gal ? 3 : 4}">سجّل أول قراءة من المنضدة.</td></tr>`;
  }

  function update() {
    lab.classList.toggle('ma-detail',sceneZoomed);
    for(const b of lab.querySelectorAll('[data-meter-scene]'))b.setAttribute('aria-pressed',String((b.dataset.meterScene==='detail')===sceneZoomed));
    const v = Object.fromEntries(Object.entries(fields).map(([name,input]) => [name, input.valueAsNumber]));
    for (const b of lab.querySelectorAll('[data-meter-view]')) b.setAttribute('aria-pressed', b.dataset.meterView === view);
    if (ohm) {
      for (const b of lab.querySelectorAll('.meter-operations button')) b.setAttribute('aria-pressed', b.dataset.meterAction === probe);
      paintOhmmeter(v);
    } else {
      const powerButton = q('.meter-operations [data-meter-action="power"]');
      powerButton.setAttribute('aria-pressed', power);
      powerButton.textContent = power ? 'التيار موصّل' : 'التيار مفصول';
      if (gal) paintGalvanometer(v);
      else {
        const partButton = q('.meter-operations [data-meter-action="insert"]');
        partButton.setAttribute('aria-pressed', inserted);
        partButton.textContent = (ammeter ? 'المجزئ' : 'المضاعف') + (inserted ? ' موصّل' : ' مفصول');
        if (!ammeter) q('[data-meter-action="reverse"]').setAttribute('aria-pressed', reversed);
        paintConversion(v);
      }
    }
    drawnView = view;
    renderRangeReadings(lab, format);
    updateNotebook();
  }

  function reset() {
    for (const [name, , , , , , initial] of controls) fields[name].value = initial;
    view = config.views[0][0]; sceneZoomed=false;
    power = inserted = true;
    reversed = false;
    probe = 'open';
    samples.length = 0;
    const status = q('.meter-record-status');
    if (status) status.textContent = '';
    resetMotion();
  }

  lab.addEventListener('input', event => {
    if (event.target.matches('input[type=range]')) update();
  }, { signal });
  lab.addEventListener('click', event => {
    const selected = event.target.closest('[data-ma-highlight]');
    if (gal && selected) { selectedPart=selected.dataset.maHighlight; update(); return; }
    const button = event.target.closest('button');
    if (!button) return;
    const action = button.hasAttribute('data-meter-part-switch') ? 'insert' : button.hasAttribute('data-meter-source') ? 'power' : button.dataset.meterAction;
    if(button.dataset.boardAction==='pause'){for(const animation of stage.querySelectorAll('animate'))animation.remove();return;}
    if(button.hasAttribute('data-meter-center')) { stage.scrollTo({left:(stage.scrollWidth-stage.clientWidth)/2}); return; }
    const nextView = button.dataset.meterView;
    const scene = button.dataset.meterScene;
    const part = button.dataset.meterPart;
    if (scene) sceneZoomed = scene === 'detail';
    else if (part) selectedPart = part;
    else if (nextView) view = nextView;
    else if (button.dataset.boardAction === 'reset') reset();
    else if (action === 'power') power = !power;
    else if (action === 'reverse') {
      if (gal) fields.current.value = -fields.current.valueAsNumber;
      else reversed = !reversed;
    } else if (action === 'insert') inserted = !inserted;
    else if (action === 'more') fields.adjustment.stepUp();
    else if (action === 'less') fields.adjustment.stepDown();
    else if (ohm && ['open', 'short', 'sample'].includes(action)) probe = action;
    else if (action === 'record') {
      const duplicate = gal ? samples.some(p => p.current === sample.current && p.sensitivity === sample.sensitivity)
        : samples.some(p => p.key === sample.key);
      if (!duplicate) samples.push(sample);
      q('.meter-record-status').textContent = duplicate ? 'سُجّلت هذه القراءة بالفعل.' : 'سُجّلت القراءة.';
    } else if (action === 'clear') {
      samples.length = 0;
      q('.meter-record-status').textContent = 'مُسحت القراءات.';
    } else return;
    update();
    if(scene)stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;
    if(button.hasAttribute('data-meter-part-switch'))q('[data-meter-part-switch]')?.focus({preventScroll:true});
    if(button.hasAttribute('data-meter-source'))q('[data-meter-source]')?.focus({preventScroll:true});
  }, { signal });
  lab.addEventListener('pointerdown', event => {
    if (!event.target.closest('[data-meter-adjust-knob]')) return;
    knobDrag={y:event.clientY,value:fields.adjustment.valueAsNumber,pointer:event.pointerId};
    lab.setPointerCapture(event.pointerId);
    event.preventDefault();
  },{signal});
  lab.addEventListener('pointermove', event => {
    if (!knobDrag || event.pointerId!==knobDrag.pointer) return;
    fields.adjustment.value=String(Math.round((knobDrag.value+(knobDrag.y-event.clientY)*10)/5)*5);
    update();
  },{signal});
  const releaseKnob=event=>{if(knobDrag && event.pointerId===knobDrag.pointer){knobDrag=null;if(lab.hasPointerCapture(event.pointerId))lab.releasePointerCapture(event.pointerId);}};
  lab.addEventListener('pointerup',releaseKnob,{signal});
  lab.addEventListener('pointercancel',releaseKnob,{signal});
  lab.addEventListener('keydown',event=>{
    if(!event.target.closest('[data-meter-adjust-knob]'))return;
    if(!['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Home','End'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='Home')fields.adjustment.value=0;
    else if(event.key==='End')fields.adjustment.value=OHMMETER.maxAdjustOhm;
    else if(['ArrowUp','ArrowRight'].includes(event.key))fields.adjustment.stepUp();
    else fields.adjustment.stepDown();
    update(); q('[data-meter-adjust-knob]').focus({preventScroll:true});
  },{signal});
  update();
  if(gal||ohm){
    let previousWidth=stage.clientWidth;
    const sceneObserver=new ResizeObserver(()=>{
      const width=stage.clientWidth;
      if(Math.abs(width-previousWidth)<1)return;
      previousWidth=width;
      if(view==='apparatus')update();
    });
    sceneObserver.observe(stage);
    signal.addEventListener('abort',()=>sceneObserver.disconnect(),{once:true});
  }
  requestAnimationFrame(()=>{if(!signal.aborted)stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;});
  return () => signalOwner.abort();
}
