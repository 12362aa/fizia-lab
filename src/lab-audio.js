/** Optional, local Foley for the physical tools. No sonification of current/light/atoms. */
const CHAPTER_MODES = [
  ['charge','ohm','wire','connections','battery','kirchhoff'],
  ['straight','circular','solenoid','force','parallel','torque','galvanometer','ammeter','voltmeter','ohmmeter'],
  ['faraday','lenz','mutual','self','eddy','rod','generator','rms','transformer','motor'],
  ['wave','thermal','resistor','inductor','coils','capacitor','capacitors','rl','rc','rlc','power','lc','resonance'],
  ['thermal','crt','photoelectric','compton','photon','matter'],
  ['bohr','transition','series','spectrometer','xray','applications'],
  ['interactions','properties','elements','inversion','cavity','hene','holography','applications'],
  ['intrinsic','doping','junction','rectifier','transistor','switch','digital','logic'],
];
const surface = (chapter,mode) => chapter===1?'bench':chapter===2?(mode==='ohmmeter'?'meter':'coil'):chapter===3?(['generator','motor'].includes(mode)?'machine':'induction'):chapter===4?'instrument':chapter===8?'electronics':'optics';
export const LAB_AUDIO_PROFILES = Object.freeze(Object.fromEntries(CHAPTER_MODES.flatMap((modes,i)=>modes.map(mode=>[`${i+1}:${mode}`,Object.freeze({chapter:i+1,mode,surface:surface(i+1,mode),continuous:i===2&&['motor','generator','transformer'].includes(mode)?mode:null})]))));
export function getLabAudioProfile(chapter,mode){return LAB_AUDIO_PROFILES[`${chapter}:${mode}`]||null;}
const SILENT_ACTIONS = new Set(['record','clear','clear-records','record-quarters','reset','pause','play','play-secondary','quarter','quarter-secondary','step','next','previous','zoom','whole','rotor','circuit','centre','center','hold','keep','settle','match','example','radio-example','book','scan','scan-frequency','scan-intensity','scan-capacitance','tune','tune-capacitance','event','transition','pair-add','pair-remove','emit','absorb','fire','pump','seed','stimulate','bounce']);
const ACTION_ATTRIBUTES=['data-ohm','data-ohm-hotspot','data-board-action','data-action','data-meter-action','data-coil-action','data-torque-action','data-motor-action','data-ac-action','data-acw-action','data-ta-action','data-tb-action','data-lc-action','data-pe-action','data-pe-device','data-bb-action','data-crt-action','data-crt-device','data-ph-action','data-mw-action','data-mw-device','data-c6-action','data-c6-device','data-eb-action','data-c7-act','data-ka-action'];
const DIRECT_SWITCH='[data-circuit-switch],[data-faraday-switch],[data-iba-switch],[data-gqa-switch],[data-ta-switch],[data-wt-switch],[data-lca-switch],[data-meter-source],[data-meter-part-switch]';
const DIRECT_KNOB='[data-aca-knob],[data-acna-knob],[data-ta-knob],[data-wt-knob],[data-mb-knob],[data-crt-knob],[data-mw-knob],[data-pe-knob],[data-meter-adjust-knob],[data-ka-control],[data-c7-act="path"]';
const DIRECT_SLIDE='[data-circuit-slide],[data-faraday-grip],[data-rap="grip"],[data-magnetic-grip],[data-coil-track],[data-motor-crank],[data-gqa-crank]';
const PROBES='[data-cell-probe],[data-circuit-load],[data-aca-probe],[data-acna-unit],[data-acna-probe]';
const ACTION_SELECTOR=ACTION_ATTRIBUTES.map(a=>`[${a}]`).join(',');
const clamp=(v,min,max)=>Math.min(max,Math.max(min,Number.isFinite(Number(v))?Number(v):min));
const pressed=(mount,selector)=>mount.querySelector(selector)?.getAttribute('aria-pressed')==='true';
const value=(mount,selector,fallback=0)=>{const raw=mount.querySelector(selector)?.value;return raw==null?fallback:Number(raw);};
function physicalControl(element,profile){
  const attributes=['data-aca-knob','data-acna-knob','data-ta-knob','data-wt-knob','data-mb-knob','data-crt-knob','data-mw-knob','data-pe-knob','data-ka-control','data-key','data-mb-key','data-ac-key','data-acn-key','data-acw-key','data-ta-key','data-tb-control','data-crt-key','data-mw-key','data-pe-input','data-pe-key','data-bb-key'];
  const key=attributes.map(a=>element.getAttribute(a)).find(v=>v!==null&&v!=='')||element.id||'';
  if(element.matches('[data-meter-adjust-knob],[data-acna-knob]'))return true;
  if(element.matches('[data-c7-act="path"]'))return profile.mode==='holography';
  if(profile.chapter===1)return /^(ohm-(voltage|resistance)|wire-voltage|network-(voltage|rheostat|r[123])|cell-(emf|load)|[a-z-]*(voltage|rheostat)|emf|resistance)$/i.test(key);
  if(profile.chapter===2)return /current|input|adjustment|^load$|^battery$/i.test(key);
  if(profile.chapter===3)return /^(voltage|current|frequency|resistance|load|inputPower|outputPercent)$/.test(key)||/rod-(resistance|speed)/.test(key);
  if(profile.chapter===4)return /^(voltageV|voltageRmsV|frequencyHz|frequency|resistanceOhm|inductanceH|capacitanceF|magnitudeA|peak|v\d+)$/.test(key);
  if(profile.chapter===5){
    const controls={thermal:['temperature','scan'],crt:['voltage','grid','x','y'],photoelectric:['intensity','frequency'],photon:['power','wavelength'],matter:['voltage'],compton:[]};
    return controls[profile.mode]?.includes(key)||false;
  }
  if(profile.chapter===6)return ['series','spectrometer'].includes(profile.mode)&&['scan','line'].includes(key);
  if(profile.chapter===7)return profile.mode==='holography'&&element.hasAttribute('data-path-input');
  if(profile.chapter===8)return !['intrinsic','doping','digital'].includes(profile.mode)&&['voltage','peak','base'].includes(key);
  return false;
}

