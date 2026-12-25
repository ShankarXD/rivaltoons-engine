// Reels are one continuous 34-38 s scene each (composer/long.js). SHORTS are the older 12 s stories, kept only so already posted ones still open.
import islands from './islands.js';
import A from './pack-a.js';import B from './pack-b.js';import {SPECS} from './pack-c.js';
import {composeLong} from '../composer/long.js';
import {autoIds,autoSpec} from '../composer/auto.js';
import {rng} from '../rt.js';import {SPECIES} from '../species.js';
export const SHORTS=[islands,...A,...B];
export const STORIES=SPECS.map(composeLong);
const cache=new Map();
const auto=id=>{if(!cache.has(id)){const sp=autoSpec(id);if(!sp)return undefined;if(cache.size>500)cache.clear();const s=composeLong(sp);s.auto=true;cache.set(id,s)}return cache.get(id)};
/** Generated catalogue: every id is a different world + danger + work + excuse mix. */
export const autoStories=(n=4000)=>autoIds(n).map(auto).filter(Boolean);
export const byId=id=>STORIES.find(s=>s.id===id)||(String(id).startsWith('long-auto-')?auto(String(id).slice(5)):SHORTS.find(s=>s.id===id));
/** default look per species, seed varies colours */
const COL=['#7b52d6','#e5332e','#ff8a1f','#29b6a6','#ffcf3a','#ff5a9d','#3aa0ff','#4cc35a'],PANTS=['#2b2f4a','#3a4a7a','#5a3b28','#374151'];
export function makeEnv(st,o={}){const seed=o.seed||1,r=rng(seed*7919);const mk=(sp,i)=>{const b={...(SPECIES[sp]?.look||{type:'tee',c:COL[(seed+i*3)%8],pants:PANTS[seed%4],shoes:'#fff'})};if(seed>1){b.c=COL[Math.floor(r()*8)];b.pants=PANTS[Math.floor(r()*4)]}return{species:sp,outfit:b}};
 const l=o.left||st.cast.left[0];let rt=o.right||st.cast.right[0];if(rt===l)rt=st.cast.right.find(x=>x!==l)||rt;const cast={left:mk(l,0),right:mk(rt,1)};if(cast.left.outfit.c===cast.right.outfit.c)cast.right.outfit.c=COL[(COL.indexOf(cast.left.outfit.c)+3)%8];
 return{dur:st.dur,seed,cast,labels:o.labels||st.labels}}
