import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRICULUM } from '../src/data/curriculum.js';
import { LAB_AUDIO_PROFILES, LAB_AUDIO_TAKES, labMechanism, FOLEY_RECIPES, LAB_AUDIO_RECORDINGS, loadLabAudioRecording, getLabAudioProfile, readLabAudioState, classifyLabAudioAction, createLabAudioEngine, bindLabAudio } from '../src/lab-audio.js';
const offlineAudioEngine=options=>createLabAudioEngine({recordingLoader:null,...options});
const flushAudio=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
const readyRecording=async url=>({duration:2,recording:String(url)});

function element(attrs={},tag='button'){
  return {disabled:false,namespaceURI:'http://www.w3.org/1999/xhtml',...attrs,
    hasAttribute:k=>Object.hasOwn(attrs,k),getAttribute:k=>attrs[k]??null,
    matches(selector){return selector.split(',').some(part=>{part=part.trim();const name=part.match(/^[a-z]+/)?.[0];if(name&&name!==tag)return false;const rules=[...part.matchAll(/\[([^=\]]+)(?:="([^"]*)")?\]/g)];return rules.length?rules.every(([,k,v])=>Object.hasOwn(attrs,k)&&(v===undefined||String(attrs[k])===v)):part===tag;});},
  };
}
function root(values={}){return {querySelector:selector=>{const v=values[selector];return v==null?null:typeof v==='boolean'?element({'aria-pressed':String(v)}):{value:String(v)};}};}
function fakeAudio({resumeReject=false,resumePromise,suspendPromise,initialState='suspended'}={}){
  const nodes=[],sources=[];let resumes=0,suspends=0,closes=0;
  const param=()=>({value:0,setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;},exponentialRampToValueAtTime(v){this.value=v;},setTargetAtTime(v){this.value=v;}});
  const node=(type)=>{const n={type,connections:[],disconnected:false,connect(to){this.connections.push(to);},disconnect(){this.disconnected=true;}};nodes.push(n);return n;};
  const context={state:initialState,sampleRate:8000,currentTime:0,destination:{},
    createGain(){const n=node('gain');n.gain=param();return n;},
    createBiquadFilter(){const n=node('filter');n.frequency=param();n.Q=param();return n;},
    createBuffer(channels,length){const data=new Float32Array(length);return {getChannelData(){return data;}};},
    createBufferSource(){const n=node('source');n.playbackRate=param();n.started=false;n.stopped=false;n.start=()=>{n.started=true;};n.stop=()=>{n.stopped=true;};sources.push(n);return n;},
    async resume(){resumes++;if(resumeReject)throw Error('blocked');if(resumePromise)await resumePromise;context.state='running';},
    async suspend(){suspends++;if(suspendPromise)await suspendPromise;context.state='suspended';},async close(){closes++;context.state='closed';},
  };
  return {context,nodes,sources,get resumes(){return resumes;},get suspends(){return suspends;},get closes(){return closes;}};
}

test('Every published lesson has one unambiguous audio policy, including same-named modes',()=>{
  let count=0;for(const [index,chapter] of CURRICULUM.entries())for(const lesson of chapter.lessons){const p=getLabAudioProfile(index+1,lesson.simulation.mode);assert.ok(p,`${index+1}:${lesson.simulation.mode}`);assert.equal(p.chapter,index+1);assert.equal(p.mode,lesson.simulation.mode);count++;}
  assert.equal(count,67);assert.equal(Object.keys(LAB_AUDIO_PROFILES).length,67);
  assert.notEqual(getLabAudioProfile(4,'thermal'),getLabAudioProfile(5,'thermal'));assert.equal(getLabAudioProfile(9,'unknown'),null);
});
test('Generator friction requires rotation and positive speed, independently of an open load',()=>{
  const p=getLabAudioProfile(3,'generator'),settings={'.generator-bench [data-action="play"]':true,'input[data-key="frequency"]':50,'select[data-key="connection"]':'ac','[data-action="switch"]':false};
  assert.equal(readLabAudioState(root(settings),p).kind,'generator');
  assert.equal(readLabAudioState(root({...settings,'input[data-key="frequency"]':0}),p),null);
  assert.equal(readLabAudioState(root({...settings,'.generator-bench [data-action="play"]':false}),p),null);
  assert.equal(readLabAudioState(root({...settings,'select[data-key="connection"]':'multi'}),p),null);
});
test('Motor requires closed source and actual rotating display; DC transformer is silent',()=>{
  const p=getLabAudioProfile(3,'motor'),settings={'[data-motor-action="play"]':true,'[data-motor-action="switch"]':true};
  assert.equal(readLabAudioState(root(settings),p).kind,'motor');
  for(const k of Object.keys(settings))assert.equal(readLabAudioState(root({...settings,[k]:false}),p),null);
  const tr=getLabAudioProfile(3,'transformer');assert.equal(readLabAudioState(root({'#tb-source':'dc','#tb-voltage':240}),tr),null);assert.equal(readLabAudioState(root({'#tb-source':'ac','#tb-voltage':0}),tr),null);
  assert.ok(readLabAudioState(root({'#tb-source':'ac','#tb-voltage':120}),tr).level<readLabAudioState(root({'#tb-source':'ac','#tb-voltage':240}),tr).level);
});
test('Abstract physics, notes, camera and disabled controls produce no Foley',()=>{
  for(const mode of ['bohr','transition','series'])assert.equal(readLabAudioState(root(),getLabAudioProfile(6,mode)),null);
  const optical=getLabAudioProfile(7,'interactions');for(const attr of ['data-event-run','data-pump','data-seed','data-stimulate','data-bounce'])assert.equal(classifyLabAudioAction(element({[attr]:''}),optical),null);
  for(const action of ['record','clear','reset','zoom','play','quarter','transition'])assert.equal(classifyLabAudioAction(element({'data-c6-action':action}),getLabAudioProfile(6,'transition')),null);
  assert.equal(classifyLabAudioAction(element({'data-lca-switch':'b','aria-disabled':'true'}),getLabAudioProfile(4,'lc')),null);
  assert.equal(classifyLabAudioAction(element({'data-mb-key':'phase',type:'range'},'input'),getLabAudioProfile(8,'rectifier'),'input'),null);
});
test('Physical controls choose distinct mechanisms, and slider click alone is silent',()=>{
  assert.equal(classifyLabAudioAction(element({'data-ohm':'switch'}),getLabAudioProfile(1,'ohm')).kind,'knife');
  assert.equal(classifyLabAudioAction(element({'data-meter-action':'short'}),getLabAudioProfile(2,'ohmmeter')).kind,'probe');
  assert.equal(classifyLabAudioAction(element({'data-ta-action':'cover'}),getLabAudioProfile(4,'thermal')).kind,'lid');
  assert.equal(classifyLabAudioAction(element({'data-bb-action':'shutter'}),getLabAudioProfile(5,'thermal')).kind,'shutter');
  assert.equal(classifyLabAudioAction(element({'data-pe-action':'circuit'}),getLabAudioProfile(5,'photoelectric')).kind,'toggle');
  assert.equal(classifyLabAudioAction(element({'data-mw-action':'sample'}),getLabAudioProfile(5,'matter')).kind,'place');
  assert.equal(classifyLabAudioAction(element({'data-eb-action':'bit-2'}),getLabAudioProfile(8,'digital')).kind,'toggle');
  const knob=element({'data-aca-knob':'resistanceOhm'});assert.equal(classifyLabAudioAction(knob,getLabAudioProfile(4,'rlc')),null);assert.equal(classifyLabAudioAction(knob,getLabAudioProfile(4,'rlc'),'input').kind,'knob');
  assert.equal(new Set(Object.values(FOLEY_RECIPES).map(p=>JSON.stringify(p))).size,9);
});
test('Engine is lazy and silent by default; muting stops every scheduled and looping source',async()=>{
  const audio=fakeAudio();let created=0;const engine=createLabAudioEngine({contextFactory:()=>{created++;return audio.context;},recordingLoader:readyRecording,random:()=>.25});
  assert.equal(created,0);assert.equal(engine.play({kind:'knife',surface:'bench'}),false);
  await engine.setEnabled(true);await flushAudio();assert.equal(created,1);assert.equal(engine.play({kind:'knife',surface:'bench'}),true);
  engine.setContinuous({kind:'motor',speed:1,level:.1});await flushAudio();assert.equal(engine.activeSources,2);
  await engine.setEnabled(false);assert.equal(engine.activeSources,0);assert.ok(audio.sources.every(s=>s.stopped));assert.equal(audio.suspends,1);
  await engine.setEnabled(true);assert.equal(audio.resumes,2);engine.dispose();assert.equal(audio.closes,1);assert.ok(audio.nodes.every(n=>n.disconnected));
});
test('Zero volume, continuous-state transition and disposal cannot leak audio',async()=>{
  const audio=fakeAudio(),engine=createLabAudioEngine({contextFactory:()=>audio.context,recordingLoader:readyRecording});await engine.setEnabled(true);await flushAudio();
  engine.setContinuous({kind:'generator',speed:1,level:.1});const started=audio.sources.length;engine.setContinuous({kind:'generator',speed:1,level:.1});assert.equal(audio.sources.length,started);
  engine.setContinuous(null);assert.equal(engine.activeSources,0);engine.setVolume(0);assert.equal(engine.play({kind:'probe',surface:'meter'}),false);engine.setContinuous({kind:'motor',speed:1,level:.1});assert.equal(engine.activeSources,0);
  engine.setVolume(.4);engine.setContinuous({kind:'motor',speed:1,level:.1});engine.dispose();assert.equal(engine.activeSources,0);assert.ok(audio.sources.every(s=>s.stopped));assert.equal(await engine.setEnabled(true),false);
});
test('Context failure is reported once without uncaught rejection, and can be retried',async()=>{
  let failures=0;const audio=fakeAudio({resumeReject:true});const engine=offlineAudioEngine({contextFactory:()=>audio.context,onError:()=>failures++});assert.equal(await engine.setEnabled(true),false);assert.equal(engine.enabled,false);assert.equal(failures,1);engine.dispose();
  let missing=0;const absent=offlineAudioEngine({contextFactory:()=>{missing++;throw Error('unavailable');}});assert.equal(await absent.setEnabled(true),false);assert.equal(await absent.setEnabled(true),false);assert.equal(missing,2);absent.dispose();
});
test('Late resume after a navigation cannot revive a disposed sound engine',async()=>{
  let resolve;const resumed=new Promise(r=>resolve=r),audio=fakeAudio({resumePromise:resumed}),engine=offlineAudioEngine({contextFactory:()=>audio.context});const pending=engine.setEnabled(true);engine.dispose();resolve();assert.equal(await pending,false);assert.equal(engine.activeSources,0);assert.equal(engine.play({kind:'knife',surface:'bench'}),false);assert.equal(audio.context.state,'closed');
});
test('Mute during a pending browser resume suspends again once resume finishes',async()=>{
  let resolve;const resumed=new Promise(r=>resolve=r),audio=fakeAudio({resumePromise:resumed}),engine=offlineAudioEngine({contextFactory:()=>audio.context});const pending=engine.setEnabled(true),muting=engine.setEnabled(false);resolve();assert.equal(await pending,false);assert.equal(await muting,false);assert.equal(audio.context.state,'suspended');assert.equal(engine.activeSources,0);engine.dispose();
});
test('Abstract sliders stay silent while actual source and focus controls retain their tool sound',()=>{
  for(const [chapter,mode,key]of [[1,'charge','charge-total'],[2,'circular','coil-turns'],[3,'generator','turns'],[5,'compton','angle'],[6,'bohr','n'],[7,'inversion','lower'],[8,'doping','exponent']])assert.equal(classifyLabAudioAction(element({type:'range','data-mb-key':key},'input'),getLabAudioProfile(chapter,mode),'input'),null,`${chapter}:${mode}:${key}`);
  for(const [chapter,mode,key]of [[4,'rlc','voltageV'],[5,'thermal','temperature'],[5,'crt','voltage'],[6,'spectrometer','scan'],[8,'transistor','base']])assert.equal(classifyLabAudioAction(element({type:'range','data-mb-key':key},'input'),getLabAudioProfile(chapter,mode),'input').kind,'knob');
});
test('Missing mount is a safe no-op for import and failed simulation paths',()=>{assert.doesNotThrow(()=>bindLabAudio(null)());});

test('SVG and HTML controls share the physical mechanism while atomic actions stay silent',()=>{
  for(const [chapter,mode,device,action,kind]of [
    [5,'crt','data-crt-device','heater','toggle'],
    [5,'matter','data-mw-device','source','toggle'],
    [5,'matter','data-mw-device','lenses','toggle'],
    [5,'matter','data-mw-device','sample','place'],
  ])assert.equal(classifyLabAudioAction(element({[device]:action}),getLabAudioProfile(chapter,mode)).kind,kind);
  const photo=getLabAudioProfile(5,'photoelectric');
  for(const key of ['frequency','intensity'])assert.equal(classifyLabAudioAction(element({type:'range','data-pe-input':key,id:`pe-${key}`},'input'),photo,'input').kind,'knob');
  assert.equal(classifyLabAudioAction(element({type:'range','data-pe-input':'threshold'},'input'),photo,'input'),null);
  for(const attr of ['data-c6-action','data-c6-device'])for(const action of ['transition','reverse','power','source','step'])assert.equal(classifyLabAudioAction(element({[attr]:action}),getLabAudioProfile(6,'transition')),null);
  assert.equal(classifyLabAudioAction(element({'data-c6-device':'heater'}),getLabAudioProfile(6,'xray')).kind,'toggle');
  assert.equal(classifyLabAudioAction(element({'data-c6-action':'expose'}),getLabAudioProfile(6,'applications')).kind,'shutter');
});
test('Optical quantum parameters remain silent while the actual scan and source knobs sound',()=>{
  const blackbody=getLabAudioProfile(5,'thermal');
  for(const key of ['quantum','frequency'])assert.equal(classifyLabAudioAction(element({type:'range','data-mb-key':key},'input'),blackbody,'input'),null);
  for(const key of ['temperature','scan'])assert.equal(classifyLabAudioAction(element({type:'range','data-mb-key':key},'input'),blackbody,'input').kind,'knob');
  for(const key of ['power','wavelength'])assert.equal(classifyLabAudioAction(element({type:'range','data-mb-key':key},'input'),getLabAudioProfile(5,'photon'),'input').kind,'knob');
  for(const key of ['momentum','light'])assert.equal(classifyLabAudioAction(element({type:'range','data-mw-key':key},'input'),getLabAudioProfile(5,'matter'),'input'),null);
  assert.equal(classifyLabAudioAction(element({'data-action':'sweep-start'}),getLabAudioProfile(3,'rod')),null);
});
test('Faraday, LC, laser supply and path controls have explicit policy without generic UI sounds',()=>{
  const faraday=getLabAudioProfile(3,'faraday');
  assert.equal(classifyLabAudioAction(element({'data-key':'circuit',id:'c3-circuit'},'select'),faraday,'change').kind,'toggle');
  assert.equal(classifyLabAudioAction(element({'data-key':'pole',id:'c3-pole'},'select'),faraday,'change').kind,'place');
  assert.equal(classifyLabAudioAction(element({'data-key':'motion',id:'c3-motion'},'select'),faraday,'change'),null);
  for(const action of ['charge','isolate','connect'])assert.equal(classifyLabAudioAction(element({'data-lc-action':action}),getLabAudioProfile(4,'lc')).kind,'toggle');
  for(const mode of ['elements','hene','holography','properties'])for(const attr of ['data-power','data-c7-act'])assert.equal(classifyLabAudioAction(element({[attr]:attr==='data-power'?'':'power'}),getLabAudioProfile(7,mode)).kind,'toggle');
  for(const mode of ['inversion','interactions','cavity'])assert.equal(classifyLabAudioAction(element({'data-c7-act':'power'}),getLabAudioProfile(7,mode)),null);
  assert.equal(classifyLabAudioAction(element({type:'range','data-path-input':''},'input'),getLabAudioProfile(7,'holography'),'input').kind,'knob');
  for(const mode of ['bohr','transition','spectrometer'])assert.equal(classifyLabAudioAction(element({'data-c6-key':'type'},'select'),getLabAudioProfile(6,mode),'change'),null);
  assert.equal(classifyLabAudioAction(element({},'button'),getLabAudioProfile(3,'mutual')),null);
});
test('A delayed suspend cannot override the latest enable, including repeated hide/show intent',async()=>{
  let release;const suspended=new Promise(r=>release=r),audio=fakeAudio({initialState:'running',suspendPromise:suspended}),engine=offlineAudioEngine({contextFactory:()=>audio.context});
  await engine.setEnabled(true);
  const muted=engine.setEnabled(false),shown=engine.setEnabled(true),hidden=engine.setEnabled(false),shownAgain=engine.setEnabled(true);
  assert.equal(engine.play({kind:'knife',surface:'bench'}),true); // latest intent permits the running context before suspend completes
  release();await Promise.all([muted,shown,hidden,shownAgain]);
  assert.equal(engine.enabled,true);assert.equal(audio.context.state,'running');assert.equal(audio.resumes,1);
  assert.equal(engine.play({kind:'toggle',surface:'instrument'}),true);engine.dispose();
});
test('Disposal wins over both delayed suspend and a subsequent queued enable',async()=>{
  let release;const suspended=new Promise(r=>release=r),audio=fakeAudio({initialState:'running',suspendPromise:suspended}),engine=offlineAudioEngine({contextFactory:()=>audio.context});
  await engine.setEnabled(true);const mute=engine.setEnabled(false),enable=engine.setEnabled(true);engine.dispose();release();
  assert.equal(await mute,false);assert.equal(await enable,false);assert.equal(engine.enabled,false);assert.equal(audio.context.state,'closed');assert.equal(engine.activeSources,0);
});
test('Repeated requests in the same task cannot lose the final state during a settled transition',async()=>{
  const audio=fakeAudio({initialState:'running'}),engine=offlineAudioEngine({contextFactory:()=>audio.context});
  const enable=engine.setEnabled(true),mute=engine.setEnabled(false);
  await Promise.all([enable,mute]);assert.equal(engine.enabled,false);assert.equal(audio.context.state,'suspended');
  const again=engine.setEnabled(true),lastMute=engine.setEnabled(false),lastEnable=engine.setEnabled(true);
  await Promise.all([again,lastMute,lastEnable]);assert.equal(engine.enabled,true);assert.equal(audio.context.state,'running');engine.dispose();
});
test('Recordings load only after opt-in and replace synthesized impulses with fixed-pitch real samples',async()=>{
  const audio=fakeAudio(),loaded=[];
  const engine=createLabAudioEngine({contextFactory:()=>audio.context,recordingLoader:async url=>{loaded.push(url);return readyRecording(url);}});
  assert.equal(loaded.length,0);assert.equal(engine.play({kind:'knob',surface:'optics'}),false);
  await engine.setEnabled(true);await flushAudio();assert.equal(loaded.length,5);assert.equal(new Set(loaded).size,5);
  assert.ok(loaded.every(url=>url.includes('/src/audio/')));assert.ok(!loaded.some(url=>url.includes('generator-hydro')));
  for(const [action,name]of [[{kind:'toggle',recording:'switch-off'},'switch-off'],[{kind:'knob'},'knob-metal'],[{kind:'probe'},'metal-place'],[{kind:'slide'},'slide-tripod']]){
    assert.equal(engine.play(action),true);assert.equal(audio.sources.at(-1).buffer.recording,LAB_AUDIO_RECORDINGS[name]);assert.equal(audio.sources.at(-1).playbackRate.value,1);
  }
  const count=audio.sources.length;assert.equal(engine.play({kind:'knob'}),false);assert.equal(audio.sources.length,count,'a moving knob does not stack the same recorded movement');
  const knob=audio.sources.find(source=>source.buffer.recording===LAB_AUDIO_RECORDINGS['knob-metal']);knob.onended();assert.equal(engine.play({kind:'knob'}),true,'a later movement can play after its prior sample ends');
  assert.equal(audio.nodes.some(n=>n.type==='filter'),false,'successful sample playback does not add a synthesized tone or filter');
  await engine.setEnabled(false);await engine.setEnabled(true);await flushAudio();assert.equal(loaded.length,5,'mute/show reuses the decoded recordings');engine.dispose();
});
test('An unavailable recording falls back only to a short mechanical impulse and never to a continuous tone',async()=>{
  const audio=fakeAudio(),engine=createLabAudioEngine({contextFactory:()=>audio.context,recordingLoader:async()=>{throw Error('offline');}});
  await engine.setEnabled(true);await flushAudio();assert.equal(engine.enabled,true);
  assert.equal(engine.play({kind:'knife',surface:'bench'}),true);assert.equal(engine.activeSources,FOLEY_RECIPES.knife.bursts.length);
  engine.stopAll();engine.setContinuous({kind:'motor',speed:1,level:.1});engine.setContinuous({kind:'transformer',speed:1,level:.035});await flushAudio();assert.equal(engine.activeSources,0);engine.dispose();
});
test('Explicit offline QA keeps mechanical Foley usable without requesting recording files',async()=>{
  const audio=fakeAudio(),engine=offlineAudioEngine({contextFactory:()=>audio.context});await engine.setEnabled(true);
  assert.equal(engine.play({kind:'probe',surface:'meter'}),true);assert.equal(engine.activeSources,FOLEY_RECIPES.probe.bursts.length);engine.stopAll();engine.setContinuous({kind:'motor',speed:1,level:.1});assert.equal(engine.activeSources,0);engine.dispose();
});
test('Late recording completion cannot resurrect stopped, muted, zero-volume or disposed sounds',async()=>{
  for(const cancel of ['stop','mute','volume','dispose']){
    const audio=fakeAudio();let release;const pending=new Promise(resolve=>release=resolve);
    const engine=createLabAudioEngine({contextFactory:()=>audio.context,recordingLoader:()=>pending});
    await engine.setEnabled(true);engine.play({kind:'knob',surface:'optics'});engine.setContinuous({kind:'motor',speed:1,level:.1});
    if(cancel==='stop')engine.stopAll();else if(cancel==='mute')await engine.setEnabled(false);else if(cancel==='volume')engine.setVolume(0);else engine.dispose();
    release({duration:2});await flushAudio();assert.equal(audio.sources.length,0,cancel);assert.equal(engine.activeSources,0,cancel);engine.dispose();
  }
});
test('Loading collapses repeated pending knob gestures and drops stale impulses',async()=>{
  const audio=fakeAudio();let release;const pending=new Promise(resolve=>release=resolve);
  const engine=createLabAudioEngine({contextFactory:()=>audio.context,recordingLoader:()=>pending});
  await engine.setEnabled(true);engine.play({kind:'knob'});engine.play({kind:'knob'});engine.play({kind:'knob'});
  release({duration:.52});await flushAudio();assert.equal(audio.sources.length,1);engine.dispose();
  let releaseSlow;const slow=new Promise(resolve=>releaseSlow=resolve),lateAudio=fakeAudio(),late=createLabAudioEngine({contextFactory:()=>lateAudio.context,recordingLoader:()=>slow});
  await late.setEnabled(true);late.play({kind:'knob'});lateAudio.context.currentTime=1;releaseSlow({duration:.52});await flushAudio();assert.equal(lateAudio.sources.length,0);late.dispose();
});
test('Prepared crossfaded loops retain their recorded pitch and update level without restarting',async()=>{
  const audio=fakeAudio(),engine=createLabAudioEngine({contextFactory:()=>audio.context,recordingLoader:readyRecording});await engine.setEnabled(true);await flushAudio();
  engine.setContinuous({kind:'motor',speed:.1,level:.1});await flushAudio();const motor=audio.sources.at(-1);assert.equal(motor.buffer.recording,LAB_AUDIO_RECORDINGS['motor-dc-loop']);assert.equal(motor.loop,true);assert.equal(motor.loopStart,0);assert.equal(motor.loopEnd,2);assert.equal(motor.playbackRate.value,1);
  const count=audio.sources.length;engine.setContinuous({kind:'motor',speed:2,level:.2});assert.equal(audio.sources.length,count,'changing apparatus speed does not pitch-shift or restart the recording');
  engine.setContinuous({kind:'generator',speed:2,level:.1});assert.equal(motor.stopped,true);await flushAudio();assert.equal(audio.sources.at(-1).buffer.recording,LAB_AUDIO_RECORDINGS['generator-loop']);
  engine.setContinuous({kind:'transformer',speed:1,level:.035});await flushAudio();assert.equal(audio.sources.at(-1).buffer.recording,LAB_AUDIO_RECORDINGS['transformer-loop']);
  engine.setContinuous(null);assert.equal(engine.activeSources,0);engine.dispose();assert.ok(audio.nodes.every(n=>n.disconnected));
});
test('The module loader caches network bytes and decoded samples across lesson contexts',async()=>{
  const previousFetch=globalThis.fetch;let fetches=0,decodes=0;
  globalThis.fetch=async()=>{fetches++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(4)};};
  const context={async decodeAudioData(bytes){decodes++;assert.equal(bytes.byteLength,4);return {duration:2};}};
  try{
    const url=new URL('./audio/cache-test-recording.wav',import.meta.url).href;
    const [first,second]=await Promise.all([loadLabAudioRecording(url,context),loadLabAudioRecording(url,context)]);
    assert.equal(first,second);assert.equal(await loadLabAudioRecording(url,{decodeAudioData(){throw Error('should use shared cache');}}),first);assert.equal(fetches,1);assert.equal(decodes,1);
    const failed=new URL('./audio/retry-test-recording.wav',import.meta.url).href;globalThis.fetch=async()=>({ok:false});await assert.rejects(loadLabAudioRecording(failed,context));
    globalThis.fetch=async()=>{fetches++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(4)};};assert.equal((await loadLabAudioRecording(failed,context)).duration,2,'a failed load does not poison the module cache');
  }finally{globalThis.fetch=previousFetch;}
});

// A small DOM event fixture exercises the production binder's capture/bubble
// ordering. It deliberately models dispatch rather than calling its callbacks.
function bindingFixture(){
  class Node{
    constructor(tag='div',attrs={}){this.tag=tag;this.attrs={...attrs};this.children=[];this.listeners=[];this.parentNode=null;this.disabled=false;this.dataset={};this.namespaceURI='http://www.w3.org/1999/xhtml';this.ownerDocument=null;this.textContent='';}
    matches(selector){return selector.split(',').some(s=>{s=s.trim();if(s.includes(' '))s=s.split(' ').at(-1);if(s.startsWith('#'))return this.attrs.id===s.slice(1);if(s.startsWith('.'))return this.className?.split(' ').includes(s.slice(1));return element(this.attrs,this.tag).matches(s);});}
    hasAttribute(k){return Object.hasOwn(this.attrs,k);}
    getAttribute(k){return this.attrs[k]??null;}
    setAttribute(k,v){this.attrs[k]=String(v);}
    closest(selector){return this.matches(selector)?this:this.parentNode?.closest(selector)||null;}
    contains(node){return node===this||this.children.some(child=>child.contains(node));}
    prepend(node){node.remove();node.parentNode=this;node.ownerDocument=this.ownerDocument;this.children.unshift(node);}
    append(node){node.remove();node.parentNode=this;node.ownerDocument=this.ownerDocument;this.children.push(node);return node;}
    remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.parentNode=null;}
    querySelector(selector){for(const child of this.children){if(child.matches(selector))return child;const found=child.querySelector(selector);if(found)return found;}return null;}
    set innerHTML(markup){for(const child of [...this.children])child.remove();for(const match of markup.matchAll(/<(button|input|output|p)\b([^>]*)>/g)){const attrs={};for(const a of match[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g))attrs[a[1]]=a[2]??'';const child=new Node(match[1],attrs);if('value'in attrs)child.value=attrs.value;this.append(child);}}
    addEventListener(type,fn,options={}){const listener={type,fn,capture:options===true||options.capture===true,active:true};this.listeners.push(listener);options.signal?.addEventListener('abort',()=>listener.active=false,{once:true});}
    dispatch(type,detail={}){const event={type,target:this,button:0,repeat:false,...detail};const path=[];for(let node=this;node;node=node.parentNode)path.push(node);for(const node of [...path].reverse())for(const listener of [...node.listeners])if(listener.active&&listener.type===type&&listener.capture)listener.fn(event);for(const node of path)for(const listener of [...node.listeners])if(listener.active&&listener.type===type&&!listener.capture)listener.fn(event);}
  }
  const doc=new Node('document'),win=new Node('window'),mount=new Node();let clock=1000,interval=0,observer;
  doc.ownerDocument=doc;doc.hidden=false;doc.defaultView=win;mount.ownerDocument=doc;
  doc.createElement=tag=>{const node=new Node(tag);node.ownerDocument=doc;return node;};
  win.performance={now:()=>clock};win.setInterval=fn=>{win.poll=fn;return ++interval;};win.clearInterval=()=>{win.poll=null;};
  win.MutationObserver=class{
    constructor(callback){this.callback=callback;this.disconnected=false;observer=this;}
    observe(target,options){this.target=target;this.options=options;}
    disconnect(){this.disconnected=true;}
  };
  const sounds=[];let disposeCount=0;
  const engine={enabled:false,volume:.35,async setEnabled(next){this.enabled=next;return next;},setVolume(next){this.volume=next;return next;},setContinuous(){},stopAll(){},play(action){sounds.push(action);return true;},dispose(){this.enabled=false;disposeCount++;}};
  const button=(attrs,svg=false)=>{const node=new Node(svg?'g':'button',attrs);node.ownerDocument=doc;if(svg)node.namespaceURI='http://www.w3.org/2000/svg';return mount.append(node);};
  const enable=async()=>{mount.querySelector('[data-lab-audio-toggle]').dispatch('click');await Promise.resolve();await Promise.resolve();};
  return {doc,win,mount,engine,sounds,button,enable,advance:()=>clock+=100,get observer(){return observer;},get disposeCount(){return disposeCount;}};
}
test('Binding captures an allowed press before the apparatus disables its own button',async()=>{
  const f=bindingFixture(),close=f.button({'data-action':'close'});
  f.mount.addEventListener('click',event=>{if(event.target===close)close.disabled=true;});
  const dispose=bindLabAudio(f.mount,{chapterNumber:3,mode:'mutual',engineFactory:()=>f.engine});
  await f.enable();close.dispatch('click');assert.equal(close.disabled,true);assert.equal(f.sounds.length,1);assert.equal(f.sounds[0].kind,'knife');assert.equal(f.sounds[0].recording,'switch-on');
  f.advance();close.dispatch('click');assert.equal(f.sounds.length,1,'an already disabled control stays silent');
  dispose();assert.equal(f.disposeCount,1);f.advance();close.disabled=false;close.dispatch('click');assert.equal(f.sounds.length,1,'disposal removes capture listeners');assert.equal(f.win.poll,null);
});
test('A keyboard forwarded SVG click or nested LC click emits only once',async()=>{
  const f=bindingFixture(),svg=f.button({'data-lca-switch':'a'},true),html=f.button({'data-lc-action':'charge'});
  f.mount.addEventListener('click',event=>{if(event.target===svg)html.dispatch('click');});
  f.mount.addEventListener('keydown',event=>{if(event.target===svg&&event.key==='Enter')svg.dispatch('click');});
  const dispose=bindLabAudio(f.mount,{chapterNumber:4,mode:'lc',engineFactory:()=>f.engine});
  await f.enable();svg.dispatch('keydown',{key:'Enter'});assert.equal(f.sounds.length,1);
  f.advance();svg.dispatch('click');assert.equal(f.sounds.length,2);dispose();
});
test('An SVG switch keeps its accepted sound when the apparatus locks it during click',async()=>{
  const f=bindingFixture(),svg=f.button({'data-lca-switch':'b','aria-disabled':'false'},true);
  f.mount.addEventListener('click',event=>{if(event.target===svg)svg.setAttribute('aria-disabled','true');});
  const dispose=bindLabAudio(f.mount,{chapterNumber:4,mode:'lc',engineFactory:()=>f.engine});
  await f.enable();svg.dispatch('click');assert.equal(svg.getAttribute('aria-disabled'),'true');assert.equal(f.sounds.length,1);
  f.advance();svg.dispatch('click');assert.equal(f.sounds.length,1,'a switch locked before the press remains silent');
  dispose();
});
test('CRT and matter-wave SVG keyboard activation emits one sound per forwarded click',async()=>{
  for(const [mode,attr,actions]of [['crt','data-crt-device',['heater']],['matter','data-mw-device',['source','lenses','sample']]]){
    const f=bindingFixture(),controls=actions.map(action=>f.button({[attr]:action},true));
    f.mount.addEventListener('keydown',event=>{if(event.key==='Enter')event.target.dispatch('click');});
    const dispose=bindLabAudio(f.mount,{chapterNumber:5,mode,engineFactory:()=>f.engine});
    await f.enable();
    for(const [index,control]of controls.entries()){
      f.advance();control.dispatch('keydown',{key:'Enter'});assert.equal(f.sounds.length,index+1);
    }
    dispose();
  }
});
test('Binding chooses the switch recording from its pre-action state for HTML and SVG',async()=>{
  const f=bindingFixture(),svg=f.button({'data-crt-device':'heater','aria-pressed':'false'},true),html=f.button({'data-crt-action':'heater','aria-pressed':'false'});
  f.mount.addEventListener('click',event=>{if(event.target===svg||event.target===html){const pressed=svg.getAttribute('aria-pressed')==='true'?'false':'true';svg.setAttribute('aria-pressed',pressed);html.setAttribute('aria-pressed',pressed);}});
  const dispose=bindLabAudio(f.mount,{chapterNumber:5,mode:'crt',engineFactory:()=>f.engine});
  await f.enable();svg.dispatch('click');assert.equal(f.sounds.at(-1).recording,'switch-on');assert.equal(svg.getAttribute('aria-pressed'),'true');
  f.advance();html.dispatch('click');assert.equal(f.sounds.at(-1).recording,'switch-off');assert.equal(html.getAttribute('aria-pressed'),'false');dispose();
});
test('Rebuilding the apparatus restores one toolbar, preserves opt-in and disconnects observation on disposal',async()=>{
  const f=bindingFixture(),dispose=bindLabAudio(f.mount,{chapterNumber:3,mode:'mutual',engineFactory:()=>f.engine});
  await f.enable();const toggle=f.mount.querySelector('[data-lab-audio-toggle]');
  assert.equal(f.observer.target,f.mount);assert.deepEqual(f.observer.options,{childList:true});
  f.mount.innerHTML='';assert.equal(f.mount.querySelector('[data-lab-audio-toggle]'),null);
  f.observer.callback();assert.equal(f.mount.querySelector('[data-lab-audio-toggle]'),toggle);assert.equal(toggle.getAttribute('aria-pressed'),'true');
  f.observer.callback();assert.equal(f.mount.children.length,1,'restoration does not add duplicate toolbars');
  const close=f.button({'data-action':'close'});close.dispatch('click');assert.equal(f.sounds.length,1,'delegated controls continue after rebuild');
  dispose();assert.equal(f.observer.disconnected,true);assert.equal(f.mount.querySelector('[data-lab-audio-toggle]'),null);
  f.observer.callback();assert.equal(f.mount.querySelector('[data-lab-audio-toggle]'),null,'an already queued observer callback cannot restore a disposed toolbar');
});
test('Visibility and page lifecycle preserve opt-in, mute immediately and never resume after disposal',async()=>{
  const f=bindingFixture(),dispose=bindLabAudio(f.mount,{chapterNumber:3,mode:'motor',engineFactory:()=>f.engine});
  await f.enable();assert.equal(f.engine.enabled,true);
  f.doc.hidden=true;f.doc.dispatch('visibilitychange');assert.equal(f.engine.enabled,false);
  f.doc.hidden=false;f.doc.dispatch('visibilitychange');await Promise.resolve();assert.equal(f.engine.enabled,true);
  f.win.dispatch('pagehide');assert.equal(f.engine.enabled,false);f.win.dispatch('pageshow');await Promise.resolve();assert.equal(f.engine.enabled,true);
  dispose();f.doc.dispatch('visibilitychange');f.win.dispatch('pageshow');assert.equal(f.engine.enabled,false);assert.equal(f.disposeCount,1);
});