/** Explicit adapters read the same stable controls the apparatus updates, never button text. */
export function readLabAudioState(mount,profile){
  if(!profile)return null;
  if(profile.continuous==='motor')return pressed(mount,'[data-motor-action="play"]')&&pressed(mount,'[data-motor-action="switch"]')?{kind:'motor',speed:1,level:.12}:null;
  if(profile.continuous==='generator'){
    const frequency=value(mount,'input[data-key="frequency"]');
    const connection=mount.querySelector('select[data-key="connection"]')?.value;
    return pressed(mount,'.generator-bench [data-action="play"]')&&frequency>0&&connection!=='multi'?{kind:'generator',speed:clamp(frequency/50,.08,2),level:.10}:null;
  }
  if(profile.continuous==='transformer'){
    const ac=mount.querySelector('#tb-source')?.value==='ac',voltage=value(mount,'#tb-voltage');
    return ac&&voltage>0?{kind:'transformer',speed:1,level:.035*clamp(voltage/240,0,1)}:null;
  }
  return null;
}

/** Return a physical action only. Changing the camera, notebook or abstract event is silent. */
export function classifyLabAudioAction(element,profile,eventType='click'){
  if(!element||!profile||element.disabled||element.getAttribute?.('aria-disabled')==='true')return null;
  if(element.matches(DIRECT_SWITCH))return {kind:profile.surface==='bench'||profile.surface==='induction'?'knife':'toggle',surface:profile.surface};
  if(element.matches(PROBES))return {kind:'probe',surface:profile.surface};
  if(element.matches(DIRECT_KNOB))return eventType==='input'&&physicalControl(element,profile)?{kind:'knob',surface:profile.surface}:null;
  if(element.matches(DIRECT_SLIDE))return eventType==='input'?{kind:element.matches('[data-motor-crank],[data-gqa-crank]')?'crank':'slide',surface:profile.surface}:null;
  if(element.matches('input[type="range"]')){
    if(eventType!=='input')return null;
    return physicalControl(element,profile)?{kind:'knob',surface:profile.surface}:null;
  }
  if(element.matches('[data-meter-probe]'))return {kind:'probe',surface:'meter'};
  if(element.matches('[data-power]')&&profile.chapter===7&&['elements','hene','holography','properties'].includes(profile.mode))return {kind:'toggle',surface:'optics'};
  if(element.matches('[data-reconstruction]')&&profile.mode==='holography')return {kind:'shutter',surface:'optics'};
  if(element.matches('[data-pe-device]')&&profile.chapter===5&&profile.mode==='photoelectric')return element.getAttribute('data-pe-device')==='light'?{kind:'shutter',surface:'optics'}:{kind:'toggle',surface:'optics'};
  for(const attr of ACTION_ATTRIBUTES){
    if(!element.hasAttribute(attr))continue;
    const action=element.getAttribute(attr);
    if(attr==='data-ka-action')return action==='polarity'?{kind:'toggle',surface:'bench'}:null;
    if(attr==='data-c7-act')return action==='power'&&profile.chapter===7&&['elements','hene','holography','properties'].includes(profile.mode)?{kind:'toggle',surface:'optics'}:null;
    if(attr==='data-c6-action'||attr==='data-c6-device')return profile.chapter===6&&((profile.mode==='xray'&&['heater','acceleration'].includes(action))||(profile.mode==='applications'&&action==='expose'))?{kind:action==='expose'?'shutter':'toggle',surface:'optics'}:null;
    if(attr==='data-crt-device')return profile.chapter===5&&profile.mode==='crt'&&action==='heater'?{kind:'toggle',surface:'optics'}:null;
    if(attr==='data-mw-device')return profile.chapter===5&&profile.mode==='matter'&&['sample','source','lenses'].includes(action)?{kind:action==='sample'?'place':'toggle',surface:'optics'}:null;
    if(action==='circuit'&&attr==='data-pe-action')return {kind:'toggle',surface:'optics'};
    if(action==='sample'&&attr==='data-mw-action')return {kind:'place',surface:'optics'};
    if(attr==='data-lc-action'&&['charge','isolate','connect'].includes(action))return {kind:'toggle',surface:'instrument'};
    if(SILENT_ACTIONS.has(action)||action.startsWith('view-')||action.startsWith('focus-'))return null;
    if(action==='cover')return {kind:'lid',surface:profile.surface};
    if(action==='shutter'||action==='light'||action==='expose')return {kind:'shutter',surface:'optics'};
    if(['short','sample','open','insert'].includes(action)&&attr==='data-meter-action')return {kind:'probe',surface:'meter'};
    if(['more','less','adjust','next-contact','contact-reset'].includes(action))return {kind:'knob',surface:profile.surface};
    if(['move','measure-event','measure'].includes(action)&&profile.chapter===3)return {kind:'slide',surface:profile.surface};
    if(['switch','apparatus-switch','power','reverse','reverse-current','reverse-source','reverse-field','reverse-pole','secondary','open','close','load','heater','acceleration','circuit','source','lenses'].includes(action))return {kind:['reverse-field','reverse-pole','lenses'].includes(action)?'place':profile.surface==='bench'||profile.surface==='induction'?'knife':'toggle',surface:profile.surface};
    if(profile.chapter===8&&(action==='a'||action==='b'||action.startsWith('bit-')))return {kind:'toggle',surface:'electronics'};
    return null;
  }
  if(element.matches('select')){
    if(element.matches('.lab-mode,[data-mode],#c3-mode,#c6-mode,[data-c6-mode-select],[data-c5-mode],[data-eb-mode]'))return null;
    const key=element.getAttribute('data-key')||element.getAttribute('data-c6-key')||element.getAttribute('data-eb-key')||element.id;
    if(['c3-circuit','tb-source','connection'].includes(key)||(profile.chapter===3&&['faraday','lenz'].includes(profile.mode)&&key==='circuit'))return {kind:'toggle',surface:profile.surface};
    if((['c3-pole','material','target'].includes(key)||(profile.chapter===3&&['faraday','lenz'].includes(profile.mode)&&key==='pole'))&&['induction','optics'].includes(profile.surface))return {kind:'place',surface:profile.surface};
  }
  return null;
}

