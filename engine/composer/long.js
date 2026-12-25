// One continuous 34-38 s scene: one place, one danger, one story from first to last frame.
// see danger -> lazy vs work -> warning -> setback (or a long night) -> start again -> too late for one -> hit -> what the loser does next -> the next danger = first frame
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,poly,ell,P,ink,line,at,lin,label,fitSize,shake,ground,rng} from '../rt.js';
import {drawChar,pose,face,blink,SPECIES} from '../rig.js';
import {GY,hstr,burst,rays,puff,chunks,chick,circ,box,fillc,star,cloud} from './kit.js';
import {WORLDS} from './worlds.js';import {THREATS} from './threats.js';
import {WORKS,WIN_PAY,TOOLS} from './works.js';import {LAZY,LOSE_PAY} from './lazies.js';
import {VOCAB,workOk,loseOk} from './compose.js';
const pickC=(r,a)=>a[Math.floor(r()*a.length)%a.length];
const LOSERS=['sloth','raccoon','fox','frog','lion','bear','dog','pig','monkey','cat','panda'],WINNERS=['beaver','fox','dog','bear','frog','lion','rabbit','penguin','raccoon','wolf','tiger'];
const TOOLSFX={hammer:'hammer',wrench:'hammer',shovel:'dig',can:'water_pour',whisk:'pop',brush:'pop',pillow:'pop'};
const LZSFX={phone:'notification',selfie:'camera',megaphone:'horn',gold:'coins',game:'buzzer',snacks:'bite',hammock:'snore',coffee:'typing',smash:'punch',shopping:'cash',cardboard:'laugh',blame:'buzzer',binoculars:'growl',juggle:'slip',hide:'gasp',party:'pop'};
const seg=(t,ks)=>{let v=ks[0][1];for(let i=1;i<ks.length;i++){const[a,x]=ks[i],[b,y]=ks[i-1];if(t<b)break;v=t>=a?x:lerp(y,x,E.io(inv(t,b,a)))}return v};
export function composeLong(spec0){
 const sd=hstr('L'+spec0.id),r=rng(sd);for(let i=0;i<4;i++)r();
 const spec={...spec0};if(!workOk(spec.work,spec.threat))spec.work=pickC(r,VOCAB.threatWorks[spec.threat]);if(!loseOk(spec.losePay,spec.threat))spec.losePay=pickC(r,VOCAB.threatLosePays[spec.threat]);
 const swap=spec.swap??((sd>>>3)&1)===1,twist=['smash','sabotage','night'][Math.floor(r()*3)],end=r()<.68?'redeem':'again';
 const other=['snacks','selfie','game','party','hammock','phone','coffee','juggle'].filter(x=>x!==spec.lazy&&!(x=='party'&&spec.lazy=='party'));const l2=pickC(r,other),l3=pickC(r,other.filter(x=>x!==l2)),last=spec.lazy=='hide'||(spec.lazy!='cardboard'&&(sd>>>5)&1)?'cardboard':'hide';
 const j=(a,b)=>+(a+r()*b).toFixed(2);
 const m0=1.1,tr1=j(6.7,.5),Tc=j(11.3,.6),R0=twist=='night'?0:Tc+3,look=j(20.5,.5),brace=look+3.1,hit=+(brace+1.25).toFixed(2),calm=hit+4.3,turn=calm+2.7,D=+(end=='redeem'?turn+4:calm+5).toFixed(2);
 const b1=twist=='night'?[1.7,4.2,8.9,12.6,16.1]:[1.7,2.9,4.2,5.5,9.4].map((x,i)=>i==4?99:x),b2=twist=='night'?[]:[0,1.05,2.1,3.25,4.5].map(x=>+(R0+.35+x).toFixed(2)),polish=twist=='night'?[5.6,10.4,14.2,17.6,18.6,19.4]:[8.9,9.9];
 const done=twist=='night'?b1[4]:b2[4],hits=[...b1.filter(x=>x<90),...b2,...polish].sort((a,b)=>a-b),own=end=='redeem'?[turn+1.5,turn+2.05,turn+2.6]:[];
 const lazy=[[spec.lazy,m0,tr1],[l2,tr1+1.3,twist=='night'?Tc+3.2:Tc-(twist=='sabotage'?.75:0)],[l3,Tc+3.3,look],[last,look+1.35,hit-.55]];if(end=='again')lazy.push([spec.lazy,calm+1.7,D+1]);
 const cam=pickC(r,['push','sway','tilt']),font=r()<.28?'Bangers':'Luckiest Guy',v0=Math.floor(r()*3),winPose=Math.floor(r()*3),crew=spec.crew||r()<.3,r2=1.15+r()*.35;
 const th=THREATS[spec.threat],wk=WORKS[spec.work],lp=LOSE_PAY[spec.losePay],wp=WIN_PAY[spec.winPay],wd=WORLDS[spec.world];
 const LX=swap?812:268,WX=swap?268:812,dl=swap?-1:1,dw=swap?-1:1,timer=['clock','piano','safe'].includes(spec.threat)?'none':r()<.5?'fuse':'badge',tr=.36,wipe0=D-.95;
 const T={m0,s:b2.length?b2:b1,look,brace,hit,r2,D};
 const sides=(l,w)=>swap?[w,l]:[l,w];
 const fillCast=(a,pool)=>{a=(a||[]).filter(x=>SPECIES[x]);const p=pool.filter(x=>SPECIES[x]&&!a.includes(x)),o=[...a],k=Math.floor(r()*p.length);for(let i=0;o.length<4&&i<p.length;i++)o.push(p[(k+i*3)%p.length]);return[...new Set(o)]};
 const cL=fillCast(spec.cast?.loser,LOSERS),cW=fillCast(spec.cast?.winner,WINNERS);if(cW[0]===cL[0]&&cW.length>1)cW.push(cW.shift());
 /* ---- sound ---- */
 const pl=LX<540?-.4:.4,pw=-pl,wkS=TOOLSFX[wk.tool],lsS={launched:'whoosh',flattened:'punch',buried:'dig',frozen:'sparkle',carried:'whoosh',afloat:'splash',upside:'boing',gooed:'splash',rolled:'impact'}[spec.losePay],rumble=th.kind=='beast'?'growl':th.loopSfx=='engine'?'impact':th.loopSfx;
 const sfx=[{t:0,type:'boom'},{t:.03,type:rumble,gain:.8},{t:.1,type:'gasp',gain:.8},{t:.72,type:'whoosh'},{t:m0,type:'boing',gain:.6,pan:pl},...hits.map(t=>({t,type:wkS,pan:pw,gain:polish.includes(t)?.6:.9})),{t:done+.12,type:'ding',pan:pw},{t:done+.3,type:'sparkle',pan:pw,gain:.6},
  ...lazy.flatMap(([k,a,b],i)=>i<3||i>3?[{t:a+.6,type:LZSFX[k],gain:.6,pan:pl},...(b-a>3.6?[{t:a+2.6,type:LZSFX[k],gain:.5,pan:pl}]:[]),...(i<3&&b-a>4?[{t:a+3.9,type:'laugh',gain:.5,pan:pl}]:[])]:[{t:a,type:'gasp',gain:.6,pan:pl}]),
  {t:tr1-.5,type:'riser',gain:.5},{t:tr1,type:'boom',gain:.9},{t:tr1+.05,type:rumble,gain:.8},{t:tr1+.7,type:'laugh',gain:.6,pan:pl},
  ...(twist=='night'?[{t:Tc-1,type:'wind',gain:.4},{t:Tc+.3,type:'snore',gain:.6,pan:pl},{t:Tc+2,type:'snore',gain:.6,pan:pl},{t:Tc+4.2,type:'sparkle',gain:.5}]:[{t:Tc-.55,type:'whoosh'},{t:Tc,type:'explosion',pan:pw,gain:.9},{t:Tc+.06,type:'impact',pan:pw},{t:Tc+.4,type:'laugh',pan:pl,gain:.9},{t:Tc+1.15,type:'fail_trombone',pan:pw,gain:.7},{t:Tc+2.45,type:'heartbeat'},{t:Tc+2.8,type:'heartbeat'},{t:Tc+2.9,type:'riser',gain:.5}]),
  {t:look-.9,type:'riser',gain:.7},{t:look,type:'boom'},{t:look+.05,type:rumble,gain:.9},{t:look+.1,type:'gasp',pan:pl},{t:look+.6,type:'scream',pan:pl,gain:.6},{t:look+1.6,type:'heartbeat'},{t:look+2.1,type:'heartbeat'},{t:look+2.5,type:'heartbeat'},{t:brace-.2,type:'riser',gain:.9},{t:brace+.05,type:'whoosh',pan:pw,gain:.7},{t:hit-.45,type:'scream',pan:pl,gain:.9},{t:hit-.3,type:'whoosh'},
  ...th.hitSfx.map((x,i)=>({t:hit+i*.05,type:x})),{t:hit+.12,type:lsS,pan:pl},{t:hit+.5,type:'sparkle',pan:pw,gain:.7},{t:hit+r2,type:['launched','flattened','upside'].includes(spec.losePay)?'impact':'boing',pan:pl},{t:hit+r2+.1,type:'fail_trombone',pan:pl,gain:.7},{t:hit+1.45,type:'crowd_cheer',pan:pw,gain:.6},{t:hit+r2+.9,type:'scream',pan:pl,gain:.6},{t:calm,type:'pop',pan:pl},
  ...(end=='redeem'?[{t:calm+.35,type:'boing',pan:pw,gain:.6},{t:calm+.8,type:'step',gain:.6},{t:calm+1.1,type:'step',gain:.6},{t:calm+1.4,type:'step',gain:.6},{t:turn-.8,type:'riser',gain:.6},{t:turn,type:'magic'},{t:turn+.04,type:'impact'},{t:turn+.3,type:'crowd_cheer',gain:.7},...own.map(t=>({t,type:wkS,pan:pl}))]:[{t:calm+1,type:'slip',pan:pl},{t:calm+1.9,type:'buzzer',gain:.5},{t:calm+2.6,type:'laugh',pan:pl,gain:.7}]),{t:wipe0-.7,type:rumble,gain:.8},{t:wipe0-.15,type:'riser',gain:.6},{t:wipe0+.25,type:th.hitSfx[0],gain:.9}].map(x=>({...x,t:+clamp(x.t,0,D-.05).toFixed(2)})).sort((a,b)=>a.t-b.t);
 /* ---- picture ---- */
 const threatP=t=>seg(t,[[0,.72],[.45,.72],[1.2,.05],[tr1-.25,.14],[tr1+.12,.34],[Tc-.3,.36],[Tc+.1,twist=='night'?.38:.46],[Tc+3,.4],[look-.35,.56],[look+.15,.7],[hit-.22,1]]);
 const mood=t=>t<1.25?lerp(.85,0,tw(t,.45,1.15)):t<hit?seg(t,[[1.2,0],[tr1-.2,.08],[tr1+.2,.5],[tr1+1.6,.12],[Tc-.2,.2],[Tc+.2,twist=='night'?.2:.55],[Tc+3.4,.15],[look-.6,.45],[look+.3,.8],[hit-.3,.95]]):lerp(.95,.04,tw(t,hit+.7,hit+2));
 const nightK=t=>twist=='night'?tw(t,Tc-1.3,Tc-.3)*(1-tw(t,Tc+3.6,Tc+4.7)):0;
 const stages=t=>[0,1,2,3,4].map(i=>twist=='night'?inv(t,b1[i]-.1,b1[i]+.16):t<Tc?inv(t,b1[i]-.1,b1[i]+.16):inv(t,b2[i]-.1,b2[i]+.16));
 const scene=(ctx,t,env)=>{
  const V=(v0+(env.seed||1))%3,L=swap?env.cast.right:env.cast.left,R=swap?env.cast.left:env.cast.right,q=t-hit,sm=mood(t),nt=nightK(t),post=t>calm;
  const K={t,T,q,hit,p:threatP(t),strike:inv(t,hit-.24,hit),LX,WX,dl,dw,D,V,r2,th,s:sm,b:tw(t,brace+.12,brace+.4)};
  ctx.save();
  shake(ctx,t,(t<.6?14*(1-tw(t,.2,.7)):0)+22*kick(t,tr1,.7)+(twist=='night'?0:20*kick(t,Tc,.6))+16*kick(t,look,.6)+30*kick(t,hit,.8)+hits.reduce((a,s)=>a+5*kick(t,s,.18),0)+own.reduce((a,s)=>a+5*kick(t,s,.18),0)+(['launched','flattened'].includes(spec.losePay)?12*kick(t,hit+r2,.3):0)+(th.kind=='beast'&&q<0&&t>1.2?8*K.p*Math.abs(Math.cos(t*4.6))**6:0)+(K.p>.8&&q<0?5:0)+(t>wipe0-.75?10*inv(t,wipe0-.75,wipe0):0));
  let z=1.035,fx=540,rz=0;const B=(a,b,za,f)=>{const k=tw(t,a,a+.3)*(1-tw(t,b-.3,b));z+=za*k;fx=lerp(fx,f,k*.8)};
  if(cam=='push')z+=.03*tw(t,1.2,hit,'lin')*(q<0?1:0);if(cam=='sway')ctx.translate(Math.sin(t*.52)*13,0);if(cam=='tilt')rz=Math.sin(t*TAU/D*2)*.012;
  B(1.7,3.1,.13,LX);B(3.7,5,.14,WX);B(tr1,tr1+1.15,.1,LX);B(tr1+2.2,tr1+3.5,.15,LX);
  if(twist=='night'){B(Tc,Tc+1.6,.18,WX);B(Tc+1.7,Tc+3.1,.16,LX)}else{B(Tc+.15,Tc+1.05,.2,LX);B(Tc+1.05,Tc+2.95,.27,WX)}
  B(Tc+4.3,Tc+5.7,.14,LX);B(Tc+5.9,Tc+7.3,.13,WX);B(look+.05,look+1.1,.1,LX);B(look+1.5,brace-.1,.16,LX);B(hit+r2-.05,hit+r2+1.15,.1,LX);B(hit+r2+1.25,calm-.2,.1,WX);
  if(end=='redeem'){B(calm+1.2,turn+.9,.13,540);B(turn+1.3,turn+2.7,.13,LX)}else B(calm+1.1,wipe0-.8,.14,LX);z+=.05*kick(t,hit,.8);
  ctx.translate(fx,990);ctx.scale(z,z);if(rz)ctx.rotate(rz);ctx.translate(-fx,-990);
  wd.sky(ctx,t,Math.max(sm,nt*.92),V);
  if(nt>0){const k=inv(t,Tc-1,Tc+4.4);ctx.globalAlpha=nt;for(let i=0;i<22;i++){const tk=.5+.5*Math.sin(t*3+i);fillc(ctx,hash(i)*W,470+hash(i*3)*430,3+4*tk,3+4*tk,'#fff6c8')}at(ctx,lerp(120,960,k),640-Math.sin(Math.PI*k)*110,0,1,c=>{circ(c,0,0,62,{fill:'#fff3c0',lw:9,sh:[-16,-10]});fillc(c,-16,-14,11,11,'#e6d596');fillc(c,18,14,8,8,'#e6d596')});ctx.globalAlpha=1}
  th.far?.(ctx,K);wd.ground(ctx,t,Math.max(sm,nt*.8),V);th.back?.(ctx,K);
  if(q>.7&&wk.mode=='feed'&&th.kind=='beast')for(let i=0;i<5;i++){const k=(t*.6+i/5)%1;at(ctx,540+Math.sin(t*3+i*2)*90,640-k*170,0,Math.min(1,(1-k)*3)*.9,c=>ink(c,p=>{p.moveTo(0,30);p.bezierCurveTo(-60,-14,-30,-54,0,-20);p.bezierCurveTo(30,-54,60,-14,0,30);p.closePath()},{fill:'#ff4a7a',lw:7}))}
  /* ---- the one who works ---- */
  const land=1-tw(t,calm-.75,calm-.05),mv0=wk.move?.(K)||{x:0,y:0,r:0},mv=q>0?{...mv0,x:(mv0.x||0)*land,y:(mv0.y||0)*land,r:(mv0.r||0)*land}:mv0,sp=stages(t);
  const out=end=='redeem'?tw(t,calm+.1,calm+.55):0,walk=end=='redeem'?tw(t,calm+.6,calm+1.6,'io'):0,inSeat=t>brace+.26&&out<.5,given=end=='redeem'&&t>turn;
  const drawW=()=>at(ctx,WX,GY,0,[dw,1],c=>{
   if(t<m0-.02){ground(c,0,16,120);drawChar(c,R,keys(t,[{v:pose('panic')},{t:.66,v:pose('hips'),d:.22}]),blink(keys(t,[{v:face('shock',{px:-.4,py:-.5})},{t:.66,v:face('angry',{px:0,mouth:'flat'}),d:.15}]),t,1),t,{x:0,y:14,s:1.02});return}
   const wpk=pop(t,hit+1.35,.5),hat=q>1.3?wp.hat:undefined,seat=wk.seat,kS=tw(t,brace,brace+.36)*(1-out),jump=(wk.jump?.(K)||0)*land;
   c.save();if(wk.under){c.beginPath();c.rect(-700,-2600,1400,2634);c.clip()}
   if(q>1.2)wp.back?.(c,K,wpk);
   c.save();c.translate(mv.x,mv.y);if(mv.r)c.rotate(mv.r);if(sp[0]>0&&!wk.hang)ground(c,20,14,mv.y<-40?120:210,.25);wk.back(c,sp,K);c.restore();
   const cx=lerp(lerp(wk.wx,seat.x,kS),-196,walk)+(1-out)*mv.x,cy=lerp(14,seat.y+14,kS)-Math.sin(Math.PI*tw(t,brace,brace+.36))*190*(t<brace+.4?1:0)-Math.sin(Math.PI*out)*150-jump*(1-out)+((mv.seatY||0)+mv.y)*(kS>0?1:0),cs=lerp(1.02,seat.s,kS);
   const next=hits.find(s=>t<s+.12),working=next!==undefined&&(next-t<.95||hits.some(s=>t>=s&&t<s+.35))&&!(twist!='night'&&t>Tc-.1&&t<R0+.05)&&!(t>tr1-.02&&t<tr1+.75);
   const down=twist!='night';
   const wpz=keys(t,[{v:pose('work')},{t:tr1,v:pose('panic'),d:.12},{t:tr1+.75,v:pose('work'),d:.2},...(down?[{t:Tc,v:pose('panic'),d:.1},{t:Tc+.95,v:pose('sit',{hl:[-52,-168],hr:[52,-168]}),d:.3},{t:Tc+2.35,v:pose('hips'),d:.25}]:[]),{t:R0+.05||Tc,v:pose('work'),d:.2},{t:done+.15,v:pose('cheer',{hl:[-176,-470],hr:[176,-470]}),d:.25},{t:done+.95,v:pose('hips'),d:.25},{t:look+.15,v:pose('panic'),d:.15},{t:look+.7,v:pose('stand',{hl:[-190,-330],er:-20,sl:'open'}),d:.25},{t:brace,v:pose('cheer',{hl:[-176,-430],hr:[176,-430]}),d:.18},{t:brace+.36,v:wk.hang?pose('stand',{hl:[-72,-520],hr:[92,-520],el:-10,er:10}):pose('hips'),d:.2},...(wk.hang?[]:[{t:hit+.5,v:winPose==0?pose('hips'):winPose==1?pose('stand',{hl:[-70,-160],hr:[200,-380],er:-20,sr:'open'}):pose('shrug',{hl:[-160,-290],hr:[160,-290]}),d:.25},{t:hit+1.3,v:wp.hold?pose('stand',{hl:[-66,-168],el:62,hr:[158,-420],er:-14}):pose('cheer',{hl:[-176,-470],hr:[176,-470]}),d:.25}]),
     ...(end=='redeem'?[{t:calm,v:pose('hips'),d:.2},{t:calm+1.5,v:pose('stand',{hl:[-150,-262],el:14}),d:.25},{t:turn+.05,v:pose('hips'),d:.25},{t:turn+.45,v:pose('cheer',{hl:[-150,-440],hr:[150,-440]}),d:.25}]:[{t:calm+.2,v:pose('hips'),d:.25},{t:calm+2.1,v:pose('shrug',{hl:[-150,-290],hr:[150,-290]}),d:.25},{t:calm+3.1,v:pose('hips'),d:.25}])]);
   let hold=null,holdL=null;
   if(working){const n=next??hits.at(-1),k=clamp(1-(n-t)/.36),sw=lerp(-1.6,.45,E.in(k));wpz.hr=[134+Math.cos(sw)*52,-205+Math.sin(sw)*70];wpz.hl=[96,-130];wpz.holdRotR=sw+1.75;wpz.lean=.1+.1*k;hold=TOOLS[wk.tool]}
   else if(t<done&&!(down&&t>Tc-.05&&t<R0)&&!(t>tr1&&t<tr1+.75)){hold=TOOLS[wk.tool];wpz.hr=[118,-210+Math.sin(t*5)*6];wpz.holdRotR=.5}
   if(q>1.3&&wp.hold&&t<calm)hold=wp.hold;
   if(end=='redeem'&&t>calm+.5&&!given){holdL=TOOLS[wk.tool];wpz.holdRotL=-.25;if(walk>0&&walk<1){const f=Math.sin(t*15);wpz.fl=[-48+34*f,-16-16*f];wpz.fr=[48+34*f,-16+16*f];wpz.y=-Math.abs(f)*12}}
   if(q>1.55&&t<calm&&!wk.jump||given&&t>turn+.45)wpz.y=(wpz.y||0)-Math.abs(Math.sin(t*6.6))*20;
   if(down&&t>Tc+.95&&t<Tc+2.35)wpz.y=0;
   const wf=blink(keys(t,[{v:face('effort')},{t:tr1,v:face('shock',{px:-.4,py:-.4}),d:.08},{t:tr1+.75,v:face('effort'),d:.15},...(down?[{t:Tc,v:face('shock'),d:.06},{t:Tc+.95,v:face('cry'),d:.2},{t:Tc+2.3,v:face('angry',{px:0,mouth:'flat'}),d:.15},{t:R0+.1,v:face('effort'),d:.15}]:[{t:Tc,v:face('focus'),d:.2},{t:Tc+1.4,v:face('effort'),d:.2}]),{t:done+.15,v:face('joy'),d:.12},{t:done+.95,v:face('smug',{px:-.7})},{t:look+.1,v:face('worry',{px:-.7,py:-.4,sweat:0})},{t:brace+.3,v:face('focus',{px:-.4,py:-.2})},{t:hit-.05,v:face('shock',{sweat:0}),d:.1},{t:hit+.42,v:face('smug',{px:-.7})},{t:hit+1.3,v:face('joy')},
     ...(end=='redeem'?[{t:calm,v:face('worry',{px:-.8,sweat:0})},{t:calm+1.4,v:face('happy',{px:-.8})},{t:turn+.4,v:face('joy')},{t:wipe0-.6,v:face('smug',{px:0})}]:[{t:calm,v:face('happy',{px:-.7})},{t:calm+1.9,v:face('shock',{px:-.7,sweat:0}),d:.1},{t:calm+2.5,v:face('smug',{px:-.8,eye:.35})}])]),t,1);
   const ch=hat?{...R,outfit:{...R.outfit,hat}}:R;
   const who=()=>{c.save();if(inSeat&&wk.clip){c.translate(mv.x,mv.y);if(mv.r)c.rotate(mv.r);wk.clip(c);if(mv.r)c.rotate(-mv.r);c.translate(-mv.x,-mv.y)}if(!inSeat&&t<brace||out>.9)ground(c,cx,16,110);drawChar(c,ch,wpz,wf,t,{x:cx,y:cy,s:cs,holdR:hold,holdL});c.restore()};
   const fr=()=>{c.save();c.translate(mv.x,mv.y);if(mv.r)c.rotate(mv.r);wk.front(c,sp,K);c.restore()};
   if(inSeat){who();fr()}else{fr();who()}
   if(q>1.25)wp.front?.(c,K,wpk*(t>calm+.3?1-tw(t,calm+.3,calm+1):1));
   for(const list of[b1,b2])for(let i=0;i<list.length;i++){const k=inv(t,list[i],list[i]+.26),y=[-40,-170,-300,-420,-520][i]*(-wk.bounceY>300?1:.55);if(k>0&&k<1)rays(c,30,y,k,90)}
   if(down&&t>Tc){puff(c,20,-120,inv(t,Tc,Tc+.8),{R:300,s:96,c:th.dust,n:13,seed:7});burst(c,20,-220,inv(t,Tc,Tc+.3),230,'#ffd23e');chunks(c,20,-160,t-Tc,{n:14,v:720,seed:sd%40},(c,i)=>i%2?box(c,-34,-10,68,20,5,{fill:'#c98645',lw:7}):ink(c,p=>poly(p,[[-20,-14],[14,-22],[24,8],[-8,20]]),{fill:'#c9d4e2',lw:6,sh:0}));if(t<b2[1]+.1)for(let i=0;i<5;i++)at(c,-120+i*66,8-hash(i)*22,(hash(i*3)-.5)*1.6,pop(t,Tc+.25+i*.04,.3)*(1-tw(t,b2[0],b2[1])),c=>box(c,-46,-12,92,24,6,{fill:i%2?'#c98645':'#93a1b5',lw:8}))}
   c.restore();
   if(crew&&t>R0+.1&&t<brace+.1)for(const[x,o,col]of[[-190,0,'#ffd84a'],[196,1.3,'#9be0ff']])chick(c,x+(t<done?Math.sin(t*3+o)*24:0),30,t+o,.8,col,t>done);else if(crew&&q>1.2)for(const[x,o,col]of[[-190,0,'#ffd84a'],[196,1.3,'#9be0ff']])chick(c,x,30,t+o,.8,col,1);
   if(nt>0){c.save();c.globalCompositeOperation='screen';c.globalAlpha=nt*.6;const g=c.createRadialGradient(-60,-300,20,-60,-300,430);g.addColorStop(0,'rgba(255,214,120,.9)');g.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=g;c.fillRect(-520,-760,940,900);c.restore();at(c,-215,-40,0,1,c=>{box(c,-24,-52,48,64,10,{fill:'#ffe28a',lw:8});box(c,-30,-64,60,16,6,{fill:'#5a6680',lw:7,sh:0});box(c,-30,8,60,14,6,{fill:'#5a6680',lw:7,sh:0})})}
  });
  /* ---- the one who does not ---- */
  const idle=(c,ps,fs,o={})=>{ground(c,0,16,130);drawChar(c,L,ps,blink(fs,t),t,{x:0,y:14,s:1.02,...o})};
  const drawL=()=>{
   if(q>=0&&!post){th.behindLoser?.(ctx,K);if(!['carried','rolled','afloat'].includes(spec.losePay))ground(ctx,LX,GY+16,130);lp.draw(ctx,K,L,{x:LX,gy:GY+14,dl,s:1.02});return}
   at(ctx,LX,GY,0,[dl,1],c=>{
    if(t<m0-.02)return idle(c,keys(t,[{v:pose('panic')},{t:.72,v:pose('shrug'),d:.22}]),keys(t,[{v:face('shock',{px:.4,py:-.5})},{t:.72,v:face('smug',{px:.4}),d:.2,e:'io'}]));
    const S=lazy.find(([,a,b])=>t>=a-.02&&t<b);
    if(S){const[k,a,b]=S,z=LAZY[k],u=inv(t,a,b),KK={...K,T:{...T,m0:a}},Lk={t,u,s:t-a,K:KK};ground(c,0,16,190);
     // beats loop in long stretches, so he keeps moving
     const len=Math.min(b-a,3.2),n=Math.max(1,Math.round((b-a)/len)),cyc=(b-a)/n,ks=[],kf=[];for(let i=0;i<n;i++)z.beats.forEach((q,m)=>{const at0=a+i*cyc+q.u*cyc;ks.push({t:i||m?at0:undefined,v:q.p,d:q.d||.25});kf.push({t:i||m?at0:undefined,v:q.f,d:.14})});
     z.back?.(c,Lk);let pp=keys(t,ks);if(z.pose)pp=z.pose(Lk,pp);const jx=z.jitter?Math.sin(t*46)*3:0,asleep=nt>.5&&k!='coffee'&&k!='party';
     drawChar(c,L,pp,asleep?face('sleepy'):blink(keys(t,kf),t),t,{x:jx,y:14+(z.baseY||0),s:1.02,holdL:z.holdL?.(Lk)||null,holdR:z.holdR?.(Lk)||null});z.front?.(c,Lk);puff(c,0,-60,inv(t,a-.04,a+.42),{R:260,s:84,c:wd.air,n:11});return}
    if(t<tr1+1.35)return idle(c,keys(t,[{v:pose('panic')},{t:tr1+.55,v:pose('shrug'),d:.2}]),keys(t,[{v:face('shock',{py:-.5,px:.5})},{t:tr1+.55,v:face('joy'),d:.12}]));
    if(t<Tc+3.4){if(twist=='sabotage'&&t<Tc-.02){const k=inv(t,Tc-.75,Tc-.4);return idle(c,keys(t,[{v:pose('stand',{hr:[-90,-420],er:-30,lean:-.18})},{t:Tc-.52,v:pose('point',{hr:[200,-300],lean:.25}),d:.12}]),face('sneaky',{px:.9}),{holdR:t<Tc-.5?c=>circ(c,6,-20,30,{fill:'#e5484e',lw:8}):null})}
     const bob=Math.abs(Math.sin(t*9))*16;return idle(c,{...keys(t,[{v:pose('point',{hr:[180,-340],hl:[-60,-168],el:62})},{t:Tc+1.2,v:pose('stand',{hl:[-20,-220],hr:[40,-220],lean:.2}),d:.25},{t:Tc+2.4,v:pose('shrug'),d:.25}]),y:-bob},keys(t,[{v:face('joy')},{t:Tc+2.4,v:face('smug',{px:.8}),d:.15}]))}
    if(q<0){const run=t>look+.5,f=Math.sin(t*20),x=run?Math.sin((t-look-.5)*5.2)*92:0,pp=keys(t,[{v:pose('stand',{hl:[-120,-300],hr:[120,-300],sl:'open',sr:'open'})},{t:look+.5,v:pose('panic'),d:.15}]);if(run&&t<hit-.55){pp.fl=[-50+40*f,-20-20*f];pp.fr=[50+40*f,-20+20*f];pp.y=-Math.abs(f)*14}return idle(c,pp,keys(t,[{v:face('shock',{py:-.5,px:.5})},{t:look+.5,v:face('worry',{px:.8}),d:.12},{t:hit-.55,v:face('scream',{py:-.4}),d:.08}]),{x:t>hit-.55?Math.sin(t*60)*4:x})}
    /* after the hit: he is back on the ground and has to choose */
    const drop=(1-E.bounce(inv(t,calm,calm+.5)))*-420;
    if(end=='again')return at(c,0,drop,0,1,c=>idle(c,keys(t,[{v:pose('sit')},{t:calm+1.05,v:pose('shrug'),d:.25}]),keys(t,[{v:face('cry')},{t:calm+1.05,v:face('smug',{px:.5}),d:.2}])));
    if(t>turn+1){const s=own.map(a=>inv(t,a-.1,a+.16));c.save();c.translate(-6,0);c.scale(-1,1);wk.back(c,[s[0],s[1],s[2]*.999,0,0],{...K,t:0,q:-9,b:0});wk.front(c,[s[0],s[1],s[2],0,0],{...K,t:0,q:-9,b:0});c.restore();own.forEach((a,i)=>rays(c,-20,[-60,-200,-330][i],inv(t,a,a+.26),90))}
    const n=own.find(s=>t<s+.12),pp=keys(t,[{v:pose('sit')},{t:calm+1.7,v:pose('stand',{hr:[140,-262],er:-14,sr:'open'}),d:.3},{t:turn,v:pose('stand',{hr:[96,-450],er:18}),d:.2},{t:turn+1.15,v:pose('work'),d:.2},{t:own[2]+.3,v:pose('hips'),d:.2}]);let x=lerp(0,96,tw(t,turn+1,turn+1.3));
    if(t>turn+1.15&&n!==undefined){const k=clamp(1-(n-t)/.34),sw=lerp(-1.6,.45,E.in(k));pp.hr=[-(110+Math.cos(sw)*52),-205+Math.sin(sw)*70];pp.hl=[-96,-130];pp.er=30;pp.el=-30;pp.holdRotR=-(sw+1.75);pp.lean=-.12}
    if(t>turn+.3&&t<turn+1.05)pp.y=(pp.y||0)-Math.abs(Math.sin(t*9))*26;
    at(c,0,drop,0,1,c=>idle(c,pp,keys(t,[{v:face('cry')},{t:calm+1.55,v:face('worry',{sweat:0,tears:0,px:.8,by:-20}),d:.2},{t:turn,v:face('happy',{px:.4}),d:.12},{t:turn+.3,v:face('joy')},{t:turn+1.15,v:face('effort'),d:.15},{t:own[2]+.3,v:face('angry',{px:.4,mouth:'smug'}),d:.15}]),{x,holdR:t>turn?TOOLS[wk.tool]:null}))})};
  drawL();drawW();th.mid?.(ctx,K);
  if(post)puff(ctx,LX,GY-40,inv(t,calm-.02,calm+.7),{R:300,s:92,c:th.dust,n:13,seed:4});
  puff(ctx,LX,GY-30,inv(q,-.02,.85),{R:330,s:100,c:th.dust,n:14,seed:4});burst(ctx,LX,GY-240,inv(q,0,.3),330,'#ffd23e');
  // what breaks the first build
  if(twist!='night'&&t>Tc-.55&&t<Tc){const k=inv(t,Tc-.5,Tc),x0=twist=='smash'?540:LX+dl*150,y0=twist=='smash'?430:GY-330;if(k>0)at(ctx,lerp(x0,WX,k),lerp(y0,GY-250,k)-Math.sin(Math.PI*k)*(twist=='smash'?60:330),t*13,1.25,c=>twist=='smash'?th.piece(c,t):circ(c,0,0,34,{fill:'#e5484e',lw:9}))}
  if(wk.mode!='escape'&&!(th.kind=='flood'||th.kind=='blow')){const bx=WX+dw*(wk.seat.x+(wk.mode=='block'?0:60)),by=GY+wk.bounceY;if(q>-.2&&q<0)at(ctx,lerp(540,bx,inv(q,-.2,0)),lerp(420,by,inv(q,-.2,0)),q*9,1,c=>th.piece(c,t));if(q>=0&&q<1){const k=q;at(ctx,bx+(wk.mode=='block'?-dw:dw*.2)*330*k,by-1500*k+(wk.mode=='block'?1500:300)*k*k,k*13,wk.mode=='block'?1:1-k*.6,c=>th.piece(c,t))}burst(ctx,bx,by,inv(q,0,.28),170,'#fff')}
  if(q>0)chunks(ctx,LX,GY-60,q,{n:12,v:760,seed:sd%50},(c,i)=>ink(c,p=>poly(p,[[-20,-14],[14,-22],[24,8],[-8,20]]),{fill:i%2?th.dust:mix(th.dust,'#8a6a5a',.4),lw:6,sh:0}));
  if(end=='redeem'&&t>turn&&t<turn+1.6)for(let i=0;i<34;i++){const a=t-turn,x=LX+(hash(i)-.5)*560+Math.sin(a*3+i)*24,y=GY-420-a*(900+500*hash(i*3))+a*a*1300;at(ctx,x,y,a*6+i,1,c=>{c.fillStyle=['#ff5a7a','#ffd23e','#3aa0ff','#4cc35a','#fff'][i%5];c.fillRect(-12,-8,24,16);c.strokeStyle=INK;c.lineWidth=3.5;c.strokeRect(-12,-8,24,16)})}
  const shade=Math.max(.17*sm,.3*nt);if(shade>0){ctx.fillStyle=`rgba(24,10,60,${shade})`;ctx.fillRect(-300,-300,W+600,H+600)}
  const lg=tw(q,.9,1.8);if(lg>0&&q>0){const gx=lerp(WX,end=='redeem'?540:WX,tw(t,turn,turn+.8));ctx.save();ctx.globalAlpha=lg*.34;ctx.globalCompositeOperation='screen';for(let i=0;i<4;i++){const x=gx+(i-1.5)*120+Math.sin(t+i)*14;ctx.fillStyle=lin(ctx,0,380,0,1450,'rgba(255,240,170,.85)','rgba(255,220,120,0)');ctx.beginPath();ctx.moveTo(x-20,300);ctx.lineTo(x+20,300);ctx.lineTo(x+90,1450);ctx.lineTo(x-90,1450);ctx.fill()}ctx.restore()}
  wd.front(ctx,t,Math.max(sm,nt*.8),V);th.front?.(ctx,K);
  const bang=(x,k,d)=>k>0&&at(ctx,x,690,d*.12+Math.sin(t*16)*.05,k,c=>{ink(c,p=>poly(p,[[-20,-120],[20,-120],[11,-30],[-11,-30]]),{fill:'#ff3b3b',lw:11,sh:0});circ(c,0,0,16,{fill:'#ff3b3b',lw:10,sh:0})});
  if(t<.62&&t>-2){bang(LX,1+.12*Math.sin(t*20),-1);bang(WX,1+.12*Math.sin(t*20+1),1)}for(const a of[tr1,look]){const k=pop(t,a+.03,.25)*(1-tw(t,a+.6,a+.75));bang(LX+dl*-150,k*.9,-dl);bang(WX+dl*150,k*.9,dl)}if(t>wipe0-.7){const k=pop(t,wipe0-.68,.25);bang(LX+dl*-150,k*.9,-dl);bang(WX+dl*150,k*.9,dl)}
  ctx.restore();
  /* ---- time left ---- */
  const left=clamp((hit-t)/(hit-1.2));
  if(timer=='fuse'&&q<.12&&t>.75){const kk=pop(t,.8,.3),x0=150,x1=lerp(x0+70,930,t<1.2?1:left),y=452;at(ctx,0,0,0,1,c=>{c.globalAlpha=clamp(kk);const f=p=>{p.moveTo(x0+30,y);for(let x=x0+30;x<=x1;x+=20)p.lineTo(x,y+Math.sin(x*.05)*6)};line(c,f,INK,22);line(c,f,'#e8bd84',11);c.setLineDash([12,14]);line(c,f,'#a5683a',5);c.setLineDash([]);const b=1+.1*Math.sin(t*(6+22*(1-left)));at(c,x0,y,0,b,c=>{circ(c,0,0,38,{fill:left<.3&&Math.sin(t*26)>0?'#ff3b3b':'#2c2f4a',lw:9,hi:[7,8]});box(c,22,-14,22,28,5,{fill:'#5a6680',lw:7,sh:0})});for(let i=0;i<7;i++){const a=i*TAU/7+t*9;line(c,p=>{p.moveTo(x1+Math.cos(a)*10,y+Math.sin(a)*10);p.lineTo(x1+Math.cos(a)*(28+10*hash(Math.floor(t*20)+i)),y+Math.sin(a)*(28+10*hash(Math.floor(t*20)+i)))},i%2?'#ffd23e':'#ff7a1f',8)}fillc(c,x1,y,11,11,'#fff');c.globalAlpha=1})}
  if(timer=='badge'&&t>.75&&q<.1){const n=Math.max(1,Math.ceil(hit-t)),fr=1-(((hit-t)%1)+1)%1,hot=n<=5;at(ctx,540,500,Math.sin(t*3)*.06,pop(t,.8,.3)*(1+(hot?.28:.1)*Math.max(0,1-fr*4)),c=>{ink(c,p=>star(p,0,0,76,62,14),{fill:hot?'#ff3b3b':'#ffcf3a',lw:10,sh:[-8,-9]});c.font=`${n>9?70:84}px "Luckiest Guy"`;c.textAlign='center';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=16;c.strokeText(n,0,n>9?27:32);c.fillStyle='#fff';c.fillText(n,0,n>9?27:32)})}
  /* ---- titles: when he changes, so does his word ---- */
  const ll=env.labels[swap?1:0],wl=env.labels[swap?0:1],s1=fitSize(ctx,ll,400,150),s2=fitSize(ctx,wl,400,150),cap=Math.min(s1,s2)*1.35,sz=l=>Math.min(l===ll?s1:s2,cap)*(font=='Bangers'?1.08:1),f0=.08*kick(t<0?0:t,0,.3),xl=swap?806:278,red=lin(ctx,0,-120,0,0,'#fff','#ffc4c4'),gold=lin(ctx,0,-120,0,0,'#fff','#ffe98a'),fall=end=='redeem'?inv(t,turn-.2,turn+.35):0;
  if(fall<1)label(ctx,ll,xl,372+E.in(fall)*1100,sz(ll),{font,s:1+.12*kick(t,hit,.4)+f0,rot:-.035*dl+noise(t*18)*.03*(q>0&&q<1?1:0)-dl*fall*.9,fill:red});
  if(end=='redeem'&&t>turn+.08)label(ctx,wl,xl,372,sz(wl),{font,s:pop(t,turn+.08,.5),rot:-.03*dl,fill:gold});
  label(ctx,wl,swap?278:806,372,sz(wl),{font,s:1+.12*kick(t,hit+1.35,.5)+f0,rot:.03*dl,fill:gold});
  const fl=Math.max(kick(t,hit,.3)*.75,twist=='night'?0:kick(t,Tc,.16)*.45);if(fl>0){ctx.fillStyle=`rgba(255,255,255,${fl})`;ctx.fillRect(0,0,W,H)}
 };
 const K0={LX,WX,dl},hole=(p,R)=>sd&2?ell(p,540,960,R+1,R+1):star(p,540,960,R*1.5+1,R*1.12+1,9,R/1330);
 const draw=(ctx,t,env)=>{t=clamp(t,0,D);if(t<D-tr){scene(ctx,t,env);if(t>wipe0){ctx.save();th.cover(ctx,Math.min(1,inv(t,wipe0,D-tr)/.93),K0);ctx.restore()}}
  else{scene(ctx,t-D,env);const R=inv(t,D-tr,D)**1.35*1330;ctx.save();const p=new Path2D();p.rect(-50,-50,W+100,H+100);hole(p,R);ctx.clip(p,'evenodd');th.cover(ctx,1,K0);ctx.restore();if(R<1320)line(ctx,p=>hole(p,R),INK,16)}};
 return{id:'long-'+spec.id,theme:spec.theme,dur:D,swap,long:true,labels:sides(...spec.labels),altLabels:(spec.altLabels||[]).map(a=>sides(...a)),cast:{left:swap?cW:cL,right:swap?cL:cW},hooks:spec.hooks,captions:spec.captions,tags:spec.tags,musicMood:spec.musicMood||'intense phonk',sfx,drops:[0,tr1,...(twist=='night'?[]:[Tc]),look,hit,...(end=='redeem'?[turn]:[])],
  coverT:+(hit-.27).toFixed(2),coverText:spec.coverText.toUpperCase(),composed:true,ingredients:{world:spec.world,threat:spec.threat,work:spec.work,lazy:spec.lazy,twist,end},T:{...T,tr1,Tc,calm,turn,done},draw}}
