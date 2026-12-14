// The film clock is authoritative. Each ordered cue ends before the next starts.
export function soundtrack(events, warn) {
  let audio, output, level=1, generation=0, closed=false;
  function volume(value){
    if(!Number.isFinite(value))return;
    level=Math.max(0,Math.min(1,value));
    output?.gain.setTargetAtTime(level,audio.currentTime,.012);
  }
  const cache=new Map(),active=new Set(),sent=new Set();
  const limit=24;
  function reset(){
    generation++;
    for(const node of active)node.stop();
    active.clear();sent.clear();
    // Pending requests after dragging the scrubber should never form a queue.
    for(const [file,entry] of cache)if(!entry.ready){
      entry.controller.abort();cache.delete(file);
    }
  }
  function enable(){
    if(closed)return;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(!output){
        output=audio.createGain();output.gain.value=level;
        output.connect(audio.destination);
      }
      if(audio.state!=='running')audio.resume().catch(()=>{if(!closed)warn()});
    }catch{warn()}
  }
  function fetchEvent(file){
    const cached=cache.get(file);
    if(cached){
      cache.delete(file);cache.set(file,cached);
      return cached.promise;
    }
    if(cache.size>=limit){
      const [oldest,entry]=cache.entries().next().value;
      if(!entry.ready)entry.controller.abort();
      cache.delete(oldest);
    }
    const controller=new AbortController(),{signal}=controller;
    const url=new URL('./sfx/'+file,import.meta.url);
    const entry={controller,ready:false};
    entry.promise=fetch(url,{signal}).then(res=>{
      if(!res.ok)throw Error(res.status);
      return res.arrayBuffer();
    }).then(bytes=>signal.aborted?null:audio.decodeAudioData(bytes)).then(buffer=>{
      entry.ready=true;return buffer;
    }).catch(()=>{
      // Remember failure until the next seek. Never retry on every video frame.
      if(!signal.aborted&&!closed)warn();
    });
    cache.set(file,entry);
    return entry.promise;
  }
  function update(t,speed,mode,clock){
    if(closed||!audio||mode==='off')return;
    let lo=0,hi=events.length;
    while(lo<hi){
      const mid=(lo+hi)>>>1;
      if(events[mid].end<=t)lo=mid+1;else hi=mid;
    }
    for(const e of sent)if(e.end<=t)sent.delete(e);
    let ahead=0;
    for(let i=lo;i<events.length&&ahead<8;i++){
      const e=events[i];
      if(e.start>t+10*speed)break;
      if((!e.real&&mode==='real')||sent.has(e))continue;
      ahead++;
      const buffer=fetchEvent(e.file);
      if(e.start>t+.2*speed)continue;
      sent.add(e);
      const id=generation;
      buffer.then(b=>{
        if(!b||id!==generation||closed)return;
        const now=clock(),delay=Math.max(0,e.start-now)/speed,offset=Math.max(0,now-e.start);
        if(now>=e.end||offset>=b.duration)return;
        const source=audio.createBufferSource();
        source.buffer=b;source.playbackRate.value=speed;
        source.connect(output);
        source.onended=()=>{active.delete(source);source.disconnect()};
        source.start(audio.currentTime+delay,offset,Math.min(b.duration-offset,e.end-Math.max(e.start,now)));
        active.add(source);
      });
    }
  }
  function dispose(){
    if(closed)return;
    closed=true;reset();cache.clear();audio?.close();
  }
  return {enable,reset,update,dispose,volume};
}
