// compose(spec) -> story. Specs are plain JSON; see SPEC_SCHEMA / VOCAB / SPEC_GUIDE. Data-driven so an LLM can author new reels.
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,rr,poly,ell,P,ink,line,at,lin,label,fitSize,shake,ground,rng} from '../rt.js';
import {drawChar,pose,face,blink,SPECIES} from '../rig.js';
import {GY,hstr,burst,rays,puff,chunks,chick,circ,box,fillc,star,cloud,sparkle} from './kit.js';
import {WORLDS,WORLD_IDS} from './worlds.js';import {THREATS,THREAT_IDS} from './threats.js';
import {WORKS,WORK_IDS,WIN_PAY,WIN_IDS,TOOLS} from './works.js';import {LAZY,LAZY_IDS,LOSE_PAY,LOSE_IDS} from './lazies.js';
export const THEMES=['health','money','study','kindness','patience','teamwork','preparation','habits','honesty','courage','focus','sleep','comparison','anger','procrastination','discipline','planning','humility','gratitude','listening','saving','fitness','time','learning','consistency','responsibility'];
/** which dangers make sense in which world */
export const WORLD_THREATS={
 desert:['meteor','boulder','sandstorm','ufo','tornado','robot','tsunami','clock','slime','safe'],snow:['snowball','meteor','ufo','robot','chicken','clock','tornado','boulder','piano'],
 rooftop:['meteor','ufo','robot','tornado','piano','safe','slime','chicken','trash','goo','clock'],jungle:['boulder','chicken','goo','slime','tornado','meteor','ufo','tsunami','lava'],
 space:['meteor','ufo','robot','slime','boulder','goo','clock'],volcano:['lava','meteor','boulder','robot','chicken','slime'],
 undersea:['boulder','trash','slime','goo','safe','clock','robot'],castle:['boulder','robot','chicken','tornado','meteor','slime','tsunami','ufo','piano'],
 kitchen:['donut','milk','goo','slime','chicken','clock','tornado','robot','trash'],highway:['boulder','robot','tornado','chicken','meteor','tsunami','trash','donut','sandstorm','safe','piano'],
 desk:['clock','robot','slime','milk','tornado','trash','ufo','safe','chicken','donut'],village:['chicken','snowball','tornado','tsunami','ufo','robot','meteor','slime','donut','trash','boulder','piano']};
const lzNo={undersea:['smash'],space:[]};
export const workOk=(w,t)=>!!WORKS[w]&&!!THREATS[t]&&WORKS[w].guard.includes(THREATS[t].kind)&&!(w=='bakery'&&t=='robot')&&!(w=='trampoline'&&t=='boulder')&&!(w=='pillowfort'&&(t=='lava'||t=='tsunami'))&&!(w=='bridge'&&t=='boulder');
export const loseOk=(l,t)=>!!LOSE_PAY[l]&&!!THREATS[t]&&(LOSE_PAY[l].only?LOSE_PAY[l].only.includes(t):LOSE_PAY[l].ok.includes(THREATS[t].kind));
export const VOCAB={world:WORLD_IDS,threat:THREAT_IDS,work:WORK_IDS,lazy:LAZY_IDS,winPay:WIN_IDS,losePay:LOSE_IDS,theme:THEMES,species:Object.keys(SPECIES),musicMood:['intense phonk','dark trap','epic cinematic','fast drift phonk','chase'],
 worldThreats:WORLD_THREATS,threatWorks:Object.fromEntries(THREAT_IDS.map(t=>[t,WORK_IDS.filter(w=>workOk(w,t))])),threatLosePays:Object.fromEntries(THREAT_IDS.map(t=>[t,LOSE_IDS.filter(l=>loseOk(l,t))]))};
