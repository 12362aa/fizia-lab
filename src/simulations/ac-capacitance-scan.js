import { capacitiveReactance } from '../physics/chapter4.js';

const n = value => new Intl.NumberFormat('ar-EG', {maximumFractionDigits: 3}).format(value);

/** Printed p95/PDF101: vary C while holding f fixed; no charging transient is inferred. */
export function capacitanceScanMarkup(capacitanceF, frequencyHz) {
  const low=capacitanceF/4, high=capacitanceF*2;
  const max=capacitiveReactance(frequencyHz,low);
  const x=c=>100+(c-low)/(high-low)*445, y=xc=>250-xc/max*185;
  const rows=Array.from({length:121},(_,i)=>{
    const c=low+(high-low)*i/120;
    return {c,xc:capacitiveReactance(frequencyHz,c)};
  });
  const points=rows.map(({c,xc},i)=>`${i?'L':'M'}${x(c).toFixed(2)} ${y(xc).toFixed(2)}`).join('');
  const text=(a,b,value,anchor='middle')=>`<text x="${a}" y="${b}" text-anchor="${anchor}" fill="currentColor" font-size="14">${value}</text>`;
  return `<svg viewBox="0 0 600 345" role="img" aria-label="منحنى المفاعلة السعوية مقابل السعة عند تثبيت التردد" data-cap-scan-frequency="${frequencyHz}" data-cap-scan-low="${low}" data-cap-scan-high="${high}" data-cap-scan-first-xc="${rows[0].xc}" data-cap-scan-last-xc="${rows.at(-1).xc}">
    <path d="M100 45V250H550" fill="none" stroke="currentColor"/>
    <path d="${points}" fill="none" stroke="var(--ac-purple)" stroke-width="3"/>
    ${text(45,28,'XC (Ω)')}${text(310,315,'C (μF)')}
    ${[0,1,2,3,4].map(i=>text(x(low+(high-low)*i/4),275,n((low+(high-low)*i/4)*1e6))+text(90,y(max*i/4)+4,n(max*i/4),'end')).join('')}
    ${text(310,25,`f = ${n(frequencyHz)} Hz ثابت`)}
  </svg><p class="acb-quarter">لقطة مسح محسوبة عند تردد ثابت <bdi>${n(frequencyHz)} Hz</bdi>؛ تغيرت السعة من <bdi>${n(low*1e6)}</bdi> إلى <bdi>${n(high*1e6)} μF</bdi>. مضاعفة C تنصف XC عند ثبات f. غيّر الإعداد ثم أعد المسح لتحديث اللقطة. المصدر ص٩٥؛ لا يحسب الرسم زمن شحن المكثف.</p>`;
}