// Every sound is a short mechanical impulse, filtered friction, or a machine mechanism.
// Frequencies describe an acoustic impression; they are never a measured apparatus reading.
export const FOLEY_RECIPES=Object.freeze({
  knife:{duration:.15,bursts:[[0,.012,1800,4,.7],[.028,.035,480,2,.45],[.062,.018,2700,3,.2]]},
  toggle:{duration:.09,bursts:[[0,.009,2600,5,.6],[.018,.016,1100,4,.35]]},
  probe:{duration:.14,bursts:[[0,.028,1400,1,.38],[.04,.012,3400,4,.30]]},
  knob:{duration:.075,bursts:[[0,.018,850,2,.22],[.023,.012,2300,3,.13]]},
  slide:{duration:.22,bursts:[[0,.16,650,.7,.18],[.15,.025,340,2,.15]]},
  crank:{duration:.18,bursts:[[0,.13,470,1,.25],[.08,.03,1800,3,.11]]},
  shutter:{duration:.16,bursts:[[0,.065,2100,.8,.25],[.055,.018,780,3,.22]]},
  lid:{duration:.25,bursts:[[0,.025,290,1,.45],[.03,.12,160,3,.20]]},
  place:{duration:.18,bursts:[[0,.025,430,1,.3],[.025,.09,220,2,.15]]},
});
const SURFACE_PITCH={bench:.8,coil:.92,meter:1.13,induction:.86,machine:.72,instrument:1,electronics:1.3,optics:1.12};
export const LAB_AUDIO_RECORDINGS=Object.freeze(Object.fromEntries([
  'switch-on.mp3','switch-off.mp3','knob-metal.mp3','metal-place.mp3','slide-tripod.mp3','motor-dc-loop.wav','transformer-loop.wav',
].map(file=>[file.replace(/\.(mp3|wav)$/,''),new URL(`./audio/${file}`,import.meta.url).href])));
const recordingBytes=new Map(),decodedRecordings=new Map();

