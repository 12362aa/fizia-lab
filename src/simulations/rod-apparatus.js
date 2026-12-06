/** Original apparatus drawing. All physical readings are supplied by rod-bench. */
const number = (value, digits = 3) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: digits }).format(Math.abs(value) < 1e-10 ? 0 : value);
const set = (node, attrs) => Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));

export function createRodApparatus(host, { onPosition, onSwitch, signal }) {
  host.innerHTML = `<svg class="rod-apparatus" viewBox="0 0 1000 560" role="group" aria-label="جهاز قضيب منزلق على سكتين موصولتين بجلفانومتر ومفتاح">
    <defs>
      <linearGradient id="rap-metal" x2="0" y2="1"><stop stop-color="#eef3ed"/><stop offset=".3" stop-color="#a9bab5"/><stop offset=".5" stop-color="#f9fcf8"/><stop offset=".7" stop-color="#81958e"/><stop offset="1" stop-color="#435e56"/></linearGradient>
      <linearGradient id="rap-copper" x2="1" y2="0"><stop stop-color="#89532c"/><stop offset=".3" stop-color="#e9ae67"/><stop offset=".52" stop-color="#fff0b1"/><stop offset=".74" stop-color="#c78243"/><stop offset="1" stop-color="#80502d"/></linearGradient>
      <linearGradient id="rap-base" x2="0" y2="1"><stop stop-color="var(--rap-base-top)"/><stop offset="1" stop-color="var(--rap-base-bottom)"/></linearGradient>
      <linearGradient id="rap-case" x2="0" y2="1"><stop stop-color="#4b625b"/><stop offset="1" stop-color="#1e322c"/></linearGradient>
      <linearGradient id="rap-slate" x2="0" y2="1"><stop stop-color="#465d66"/><stop offset="1" stop-color="#172e37"/></linearGradient>
      <linearGradient id="rap-brass"><stop stop-color="#84643b"/><stop offset=".4" stop-color="#ead6a1"/><stop offset="1" stop-color="#b58c4c"/></linearGradient>
      <pattern id="rap-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#abc7cc" stroke-opacity=".07"/></pattern>
      <marker id="rap-current-arrow" markerWidth="7" markerHeight="7" refX="5.8" refY="3.5" orient="auto-start-reverse"><path d="M0 0L7 3.5L0 7Z" fill="var(--rap-current)"/></marker>
      <marker id="rap-motion-arrow" markerWidth="7" markerHeight="7" refX="5.8" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="var(--rod-accent)"/></marker>
      <clipPath id="rap-field-clip"><rect data-rap="field-clip"/></clipPath>
    </defs>
    <rect data-rap="table" rx="25" class="rap-table"/><rect data-rap="grid" rx="25" fill="url(#rap-grid)"/>
    <path data-rap="table-edge" class="rap-table-edge"/>
    <path data-rap="feet" class="rap-feet"/>
    <rect data-rap="rail-base" rx="16" fill="url(#rap-base)" stroke="var(--rap-rim)" stroke-width="2"/>
    <path data-rap="rail-base-depth" class="rap-base-depth"/>
    <g data-rap="base-screws"></g>
    <g data-rap="supports"></g>
    <g clip-path="url(#rap-field-clip)">
      <rect data-rap="loop-area" class="rap-loop-area"/>
      <rect data-rap="sweep-area" class="rap-sweep-area"/>
      <g data-rap="field-marks" class="rap-field-marks"></g>
    </g>
    <path data-rap="rails-shadow" class="rap-rails-shadow"/>
    <path data-rap="rails" class="rap-rails"/>
    <path data-rap="rail-shine" class="rap-rail-shine"/>
    <path data-rap="reference" class="rap-reference"/>
    <path data-rap="ruler" class="rap-ruler"/>
    <g data-rap="ruler-labels" class="rap-ruler-labels"></g>
    <path data-rap="length-line" class="rap-dimension"/>
    <text data-rap="length-label" class="rap-label rap-dimension-label"></text>
    <text data-rap="field-label" class="rap-label"></text>
    <text data-rap="area-label" class="rap-small"></text>
    <text data-rap="reference-label" class="rap-small">البداية</text>
    <path data-rap="upper-wire" class="rap-wire rap-wire-upper"/>
    <path data-rap="lower-wire" class="rap-wire rap-wire-lower"/>
    <path data-rap="return-wire" class="rap-wire rap-wire-lower"/>
    <g data-rap="rail-terminals"></g>
    <g data-rap="meter">
      <rect x="-109" y="-122" width="238" height="252" rx="24" class="rap-meter-shadow"/>
      <rect x="-120" y="-135" width="240" height="252" rx="24" fill="url(#rap-slate)" stroke="#819ca6" stroke-width="2"/>
      <path d="M-83 118L-91 132H-62L-58 118M58 118L62 132H91L83 118" fill="#263c32"/>
      <rect x="-102" y="-115" width="204" height="153" rx="16" class="rap-meter-face"/>
      <path d="M-98-102q38-15 88-5L-42 32H-98Z" fill="#fff" opacity=".17" pointer-events="none"/>
      <path d="M-80-15Q0-118 80-15" class="rap-meter-arc"/>
      <g data-rap="meter-ticks"></g>
      <text x="-70" y="-8" class="rap-meter-number">−</text><text x="0" y="-71" class="rap-meter-number">0</text><text x="70" y="-8" class="rap-meter-number">+</text>
      <path d="M0 21V-60" data-rap="needle" class="rap-needle"/>
      <circle cx="0" cy="21" r="8" fill="#b77a48" stroke="#ebcd91" stroke-width="2"/>
      <text x="0" y="64" class="rap-case-label">G · جلفانومتر</text>
      <rect x="-68" y="76" width="136" height="28" rx="5" fill="#102a22"/>
      <text x="0" y="96" class="rap-meter-value" data-rap="meter-value"></text>
      <text x="0" y="-87" class="rap-meter-range">± 0.1 A</text>
      <text x="-78" y="109" class="rap-case-label">+</text><text x="78" y="109" class="rap-case-label">−</text>
      <g transform="translate(-78 125)"><circle r="12" fill="#903f33" stroke="#e7bc86" stroke-width="3"/><circle r="5" fill="#f0d7a3"/></g>
      <g transform="translate(78 125)"><circle r="12" fill="#183d33" stroke="#b8b985" stroke-width="3"/><circle r="5" fill="#e4d6a3"/></g>
      <circle cx="-105" cy="-120" r="3" fill="#b6c4ab"/><circle cx="105" cy="-120" r="3" fill="#b6c4ab"/>
    </g>
    <g data-rap="switch-group" role="button" tabindex="0" data-action="apparatus-switch" aria-label="افتح الدائرة" aria-pressed="true">
      <title>مفتاح الدائرة: Enter أو المسافة للتبديل</title>
      <rect x="-57" y="-32" width="114" height="66" rx="10" class="rap-switch-base"/>
      <circle cx="-35" r="7" class="rap-contact"/><circle cx="35" r="7" class="rap-contact"/>
      <path d="M-35 0H35" data-rap="switch-blade" class="rap-switch-blade"/>
      <circle data-rap="switch-handle" cx="13" cy="-7" r="9" fill="#3a4b40" stroke="#bdc2a0" stroke-width="2"/>
      <rect x="-63" y="-40" width="126" height="84" rx="12" class="rap-hit"/>
    </g>
    <text data-rap="switch-label" class="rap-label"></text>
    <path data-rap="current-path" class="rap-current-path"/>
    <path data-rap="current-arrow" class="rap-current-arrow" marker-end="url(#rap-current-arrow)"/>
    <g data-rod-bar data-rap="bar" role="slider" tabindex="0" aria-label="موضع القضيب على السكتين" aria-valuemin="0.04" aria-valuemax="0.36" aria-valuenow="0.18" aria-orientation="horizontal" aria-describedby="rod-drag-help">
      <title>اسحب المقبض لتحديد الموضع؛ السهمان يغيرانه، وHome/End لطرفي السكة</title>
      <path data-rap="bar-shadow" class="rap-bar-shadow"/>
      <rect data-rap="bar-body" rx="10" fill="url(#rap-copper)" stroke="#825128" stroke-width="2"/>
      <path data-rap="bar-shine" class="rap-bar-shine"/>
      <g data-rap="top-charge" class="rap-charge"><circle r="13"/><text y="5"></text></g>
      <g data-rap="bottom-charge" class="rap-charge"><circle r="13"/><text y="5"></text></g>
      <g data-rap="top-shoe"><path d="M-25-16H20l7 7v23h-52Z" fill="#47616a" stroke="#a7b8ba"/><rect x="-25" y="-16" width="45" height="27" rx="6" fill="url(#rap-metal)" stroke="#586d61" stroke-width="2"/><rect x="-11" y="-12" width="17" height="20" rx="3" fill="url(#rap-brass)" stroke="#7b633c"/><circle cx="-2" cy="-2" r="5" fill="#d5c091" stroke="#695c43"/><path d="M-5-2H1" stroke="#514c3c" stroke-width="2"/></g>
      <g data-rap="bottom-shoe"><path d="M-25-16H20l7 7v23h-52Z" fill="#47616a" stroke="#a7b8ba"/><rect x="-25" y="-16" width="45" height="27" rx="6" fill="url(#rap-metal)" stroke="#586d61" stroke-width="2"/><rect x="-11" y="-12" width="17" height="20" rx="3" fill="url(#rap-brass)" stroke="#7b633c"/><circle cx="-2" cy="-2" r="5" fill="#d5c091" stroke="#695c43"/><path d="M-5-2H1" stroke="#514c3c" stroke-width="2"/></g>
      <g data-rap="grip"><ellipse cx="3" cy="4" rx="32" ry="29" fill="#071a22" opacity=".6"/><circle r="29" class="rap-grip"/><circle r="21" fill="#152f3b" stroke="#688d9a"/><path d="M-12-9V9M0-13V13M12-9V9" class="rap-grip-ribs"/><rect x="-65" y="-65" width="130" height="130" rx="15" class="rap-hit rap-drag-hit"/></g>
      <path data-rap="position-pointer" class="rap-position-pointer"/>
    </g>
    <path data-rap="motion-arrow" class="rap-motion-arrow" marker-end="url(#rap-motion-arrow)"/>
    <text data-rap="motion-label" class="rap-label"></text>
    <text data-rap="position-label" class="rap-label"></text>
    <g data-rap="charge-caption" class="rap-charge-caption"><rect x="-143" y="-18" width="286" height="40" rx="10"/><text y="7" class="rap-charge-caption-text"></text></g>
  </svg>`;
  const svg = host.querySelector('svg');
  const get = key => host.querySelector(`[data-rap="${key}"]`);
  const bar = get('bar'), switchControl = get('switch-group');
  const compact = matchMedia('(max-width:760px)');
  let last, geometry, view = 'all', dragging = false, pointerId;
  get('meter-ticks').innerHTML = Array.from({length:11}, (_, i) => {
    const angle = (i-5)*10*Math.PI/180;
    const x1 = Math.sin(angle)*83, y1 = 21-Math.cos(angle)*83;
    const x2 = Math.sin(angle)*(i%5===0?98:92), y2 = 21-Math.cos(angle)*(i%5===0?98:92);
    return `<path d="M${x1} ${y1}L${x2} ${y2}" class="rap-meter-tick"/>`;
  }).join('');

  function setView(next) {
    view = next;
    if (!geometry) return;
    const views = compact.matches
      ? { all:'0 0 620 890', rod:'40 12 550 460', meter:'85 470 310 360' }
      : { all:'0 0 1000 560', rod:'40 40 610 450', meter:'680 70 310 395' };
    svg.setAttribute('viewBox', views[view] || views.all);
    host.dataset.rodView=view;
    svg.classList.toggle('rap-detail',view!=='all');
    bar.setAttribute('tabindex',view==='meter'?'-1':'0');
    switchControl.setAttribute('tabindex',view==='all'?'0':'-1');
  }

  function update(state, reading, referenceM, moving) {
    last = [state, reading, referenceM, moving];
    const mobile = compact.matches;
    const g = geometry = mobile
      ? { left:75,right:550,top:119,bottom:119+state.lengthM*1150,meterX:235,meterY:650,switchX:470,switchY:506,width:620,height:890 }
      : { left:105,right:630,top:153,bottom:153+state.lengthM*1050,meterX:833,meterY:258,switchX:634,switchY:449,width:1000,height:560 };
    const usable=g.right-g.left-70;
    const xFor = x => g.left+35+(x-.04)/.32*usable;
    const rodX=xFor(state.positionM), refX=xFor(referenceM), middle=(g.top+g.bottom)/2;
    g.xFor=xFor;g.usable=usable;g.rodX=rodX;g.middle=middle;
    set(get('table'),{x:15,y:15,width:g.width-30,height:g.height-42});
    set(get('grid'),{x:15,y:15,width:g.width-30,height:g.height-42});
    get('table-edge').setAttribute('d',`M18 ${g.height-60}Q${g.width/2} ${g.height-28} ${g.width-18} ${g.height-60}`);
    get('feet').setAttribute('d',`M55 ${g.height-30}v14M${g.width-55} ${g.height-30}v14`);
    set(get('rail-base'),{x:g.left-40,y:g.top-28,width:g.right-g.left+75,height:g.bottom-g.top+120});
    get('rail-base-depth').setAttribute('d',`M${g.left-40} ${g.bottom+79}q${(g.right-g.left+75)/2} 15 ${g.right-g.left+75} 0v13q-${(g.right-g.left+75)/2} 16 -${g.right-g.left+75} 0Z`);
    get('base-screws').innerHTML=[g.left-24,g.right+19].flatMap(x=>[g.top-12,g.bottom+78].map(y=>`<circle cx="${x}" cy="${y}" r="4.5" fill="url(#rap-brass)" stroke="#6e603f"/><path d="M${x-2} ${y}h4" stroke="#5a503a"/>`)).join('');
    get('supports').innerHTML = [g.left-8,g.right-8].map(x=>`<path d="M${x-14} ${g.top+5}v16h29v-16M${x-14} ${g.bottom+5}v16h29v-16" class="rap-support"/>`).join('');
    set(get('field-clip'),{x:g.left,y:g.top+9,width:g.right-g.left,height:g.bottom-g.top-18});
    set(get('loop-area'),{x:g.left,y:g.top,width:rodX-g.left,height:g.bottom-g.top});
    set(get('sweep-area'),{x:Math.min(rodX,refX),y:g.top,width:Math.abs(rodX-refX),height:g.bottom-g.top});
    const hasField = state.fieldT>0 && Math.sin(state.angleDeg*Math.PI/180)>1e-8;
    get('field-marks').style.display=hasField?'':'none';
    const fieldKey=`${g.top}/${g.bottom}/${state.fieldIntoPageSign}/${mobile}`;
    if(get('field-marks').dataset.key!==fieldKey) {
      const marks=[];
      for(let x=g.left+36;x<g.right-10;x+=62)for(let y=g.top+36;y<g.bottom-12;y+=51)marks.push(`<text x="${x}" y="${y}">${state.fieldIntoPageSign>0?'×':'•'}</text>`);
      get('field-marks').innerHTML=marks.join('');get('field-marks').dataset.key=fieldKey;
    }
    const rails=`M${g.left} ${g.top}H${g.right}M${g.left} ${g.bottom}H${g.right}`;
    get('rails').setAttribute('d',rails);get('rail-shine').setAttribute('d',rails);
    get('rails-shadow').setAttribute('d',`M${g.left} ${g.top+8}H${g.right}M${g.left} ${g.bottom+8}H${g.right}`);
    get('reference').setAttribute('d',`M${refX} ${g.top-15}V${g.bottom+15}`);
    set(get('reference-label'),{x:refX,y:g.bottom+77});
    const ticks=[];const labels=[];
    for(let i=0;i<=16;i++) {const value=.04+i*.02,x=xFor(value);ticks.push(`M${x} ${g.bottom+33}v${i%4===0?15:8}`);if(i%4===0)labels.push(`<text x="${x}" y="${g.bottom+67}">${number(value,2)}</text>`);}
    get('ruler').setAttribute('d',`M${xFor(.04)-10} ${g.bottom+33}H${xFor(.36)+10}${ticks.join('')}`);
    get('ruler-labels').innerHTML=labels.join('');
    get('length-line').setAttribute('d',`M${g.right+20} ${g.top}h12m-6 0V${g.bottom}m-6 0h12`);
    set(get('length-label'),{x:g.right+24,y:middle});get('length-label').textContent='ℓ';
    set(get('field-label'),{x:(g.left+g.right)/2,y:mobile?30:58});
    get('field-label').textContent=!hasField?'B⊥ = 0':`B⊥ = B sin θ ${state.fieldIntoPageSign>0?'×':'•'}`;
    set(get('area-label'),{x:(rodX+refX)/2,y:middle+25});
    get('area-label').textContent=Math.abs(rodX-refX)>65?'ΔA':'';
    get('rail-terminals').innerHTML=[g.top,g.bottom].map(y=>`<g transform="translate(${g.left} ${y})"><rect x="-18" y="-13" width="36" height="26" rx="4" fill="#708279" stroke="#3b5146"/><circle r="7" fill="#d9be75" stroke="#866b35"/><path d="M-4 0H4" stroke="#66502d" stroke-width="2"/></g>`).join('');
    get('meter').setAttribute('transform',`translate(${g.meterX} ${g.meterY})`);
    get('switch-group').setAttribute('transform',`translate(${g.switchX} ${g.switchY})`);
    switchControl.setAttribute('aria-pressed',String(state.closed));switchControl.setAttribute('aria-label',state.closed?'افتح الدائرة':'أغلق الدائرة');
    get('switch-blade').setAttribute('d',state.closed?'M-35 0H35':'M-35 0L23-29');
    set(get('switch-handle'),{cx:state.closed?12:5,cy:state.closed?-7:-27});
    set(get('switch-label'),{x:g.switchX,y:g.switchY+66});get('switch-label').textContent=state.closed?'مفتاح مغلق':'مفتاح مفتوح';
    const upper=mobile?`M${g.left} ${g.top}H38V${g.meterY+125}H${g.meterX-78}`:`M${g.left} ${g.top}H55V482H${g.meterX-78}V${g.meterY+125}`;
    const lower=mobile?`M${g.left} ${g.bottom}H58V465H${g.switchX-35}V${g.switchY}`:`M${g.left} ${g.bottom}H80V${g.switchY}H${g.switchX-35}`;
    const back=mobile?`M${g.switchX+35} ${g.switchY}H568V${g.meterY+125}H${g.meterX+78}`:`M${g.switchX+35} ${g.switchY}H${g.meterX+78}V${g.meterY+125}`;
    get('upper-wire').setAttribute('d',upper);get('lower-wire').setAttribute('d',lower);get('return-wire').setAttribute('d',back);
    const path=`M${rodX} ${g.bottom}V${g.top}H${g.left}${upper.slice(upper.indexOf('H'))}M${g.meterX+78} ${g.meterY+125}${mobile?`H568V${g.switchY}H${g.switchX+35}`:`V${g.switchY}H${g.switchX+35}`}H${g.switchX-35}${mobile?`V465H58V${g.bottom}`:`H80V${g.bottom}`}H${rodX}`;
    // One continuous loop, interrupted by the meter itself; hidden completely when open/zero.
    get('current-path').setAttribute('d',path);
    get('current-path').style.display=reading.currentA>0?'':'none';
    get('current-path').classList.toggle('rap-reverse',reading.direction<0);
    get('current-arrow').setAttribute('d',reading.direction>0?`M${rodX+28} ${middle+30}V${middle-30}`:`M${rodX+28} ${middle-30}V${middle+30}`);
    get('current-arrow').style.display=reading.currentA>0?'':'none';
    bar.setAttribute('transform',`translate(${rodX} 0)`);
    bar.setAttribute('aria-valuenow',state.positionM.toFixed(3));bar.setAttribute('aria-valuetext',`${number(state.positionM,3)} متر؛ السرعة المختارة ${number(state.speedMps)} متر لكل ثانية`);
    get('bar-shadow').setAttribute('d',`M7 ${g.top-15}V${g.bottom+15}`);
    set(get('bar-body'),{x:-12,y:g.top-24,width:24,height:g.bottom-g.top+48});
    get('bar-shine').setAttribute('d',`M-6 ${g.top-19}V${g.bottom+19}`);
    get('top-shoe').setAttribute('transform',`translate(0 ${g.top})`);get('bottom-shoe').setAttribute('transform',`translate(0 ${g.bottom})`);
    get('grip').setAttribute('transform',`translate(0 ${middle})`);
    get('position-pointer').setAttribute('d',`M-7 ${g.bottom+22}L0 ${g.bottom+33}L7 ${g.bottom+22}Z`);
    for(const [key,y,sign] of [['top-charge',g.top-39,reading.emfDirection],['bottom-charge',g.bottom+39,-reading.emfDirection]]){
      const node=get(key);node.setAttribute('transform',`translate(0 ${y})`);node.style.display=reading.emfV>0?'':'none';node.classList.toggle('rap-charge-negative',sign<0);node.querySelector('text').textContent=sign>0?'+':'−';
    }
    get('charge-caption').setAttribute('transform',`translate(${mobile?230:800} ${mobile?496:72})`);
    get('charge-caption').querySelector('text').textContent=reading.emfV===0?'لا فصل للشحنات عند هذه القيم':state.closed?'فصل شحنات · تيار في الدائرة':'فصل شحنات · الدائرة مفتوحة';
    get('charge-caption').dataset.emfDirection=reading.emfDirection;
    const needleAngle=reading.currentA===0?0:reading.direction*Math.min(50,reading.currentA/.1*50);
    get('needle').setAttribute('transform',`rotate(${needleAngle} 0 21)`);
    get('meter-value').textContent=`${number(reading.currentA,4)} A`;
    get('meter-value').classList.toggle('rap-overrange',reading.currentA>.1);
    get('meter').setAttribute('aria-label',`جلفانومتر: ${number(reading.currentA,4)} أمبير، ${reading.currentA===0?'المؤشر عند الصفر':reading.direction>0?'انحراف موجب':'انحراف سالب'}`);
    const motionY=g.top-(mobile?63:70);
    get('motion-arrow').setAttribute('d',`M${rodX-state.velocitySign*34} ${motionY}H${rodX+state.velocitySign*34}`);
    get('motion-arrow').style.display=state.speedMps>0?'':'none';
    set(get('motion-label'),{x:rodX+state.velocitySign*65,y:motionY});get('motion-label').textContent=state.speedMps>0?'v':'v = 0';
    set(get('position-label'),{x:(g.left+g.right)/2,y:g.bottom+105});get('position-label').textContent=`x = ${number(state.positionM,3)} m`;
    host.dataset.currentDirection=reading.direction;host.dataset.closed=state.closed;host.dataset.moving=moving;
    setView(view);
  }

  function positionAt(event) {
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return .04+(point.x-geometry.left-35)/geometry.usable*.32;
  }
  bar.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    dragging=true;pointerId=event.pointerId;bar.setPointerCapture(pointerId);bar.focus({preventScroll:true});
    onPosition(positionAt(event),true);
  },{signal});
  bar.addEventListener('pointermove',event=>{if(dragging&&event.pointerId===pointerId)onPosition(positionAt(event),false);},{signal});
  const endDrag=()=>{if(pointerId!==undefined&&bar.hasPointerCapture(pointerId))bar.releasePointerCapture(pointerId);dragging=false;pointerId=undefined;};
  bar.addEventListener('pointerup',endDrag,{signal});bar.addEventListener('pointercancel',endDrag,{signal});
  bar.addEventListener('lostpointercapture',()=>{dragging=false;pointerId=undefined;},{signal});
  bar.addEventListener('keydown',event=>{
    const current=Number(bar.getAttribute('aria-valuenow'));
    const delta=event.shiftKey?.04:.01;
    const value=event.key==='ArrowRight'?current+delta:event.key==='ArrowLeft'?current-delta:event.key==='Home'?.04:event.key==='End'?.36:null;
    if(value===null)return;event.preventDefault();onPosition(value,true);
  },{signal});
  switchControl.addEventListener('click',onSwitch,{signal});
  switchControl.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();onSwitch();}},{signal});
  compact.addEventListener('change',()=>{if(last)update(...last);},{signal});
  return {update,setView,bar};
}
