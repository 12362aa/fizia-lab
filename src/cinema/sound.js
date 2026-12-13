// The film clock is the source of truth. Seek and rate changes discard old cues.
export function soundtrack(events, warn) {
  let audio, generation=0, closed=false;
  const cache=new Map(),active=new Set(),sent=new Set();
  const controller=new AbortController();
  function reset(){
    generation++;
    for(const node of active)node.stop();
    active.clear();sent.clear();
  }
  function enable(){
    if(closed)return;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state!=='running')audio.resume().catch(warn);
    }catch{warn()}
  }
  function fetchEvent(e){
    if(!cache.has(e)){
      const url=new URL('./sfx/'+e.file,import.meta.url);
      const entry=fetch(url,{signal:controller.signal}).then(res=>{
        if(!res.ok)throw Error(res.status);
        return res.arrayBuffer();
      }).then(bytes=>audio.decodeAudioData(bytes)).catch(()=>{
        if(!closed){cache.delete(e);warn()}
      });
      cache.set(e,entry);
    }
    return cache.get(e);
  }
  function update(t,speed,mode,clock){
    if(closed||!audio||mode==='off')return;
    for(const [e] of cache)if(e.end<t-4||e.start>t+48)cache.delete(e);
    for(const e of events){
      if(e.end<=t||e.start>t+16||(!e.real&&mode==='real'))continue;
      const buffer=fetchEvent(e);
      if(e.start>t+.16*speed||sent.has(e))continue;
      sent.add(e);
      const id=generation;
      buffer.then(b=>{
        if(!b||id!==generation||closed)return;
        const now=clock(),delay=Math.max(0,e.start-now)/speed,offset=Math.max(0,now-e.start);
        if(now>=e.end||offset>=b.duration)return;
        const source=audio.createBufferSource();
        source.buffer=b;source.playbackRate.value=speed;
        source.connect(audio.destination);
        source.onended=()=>{active.delete(source);source.disconnect()};
        source.start(audio.currentTime+delay,offset,Math.min(b.duration-offset,e.end-Math.max(e.start,now)));
        active.add(source);
      });
    }
  }
  function dispose(){
    closed=true;reset();controller.abort();cache.clear();audio?.close();
  }
  return {enable,reset,update,dispose};
}