/** Shared across mounted lessons: navigation does not download recordings again. */
export function loadLabAudioRecording(url,context){
  const key=String(url);
  if(!recordingBytes.has(key)){
    const pending=Promise.resolve().then(()=>fetch(key)).then(response=>{if(!response.ok)throw new Error('Audio recording unavailable');return response.arrayBuffer();});
    recordingBytes.set(key,pending);void pending.catch(()=>{if(recordingBytes.get(key)===pending)recordingBytes.delete(key);});
  }
  if(!decodedRecordings.has(key)){
    const pending=recordingBytes.get(key).then(bytes=>context.decodeAudioData(bytes.slice(0)));
    decodedRecordings.set(key,pending);void pending.catch(()=>{if(decodedRecordings.get(key)===pending)decodedRecordings.delete(key);});
  }
  return decodedRecordings.get(key);
}
const RECORDING_BY_ACTION={probe:'metal-place',knob:'knob-metal',slide:'slide-tripod',crank:'knob-metal',shutter:'slide-tripod',lid:'metal-place',place:'metal-place'};
function switchRecording(element){
  const command=ACTION_ATTRIBUTES.map(attr=>element?.getAttribute?.(attr)).find(Boolean);
  if(['open','off','isolate'].includes(command))return 'switch-off';
  if(['close','on','charge','connect'].includes(command))return 'switch-on';
  const state=element?.getAttribute?.('aria-pressed');
  if(state==='true'||state==='false')return state==='true'?'switch-off':'switch-on';
  if(element?.matches?.('select')){
    if(['closed','ac'].includes(element.value))return 'switch-on';
    if(['open','dc'].includes(element.value))return 'switch-off';
  }
  return null;
}

