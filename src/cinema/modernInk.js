// Local optical rendering tools for the films. All geometry is in camera space.
// Progress is supplied by the movie clock, so seeking and export use the same frame.
export const tau=Math.PI*2, {sin,cos,pow,min,max,abs,sqrt}=Math;
export const ice='#76e6ff',warm='#ffce77',rose='#ff818a',mint='#7ff2c2',white='#f4f9ff',slate='#a6bece',lilac='#bda1ff';
export const clamp=t=>min(1,max(0,t)), mod=t=>t-Math.floor(t), mix=(a,b,t)=>a+(b-a)*t;
export function ease(p,a=0,b=1){const t=clamp((p-a)/(b-a));return t*t*(3-2*t)}
export function ink(c,s,p){
  const k=s.live?s.step:s.shot??0, u=ease(p,.12,.38), t=s.text||'', exam=s.example||s.context&&!s.intro;
  const stops=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
  const grad=(x,y,X,Y,...a)=>stops(c.createLinearGradient(x,y,X,Y),a);
  const metal=(y,h,cu=false)=>grad(0,y,0,y+h,...(cu?
    ['#442314','#bd5f31','#ffdba2','#b7673b','#5b2618','#c77b49','#381b14']:
    ['#152334','#7095a9','#eff9fb','#637987','#22303d','#384f61','#111e2c']));
  const local=(x,y,r,draw)=>{c.save();c.translate(x,y);c.rotate(r);draw();c.restore()};
  const alpha=(a,draw)=>{c.save();c.globalAlpha*=clamp(a);draw();c.restore()};
  function finish(f,b,w=1.5){
    if(f){c.fillStyle=f;c.fill()}
    if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke()}
  }
  function box(x,y,w,h,r,f,b,z){c.beginPath();c.roundRect(x,y,w,h,r);finish(f,b,z)}
  function oval(x,y,w,h,f,b,z,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,tau);finish(f,b,z)}
  function path(a,b,w=2,f=null){
    c.beginPath(); c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    if(f)c.closePath();finish(f,b,w);
  }
  const line=(x,y,X,Y,b,w=2)=>path([x,y,X,Y],b,w);
  function curve(x,y,X,Y,U,V,E,F,b,w=2){
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(X,Y,U,V,E,F);finish(null,b,w)
  }
  function trace(n,xy,b,w=2,f=null){
    c.beginPath(); for(let i=0;i<=n;i++){const q=xy(i/n);c.lineTo(q[0],q[1])}finish(f,b,w)
  }
  function dashed(a,b,w=1.6){c.setLineDash([6,7]);path(a,b,w);c.setLineDash([])}
  function arrow(x,y,X,Y,b=white,w=3,h=12){
    const a=Math.atan2(Y-y,X-x);line(x,y,X-cos(a)*h*.6,Y-sin(a)*h*.6,b,w);
    local(X,Y,a,()=>path([0,0,-h,h*.47,-h,-h*.47],null,0,b))
  }
  function label(txt,x,y,b=white,size=21,limit=550){
    c.direction=/^[^a-zA-Z]*[؀-ۿ]/.test(String(txt))?'rtl':'ltr';
    c.font='bold '+size+'px "Segoe UI",Tahoma,Arial,sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    c.strokeStyle='#041225dd';c.lineWidth=4;c.strokeText(String(txt),x,y,limit);
    c.fillStyle=b;c.fillText(String(txt),x,y,limit);
  }
  function glow(x,y,r,b,a=.45){
    if(!(r>0&&a>0))return;
    const g=stops(c.createRadialGradient(x,y,0,x,y,r),[b,b+'33',b+'00']);
    const prev=c.globalAlpha;c.globalAlpha*=clamp(a);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=prev;
  }
  function orb(x,y,r,b=ice){
    const g=stops(c.createRadialGradient(x-r*.36,y-r*.5,0,x-r*.09,y-r*.12,r*1.2),[white,b,b,'#102135']);
    oval(x,y,r,r,g,b+'ad',.85);
  }
  function spark(x,y,b=ice,r=5){
    glow(x,y,4*r,b,.7);oval(x,y,r,r,b,white,1)
  }
  function beam(x,y,X,Y,b=ice,w=2){
    line(x,y,X,Y,b+'13',w*7);line(x,y,X,Y,b+'3f',w*3);line(x,y,X,Y,b,w);line(x,y,X,Y,white,w*.38)
  }
  function wave(x,y,X,Y,b=warm,amp=10,period=32,phase=0,pulse=false){
    const d=Math.hypot(Y-y,X-x);
    local(x,y,Math.atan2(Y-y,X-x),()=>{
      const fn=a=>[d*a,amp*sin(tau*(a*d/period-phase))*(pulse?sin(a*Math.PI)**1.4:1)];
      trace(Math.ceil(d/2)+2,fn,b+'33',8);trace(Math.ceil(d/2)+2,fn,b,2.6)
    })
  }
  function packet(x,y,angle,b=warm,length=100,waves=4,amp=14){
    local(x,y,angle,()=>{
      glow(0,0,length*.55,b,.25);
      wave(-length*.5,0,length*.5,0,b,amp,length/waves,0,true);
    })
  }
  function glass(x,y,w,h,r=14,b=ice){
    box(x,y,w,h,r,grad(x,y,x,y+h,b+'24',white+'2a',b+'0b',b+'02','#24496a4a',b+'21'),b+'99');
    line(x+r,y+6,x+w-r,y+6,white+'85',2);line(x+r,y+h-6,x+w-r,y+h-6,b+'4d',2)
  }
  function sleeve(x,y,w,h,cu=false){
    box(x,y-h/2,w,h,min(6,w*.4),metal(y-h/2,h,cu),'#080f1c',1);
    for(const dx of [x+3,x+w-3])line(dx,y-h*.48,dx,y+h*.48,white+'4a',1)
  }
  function bolt(x,y,r=5){
    oval(x,y,r+1,r+1,metal(y-r,2*r),'#132230',2);
    line(x-.65*r,y+.48*r,x+.65*r,y-.48*r,'#192631',1.7)
  }
  function rail(x,y,w){
    oval(x+w/2,y+19,w*.56,18,'#02061166');
    path([x,y,x+18,y-12,x+w+18,y-12,x+w,y],slate,1,metal(y-12,15));
    box(x,y,w,17,2,grad(0,y,0,y+17,'#3b5365','#0f1e30','#2a465e'),'#547386');
    for(let j=16;j<w;j+=31)bolt(x+j,y+8,3)
  }
  function graph(x,y,w,h,n=6){
    box(x-12,y-12,w+24,h+24,10,'#03111eab','#91d9ed42');
    for(let i=1;i<=n;i++){line(x+w*i/n,y,x+w*i/n,y+h,'#739eb438',1);line(x,y+h-h*i/n,x+w,y+h-h*i/n,'#739eb438',1)}
    path([x,y,x,y+h,x+w,y+h],slate,1.6);
  }
  function spectrum(x,y,w,h){
    box(x,y,w,h,2,grad(x,y,x+w,y,'#703cfe','#405aff','#00adff','#15e1b7','#77ee56','#ffe249','#fe7733','#fd414b','#841127'))
  }
  function lamp(x,y,b=warm,on=1,r=20){
    oval(x,y,r+7,r+7,metal(y-r,r*2),'#081321',2);
    oval(x,y,r,r,'#0b1420',slate,1);
    alpha(.12+.88*on,()=>orb(x,y,r-2,b));glow(x,y,r*3,b,on*.85);
    oval(x-r*.3,y-r*.42,r*.36,r*.13,'#ffffff9a',null,0,-.45)
  }
  return {c,s,k,p,t,u,exam,grad,metal,local,alpha,box,oval,path,line,curve,trace,dashed,arrow,label,glow,orb,spark,beam,wave,packet,glass,sleeve,bolt,rail,graph,spectrum,lamp};
}
