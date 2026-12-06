import { rodSweepReading } from '../physics/rod-bench.js';

const number = (value, digits = 5) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: digits }).format(Math.abs(value) < 1e-12 ? 0 : value);

/** Original projection of the right hand: thumb right, index into page, middle up.
 * In-plane reflections below represent rotations about the in-plane axes in 3D.
 */
export function flemingRightHand(state, reading, focus = 'movement') {
  const direction = state.velocitySign * state.fieldIntoPageSign;
  const color = key => focus === key ? '#ba6334' : 'var(--rod-accent)';
  const hasField = state.fieldT > 0 && state.angleDeg > 0 && state.angleDeg < 180;
  const fieldMark = hasField ? state.fieldIntoPageSign > 0 ? '×' : '•' : '0';
  const directionText = reading.emfDirection > 0 ? 'إلى أعلى ↑' : reading.emfDirection < 0 ? 'إلى أسفل ↓' : 'لا قوة دافعة عند هذه القيم';
  return `<svg class="rod-hand" viewBox="0 0 380 290" role="img" aria-label="أصابع اليد اليمنى: الإبهام للحركة والسبابة للمجال والوسطى للتيار؛ حركة ${state.velocitySign > 0 ? 'يمينًا' : 'يسارًا'} ومجال ${state.fieldIntoPageSign > 0 ? 'للداخل' : 'للخارج'}، والاتجاه المستحث ${directionText}">
    <title>قاعدة فلمنج لليد اليمنى — إسقاط مبسط لثلاثة أصابع متعامدة</title>
    <g transform="translate(190 170) scale(${state.velocitySign} ${direction})">
      <path d="M-55 96L-55 62Q-77 41-70 7L-65-32Q-63-46-49-38L-45-70Q-45-82-32-77L-32-123Q-31-138-18-137Q-5-137-5-123L-4-56Q10-68 26-56Q39-46 32-27L52-14L94-17Q111-17 112-4Q113 8 98 11L54 20Q35 22 26 42L22 96Z" fill="var(--rod-fill)" stroke="var(--rod-ink)" stroke-width="2.5"/>
      <path d="M-54 20Q-14 6 20 34M-61-18L-43-15M-43-44L-26-40M-25-98H-8M47-10L53 17M-48 59Q-12 67 18 56" fill="none" stroke="var(--rod-line)" stroke-width="2"/>
      ${state.speedMps > 0 ? `<path d="M57-3H131M122-12L134-3L122 6" fill="none" stroke="${color('movement')}" stroke-width="5"/>` : ''}
      ${reading.emfDirection ? `<path d="M-18-69V-146M-27-136L-18-149L-9-136" fill="none" stroke="${color('current')}" stroke-width="5"/>` : ''}
      <ellipse cx="15" cy="-46" rx="23" ry="18" fill="var(--rod-paper)" stroke="${color('field')}" stroke-width="4"/>
    </g>
    <text x="${190+state.velocitySign*15}" y="${170-direction*46}" fill="${color('field')}" font-size="27" text-anchor="middle" dominant-baseline="middle">${fieldMark}</text>
  </svg><p class="rod-caption" data-hand-conclusion>الإبهام: ${state.speedMps === 0 ? 'الحركة صفر' : state.velocitySign > 0 ? 'يمينًا →' : 'يسارًا ←'}؛ السبابة: ${!hasField ? 'المركبة العمودية صفر' : state.fieldIntoPageSign > 0 ? 'إلى الداخل ×' : 'إلى الخارج •'}؛ الوسطى: ${directionText}.${!state.closed ? ' الدائرة مفتوحة: هذا اتجاه دفع الشحنات، ولا يمر تيار في الحلقة.' : ''} الأصابع متعامدة في الفراغ، والسبابة في العمق. نطبّق القاعدة على B⊥؛ عند θ = 90° تكون هي المجال B نفسه.</p>`;
}

export function rodDerivation(state, referenceM) {
  const displacementM = state.positionM - referenceM;
  const reading = rodSweepReading({ ...state, displacementM });
  const step = (label, value, unit) => `<div class="rod-reading"><span>${label}</span><strong dir="ltr">${number(value)} ${unit}</strong></div>`;
  return `<p class="rod-caption">الشريط المظلل بين موضع البداية والقضيب هو المساحة التي تغيّرت. ${displacementM > 1e-10 ? 'الحركة يمينًا تزيد مساحة الحلقة.' : displacementM < -1e-10 ? 'الحركة يسارًا تنقص مساحة الحلقة.' : 'حرّك القضيب ليظهر تغير المساحة.'} مرجع الفيض الموجب هنا إلى داخل الصفحة.</p>
    <div class="rod-readings">
      ${step('الإزاحة Δx', displacementM, 'm')}
      ${step('تغير المساحة ΔA = ℓ Δx', reading.areaChangeM2, 'm²')}
      ${step('تغير الفيض ΔΦₘ = B⊥ ΔA', reading.fluxChangeWb, 'Wb')}
      <div class="rod-reading"><span>الفترة Δt = |Δx|/v</span><strong dir="ltr">${reading.elapsedS === null ? '—' : number(reading.elapsedS, 6)+' s'}</strong></div>
      <div class="rod-reading"><span>المقدار |ΔΦₘ|/Δt</span><strong dir="ltr" data-sweep-emf>${reading.meanEmfV === null ? '—' : number(reading.meanEmfV)+' V'}</strong></div>
    </div>
    <p class="rod-caption">عند التعامد B⊥ = B، فينتج |emf| = Bℓ |Δx|/Δt = Bℓv. وبالزاوية المختارة B⊥ = B sinθ، فينتج Bℓv sinθ. الإشارة السالبة في قانون فاراداي تحدد الاتجاه وفق لنز، ولا تعني أن مقدار الجهد سالب.</p>
    <p class="rod-caption">Δt محسوبة لقطع الإزاحة بسرعة v ثابتة؛ حركة الشاشة مبطأة للرؤية. يبدأ قياس إزاحة جديد تلقائيًا عند تغيير إعدادات التجربة أو عكس الحركة أو المجال. لا نحسب قسمة على زمن صفر عند البداية، ولا نستنتج زمنًا من الإزاحة عند v = 0.</p>`;
}