/** Owns all audio nodes and stops them on mute/hide/disposal. Injectable factory supports tests. */
export function createLabAudioEngine({contextFactory,recordingLoader=loadLabAudioRecording,random=Math.random,onError=()=>{}}={}){
  let context=null,master=null,enabled=false,volume=.35,dead=false,transition=null,revision=0,appliedRevision=0,continuous=null,lastState='',soundEpoch=0,continuousRevision=0,continuousState=null,switchOn=false;
  const live=new Set(),buffers=new Map(),recordings=new Map(),loading=new Map(),pendingActions=new Map(),sampledActions=new Map();
  const fail=()=>{enabled=false;stopAll();try{onError();}catch{ /* A UI error must not reject a browser audio transition. */ }};
  function noise(seconds){const length=Math.ceil(context.sampleRate*seconds),key=length;if(buffers.has(key))return buffers.get(key);const b=context.createBuffer(1,length,context.sampleRate),d=b.getChannelData(0);let brown=0;for(let i=0;i<length;i++){brown=(brown+.08*(random()*2-1))/1.08;d[i]=brown*3.4;}buffers.set(key,b);return b;}
  function own(nodes,sources){const item={nodes,sources,stopped:false};live.add(item);let remaining=sources.length;for(const s of sources)s.onended=()=>{if(--remaining<=0)remove(item);};return item;}
  function remove(item){if(item.stopped)return;item.stopped=true;for(const s of item.sources){try{s.stop();}catch{}}for(const n of item.nodes){try{n.disconnect();}catch{}}live.delete(item);}
  function stopAll(){soundEpoch++;continuousRevision++;pendingActions.clear();sampledActions.clear();for(const item of [...live])remove(item);continuous=null;continuousState=null;lastState='';}
  function loadRecording(id){
    if(!loading.has(id)){
      const pending=recordingLoader?Promise.resolve().then(()=>recordingLoader(LAB_AUDIO_RECORDINGS[id],context)).then(buffer=>Number.isFinite(buffer?.duration)&&buffer.duration>0?buffer:null).catch(()=>null):Promise.resolve(null);
      loading.set(id,pending);void pending.then(buffer=>{if(!dead)recordings.set(id,buffer);});
    }
    return loading.get(id);
  }
  function primeRecordings(){if(recordingLoader)for(const id of Object.keys(LAB_AUDIO_RECORDINGS))void loadRecording(id);}
  const audible=()=>!dead&&enabled&&volume>0&&context?.state==='running'&&master;
  async function closeContext(){if(context&&context.state!=='closed')try{await context.close();}catch{}}
  async function reconcile(){
    // Serialize suspend/resume. Each completion rechecks the latest intent, so a
    // late hide/mute cannot override a newer show/enable, or revive a disposal.
    for(;;){
      if(dead){stopAll();await closeContext();return;}
      const requested=enabled,startedAt=revision;
      if(!requested){
        stopAll();
        if(context&&context.state!=='suspended'&&context.state!=='closed')try{await context.suspend();}catch{}
        if(dead||enabled!==requested||revision!==startedAt)continue;
        appliedRevision=revision;return;
      }
      try{
        if(!context){
          const Factory=contextFactory||(()=>{const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)throw new Error('AudioContext unavailable');return new C({latencyHint:'interactive'});});
          context=Factory();master=context.createGain();master.gain.value=volume;master.connect(context.destination);
        }
        if(context.state!=='running')await context.resume();
      }catch{
        if(dead||revision!==startedAt)continue;
        fail();appliedRevision=revision;return;
      }
      if(dead||enabled!==requested||revision!==startedAt)continue;
      if(context.state!=='running'){fail();appliedRevision=revision;return;}
      primeRecordings();
      appliedRevision=revision;return;
    }
  }
  async function setEnabled(next){
    if(dead)return false;
    const requested=Boolean(next);enabled=requested;revision++;
    if(!requested)stopAll();
    do{
      if(!transition){
        // Start immediately within the original user gesture; no promise queue
        // defers the first AudioContext.resume() beyond activation.
        const pending=reconcile();
        transition=pending.finally(()=>{transition=null;});
      }
      await transition;
    }while(!dead&&appliedRevision!==revision);
    return requested&&!dead&&enabled&&context?.state==='running';
  }
  function playFoley(action){
    if(!audible())return false;
    const recipe=FOLEY_RECIPES[action.kind];if(!recipe)return false;
    const now=context.currentTime,pitch=(SURFACE_PITCH[action.surface]||1)*(.96+.08*random()),gain=context.createGain();gain.gain.value=.28;gain.connect(master);const nodes=[gain],sources=[];
    for(const [delay,duration,hz,q,level]of recipe.bursts){const s=context.createBufferSource(),filter=context.createBiquadFilter(),env=context.createGain(),start=now+delay;s.buffer=noise(duration+.03);filter.type='bandpass';filter.frequency.value=hz*pitch;filter.Q.value=q;env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(level,start+.002);env.gain.exponentialRampToValueAtTime(.0001,start+duration);s.connect(filter);filter.connect(env);env.connect(gain);nodes.push(s,filter,env);sources.push(s);s.start(start);s.stop(start+duration+.015);}
    own(nodes,sources);return true;
  }
  function playRecording(buffer,id){
    if(!audible())return false;
    // A dragged knob can emit dozens of inputs per second. Let its recorded
    // movement finish instead of stacking identical samples into a loud burst.
    if(sampledActions.get(id)&&!sampledActions.get(id).stopped)return false;
    const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.playbackRate.value=1;gain.gain.value=1;source.connect(gain);gain.connect(master);sampledActions.set(id,own([source,gain],[source]));source.start();source.stop(context.currentTime+buffer.duration);return true;
  }
  function play(action){
    if(!audible()||!action||!FOLEY_RECIPES[action.kind])return false;
    let id=RECORDING_BY_ACTION[action.kind];
    if(action.kind==='knife'||action.kind==='toggle'){switchOn=!switchOn;id=Object.hasOwn(LAB_AUDIO_RECORDINGS,action.recording)?action.recording:`switch-${switchOn?'on':'off'}`;}
    if(!recordingLoader||!id)return playFoley(action);
    if(recordings.has(id))return recordings.get(id)?playRecording(recordings.get(id),id):playFoley(action);
    const token={},epoch=soundEpoch,requestedAt=context.currentTime;pendingActions.set(id,token);
    void loadRecording(id).then(buffer=>{
      if(pendingActions.get(id)!==token)return;pendingActions.delete(id);
      // Loading must never replay a stale gesture after mute, navigation or a
      // slow first download. Repeated pending turns of one knob collapse to one.
      if(epoch!==soundEpoch||!audible()||context.currentTime-requestedAt>.35)return;
      if(buffer)playRecording(buffer,id);else playFoley(action);
    });
    return true;
  }
  function continuousGain(state){return state.kind==='transformer'?clamp(state.level/.035,0,1):.7;}
  function setContinuous(state){
    if(!audible()||!['motor','generator','transformer'].includes(state?.kind))state=null;
    continuousState=state;const key=state?.kind||'';
    if(key===lastState){if(continuous?.envelope)continuous.envelope.gain.setTargetAtTime(continuousGain(state),context.currentTime,.05);return;}
    continuousRevision++;if(continuous)remove(continuous);continuous=null;lastState=key;if(!state||!recordingLoader)return;
    const token=continuousRevision,id=state.kind==='transformer'?'transformer-loop':'motor-dc-loop';
    const start=buffer=>{
      if(!buffer||token!==continuousRevision||!audible()||lastState!==key||!continuousState)return;
      // Prepared recordings already contain a circular crossfade. Keep their
      // real pitch: this approximate mechanism is not a speed measurement.
      const source=context.createBufferSource(),envelope=context.createGain();source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=buffer.duration;source.playbackRate.value=1;
      envelope.gain.setValueAtTime(0,context.currentTime);envelope.gain.linearRampToValueAtTime(continuousGain(continuousState),context.currentTime+.06);source.connect(envelope);envelope.connect(master);
      continuous=own([source,envelope],[source]);continuous.envelope=envelope;source.start();
    };
    if(recordings.has(id))start(recordings.get(id));else void loadRecording(id).then(start);
  }
  function setVolume(next){volume=clamp(next,0,1);if(master)master.gain.setTargetAtTime(volume,context.currentTime,.025);if(volume===0)stopAll();return volume;}
  function dispose(){if(dead)return;dead=true;enabled=false;revision++;stopAll();try{master?.disconnect();}catch{}void closeContext();buffers.clear();recordings.clear();loading.clear();}
  return {setEnabled,setVolume,play,setContinuous,stopAll,dispose,get enabled(){return enabled;},get volume(){return volume;},get activeSources(){return [...live].reduce((n,item)=>n+item.sources.length,0);}};
}