const strArr=(min,max,len)=>({type:'array',minItems:min,maxItems:max,items:{type:'string',maxLength:len}}),en=a=>({type:'string',enum:a});
const pair={type:'array',minItems:2,maxItems:2,items:{type:'string',maxLength:12}};
export const SPEC_SCHEMA={type:'object',additionalProperties:false,required:['id','theme','world','threat','work','lazy','winPay','losePay','labels','hooks','captions','tags','coverText'],properties:{
 id:{type:'string',pattern:'^[a-z0-9]+(-[a-z0-9]+)*$',maxLength:48},theme:en(THEMES),world:en(WORLD_IDS),threat:en(THREAT_IDS),work:en(WORK_IDS),lazy:en(LAZY_IDS),winPay:en(WIN_IDS),losePay:en(LOSE_IDS),
 labels:pair,altLabels:{type:'array',maxItems:5,items:pair},hooks:strArr(2,5,70),captions:strArr(2,5,400),tags:strArr(4,12,30),
 cast:{type:'object',additionalProperties:false,properties:{loser:{type:'array',minItems:1,items:en(VOCAB.species)},winner:{type:'array',minItems:1,items:en(VOCAB.species)}}},
 musicMood:en(VOCAB.musicMood),coverText:{type:'string',maxLength:22},crew:{type:'boolean'},swap:{type:'boolean'},camera:en(['push','sway','punch','tilt']),timing:{type:'object',additionalProperties:false,properties:{dur:{type:'number',minimum:10.5,maximum:13},hit:{type:'number',minimum:6.3,maximum:7.8}}}}};
