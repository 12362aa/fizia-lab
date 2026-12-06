const number = new Intl.NumberFormat('en', { maximumFractionDigits: 3, useGrouping: false });
const n = value => number.format(Math.abs(value)<1e-10?0:value);

export function rmsApparatus(ac, state, current, power, measured, heatScale) {
  const id = ac ? 'ac' : 'dc', key = ac ? 'peak' : 'dc';
  const setting = state[key], knobAngle = -130 + setting/20*260;
  const powerScale = Math.max(state.peak**2, state.dc**2, 1)*state.resistance;
  const glow = Math.min(1,power/powerScale);
  const heat = measured ? (ac ? measured.acHeatJ : measured.dcHeatJ) : null;
  const fill = heat === null ? 0 : heatScale ? heat/heatScale*100 : 0;
  const direction = Math.sign(current);
  const winding = `M183 59H191Q194 48 198 44${Array.from({length:9},(_,i)=>`Q${188+i*10} 68 ${198+i*10} 90${i<8?`Q${211+i*10} 67 ${208+i*10} 44`:''}`).join('')}Q286 78 290 59H298`;
  const arrow = (x,y,reverse=false) => direction ? `<path d="M${x-7} ${y-5}l10 5-10 5" transform="rotate(${(direction<0)!==reverse?180:0} ${x} ${y})" class="rma-current-arrow"/>` : '';
  return `<section class="rms-circuit rms-apparatus" data-rms-apparatus="${id}">
    <h4>${ac ? 'المصدر المتردد والحمل الأول' : 'المصدر المستمر والحمل المماثل'}</h4>
    <svg viewBox="0 0 360 320" role="img" aria-label="مصدر ${ac?'متردد جيبي':'مستمر'} متصل بسلك مقاومة ملفوف على عازل، ومقبض لضبط ${ac?'التيار الأعظمي':'التيار المستمر'}. الوهج يوضح القدرة اللحظية نوعيًا.">
      <defs><linearGradient id="rma-metal-${id}"><stop stop-color="#53696c"/><stop offset=".3" stop-color="#cbd8d0"/><stop offset=".6" stop-color="#839c97"/><stop offset="1" stop-color="#334d51"/></linearGradient>
      <linearGradient id="rma-ceramic-${id}" x2="0" y2="1"><stop stop-color="#f5edd8"/><stop offset=".45" stop-color="#c6ba96"/><stop offset="1" stop-color="#796e53"/></linearGradient></defs>
      <rect x="4" y="5" width="352" height="310" rx="15" class="rma-board"/>
      <path d="M25 258L60 237H321L341 258V292H25Z" class="rma-base"/>
      <path d="M59 257V77Q59 59 86 59H191M289 59H319V277H134V257" class="rma-wire"/>
      ${direction?`<path d="M59 257V77Q59 59 86 59H191M289 59H319V277H134V257" class="rma-flow${direction<0?' is-reversed':''}"/>`:''}
      ${arrow(128,59)}${arrow(227,277,true)}
      <path d="M204 91v45h22V91M269 91v45h22V91" class="rma-support"/>
      <ellipse cx="248" cy="138" rx="64" ry="10" class="rma-shadow"/>
      <rect x="191" y="43" width="99" height="47" rx="13" fill="url(#rma-ceramic-${id})"/>
      <ellipse cx="191" cy="66.5" rx="10" ry="23.5" fill="url(#rma-ceramic-${id})"/>
      <path d="${winding}" class="rma-heater-wire"/>
      <path d="${winding}" class="rma-heater-glow" style="opacity:${glow*.9}"/>
      <text x="245" y="25" text-anchor="middle" class="rma-value">R = ${n(state.resistance)} Ω</text>
      <text x="242" y="114" text-anchor="middle" class="rma-small">سلك مقاومة على عازل</text>
      <rect x="33" y="166" width="134" height="98" rx="12" fill="url(#rma-metal-${id})"/>
      <rect x="45" y="179" width="110" height="31" rx="4" class="rma-screen"/>
      <text x="100" y="200" text-anchor="middle" class="rma-digits">${n(setting)} A ${ac?'max':'DC'}</text>
      <path d="${ac?'M48 225q5 -14 10 0t10 0':'M49 220h19m-19 8h19'}" class="rma-source-symbol"/>
      <g data-rms-knob="${key}" role="slider" tabindex="0" aria-label="${ac?'مقبض التيار المتردد الأعظمي':'مقبض التيار المستمر'}" aria-valuemin="0" aria-valuemax="20" aria-valuenow="${n(setting)}" aria-valuetext="${n(setting)} أمبير">
        <circle cx="122" cy="233" r="23" class="rma-knob-hit"/>
        <circle cx="122" cy="233" r="16" class="rma-knob"/>
        <path d="M122 233v-12" transform="rotate(${knobAngle} 122 233)" class="rma-knob-line"/>
      </g>
      <circle cx="59" cy="257" r="6" class="rma-positive"/><circle cx="134" cy="257" r="6" class="rma-negative"/>
      <text x="59" y="247" text-anchor="middle" class="rma-polarity">${ac?'~':'+'}</text><text x="134" y="282" text-anchor="middle" class="rma-small">${ac?'متردد':'−'}</text>
      <rect x="192" y="170" width="107" height="69" rx="9" class="rma-monitor"/>
      <text x="245" y="188" text-anchor="middle" class="rma-small">القدرة اللحظية</text>
      <text x="245" y="210" text-anchor="middle" class="rma-value">${n(power)} W</text>
      <text x="245" y="229" text-anchor="middle" class="rma-small">i = ${n(current)} A</text>
      <text x="180" y="307" text-anchor="middle" class="rma-small">الوهج دليل نوعي للقدرة؛ لا يحدد درجة حرارة</text>
    </svg>
    <div class="rma-heat-readout"><span>طاقة الحرارة خلال زمن القياس</span><strong data-rms-energy="${id}"><bdi dir="ltr">${heat===null?'—':n(heat)+' J'}</bdi></strong>
      <div class="rma-energy-track" role="img" aria-label="${heat===null?'لم تجر مقارنة الطاقة بعد':`طاقة الحرارة ${n(heat)} جول، على المقياس نفسه للمقاومتين`}"><i style="width:${fill}%"></i></div>
    </div>
  </section>`;
}