/** Bind after the apparatus mounts; call disposer before the apparatus disposer. */
export function bindLabAudio(mount,{chapterNumber,mode,title='',engineFactory=createLabAudioEngine}={}){
  if(!mount?.ownerDocument)return ()=>{};
  const doc=mount.ownerDocument,win=doc.defaultView||globalThis;let profile=getLabAudioProfile(chapterNumber,mode)||getLabAudioProfile(chapterNumber,CHAPTER_MODES[chapterNumber-1]?.[0]);
  const abort=new AbortController();let dead=false,wanted=false,hidden=doc.hidden,observer=null,timer=0,lastActionAt=-Infinity,drag=null,toolbar=null,statusOverride='',lastUI='';
  const engine=engineFactory({onError:()=>{wanted=false;statusOverride='تعذر تشغيل الصوت في هذا المتصفح. تظل التجربة متاحة كاملة.';updateToolbar();}});
  const add=(target,type,fn,options={})=>target.addEventListener(type,fn,{...options,signal:abort.signal});
  const now=()=>win.performance?.now?.()??Date.now();
  function currentProfile(){
    const selected=mount.querySelector('select[data-c5-mode],select[data-eb-mode],select[data-c6-mode-select],#c6-mode,#c3-mode,select[data-mode],select.lab-mode')?.value;
    return getLabAudioProfile(chapterNumber,selected)||profile;
  }
  function updateToolbar(){
    if(dead||!toolbar)return;
    const active=wanted&&engine.enabled&&!hidden,continuous=readLabAudioState(mount,profile);
    const message=statusOverride||(!wanted?'الصوت مغلق. فعّله لسماع الأدوات.':hidden?'الصوت متوقف أثناء إخفاء الصفحة.':continuous?.kind==='transformer'?'تسجيل لمحول حقيقي؛ مستوى الصوت وصفي ولا يمثل قراءة مقاسة.':continuous?'تسجيل محرك صغير يقرّب صوت الآلية؛ ليس تسجيل الجهاز المعروض ولا قراءة لسرعته.':'تسمع حركة الأداة عند لمسها. التيار والضوء وحركة الذرات بلا صوت مضاف.');
    const key=`${active}|${wanted}|${message}`;if(key===lastUI)return;lastUI=key;
    const toggle=toolbar.querySelector('[data-lab-audio-toggle]');toggle.setAttribute('aria-pressed',String(wanted));toggle.textContent=wanted?'اكتم الأدوات':'فعّل أصوات الأدوات';toolbar.querySelector('[data-lab-audio-status]').textContent=message;toolbar.dataset.active=String(active);
  }
  function ensureToolbar(){
    if(dead)return;if(!toolbar){toolbar=doc.createElement('section');toolbar.className='lab-audio';toolbar.setAttribute('aria-label',`صوت أدوات المعمل${title?' — '+title:''}`);toolbar.dir='rtl';toolbar.innerHTML='<div class="lab-audio-controls"><button type="button" data-lab-audio-toggle aria-pressed="false">فعّل أصوات الأدوات</button><label>المستوى <input data-lab-audio-volume type="range" min="0" max="100" step="1" value="35" aria-label="مستوى أصوات أدوات المعمل"><output data-lab-audio-level>35٪</output></label></div><p data-lab-audio-status role="status">الصوت مغلق. فعّله لسماع الأدوات.</p><details><summary>عن أصوات المعمل</summary><p>تسجيلات مرخّصة لمفاتيح ومقبض معدني واحتكاك قطع ومحرك صغير ومحول. تقرّب أصوات الآليات ولا تمثل تسجيل الأجهزة المعروضة؛ صوت المحرك يُستعمل للمولد أيضًا دون معايرة سرعته. عند تعذر تحميل مقطع حركة اليد يُستعمل مؤثر ميكانيكي قصير. لا نضيف صوتًا للتيار أو المجال أو الضوء أو الانتقالات الذرية. يمكنك متابعة المعمل كاملًا دون صوت.</p><a href="./src/audio/CREDITS.md" target="_blank" rel="noopener">مصادر التسجيلات وتراخيصها</a></details>';}
    if(toolbar.parentNode!==mount)mount.prepend(toolbar);updateToolbar();
  }
  function sync(){if(dead)return;ensureToolbar();const next=currentProfile();if(next!==profile){profile=next;engine.stopAll();}engine.setContinuous(wanted&&!hidden&&engine.volume>0?readLabAudioState(mount,profile):null);updateToolbar();}
  async function toggle(){statusOverride='';wanted=!wanted;await engine.setEnabled(wanted&&!hidden);if(!dead)sync();}
  function emit(element,type){if(!wanted||hidden||!engine.enabled||engine.volume===0)return;const action=classifyLabAudioAction(element,profile,type);if(!action)return;const time=now();if(time-lastActionAt<42)return;lastActionAt=time;const recording=action.kind==='knife'||action.kind==='toggle'?switchRecording(element):null;engine.play(recording?{...action,recording}:action);}
  const closest=(target)=>target?.closest?.(`${DIRECT_SWITCH},${DIRECT_KNOB},${DIRECT_SLIDE},${PROBES},${ACTION_SELECTOR},[data-meter-probe],[data-power],[data-reconstruction],input[type="range"],select`);
  // Capture eligibility before an accepted action disables/replaces its own
  // button. State synchronization waits until the apparatus handler has run.
  add(mount,'click',event=>{if(event.target.closest?.('[data-lab-audio-toggle]')){void toggle();return;}if(toolbar.contains(event.target))return;const el=closest(event.target);emit(el,'click');queueMicrotask(sync);},{capture:true});
  add(mount,'input',event=>{if(event.target.matches?.('[data-lab-audio-volume]')){const v=engine.setVolume(Number(event.target.value)/100);toolbar.querySelector('[data-lab-audio-level]').textContent=`${Math.round(v*100)}٪`;sync();return;}if(toolbar.contains(event.target))return;emit(closest(event.target),'input');queueMicrotask(sync);});
  add(mount,'change',event=>{if(toolbar.contains(event.target))return;if(event.target.matches?.('select'))emit(event.target,'change');queueMicrotask(sync);});
  add(mount,'pointerdown',event=>{if(event.button!==0||toolbar.contains(event.target))return;const el=closest(event.target);if(el?.matches(`${DIRECT_KNOB},${DIRECT_SLIDE}`))drag={id:event.pointerId,element:el,x:event.clientX,y:event.clientY};});
  add(mount,'pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>=3){emit(drag.element,'input');drag.x=event.clientX;drag.y=event.clientY;}queueMicrotask(sync);});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])add(mount,type,()=>{drag=null;queueMicrotask(sync);});
  add(mount,'keydown',event=>{if(toolbar.contains(event.target)||event.repeat)return;const el=closest(event.target);if(!el)return;if(el.matches(`${DIRECT_KNOB},${DIRECT_SLIDE}`)&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(event.key))emit(el,'input');else if(el.namespaceURI==='http://www.w3.org/2000/svg'&&['Enter',' '].includes(event.key))emit(el,'click');queueMicrotask(sync);},{capture:true});
  add(doc,'visibilitychange',()=>{hidden=doc.hidden;statusOverride='';if(hidden){engine.stopAll();void engine.setEnabled(false);}else if(wanted){void engine.setEnabled(true).then(sync);}updateToolbar();});
  add(win,'pagehide',()=>{hidden=true;engine.stopAll();void engine.setEnabled(false);updateToolbar();});
  add(win,'pageshow',()=>{hidden=doc.hidden;if(wanted&&!hidden)void engine.setEnabled(true).then(sync);});
  ensureToolbar();
  // Observe only mount replacement. Animated SVG attribute updates are intentionally ignored.
  if(win.MutationObserver){observer=new win.MutationObserver(()=>{if(dead)return;if(toolbar.parentNode!==mount)ensureToolbar();});observer.observe(mount,{childList:true});}
  // Fixed low-rate state polling catches automatic stop and rebuilt controls without observing animation.
  timer=win.setInterval(sync,180);sync();
  return ()=>{if(dead)return;dead=true;abort.abort();observer?.disconnect();win.clearInterval(timer);drag=null;engine.dispose();toolbar?.remove();};
}