test('Physical adapters across eight chapters pick a device, never the silent phenomenon',()=>{
  const cases=[
    [1,'wire',{id:'wire-power'},'brass'],[1,'ohm',{id:'ohm-probe'},'lead','select'],
    [2,'straight',{'data-oe-action':'switch'},'coil'],[2,'force',{'data-magnetic-reverse':'field'},'magnet'],
    [2,'ammeter',{'data-meter-part-switch':''},'contact'],[2,'ohmmeter',{'data-mc-action':'contact'},'contact'],
    [3,'eddy',{'data-eddy-sample-switch':''},'core'],[3,'eddy',{'data-eddy-source':''},'steel'],
    [3,'rod',{'data-rap':'bar'},'rail','g'],[3,'faraday',{'data-action':'move'},'magnet-track'],
    [3,'self',{'data-iba-wiper':''},'rheostat','g'],[3,'generator',{'data-gqa-crank':''},'rotor','g'],
    [3,'rms',{'data-rms-knob':'peak'},'tuner','g'],[4,'thermal',{'data-ta-action':'cover','aria-pressed':'true'},'lid-open'],
    [4,'thermal',{'data-ta-action':'cover','aria-pressed':'false'},'lid-close'],[4,'rlc',{'data-aca-switch':''},'ac'],
    [4,'rlc',{'data-ac-probe':''},'plug','select'],[5,'photoelectric',{'data-pe-device':'light'},'shutter'],
    [5,'matter',{'data-mw-action':'lenses'},'optic'],[6,'xray',{'data-c6-key':'voltage'},'trim','select'],
    [6,'applications',{'data-c6-action':'expose'},'exposure'],[7,'cavity',{'data-c7-act':'mirror'},'sample'],
    [7,'hene',{'data-power':''},'laser'],[8,'logic',{'data-eb-action':'a'},'bit'],
  ];
  for(const [c,mode,attrs,expected,tag='button'] of cases){
    const control=element(attrs,tag),p=getLabAudioProfile(c,mode);
    const a=classifyLabAudioAction(control,p,tag==='select'?'change':tag==='g'?'input':'click');
    assert.ok(a,mode);const key=labMechanism(control,p,a);assert.equal(key,expected,mode);
    assert.ok(LAB_AUDIO_TAKES[key]||(LAB_AUDIO_TAKES[key+'-on']&&LAB_AUDIO_TAKES[key+'-off']),key);
    if(tag==='select')assert.equal(classifyLabAudioAction(control,p,'click'),null);
  }
  assert.equal(classifyLabAudioAction(element({'data-material':'solid','aria-pressed':'true'}),getLabAudioProfile(3,'eddy')),null);
  assert.equal(classifyLabAudioAction(element({'data-iba-wiper':'','aria-disabled':'true'}),getLabAudioProfile(3,'mutual'),'input'),null);
  assert.equal(classifyLabAudioAction(element({'data-c7-act':'mirror'}),getLabAudioProfile(7,'elements')),null);
});

