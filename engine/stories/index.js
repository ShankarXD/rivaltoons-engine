import islands from './islands.js';
import A from './pack-a.js';import B from './pack-b.js';import C from './pack-c.js';
import {autoIds,autoStory} from '../composer/auto.js';
import {rng} from '../rt.js';import {SPECIES} from '../species.js';
export const STORIES=[islands,...A,...B,...C];
const cache=new Map();
export const byId=id=>STORIES.find(s=>s.id===id)||(String(id).startsWith('auto-')?(cache.get(id)||(cache.set(id,autoStory(id)),cache.get(id))):undefined);
/** Generated catalogue, used by the planner. Every id is a different world+danger+work+lazy mix. */
export const autoStories=(n=4000)=>autoIds(n).map(id=>byId(id));
/** default look per species, seed varies colours */
const COL=['#7b52d6','#e5332e','#ff8a1f','#29b6a6','#ffcf3a','#ff5a9d','#3aa0ff','#4cc35a'],PANTS=['#2b2f4a','#3a4a7a','#5a3b28','#374151'];
export function makeEnv(st,o={}){const seed=o.seed||1,r=rng(seed*7919);const mk=(sp,i)=>{const b={...(SPECIES[sp]?.look||{type:'tee',c:COL[(seed+i*3)%8],pants:PANTS[seed%4],shoes:'#fff'})};if(seed>1){b.c=COL[Math.floor(r()*8)];b.pants=PANTS[Math.floor(r()*4)]}return{species:sp,outfit:b}};
 const l=o.left||st.cast.left[0];let rt=o.right||st.cast.right[0];if(rt===l)rt=st.cast.right.find(x=>x!==l)||rt;const cast={left:mk(l,0),right:mk(rt,1)};if(cast.left.outfit.c===cast.right.outfit.c)cast.right.outfit.c=COL[(COL.indexOf(cast.left.outfit.c)+3)%8];
 return{dur:st.dur,seed,cast,labels:o.labels||st.labels}}