export const SPEC_GUIDE='Two rival animals see the same danger. The LOSER wastes the time (lazy), the WINNER builds something (work) that beats the danger. labels=[loserWord,winnerWord], max 12 chars, uppercase, opposite ideas about one theme. work must be listed in threatWorks[threat], losePay in threatLosePays[threat], threat in worldThreats[world]. Pick lazy that literally shows the loser word (phone=SCROLL, gold=GREED, blame=EXCUSES...). hooks: short tension lines. captions: first line is the hook, end with a question or "send this to...". No brands, no emoji in labels or coverText (max 3 words).';
/** strict: returns array of problems (empty = ok) */
export function validateSpec(s){const e=[];if(!s||typeof s!=='object'||Array.isArray(s))return['spec must be an object'];const S=SPEC_SCHEMA;
 const chk=(v,d,n)=>{const ty=Array.isArray(v)?'array':typeof v;if(d.type&&ty!==d.type){e.push(`${n}: must be ${d.type}`);return}if(d.enum&&!d.enum.includes(v))e.push(`${n}: "${v}" not in [${d.enum.join(', ')}]`);if(ty=='string'){if(!v.trim())e.push(`${n}: empty`);if(d.maxLength&&v.length>d.maxLength)e.push(`${n}: longer than ${d.maxLength}`);if(d.pattern&&!new RegExp(d.pattern).test(v))e.push(`${n}: bad format`)}if(ty=='number'&&!(v>=(d.minimum??-1e9)&&v<=(d.maximum??1e9)))e.push(`${n}: out of range`);
  if(ty=='array'){if(v.length<(d.minItems||0)||v.length>(d.maxItems??99))e.push(`${n}: needs ${d.minItems||0}-${d.maxItems??99} items`);v.forEach((x,i)=>chk(x,d.items,`${n}[${i}]`))}
  if(ty=='object'){for(const r of d.required||[])if(v[r]===undefined)e.push(`${n}${r}: missing`);for(const k in v){const q=Object.hasOwn(d.properties,k)&&d.properties[k];q?chk(v[k],q,n+k):e.push(`${n}${k}: unknown field`)}}};
 chk(s,S,'');if(e.length)return e;
 if(!WORLD_THREATS[s.world].includes(s.threat))e.push(`threat ${s.threat} does not fit world ${s.world}; use ${WORLD_THREATS[s.world].join(', ')}`);
 if(!workOk(s.work,s.threat))e.push(`work ${s.work} cannot beat ${s.threat}; use ${VOCAB.threatWorks[s.threat].join(', ')}`);
 if(!loseOk(s.losePay,s.threat))e.push(`losePay ${s.losePay} does not fit ${s.threat}; use ${VOCAB.threatLosePays[s.threat].join(', ')}`);
 for(const l of[s.labels,...(s.altLabels||[])]){if(l[0]===l[1])e.push('labels must differ');for(const w of l)if(!/^[A-Z0-9 '!?%$-]+$/.test(w))e.push(`label "${w}": uppercase letters/digits only`)}
 if(s.coverText.trim().split(/\s+/).length>3)e.push('coverText: max 3 words');return e}
const zoomLines=(c,t,a)=>{if(a<=0)return;c.save();c.globalAlpha=.38*a;const s=Math.floor(t*18);c.fillStyle='#fff';for(let i=0;i<26;i++){const an=(i+hash(i+s)*.8)*TAU/26,r=330+hash(i*3+s)*260,w=.018+.03*hash(i*7+s);c.beginPath();c.moveTo(540+Math.cos(an)*r,960+Math.sin(an)*r);c.lineTo(540+Math.cos(an-w)*1400,960+Math.sin(an-w)*1400);c.lineTo(540+Math.cos(an+w)*1400,960+Math.sin(an+w)*1400);c.fill()}c.restore()};
const pickC=(r,a)=>a[Math.floor(r()*a.length)%a.length];
const LOSERS=['sloth','raccoon','fox','frog','lion','bear','dog','pig','monkey','cat','panda'],WINNERS=['beaver','fox','dog','bear','frog','lion','rabbit','penguin','raccoon','wolf','tiger'];
const TINT={snow:'#cfe0ff',undersea:'#5fb8e0'};
export function compose(spec0){
 const sd=hstr(spec0.id),r=rng(sd);for(let i=0;i<4;i++)r();
 const spec={...spec0};if(!workOk(spec.work,spec.threat))spec.work=pickC(r,VOCAB.threatWorks[spec.threat]);if(!loseOk(spec.losePay,spec.threat))spec.losePay=pickC(r,VOCAB.threatLosePays[spec.threat]);
 const swap=spec.swap??((sd>>>3)&1)===1; // true: loser on the right
 const ti=spec.timing||{},hit=ti.hit??+(6.6+r()*.7).toFixed(2),D=ti.dur??+(hit+4.55+r()*.7).toFixed(2);
 const m0=1.05+r()*.15,m1=4.25+r()*.35,acc=r();const st=[0,1,2,3,4].map(i=>+(lerp(m0+.42,m1,acc>.66?(i/4)**.8:acc>.33?i/4:(i/4)**1.2)).toFixed(2));
 const T={m0,m1,s:st,look:m1+.55+r()*.2,brace:hit-1.2,hit,r2:1.15+r()*.35,D};
 const cam=spec.camera||pickC(r,['push','sway','punch','tilt']),lookVar=Math.floor(r()*3),pre=Math.floor(r()*3),font=r()<.28?'Bangers':'Luckiest Guy',v0=Math.floor(r()*3),winPose=Math.floor(r()*3);
 const th=THREATS[spec.threat],wk=WORKS[spec.work],lz=LAZY[spec.lazy],lp=LOSE_PAY[spec.losePay],wp=WIN_PAY[spec.winPay],wd=WORLDS[spec.world];
 const LX=swap?812:268,WX=swap?268:812,dl=swap?-1:1,dw=swap?-1:1;
 const timer=['clock','piano','safe'].includes(spec.threat)?'none':['meteor','ufo'].includes(spec.threat)||r()<.5?'fuse':'badge';
 const tr=.36,wipe0=D-.95;// wipe in until D-tr, open until D
 const sides=(l,w)=>swap?[w,l]:[l,w];
 const cl=(spec.cast?.loser||[]).filter(x=>SPECIES[x]),cw=(spec.cast?.winner||[]).filter(x=>SPECIES[x]);const fillCast=(a,pool)=>{const p=pool.filter(x=>SPECIES[x]&&!a.includes(x)),o=[...a];const k=Math.floor(r()*p.length);for(let i=0;o.length<4&&i<p.length;i++)o.push(p[(k+i*3)%p.length]);return[...new Set(o)]};
 const cL=fillCast(cl,LOSERS),cW=fillCast(cw,WINNERS);if(cW[0]===cL[0]&&cW.length>1)cW.push(cW.shift());
 /* ---- sound ---- */
 const pl=LX<540?-.4:.4,pw=-pl,wkS={hammer:'hammer',wrench:'hammer',shovel:'dig',can:'water_pour',whisk:'pop',brush:'pop',pillow:'pop'}[wk.tool];
 const lzS={phone:'notification',selfie:'camera',megaphone:'horn',gold:'coins',game:'buzzer',snacks:'bite',hammock:'snore',coffee:'typing',smash:'punch',shopping:'cash',cardboard:'laugh',blame:'buzzer',binoculars:'growl',juggle:'slip',hide:'gasp',party:'pop'}[spec.lazy];
 const lsS={launched:'whoosh',flattened:'punch',buried:'dig',frozen:'sparkle',carried:'whoosh',afloat:'splash',upside:'boing',gooed:'splash',rolled:'impact'}[spec.losePay];
 const sfx=[{t:0,type:'boom',gain:1},{t:.03,type:th.loopSfx=='engine'?'impact':th.loopSfx,gain:.8},{t:.1,type:'gasp',gain:.8},{t:.72,type:'whoosh'},{t:m0,type:'boing',gain:.6,pan:pl},
  ...st.flatMap((s,i)=>[{t:s,type:wkS,pan:pw,gain:.9},...(i==4?[{t:s+.12,type:'ding',pan:pw}]:[])]),{t:m0+.75,type:lzS,gain:.6,pan:pl},{t:lerp(m0,T.look,.6),type:lzS,gain:.55,pan:pl},{t:T.look-.35,type:'laugh',gain:.6,pan:pl},
  {t:T.look+.05,type:th.kind=='beast'?'growl':th.loopSfx,gain:.8},{t:T.look+.35,type:'heartbeat'},{t:T.look+.8,type:'heartbeat'},{t:T.brace-.1,type:'riser',gain:.8},{t:T.brace+.05,type:'whoosh',pan:pw,gain:.7},{t:hit-.3,type:'whoosh'},{t:hit-.45,type:'scream',pan:pl,gain:.8},
  ...th.hitSfx.map((x,i)=>({t:hit+i*.05,type:x,gain:1})),{t:hit+.12,type:lsS,pan:pl},{t:hit+.5,type:'sparkle',pan:pw,gain:.7},{t:hit+T.r2,type:['launched','flattened','upside'].includes(spec.losePay)?'impact':'boing',pan:pl},{t:hit+T.r2+.1,type:'fail_trombone',pan:pl,gain:.6},{t:hit+1.45,type:'crowd_cheer',pan:pw,gain:.6},{t:hit+T.r2+.75,type:'scream',pan:pl,gain:.7},{t:wipe0-.15,type:'riser',gain:.6},{t:wipe0+.25,type:th.hitSfx[0],gain:.9}].map(x=>({...x,t:+Math.max(0,x.t).toFixed(2)})).sort((a,b)=>a.t-b.t);
 /* ---- scene ---- */
 const threatP=t=>t<1.25?lerp(.72,.05,tw(t,.45,1.2)):lerp(.05,1,inv(t,1.5,hit-.22)**1.3);
 const scene=(ctx,t,env,noLabels)=>{
  const V=(v0+(env.seed||1))%3,L=swap?env.cast.right:env.cast.left,R=swap?env.cast.left:env.cast.right,q=t-hit;
  const sm=t<1.25?lerp(.85,0,tw(t,.45,1.15)):q<0?tw(t,3.4,hit-.4,'lin')**1.2*.95:lerp(.95,.06,tw(q,.7,1.9));
  const K={t,T,q,hit,p:threatP(t),strike:inv(t,hit-.24,hit),LX,WX,dl,dw,D,V,r2:T.r2,th,b:0,s:sm};K.b=tw(t,T.brace+.12,T.brace+.4);
  ctx.save();
  // camera
  const kh=kick(t,hit,.8),k0=kick(t<0?0:t,0,.8);shake(ctx,t,(t<.6?14*(1-tw(t,.2,.7)):0)+30*kh+st.reduce((a,s)=>a+6*kick(t,s,.18),0)+(['launched','flattened'].includes(spec.losePay)?12*kick(t,hit+T.r2,.3):0)+(th.kind=='beast'&&q<0?9*K.p*Math.abs(Math.cos(t*4.6))**6:0)+(K.p>.8&&q<0?5:0));
  let z=1.035,fx=540,fy=980,rz=0;const B=(a,b,za,f)=>{const k=tw(t,a,a+.22)*(1-tw(t,b-.25,b));z+=za*k;fx=lerp(fx,f,k*.75)};
  if(cam=='push')z+=.035*tw(t,1.2,hit,'lin');if(cam=='sway'){z+=.03;ctx.translate(Math.sin(t*.52)*14,0)}if(cam=='tilt')rz=Math.sin(t*TAU/D)*.012;if(cam=='punch'){B(m0+.5,m0+1.35,.09,LX);B(st[2]-.1,st[2]+.7,.09,WX);B(T.look-.75,T.look-.05,.08,LX)}
  B(T.look+.05,T.look+.75,.05,540);B(hit+T.r2-.05,hit+T.r2+1.05,.09,LX);B(hit+T.r2+1.1,hit+T.r2+2,.08,WX);z+=.05*kh;
  ctx.translate(fx,fy);ctx.scale(z,z);if(rz)ctx.rotate(rz);ctx.translate(-fx,-fy);
  // world + threat behind
  wd.sky(ctx,t,sm,V);th.far?.(ctx,K);wd.ground(ctx,t,sm,V);th.back?.(ctx,K);
  if(q>.7&&wk.mode=='feed'&&th.kind=='beast')for(let i=0;i<5;i++){const k=(t*.6+i/5)%1;at(ctx,540+Math.sin(t*3+i*2)*90,640-k*170,0,Math.min(1,(1-k)*3)*.9,c=>ink(c,p=>{p.moveTo(0,30);p.bezierCurveTo(-60,-14,-30,-54,0,-20);p.bezierCurveTo(30,-54,60,-14,0,30);p.closePath()},{fill:'#ff4a7a',lw:7}))}
  // ----- WINNER -----
  const mv=wk.move?.(K)||{x:0,y:0,r:0},sp=st.map((s,i)=>inv(t,s-.1,s+.16)),building=t>m0&&t<m1+.12,inSeat=t>T.brace+.26;
  const drawW=()=>at(ctx,WX,GY,0,[dw,1],c=>{
   if(t<m0-.02){ground(c,0,16,120);drawChar(c,R,keys(t,[{v:pose('panic')},{t:.66,v:pose('hips'),d:.22}]),blink(keys(t,[{v:face('shock',{px:-.4,py:-.5})},{t:.66,v:face('angry',{px:0,mouth:'flat'}),d:.15}]),t,1),t,{x:0,y:14,s:1.02});return}
   const st1=()=>{c.save();if(wk.under){c.beginPath();c.rect(-600,-2600,1200,2600+34);c.clip()}c.translate(mv.x,mv.y);if(mv.r)c.rotate(mv.r);return()=>c.restore()};
   const wpk=pop(t,hit+1.35,.5),hat=q>1.3?wp.hat:undefined;
   if(q>1.2)wp.back?.(c,K,wpk);
   let e=st1();if(!wk.hang)ground(c,20,14,mv.y<-40?120:210,.25);wk.back(c,sp,K);
   const seat=wk.seat,kS=tw(t,T.brace,T.brace+.36,'io'),jump=wk.jump?.(K)||0;
   const cx=lerp(wk.wx,seat.x,kS)-(kS>0?0:0),cy=lerp(14,seat.y+14,kS)-Math.sin(Math.PI*kS)*190-jump+(mv.seatY||0)*(kS>0?1:0),cs=lerp(1.02,seat.s,kS);
   let hold=null;
   const wp0=keys(t,[{v:pose('hips')},{t:m0,v:pose('work'),d:.2},{t:m1+.14,v:pose('cheer',{hl:[-176,-470],hr:[176,-470]}),d:.25},{t:m1+.62,v:pre==0?pose('hips',{hl:[-205,-400],el:16,sl:'open'}):pre==1?pose('hips'):pose('shrug',{hl:[-190,-290],hr:[70,-160]}),d:.25},{t:T.look+.2,v:pose('hips',{}),d:.25},{t:T.brace,v:pose('cheer',{hl:[-176,-430],hr:[176,-430]}),d:.18},{t:T.brace+.36,v:wk.hang?pose('stand',{hl:[-72,-520],hr:[92,-520],el:-10,er:10}):pose('hips'),d:.2},...(wk.hang?[]:[{t:hit+.5,v:winPose==0?pose('hips'):winPose==1?pose('stand',{hl:[-70,-160],hr:[200,-380],er:-20,sr:'open'}):pose('shrug',{hl:[-160,-290],hr:[160,-290]}),d:.25},{t:hit+1.3,v:wp.hold?pose('stand',{hl:[-66,-168],el:62,hr:[158,-420],er:-14}):pose('cheer',{hl:[-176,-470],hr:[176,-470]}),d:.25}])]);
   if(building){const n=st.find(s=>t<s+.12)??st[4],k=clamp(1-(n-t)/.36),sw=lerp(-1.6,.45,E.in(k));wp0.hr=[134+Math.cos(sw)*52,-205+Math.sin(sw)*70];wp0.hl=[96,-130];wp0.holdRotR=sw+1.75;wp0.lean=.1+.1*k;hold=TOOLS[wk.tool]}
   if(q>1.3&&wp.hold)hold=wp.hold;if(q>1.55){if(!wk.jump)wp0.y-=Math.abs(Math.sin(t*6.6))*20}
   const wf=blink(keys(t,[{v:face('angry',{px:0,mouth:'flat'})},{t:m0+.15,v:face('effort')},{t:m1+.14,v:face('joy'),d:.12},{t:m1+.62,v:face('smug',{px:-.8})},{t:T.look+.15,v:face('worry',{px:-.7,py:-.4,sweat:0})},{t:T.brace+.3,v:face('focus',{px:-.4,py:-.2})},{t:hit-.05,v:face('shock',{sweat:0}),d:.1},{t:hit+.42,v:face('smug',{px:-.7})},{t:hit+1.3,v:face('joy')}]),t,1);
   const ch=hat?{...R,outfit:{...R.outfit,hat}}:R;
   const who=()=>{c.save();if(inSeat&&wk.clip)wk.clip(c);if(!inSeat&&t<T.brace)ground(c,cx,16,110);drawChar(c,ch,wp0,wf,t,{x:cx,y:cy,s:cs,holdR:hold});c.restore()};
   if(inSeat){who();wk.front(c,sp,K)}else{wk.front(c,sp,K);who()}
   if(q>1.25)wp.front?.(c,K,wpk);
   for(let i=0;i<5;i++){const k=inv(t,st[i],st[i]+.26),y=[-40,-170,-300,-420,-520][i]*(-wk.bounceY>300?1:.55);if(k>0&&k<1)rays(c,30,y,k,90)}
   e();
   if(spec.crew){for(const[x,o,col]of[[-190,0,'#ffd84a'],[196,1.3,'#9be0ff']]){if(t<T.brace+.1)chick(c,x+(building?Math.sin(t*3+o)*24:0),30,t+o,.8,col,t>m1);else if(q>1.2)chick(c,x,30,t+o,.8,col,1)}}
  });
  // ----- LOSER -----
  const drawL=()=>{
   if(q>=0){th.behindLoser?.(ctx,K);if(!['carried','rolled','afloat'].includes(spec.losePay))ground(ctx,LX,GY+16,130);lp.draw(ctx,K,L,{x:LX,gy:GY+14,dl,s:1.02});
    if(q>T.r2+.6&&!['carried','afloat'].includes(spec.losePay)&&(sd&1)){const k=pop(t,hit+T.r2+.6);at(ctx,LX,[560,600,640][sd%3],0,k*.95,c=>{line(c,p=>{for(let i=0;i<7;i++){const y=((t*2.4+hash(i))%1)*190;p.moveTo(-90+i*30,40+y);p.lineTo(-96+i*30,66+y)}},'#9fdcff',7);cloud(c,0,0,.95,'#7d86a8','#5a6288')})}return}
   at(ctx,LX,GY,0,[dl,1],c=>{
    if(t<m0-.02){ground(c,0,16,120);drawChar(c,L,keys(t,[{v:pose('panic')},{t:.72,v:pose('shrug'),d:.22}]),blink(keys(t,[{v:face('shock',{px:.4,py:-.5})},{t:.72,v:face('smug',{px:.4}),d:.2,e:'io'}]),t),t,{x:0,y:14,s:1.02});return}
    const u=inv(t,m0,T.look),Lk={t,u,s:t-m0,K},lazyOn=t<T.look+.05,by=lz.baseY||0;ground(c,0,16,190);
    lz.back?.(c,Lk);
    const re=[pose('point',{hr:[180,-340],hl:[-60,-168],el:62}),pose('stand',{hl:[60,-250],hr:[92,-250],el:50,er:-46,hip:[0,-118],kl:30,kr:-30}),pose('run',{lean:.1})][lookVar];
    const ks=[{v:lz.beats[0].p},...lz.beats.slice(1).map(b=>({t:lerp(m0,T.look,b.u),v:b.p,d:b.d||.25})),{t:T.look,v:pose('stand',{hl:[-120,-300],hr:[120,-300],sl:'open',sr:'open'}),d:.18},{t:T.look+.5,v:re,d:.25},{t:hit-.55,v:pose('panic'),d:.14}];
    const kf=[{v:lz.beats[0].f},...lz.beats.slice(1).map(b=>({t:lerp(m0,T.look,b.u),v:b.f,d:.14})),{t:T.look,v:face('shock',{py:-.5,px:.5}),d:.1},{t:T.look+.5,v:lookVar==0?face('rage',{px:.9}):face('worry',{px:.8}),d:.15},{t:hit-.55,v:face('scream',{py:-.4}),d:.1}];
    let pp=keys(t,ks);if(lazyOn&&lz.pose)pp=lz.pose(Lk,pp);let jx=lz.jitter&&lazyOn?Math.sin(t*46)*3:0;if(t>T.look+.5&&lookVar==2&&t<hit-.55){const f=Math.sin(t*20);pp.fl=[-60+40*f,-20-20*f];pp.fr=[60+40*f,-20+20*f]}if(t>hit-.55)jx=Math.sin(t*60)*4;
    const ch=()=>drawChar(c,L,pp,blink(keys(t,kf),t),t,{x:jx,y:14+by*(1-tw(t,T.look,T.look+.2)),s:1.02,holdL:lazyOn&&lz.holdL?lz.holdL(Lk):null,holdR:lazyOn&&lz.holdR?lz.holdR(Lk):null});
    const a=E.back(inv(t,m0-.02,m0+.25));
    if(lazyOn){ch();lz.front?.(c,Lk)}else{lz.front?.(c,{...Lk,u:1});ch()}
    puff(c,0,-60,inv(t,m0-.04,m0+.42),{R:260,s:84,c:wd.air,n:11});
   })};
  if(spec.losePay=='carried'){drawL();drawW()}else{drawL();drawW()}
  th.mid?.(ctx,K);
  // hit dust
  puff(ctx,LX,GY-30,inv(q,-.02,.85),{R:330,s:100,c:th.dust,n:14,seed:4});burst(ctx,LX,GY-240,inv(q,0,.3),330,'#ffd23e');
  if(wk.mode!='escape'&&!(th.kind=='flood'||th.kind=='blow')){const bx=WX+dw*(wk.seat.x+(wk.mode=='block'?0:60)),by=GY+wk.bounceY;if(q>-.2&&q<0)at(ctx,lerp(540,bx,inv(q,-.2,0)),lerp(420,by,inv(q,-.2,0)),q*9,1,c=>th.piece(c,t));if(q>=0&&q<1){const k=q;at(ctx,bx+(wk.mode=='block'?-dw:dw*.2)*330*k,by-1500*k+(wk.mode=='block'?1500:300)*k*k,k*13,wk.mode=='block'?1:1-k*.6,c=>th.piece(c,t))}burst(ctx,bx,by,inv(q,0,.28),170,'#fff')}
  if(q>0)chunks(ctx,LX,GY-60,q,{n:12,v:760,seed:sd%50},(c,i)=>ink(c,p=>poly(p,[[-20,-14],[14,-22],[24,8],[-8,20]]),{fill:i%2?th.dust:mix(th.dust,'#8a6a5a',.4),lw:6,sh:0}));
  // danger shade / light on winner
  if(sm>0){ctx.fillStyle=`rgba(24,10,60,${.17*sm})`;ctx.fillRect(-200,-200,W+400,H+400)}
  const lg=tw(q,.9,1.8);if(lg>0&&q>0){ctx.save();ctx.globalAlpha=lg*.34;ctx.globalCompositeOperation='screen';for(let i=0;i<4;i++){const x=WX+(i-1.5)*120+Math.sin(t+i)*14;ctx.fillStyle=lin(ctx,0,380,0,1450,'rgba(255,240,170,.85)','rgba(255,220,120,0)');ctx.beginPath();ctx.moveTo(x-20,300);ctx.lineTo(x+20,300);ctx.lineTo(x+90,1450);ctx.lineTo(x-90,1450);ctx.fill()}ctx.restore()}
  wd.front(ctx,t,sm,V);th.front?.(ctx,K);
  if(q<0&&t>-2){const bang=(x,k,d)=>k>0&&at(ctx,x,Math.min(690,690),d*.12+Math.sin(t*16)*.05,k,c=>{ink(c,p=>poly(p,[[-20,-120],[20,-120],[11,-30],[-11,-30]]),{fill:'#ff3b3b',lw:11,sh:0});circ(c,0,0,16,{fill:'#ff3b3b',lw:10,sh:0})});
   const a=t<.62?1:0;if(a){bang(LX,1+.12*Math.sin(t*20),-1);bang(WX,1+.12*Math.sin(t*20+1),1)}else{const k=pop(t,T.look+.05,.25)*(1-tw(t,T.look+.55,T.look+.7));bang(LX+dl*-150,k*.9,-dl)}}
  ctx.restore();
  // countdown
  const left=clamp((hit-t)/(hit-1.2)),on=t<1.2?1:q<.12?1:0;
  if(timer=='fuse'&&q<.12&&t>.75){const kk=pop(t,.8,.3),x0=150,x1=lerp(x0+70,930,t<1.2?1:left),y=452;at(ctx,0,0,0,1,c=>{c.globalAlpha=clamp(kk);const f=p=>{p.moveTo(x0+30,y);for(let x=x0+30;x<=x1;x+=20)p.lineTo(x,y+Math.sin(x*.05)*6)};line(c,f,INK,22);line(c,f,'#e8bd84',11);c.setLineDash([12,14]);line(c,f,'#a5683a',5);c.setLineDash([]);const b=1+.1*Math.sin(t*(6+22*(1-left)));at(c,x0,y,0,b,c=>{circ(c,0,0,38,{fill:left<.3&&Math.sin(t*26)>0?'#ff3b3b':'#2c2f4a',lw:9,hi:[7,8]});box(c,22,-14,22,28,5,{fill:'#5a6680',lw:7,sh:0})});for(let i=0;i<7;i++){const a=i*TAU/7+t*9;line(c,p=>{p.moveTo(x1+Math.cos(a)*10,y+Math.sin(a)*10);p.lineTo(x1+Math.cos(a)*(28+10*hash(Math.floor(t*20)+i)),y+Math.sin(a)*(28+10*hash(Math.floor(t*20)+i)))},i%2?'#ffd23e':'#ff7a1f',8)}fillc(c,x1,y,11,11,'#fff');c.globalAlpha=1})}
  if(timer=='badge'&&t>.75&&q<.1){const n=Math.max(1,Math.ceil((hit-t)/(hit-1.2)*7-.001)),fr=((hit-t)/(hit-1.2)*7)%1,hot=n<=3;at(ctx,540,500,Math.sin(t*3)*.06,pop(t,.8,.3)*(1+.28*Math.max(0,fr-.75)*4*(hot?1:.6)),c=>{ink(c,p=>star(p,0,0,76,62,14),{fill:hot?'#ff3b3b':'#ffcf3a',lw:10,sh:[-8,-9]});c.font='84px "Luckiest Guy"';c.textAlign='center';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=16;c.strokeText(n,0,32);c.fillStyle='#fff';c.fillText(n,0,32)})}
  // labels
  const ll=env.labels[swap?1:0],wl=env.labels[swap?0:1],s1=fitSize(ctx,ll,400,150),s2=fitSize(ctx,wl,400,150),cap=Math.min(s1,s2)*1.35,sz=l=>Math.min(l===ll?s1:s2,cap)*(font=='Bangers'?1.08:1),f0=.08*kick(t<0?0:t,0,.3);
  label(ctx,ll,swap?806:278,372,sz(ll),{font,s:1+.12*kick(t,hit,.4)+f0,rot:-.035*dl+noise(t*18)*.03*(q>0&&q<1?1:0),fill:lin(ctx,0,-120,0,0,'#fff','#ffc4c4')});
  label(ctx,wl,swap?278:806,372,sz(wl),{font,s:1+.12*kick(t,hit+1.35,.5)+f0,rot:.03*dl,fill:lin(ctx,0,-120,0,0,'#fff','#ffe98a')});
  const fl=kick(t,hit,.3)*.75;if(fl>0){ctx.fillStyle=`rgba(255,255,255,${fl})`;ctx.fillRect(0,0,W,H)}
 };
 const K0={LX,WX,dl};
 const draw=(ctx,t,env)=>{t=clamp(t,0,D);
  if(t<D-tr){scene(ctx,t,env);if(t>wipe0){ctx.save();const kc=Math.min(1,inv(t,wipe0,D-tr)/.93);th.cover(ctx,kc,K0);zoomLines(ctx,t,inv(kc,.6,.95));ctx.restore()}}
  else{scene(ctx,t-D,env);const k=inv(t,D-tr,D)**1.35,R=k*1330;ctx.save();const p=new Path2D();p.rect(-50,-50,W+100,H+100);if(sd&2)ell(p,540,960,R+1,R+1);else star(p,540,960,R*1.5+1,R*1.12+1,9,k);ctx.clip(p,'evenodd');th.cover(ctx,1,K0);zoomLines(ctx,t,1);ctx.restore();if(R<1320)line(ctx,p=>sd&2?ell(p,540,960,R+1,R+1):star(p,540,960,R*1.5+1,R*1.12+1,9,k),INK,16)}};
 return{id:spec.id,theme:spec.theme,dur:D,swap,labels:sides(...spec.labels),altLabels:(spec.altLabels||[]).map(a=>sides(...a)),cast:{left:swap?cW:cL,right:swap?cL:cW},hooks:spec.hooks,captions:spec.captions,tags:spec.tags,musicMood:spec.musicMood||'intense phonk',sfx,drops:[0,hit],
  coverT:+(hit-.27).toFixed(2),coverText:spec.coverText.toUpperCase(),composed:true,ingredients:{world:spec.world,threat:spec.threat,work:spec.work,lazy:spec.lazy,winPay:spec.winPay,losePay:spec.losePay},T,draw}}