test('The local recording manifest identifies different takes and three separate machine recordings',async()=>{
  const {readFile}=await import('node:fs/promises');
  const {createHash}=await import('node:crypto');
  const manifest=JSON.parse(await readFile(new URL('../src/audio/manifest.json',import.meta.url)));
  const files=new Map(manifest.assets.map(a=>[a.id,a]));
  const names=Object.values(LAB_AUDIO_TAKES).flat();
  assert.equal(new Set(names).size,names.length);
  assert.ok(names.length>=90);
  const hashes=new Set(),sources=new Set();
  for(const id of [...names,'generator-loop']){
    const asset=files.get(id),source=manifest.sources[asset.source];
    assert.equal(source.license,'CC0-1.0');assert.match(source.page,/^https:\/\/freesound\.org\/people\//);
    assert.match(source.sha256,/^[0-9a-f]{64}$/);assert.ok(asset.durationSeconds>.05&&asset.durationSeconds<=2);
    assert.ok(asset.peakDbfs< -4&&asset.rmsDbfs> -51);assert.equal(asset.channels,1);
    const bytes=await readFile(new URL(LAB_AUDIO_RECORDINGS[id]));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256);
    hashes.add(asset.sha256);sources.add(asset.source);
  }
  assert.equal(hashes.size,names.length+1);assert.ok(sources.size>=32);
  assert.equal(new Set(['motor-dc-loop','generator-loop','transformer-loop'].map(k=>files.get(k).source)).size,3);
  const generator=files.get('generator-loop');
  assert.ok(generator.seamDbfs<generator.seamP99Dbfs);
});

