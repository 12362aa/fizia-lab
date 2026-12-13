import {cut} from './modernCuts.js';
import {ink,clamp} from './modernInk.js';
import {scenes5} from './modern5.js';
import {scenes6} from './modern6.js';
import {scenes7} from './modern7.js';
import {scenes8} from './modern8.js';

const chapters={5:scenes5,6:scenes6,7:scenes7,8:scenes8};

export function draw(ctx,s,p){
  const [chapter,lesson]=s.key.split('-');
  ctx.save();
  try{
    ctx.lineJoin='round';
    ctx.lineCap='round';
    const scene=ink(ctx,s,clamp(p));
    if(!s.live&&!s.quiz&&cut(scene))return;
    chapters[chapter][lesson](scene);
  } finally {ctx.restore()}
}
