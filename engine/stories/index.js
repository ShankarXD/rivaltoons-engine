import islands from './islands.js';
import A from './pack-a.js';import B from './pack-b.js';import C from './pack-c.js';
import {autoIds,autoStory} from '../composer/auto.js';
import {rng} from '../rt.js';import {SPECIES} from '../species.js';import {saga} from './saga.js';
/** 11-13 s building blocks. Reels are made of three of them plus an ending (30-40 s). */
export const CHAPTERS=[islands,...A,...B,...C];
const chapter=id=>CHAPTERS.find(s=>s.id===id)||(String(id).startsWith('auto-')?autoStory(id):undefined);
const parts=id=>{const p=String(id).split('-');return{w:p[1],t:p[2],k:p[3],l:p[4]}};
const mixOf=c=>c.auto?parts(c.id):c.ingredients?{w:c.ingredients.world,t:c.ingredients.threat,k:c.ingredients.work,l:c.ingredients.lazy}:{w:c.id,t:c.id,k:c.id,l:c.id};
const differ=(a,b)=>a.w!==b.w&&a.t!==b.t&&a.k!==b.k&&a.l!==b.l;
const cache=new Map();
const make=ids=>{const id='saga-'+ids.join('~');if(!cache.has(id)){const ch=ids.map(chapter);if(ch.some(c=>!c)||ch.some(c=>!!c.swap!==!!ch[0].swap))return undefined;if(cache.size>600)cache.clear();cache.set(id,saga(id,ch))}return cache.get(id)};
// Each chapter is used once in the whole catalogue: no scene mix ever comes back.
let AUTO=null;const pool=()=>AUTO||=autoIds(9800);
const HAND=[];const taken=new Set();
{const ids=pool();let k=0;const hand=CHAPTERS.slice(1);hand.forEach((c,n)=>{const got=[c],want=!!c.swap;for(let i=n*7%200;got.length<3&&i<ids.length;i++){if(taken.has(ids[i]))continue;const s=autoStory(ids[i]);if(!!s.swap!==want||!got.every(g=>differ(mixOf(g),mixOf(s))))continue;got.push(s);taken.add(ids[i])}const o=n%3;const [h,x,y]=got;HAND.push([[h,x,y],[x,h,y],[x,y,h]][o].map(s=>s.id))})}
export const STORIES=HAND.map(make).filter(Boolean);
/** Generated long stories, lazily grouped. */
export function autoStories(n=3200){const open=[[],[]],out=[];for(const id of pool()){if(out.length>=n)break;if(taken.has(id))continue;const s=autoStory(id),m=mixOf(s),b=open[s.swap?1:0];const g=b.find(g=>g.every(q=>differ(q.m,m)));if(g){g.push({id,m});if(g.length===3){b.splice(b.indexOf(g),1);const st=make(g.map(q=>q.id));if(st){st.auto=true;out.push(st)}}}else b.push([{id,m}])}return out}
export const byId=id=>STORIES.find(s=>s.id===id)||(String(id).startsWith('saga-')?make(String(id).slice(5).split('~')):chapter(id));
/** default look per species, seed varies colours */
const COL=['#7b52d6','#e5332e','#ff8a1f','#29b6a6','#ffcf3a','#ff5a9d','#3aa0ff','#4cc35a'],PANTS=['#2b2f4a','#3a4a7a','#5a3b28','#374151'];
export function makeEnv(st,o={}){const seed=o.seed||1,r=rng(seed*7919);const mk=(sp,i)=>{const b={...(SPECIES[sp]?.look||{type:'tee',c:COL[(seed+i*3)%8],pants:PANTS[seed%4],shoes:'#fff'})};if(seed>1){b.c=COL[Math.floor(r()*8)];b.pants=PANTS[Math.floor(r()*4)]}return{species:sp,outfit:b}};
 const l=o.left||st.cast.left[0];let rt=o.right||st.cast.right[0];if(rt===l)rt=st.cast.right.find(x=>x!==l)||rt;const cast={left:mk(l,0),right:mk(rt,1)};if(cast.left.outfit.c===cast.right.outfit.c)cast.right.outfit.c=COL[(COL.indexOf(cast.left.outfit.c)+3)%8];
 return{dur:st.dur,seed,cast,labels:o.labels||st.labels}}
