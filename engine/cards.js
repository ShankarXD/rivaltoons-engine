// Image posts (1080x1350 JPEG) with the reel characters: comic | tips | quote | which
import {INK,E,TAU,noise,hash,rng,mix,rr,poly,ink,line,at,lin,ground,label,cloud} from './rt.js';
import {drawChar,pose,face,SPECIES} from './rig.js';
import {WORLDS} from './composer/worlds.js';import {LAZY} from './composer/lazies.js';import {TOOLS,WORKS} from './composer/works.js';
import {LZ,WK,TH,autoIds} from './composer/auto.js';import {star,sparkle} from './composer/kit.js';
import {byId,makeEnv} from './stories/index.js';import {TIPS,WHICH} from './cardtext.js';
export const W=1080,H=1350;const SP=Object.keys(SPECIES),hs=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const setF=(c,s,b)=>{c.font=`${s}px "${b?'Lilita One':'Luckiest Guy'}"`};
const wrap=(c,t,s,b,max)=>{setF(c,s,b);const out=[];let l='';for(const w of t.split(' ')){const n=l?l+' '+w:w;if(c.measureText(n).width>max&&l){out.push(l);l=w}else l=n}out.push(l);return out};
/** biggest size whose wrapped lines fit the box */
const fit=(c,t,b,max,maxH,hi,lo,lh=1.08)=>{for(let s=hi;s>lo;s-=2){const L=wrap(c,t,s,b,max);if(L.length*s*lh<=maxH&&L.every(x=>c.measureText(x).width<=max)){let best=L;for(let m=max*.95;m>max*.45;m-=max*.05){const q=wrap(c,t,s,b,m);if(q.length!==L.length||q.some(x=>c.measureText(x).width>m))break;best=q}return{s,L:best}}}return{s:lo,L:wrap(c,t,lo,b,max)}};
const inkText=(c,L,x,y,s,o={})=>{setF(c,s,0);c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';L.forEach((l,i)=>{const yy=y+i*s*1.08;c.strokeStyle='rgba(20,8,40,.3)';c.lineWidth=s*.27;c.strokeText(l,x,yy+s*.08);c.strokeStyle=INK;c.lineWidth=s*.25;c.strokeText(l,x,yy)});L.forEach((l,i)=>{const yy=y+i*s*1.08;c.fillStyle=o.fill||lin(c,0,yy-s*.8,0,yy,'#ffffff',o.c2||'#ffe98a');c.fillText(l,x,yy)})};
/** text strip like a comic narrator box */
const strip=(c,t,x,y,w,h,o={})=>at(c,x,y,o.rot??-.012,1,c=>{ink(c,p=>poly(p,[[-w/2,-h/2+6],[w/2-4,-h/2-6],[w/2+4,h/2-4],[-w/2-4,h/2+6]]),{fill:o.fill||'#fffaf0',lw:11,sh:[-10,-10],sa:.12});const f=fit(c,t,!o.big,w-70,h-46,o.hi||64,30,1.12),lh=f.s*1.12;if(o.big){inkText(c,f.L,0,-(f.L.length-1)*f.s*.54+f.s*.36,f.s);return}setF(c,f.s,1);c.textAlign='center';c.fillStyle=INK;f.L.forEach((l,i)=>c.fillText(l,0,-(f.L.length-1)*lh/2+i*lh+f.s*.35))});
const swipe=(c,y=1275,t='SWIPE')=>at(c,938,y,0,1,c=>{ink(c,p=>rr(p,-120,-38,236,76,38),{fill:'#ff3b3b',lw:9});setF(c,44,0);c.textAlign='center';c.fillStyle='#fff';c.fillText(t,-22,16);line(c,p=>{p.moveTo(66,-16);p.lineTo(86,0);p.lineTo(66,16)},'#fff',11)});
const dots=(c,i,n)=>{for(let k=0;k<n;k++){c.fillStyle=INK;c.beginPath();c.arc(540+(k-(n-1)/2)*30,1326,10,0,TAU);c.fill();c.fillStyle=k===i?'#ffd23e':'rgba(255,255,255,.75)';c.beginPath();c.arc(540+(k-(n-1)/2)*30,1326,k===i?7:5,0,TAU);c.fill()}};
const SC=.92,TOP=212; // window into a 1080x1920 scene
const inScene=(c,f)=>{c.save();c.translate(W/2,0);c.scale(SC,SC);c.translate(-W/2,-TOP);f(c);c.restore()};
const back=(c,w,t,v,dim=0)=>inScene(c,c=>{WORLDS[w].sky(c,t,0,v);WORLDS[w].ground(c,t,0,v);WORLDS[w].front(c,t,0,v);if(dim){c.fillStyle=`rgba(24,10,60,${dim})`;c.fillRect(-200,0,1500,1920)}});
const COLS=['#7b52d6','#e5332e','#ff8a1f','#29b6a6','#ffcf3a','#ff5a9d','#3aa0ff','#4cc35a'];
const who=(sp,r)=>({species:sp,outfit:{...SPECIES[sp].look,c:COLS[Math.floor(r()*8)]}});
const cap=s=>s[0].toUpperCase()+s.slice(1),pick=(r,a)=>a[Math.floor(r()*a.length)],an=s=>/^(lava|goo)/.test(s)?s:'a '+s;
/* ---- catalogue: every key is a different post ---- */
const LZK=Object.keys(TIPS),shuf=(a,s)=>{const r=rng(s);a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const QUOTES=shuf([...Object.keys(LZ).flatMap(k=>LZ[k].less.split('|').map(t=>({t,k}))),...Object.keys(WK).map(w=>({t:WK[w].line,w}))],77);
const PAIRS=shuf(WHICH,99);
export const KEYS={comic:()=>autoIds(5200).slice(4200).map(x=>'comic-'+x),tips:()=>[0,1].flatMap(h=>shuf(LZK,5+h).map(k=>`tips-${k}-${h}`)),quote:()=>QUOTES.map((_,i)=>`quote-${i}`),which:()=>Array.from({length:Math.floor(PAIRS.length/4)},(_,i)=>`which-${i}`)};
const BASE=['motivation','mindset','discipline','selfimprovement','cartoon','animation'];
/** key -> {type,title,slides:[draw],caption,hashtags,alt} */
export function post(key){
 const[type,...rest]=key.split('-'),h=hs(key),r=rng(h);r();const world=pick(r,Object.keys(WORLDS)),v=Math.floor(r()*3);
 if(type==='comic'){
  const id=rest.join('-'),st=byId('long-'+id);if(!st)return null;const env={...makeEnv(st,{seed:2+h%900,left:pick(r,st.cast.left),right:pick(r,st.cast.right)}),plain:true},T=st.T,g=st.ingredients,l=LZ[g.lazy],w=WK[g.work],th=TH[g.threat],les=pick(r,l.less.split('|')),q=pick(r,l.q.split('|')),night=g.twist==='night';
  const title=pick(r,st.hooks.filter(x=>x.length<48).concat(`One ${l.past}. One ${w.past}.`));
  const S=[[T.hit-.22,title],[.35,`They both saw the ${th} coming.`],[T.tr1-1.1,`One was ${l.ing}. The other got to work.`],night?[T.Tc+1,'He worked all night. Nobody clapped.']:[T.Tc+1.75,g.twist==='sabotage'?'Then someone broke it, and laughed.':'Then everything broke. He almost quit.'],night?[T.done+.4,'By morning, it was ready.']:[T.done+.4,'He wiped his tears and built it again.'],[T.look+2,`The ${th} was here. Too late to start now.`],[T.hit+1.75,'Only one of them was ready.'],g.end==='redeem'?[T.turn-.35,'"Here. It is not too late."']:[T.calm+2.6,'And tomorrow? He did the same thing again.'],[g.end==='redeem'?T.turn+.75:T.calm+3,les]];
  const slides=S.map(([t,txt],i)=>c=>{inScene(c,c=>st.draw(c,t,env));if(i===0){strip(c,txt.toUpperCase(),540,1190,1010,190,{fill:'#ff5a36',big:1,hi:92,rot:-.02});swipe(c,1312-24)}else if(i===S.length-1){strip(c,txt.toUpperCase(),540,1168,1010,176,{fill:'#29b6a6',big:1,hi:80,rot:-.015});setF(c,40,1);c.textAlign='center';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=12;c.strokeText('Save this for a hard day',540,1300);c.fillStyle='#fff';c.fillText('Save this for a hard day',540,1300)}else strip(c,txt,540,1200,1010,172,{rot:i%2?-.012:.012});if(i&&i<S.length-1)dots(c,i,S.length)});
  return{type,title,slides,caption:`${title}\n\n${les}\n\n${q}`,hashtags:[...new Set([...(l.tg||'').split(' ').filter(Boolean),...BASE])].slice(0,5),labels:st.labels};
 }
 if(type==='tips'){
  const[k,half]=rest,[title,all]=TIPS[k],l=LZ[k],tips=all.slice(half*4,half*4+4),sp=shuf(SP,h),A=who(sp[0],r),B=who(sp[1],r),z=LAZY[k],tool=pick(r,Object.values(TOOLS).slice(0,5)),les=pick(r,l.less.split('|')),q=pick(r,l.q.split('|'));
  const PO=[['point',{hr:[170,-420],er:-10},'happy'],['stand',{hr:[140,-430],er:18},'smug'],['cheer',{},'joy'],['shrug',{},'happy'],['hips',{},'smug']];const bg=shuf(Object.keys(WORLDS),h+3);
  const cover=c=>{back(c,world,3,v);inScene(c,c=>at(c,540,1330,0,1.18,c=>{const Lk={t:3.1,u:.62,s:2,K:{t:3.1,T:{m0:1,s:[1.7,2.9,4.1,5.4,6]},dl:1}};ground(c,0,16,200);z.back?.(c,Lk);const b=z.beats[Math.min(1,z.beats.length-1)];let p={...pose('stand'),...b.p};if(z.pose)p=z.pose(Lk,p);drawChar(c,A,p,b.f,3.1,{x:0,y:14+(z.baseY||0),s:1,holdL:z.holdL?.(Lk)||null,holdR:z.holdR?.(Lk)||null});z.front?.(c,Lk)}));
   const f=fit(c,title,0,980,270,170,80);inkText(c,f.L,540,60+f.s*.86,f.s);strip(c,'4 small steps that really help',540,1215,860,104,{hi:56});swipe(c,1300)};
  const S=tips.map(([a,b],i)=>c=>{const w=bg[i%bg.length];back(c,w,2+i,v);const[pn,o,fn]=PO[(i+h)%5];inScene(c,c=>{ground(c,540,1348,170);at(c,540,1334,0,1.24,c=>{drawChar(c,B,pose(pn,o),face(fn,{px:.1}),1.3+i,{x:0,y:0,s:1,holdR:pn==='stand'?tool:null,flip:i%2===1})})});
   at(c,120,118,-.08,1,c=>{ink(c,p=>star(p,0,0,96,78,12),{fill:COLS[(i*3+h)%8],lw:11,sh:[-9,-9]});setF(c,110,0);c.textAlign='center';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=20;c.strokeText(i+1,0,40);c.fillStyle='#fff';c.fillText(i+1,0,40)});
   const f=fit(c,a,0,780,230,128,60);inkText(c,f.L,626,62+f.s*.86,f.s);strip(c,b,540,1196,1010,172,{hi:64,rot:i%2?-.01:.01});dots(c,i+1,6)});
  const end=c=>{back(c,bg[5],6,v);inScene(c,c=>{for(const[x,ch,fl]of[[330,A,0],[750,B,1]]){ground(c,x,1348,130);drawChar(c,ch,pose('cheer'),face('joy'),1.7+fl,{x,y:1334,s:1,flip:!!fl})}});const f=fit(c,les.toUpperCase(),0,960,290,120,64);inkText(c,f.L,540,60+f.s*.86,f.s);strip(c,'Which one will you try first?',540,1206,900,116,{hi:58});dots(c,5,6)};
  return{type,title,slides:[cover,...S,end],caption:`${title}: 4 small steps that really help.\n\n${tips.map((t,i)=>`${i+1}. ${cap(t[0].toLowerCase())}`).join('\n')}\n\nWhich one will you try first? Save this so you can find it again.`,hashtags:[...new Set([...(l.tg||'').split(' ').filter(Boolean),...BASE])].slice(0,5),labels:[k,'tips']};
 }
 if(type==='quote'){
  const Q=QUOTES[+rest[0]],ch=who(pick(r,SP),r),mode=Math.floor(r()*3),t=Q.t.replace(/\.$/,'');
  const d=c=>{back(c,world,4,v,.06);inScene(c,c=>{const x=mode===1?300:mode===2?780:540;ground(c,x,1348,160);const tool=TOOLS[Q.w?WORKS[Q.w].tool:'hammer'];drawChar(c,ch,Q.w?pose('stand',{hr:[140,-430],er:18}):pose(['hips','shrug','stand'][mode],mode===2?{hr:[140,-430],er:18}:{}),face(['smug','happy','calm'][mode],{px:mode===1?.6:mode===2?-.6:0}),2.1,{x,y:1334,s:1.24,flip:mode===2,holdR:Q.w||mode===2?tool:null});for(let i=0;i<9;i++)sparkle(c,60+hash(i+h)*960,640+hash(i*3+h)*560,.4+hash(i*5)*.6)});const f=fit(c,t.toUpperCase(),0,990,430,150,66);inkText(c,f.L,540,64+f.s*.86,f.s)};
  const q=Q.k?pick(r,LZ[Q.k].q.split('|')):pick(r,['What are you building this month?','Who needs to read this today?','What is your next small step?']);
  return{type,title:Q.t,slides:[d],caption:`${Q.t}\n\n${q}`,hashtags:[...new Set([...(Q.k?LZ[Q.k].tg.split(' '):[]),'quotes','dailymotivation',...BASE])].slice(0,5),labels:['quote','']};
 }
 if(type==='which'){
  const set=PAIRS.slice(rest[0]*4,rest[0]*4+4),sp=shuf(SP,h),A=who(sp[0],r),B=who(sp[1],r),bg=shuf(Object.keys(WORLDS),h+9);
  const duo=(c,w,t,pa,fa,pb,fb,o={})=>{back(c,w,t,v);inScene(c,c=>{for(const x of[290,790])ground(c,x,1260,140);drawChar(c,A,pa,fa,t,{x:290,y:1246,s:.98,...o.a});drawChar(c,B,pb,fb,t,{x:790,y:1246,s:.98,flip:true,...o.b})})};
  const cover=c=>{duo(c,world,2.2,pose('shrug'),face('smug',{px:.4}),pose('hips'),face('happy',{px:.4}));const f=fit(c,'WHICH ONE ARE YOU?',0,980,290,160,90);inkText(c,f.L,540,60+f.s*.86,f.s);strip(c,'Be honest. Count your A\'s and B\'s.',540,1192,880,116,{hi:56});swipe(c,1300)};
  const PA=[['lounge','sleepy'],['shrug','smug'],['panic','worry'],['sit','smug']],PB=[['cheer','joy'],['hips','smug'],['stand','happy'],['cheer','happy']];
  const S=set.map(([tp,a,b],i)=>c=>{const x=PA[(i+h)%4],y=PB[(i+h)%4];duo(c,bg[i%bg.length],2+i,pose(x[0]),face(x[1]),pose(y[0]),face(y[1]));const f=fit(c,tp,0,960,190,140,70);inkText(c,f.L,540,64+f.s*.86,f.s);
   for(const[X,t,k,col]of[[282,a,'A','#ffd3d3'],[798,b,'B','#fff0b0']]){strip(c,t,X,1158,492,190,{fill:col,hi:54,rot:X<540?-.012:.012});at(c,X,1040,0,1,c=>{ink(c,p=>rr(p,-42,-40,84,80,24),{fill:k==='A'?'#ff4d4d':'#ffcf3a',lw:9});setF(c,60,0);c.textAlign='center';c.fillStyle=k==='A'?'#fff':INK;c.fillText(k,0,22)})}dots(c,i+1,6)});
  const end=c=>{duo(c,bg[5],5,pose('point',{hr:[170,-400]}),face('happy',{px:.7}),pose('cheer'),face('joy'));inkText(c,fit(c,'MOSTLY A OR MOSTLY B?',0,960,280,140,80).L,540,170,fit(c,'MOSTLY A OR MOSTLY B?',0,960,280,140,80).s);strip(c,'Tell us your score. Every A can become a B.',540,1180,960,130,{hi:58});dots(c,5,6)};
  return{type,title:'Which one are you?',slides:[cover,...S,end],caption:`Which one are you? A or B?\n\n${set.map((s,i)=>`${i+1}. ${cap(s[0].toLowerCase())}: ${s[1].toLowerCase().replace(/\.$/,'')}, or ${s[2].toLowerCase().replace(/\.$/,'')}?`).join('\n')}\n\nWrite your score in the comments.`,hashtags:['whichoneareyou','relatable','habits',...BASE].slice(0,5),labels:['A','B']};
 }
 return null}
