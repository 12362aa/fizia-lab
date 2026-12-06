import {faradayEmf} from './chapter3.js';

/** Direction only: the declared positive flux points into the sample section.
 * A unit flux step establishes Lenz's sign; it is not a measured field/current.
 */
export function eddyCurrentDirection(changing, trend) {
  if(typeof changing!=='boolean') throw new TypeError('changing must be boolean');
  if(trend!=='increase'&&trend!=='decrease') throw new RangeError('trend must be increase or decrease');
  if(!changing)return {sign:0,rotation:'none',inducedField:'none'};
  const sign=Math.sign(faradayEmf(1,trend==='increase'?1:-1,1));
  return {sign,rotation:sign<0?'counterclockwise':'clockwise',inducedField:sign<0?'out':'in'};
}
