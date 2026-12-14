import test from 'node:test';
import assert from 'node:assert/strict';
import { soundtrack } from '../src/cinema/sound.js';
import { cues } from '../src/cinema/cues.js';

const drain=()=>new Promise(r=>setImmediate(r));
function setup(t,events,load){
  const original=globalThis.window,fetch=globalThis.fetch;
  const log={starts:[],requests:[],warnings:0,closed:0,stopped:0};
  class Audio {
    state='running';
    currentTime=7;
    decodeAudioData=async()=>({duration:60});
    createGain(){return {connect(){},gain:{setTargetAtTime(value){log.gain=value}}}}
    close(){log.closed++}
    createBufferSource(){
      return {playbackRate:{},connect(){},disconnect(){},stop(){log.stopped++},
        start(time,offset,duration){log.starts.push({time,offset,duration,rate:this.playbackRate.value})}};
    }
  }
  globalThis.window={AudioContext:Audio};
  globalThis.fetch=async(url,{signal})=>{
    log.requests.push({url,signal});
    return load?load(signal):{ok:true,arrayBuffer:async()=>null};
  };
  const track=soundtrack(events,()=>log.warnings++);
  t.after(()=>{track.dispose();globalThis.window=original;globalThis.fetch=fetch});
  track.enable();
  return {track,log};
}
const cue=(start,i=0)=>({start,end:start+1,real:i%2===0,file:i+'.mp3'});

test('Every film event schedules once, real mode skips representations and mute fetches nothing',async t=>{
  for(const film of new Set(cues.map(e=>e.film))){
    const events=cues.filter(e=>e.film===film);
    await t.test('chapter '+film,async ctx=>{
      const {log,track}=setup(ctx,events);
      for(const mode of ['off','real','all']){
        track.reset();log.starts.length=0;
        for(const e of events){
          const now=()=>e.start;
          track.update(e.start,1,mode,now);track.update(e.start,1,mode,now);
          await drain();
        }
        if(mode==='off')assert.equal(log.requests.length,0);
        assert.equal(log.starts.length,events.filter(e=>mode==='all'||(mode==='real'&&e.real)).length);
      }
      assert.equal(log.warnings,0);
    });
  }
});

test('Delays, offsets and stops follow the film clock at both ends of the speed range',async t=>{
  const {track,log}=setup(t,[cue(3)]);
  track.volume(.4);assert.equal(log.gain,.4);
  track.volume(2);assert.equal(log.gain,1);
  track.update(2.75,2,'all',()=>2.75);await drain();
  track.reset();track.update(3.25,.5,'all',()=>3.25);await drain();
  assert.deepEqual(log.starts,[{time:7.125,offset:0,duration:1,rate:2},{time:7,offset:.25,duration:.75,rate:.5}]);
  assert.equal(log.requests.length,1);
  track.dispose();track.dispose();
  assert.equal(log.stopped,2);assert.equal(log.closed,1);
});

test('Seek cancels stale work and cannot start delayed sound from another chapter',async t=>{
  let finish;
  const {track,log}=setup(t,[cue(1)],()=>new Promise(r=>{finish=r}));
  track.update(1,1,'all',()=>1);track.reset();
  assert.ok(log.requests[0].signal.aborted);
  finish({ok:true,arrayBuffer:()=>null});await drain();
  assert.equal(log.starts.length,0);assert.equal(log.warnings,0);
});

test('Offline files do not trigger a request storm and can retry after a seek',async t=>{
  const {log,track}=setup(t,[cue(1)],async()=>({ok:false,status:404}));
  for(let i=0;i<80;i++){track.update(i/100,1,'all',()=>i/100);await drain()}
  assert.equal(log.requests.length,1);assert.equal(log.warnings,1);
  track.reset();track.update(1,1,'all',()=>1);await drain();
  assert.equal(log.requests.length,2);
});

test('Dense sequences have bounded prefetch and old clips leave memory',async t=>{
  const {log,track}=setup(t,Array.from({length:30},(_,i)=>cue(i,i)));
  track.update(0,2,'all',()=>0);await drain();
  assert.ok(log.requests.length<=8);
  for(let i=1;i<30;i++){track.update(i,1,'all',()=>i);await drain()}
  assert.equal(log.requests.length,30);
  track.reset();track.update(0,1,'all',()=>0);await drain();
  assert.ok(log.requests.length>30);
});
