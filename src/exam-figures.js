import { CHAPTER7_EXAM_FIGURES } from './data/chapter7-exam-figures.js';
const resistor = 'l8 -8 10 16 10 -16 10 16 10 -16 10 16 8 -8';
const text = (x, y, value) => `<text x="${x}" y="${y}" text-anchor="middle">${value}</text>`;
const generatorCurve = Array.from({ length: 181 }, (_, i) => {
  const angle = i * 2;
  return `${48 + angle / 360 * 320},${110 - 65 * Math.sin(angle * Math.PI / 180)}`;
}).join(' ');

export const examFigures = {
  ...CHAPTER7_EXAM_FIGURES,
  acResonanceData: `<div class="paper-table"><table>
    <caption>مسح التردد عند ثبات Veff=20 V وR=10 Ω وL=0.1 H وC=100 μF؛ f₀≈50.329 Hz</caption>
    <thead><tr><th scope="col">f</th><th scope="col"><bdi>XL (Ω)</bdi></th><th scope="col"><bdi>XC (Ω)</bdi></th><th scope="col"><bdi>Ieff (A)</bdi></th></tr></thead>
    <tbody><tr><td><bdi>0.5f₀</bdi></td><td>15.811</td><td>63.246</td><td>0.41257</td></tr><tr><td><bdi>f₀</bdi></td><td>31.623</td><td>31.623</td><td>2.00000</td></tr><tr><td><bdi>2f₀</bdi></td><td>63.246</td><td>15.811</td><td>0.41257</td></tr></tbody>
  </table></div>`,
  inductionGenerator: `<figure class="paper-figure">
    <svg viewBox="0 0 400 235" role="img" aria-label="منحنى قوة دافعة جيبية مقابل زاوية الدوران: صفر عند 0 و180 و360 درجة، و30 فولت عند90 درجة، وسالب30 فولت عند270 درجة.">
      <path class="paper-figure-grid" d="M48 45H128V110M48 175H288V110M208 40V180M368 40V180"/>
      <path d="M48 27V184M48 110H382"/>
      <polyline points="${generatorCurve}" fill="none" stroke="var(--accent-strong)" stroke-width="3"/>
      <circle cx="128" cy="45" r="4"/><circle cx="288" cy="175" r="4"/>
      ${text(54, 18, 'emf (V)')}${text(26, 49, '+30')}${text(26, 115, '0')}${text(26, 180, '−30')}
      ${[0, 90, 180, 270, 360].map(angle => text(48 + angle / 360 * 320, 204, angle)).join('')}
      ${text(344, 228, 'θ (°)')}
    </svg><figcaption>دورة مولد متردد. عند البداية يكون مستوى الملف عموديًا على المجال.</figcaption></figure>`,
  parallelWires: `<figure class="paper-figure">
    <svg viewBox="0 0 400 167" role="img" aria-label="مقطع السلك الأول يحمل تيارًا نحو المشاهد، والثاني مجهول الاتجاه. المسافة بين المحورين 4 سنتيمترات.">
      <path d="M116 58a22 22 0 1 0 0 44a22 22 0 1 0 0 -44M284 58a22 22 0 1 0 0 44a22 22 0 1 0 0 -44"/>
      <circle cx="116" cy="80" r="4"/>
      <path class="paper-figure-grid" d="M116 107v28M284 107v28"/>
      <path d="M116 128h168m-160 -5 -8 5 8 5m152 -10 8 5 -8 5"/>
      <path class="paper-current-arrow" d="M78 80H37m8 -5 -8 5 8 5M322 80h41m-8 -5 8 5 -8 5"/>
      ${text(116, 38, 'I₁ = 8 A')}${text(284, 38, 'I₂')}${text(284, 85, '?')}${text(200, 152, 'd = 4 cm')}
    </svg><figcaption>منظر عمودي على السلكين. السهمان يبيّنان اتجاه القوة على كل سلك.</figcaption></figure>`,
  wireForce: `<div class="paper-table"><table>
    <caption>قياسات مقدار القوة</caption>
    <thead><tr><th scope="col"><bdi>θ (°)</bdi></th><th scope="col"><bdi>F (N)</bdi></th></tr></thead>
    <tbody><tr><td>0</td><td>0</td></tr><tr><td>30</td><td>0.36</td></tr><tr><td>90</td><td>0.72</td></tr></tbody>
  </table></div>`,
  ohm: `<figure class="paper-figure">
    <svg viewBox="0 0 400 210" role="img" aria-label="رسم V مقابل I. النقطتان عند 0.2 أمبير و3 فولت، وعند 0.6 أمبير و9 فولت.">
      <path class="paper-figure-grid" d="M53 120H155V161M53 38H359V161"/>
      <path d="M53 21V161H381M53 161L359 38"/>
      <circle cx="155" cy="120" r="4"/><circle cx="359" cy="38" r="4"/>
      ${text(30, 21, 'V (V)')}${text(372, 201, 'I (A)')}
      ${text(33, 125, '3')}${text(33, 43, '9')}${text(53, 183, '0')}${text(155, 183, '0.20')}${text(359, 183, '0.60')}
    </svg><figcaption>فرق الجهد على الموصل مقابل شدة التيار المار فيه.</figcaption></figure>`,
  mixed: `<figure class="paper-figure">
    <svg viewBox="0 0 400 210" role="img" aria-label="مقاومة أولى على التوالي مع مجموعة مقاومتين على التوازي.">
      <path d="M38 83H87${resistor}H205V55H246${resistor}H359V166H235M205 83V113H246${resistor}H359M215 166H38V83M215 144v44M235 153v26"/>
      <circle cx="205" cy="83" r="4"/><circle cx="359" cy="113" r="4"/>
      ${text(121, 59, '3 Ω')}${text(280, 34, '6 Ω')}${text(280, 98, '12 Ω')}
      ${text(222, 207, '18 V')}${text(193, 150, '+')}${text(255, 150, '−')}
    </svg><figcaption>ترتيب المقاومات بين عقد الدائرة.</figcaption></figure>`,
  battery: `<div class="paper-table"><table>
    <caption>قراءات جهد طرفَي العمود</caption>
    <thead><tr><th scope="col">الحمل</th><th scope="col"><bdi>I (A)</bdi></th><th scope="col"><bdi>V (V)</bdi></th></tr></thead>
    <tbody><tr><td>الأول</td><td>0.20</td><td>5.6</td></tr><tr><td>الثاني</td><td>0.60</td><td>4.8</td></tr></tbody>
  </table></div>`,
  kirchhoff: `<figure class="paper-figure">
    <svg viewBox="0 0 400 220" role="img" aria-label="ثلاثة فروع بين عقدتين، مصدران قطباهما الموجبان للأعلى في الفرعين الطرفيين، والمقاومة المشتركة في الفرع الأوسط.">
      <path d="M75 57V34H325V57M75 93V104M325 93V104M75 126V192H325V126M54 104H96M63 126H87M304 104H346M313 126H337M200 34V70M200 136V192"/>
      <path d="M75 57l-6 6 12 8-12 8 12 8-6 6M325 57l-6 6 12 8-12 8 12 8-6 6"/>
      <path d="M200 70${resistor}" transform="rotate(90 200 70)"/>
      <circle cx="200" cy="34" r="4"/><circle cx="200" cy="192" r="4"/>
      <path class="paper-current-arrow" d="M45 90V58m-5 8 5-8 5 8M356 90V58m-5 8 5-8 5 8M225 135v36m-5-8 5 8 5-8"/>
      ${text(45, 52, 'I₁')}${text(356, 52, 'I₂')}${text(241, 153, 'I₃')}
      ${text(114, 83, '2 Ω')}${text(286, 83, '2 Ω')}${text(237, 111, '4 Ω')}
      ${text(112, 122, '8 V')}${text(285, 122, '2 V')}
    </svg><figcaption>الأسهم هي الاتجاهات المفترضة قبل الحل.</figcaption></figure>`,
};