test('A gesture uses independent takes, with one source per moving dial and bounded priming',async()=>{
  const audio=fakeAudio(),loaded=[];
  const controls=[element({'data-aca-switch':''}),element({'data-ac-key':'frequencyHz',type:'range'},'input')];
  const profile={...getLabAudioProfile(4,'rlc'),controls:()=>controls};
  const engine=createLabAudioEngine({profile,contextFactory:()=>audio.context,random:()=>.1,recordingLoader:async url=>{loaded.push(url);return readyRecording(url);}});
  await engine.setEnabled(true);await flushAudio();
  assert.deepEqual(loaded.map(u=>u.split('/').pop()),['ac-on-1.mp3','ac-off-1.mp3','tuner-1.mp3']);
  const a={kind:'knob',surface:'instrument',mechanism:'tuner'};
  for(let n=0;n<6;n++){
    engine.play(a);await flushAudio();
    for(let i=0;i<25;i++)assert.equal(engine.play(a),false);
    assert.equal(engine.activeSources,1);
    assert.equal(audio.sources.at(-1).buffer.recording,LAB_AUDIO_RECORDINGS['tuner-'+(n%3+1)]);
    assert.equal(audio.sources.at(-1).playbackRate.value,1);
    audio.sources.at(-1).onended();
  }
  assert.equal(loaded.length,5);
  engine.dispose();
});

test('A late switch-on download cannot play after switch-off',async()=>{
  const audio=fakeAudio();let release;
  const blocked=new Promise(resolve=>release=resolve);
  const engine=createLabAudioEngine({contextFactory:()=>audio.context,profile:getLabAudioProfile(8,'logic'),recordingLoader:url=>url.includes('bit-on')?blocked:readyRecording(url)});
  await engine.setEnabled(true);
  for(const recording of ['switch-on','switch-off'])engine.play({kind:'toggle',mechanism:'bit',recording});
  await flushAudio();release({duration:.2});await flushAudio();
  assert.equal(audio.sources.length,1);assert.equal(audio.sources[0].buffer.recording,LAB_AUDIO_RECORDINGS['bit-off-1']);
  engine.dispose();
});
