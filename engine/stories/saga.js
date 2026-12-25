// 30-40 s reels: the same two characters through three growing dangers, then an ending where the loser decides.
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,rng,blob,poly,ell,rr,P,ink,line,at,lin,label,fitSize,shake,cloud,ground} from '../rt.js';
import {drawChar,pose,face,blink} from '../rig.js';
const hstr=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const SPEED=[1.05,1.13,1.08],EP=4.2;
const DAYS=[['DAY 1','DAY 30','DAY 100'],['DAY 1','DAY 7','DAY 365'],['ROUND 1','ROUND 2','FINAL ROUND'],['WEEK 1','WEEK 5','WEEK 20'],['LEVEL 1','LEVEL 50','BOSS LEVEL'],['AGE 18','AGE 25','AGE 40'],['MONDAY','THURSDAY','SUNDAY'],['TRY 1','TRY 10','TRY 100']];
// ---- things they carry from chapter to chapter ----
export const crown=(k=1)=>c=>at(c,0,-126,-.05,k,c=>{ink(c,p=>poly(p,[[-74,18],[-84,-62],[-42,-26],[0,-86],[42,-26],[84,-62],[74,18]]),{fill:lin(c,0,-86,0,18,'#ffe978','#ffb01f'),lw:9,sh:[-9,-8],hi:[6,8]});ink(c,p=>rr(p,-78,6,156,26,8),{fill:'#ffc531',lw:8});for(const[x,f]of[[-44,'#ff4d6a'],[0,'#3aa0ff'],[44,'#4cc35a']])ink(c,p=>ell(p,x,19,9,9),{fill:f,lw:5,sh:0})});
const medal=c=>at(c,0,-112,0,1,c=>{ink(c,p=>{p.moveTo(-104,20);p.quadraticCurveTo(0,-34,104,20);p.lineTo(106,48);p.quadraticCurveTo(0,-6,-106,48);p.closePath()},{fill:'#ff5a36',lw:8});at(c,0,8,0,1,c=>ink(c,p=>{for(let i=0;i<10;i++){const a=i*TAU/10-TAU/4,r=i%2?15:33;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}p.closePath()},{fill:'#ffd23e',lw:7}))});
const plaster=(c,x,y,r,s=1)=>at(c,x,y,r,s,c=>{ink(c,p=>rr(p,-34,-13,68,26,12),{fill:'#ffd9b0',lw:6,sh:[-4,-5]});c.fillStyle='#e8a873';for(const[a,b]of[[-6,-4],[6,-4],[-6,5],[6,5]]){c.beginPath();c.arc(a,b,2.6,0,TAU);c.fill()}});
const hurt1=c=>{plaster(c,-70,-92,-.5);plaster(c,-70,-92,1.07)};
const hurt2=c=>{ink(c,p=>{p.moveTo(-122,-54);p.quadraticCurveTo(0,-118,122,-54);p.lineTo(112,-96);p.quadraticCurveTo(0,-158,-112,-96);p.closePath()},{fill:'#fff',lw:8,sh:[-6,-10]});line(c,p=>{p.moveTo(-86,-104);p.lineTo(-74,-72);p.moveTo(-20,-122);p.lineTo(-14,-88);p.moveTo(52,-116);p.lineTo(46,-84)},'#c9cfdd',5);ink(c,p=>blob(p,[[44,-128],[64,-176],[92,-128]]),{fill:'#ff8f9c',lw:7});plaster(c,92,30,.5,.8)};
const hammer=c=>{ink(c,p=>rr(p,-9,-96,18,140,8),{fill:'#c98645'});ink(c,p=>rr(p,-46,-134,98,50,12),{fill:lin(c,0,-134,0,-84,'#ffe978','#ffb01f'),sh:[-6,-10],hi:[5,6]})};
const star=(c,x,y,s,r=0,f='#fff3a0')=>at(c,x,y,r,s,c=>ink(c,p=>poly(p,[[0,-34],[8,-8],[34,0],[8,8],[0,34],[-8,8],[-34,0],[-8,-8]]),{fill:f,lw:5,sh:0}));
const PAL=[['#2a2350','#5a4b8c','#ff9a5a','#ffe08a','#3f9a52'],['#1c2c55','#3f5f9c','#4fb8f0','#c8f1ff','#58b04a'],['#38214e','#7a3f78','#ff7f8e','#ffe2a8','#7a9a3c'],['#152f42','#2c6277','#59d0c2','#fff2b0','#4d9c5e']];
/** ending scene, u in 0..EP. ls: -1 loser on the left, 1 on the right */
function ending(ctx,u,o){const{L,Wn,ls,words:[lw,ww],zap,seed}=o,pal=PAL[seed%PAL.length],turn=2.15,good=zap?0:tw(u,turn,turn+.7),gy=1370,lx=W/2+ls*272,wx0=W/2-ls*268,F=ls>0;
 ctx.save();shake(ctx,u,9*kick(u,turn,.4)+(zap?16*kick(u,turn,.6):0));
 const dark=zap?.62:.62*(1-good);
 ctx.fillStyle=lin(ctx,0,0,0,1300,mix(pal[2],pal[0],dark),mix(pal[3],pal[1],dark));ctx.fillRect(-40,-40,W+80,1500);
 // rays from the winner, spreading over everything when the loser changes
 at(ctx,lerp(wx0,W/2,good),900,u*.18,1,c=>{for(let i=0;i<14;i++){c.rotate(TAU/14);c.fillStyle=`rgba(255,244,180,${.13+.16*good})`;c.beginPath();c.moveTo(0,0);c.lineTo(-150,-1500);c.lineTo(150,-1500);c.fill()}});
 cloud(ctx,170+u*9,180,.95,mix('#ffffff','#8a83b8',dark),mix('#dfeaff','#625c92',dark));cloud(ctx,900-u*7,120,.8,mix('#ffffff','#8a83b8',dark),mix('#dfeaff','#625c92',dark));
 for(const[y,c,a,s]of[[1130,mix(pal[4],'#ffffff',.3),70,.0042],[1230,mix(pal[4],'#ffffff',.12),52,.006]])ink(ctx,p=>{p.moveTo(-60,H);for(let x=-60;x<=W+60;x+=40)p.lineTo(x,y+Math.sin(x*s+seed)*a);p.lineTo(W+60,H);p.closePath()},{fill:mix(c,'#231d4a',dark*.7),lw:8,sh:0});
 ink(ctx,p=>{p.moveTo(-60,H+60);p.lineTo(-60,1350);p.quadraticCurveTo(W/2,1312,W+60,1350);p.lineTo(W+60,H+60);p.closePath()},{fill:lin(ctx,0,1330,0,H,mix(pal[4],'#231d4a',dark*.6),mix(mix(pal[4],'#123a2a',.45),'#17123a',dark*.6)),lw:9,sh:0});
 for(let i=0;i<16;i++){const x=hash(i+seed)*W,y=1480+hash(i*3)*400,s=.7+hash(i*7)*.7;at(ctx,x,y,Math.sin(u*2+i)*.08,s*(.35+.65*Math.max(good,.35)),c=>{line(c,p=>{p.moveTo(0,0);p.lineTo(0,-46)},'#1f6a3a',8);for(let k=0;k<5;k++){const a=k*TAU/5;ink(c,p=>ell(p,Math.cos(a)*15,-56+Math.sin(a)*15,12,12),{fill:['#ff7f8e','#ffd23e','#fff','#8f7bff'][i%4],lw:5,sh:0})}ink(c,p=>ell(p,0,-56,9,9),{fill:'#ffb01f',lw:4,sh:0})})}
 // podium with coins
 at(ctx,wx0,gy,0,1,c=>{ink(c,p=>rr(p,-168,-112,336,150,18),{fill:lin(c,0,-112,0,30,'#ffe07a','#f2a51d'),lw:10,sh:[-16,-12]});ink(c,p=>rr(p,-182,-130,364,34,14),{fill:'#fff0b0',lw:9});c.font='96px "Luckiest Guy"';c.textAlign='center';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=18;c.strokeText('1',0,14);c.fillStyle='#fff';c.fillText('1',0,14);for(let i=0;i<9;i++)ink(c,p=>ell(p,-190+i*47,34+(i%3)*12,24,14),{fill:'#ffd23e',lw:6,sh:[-4,-4]})});
 // winner: celebrates, hops down, offers the golden hammer
 const hop=tw(u,.95,1.35),wx=lerp(wx0,W/2-ls*150,zap?0:hop),wy=gy+14-lerp(132,0,zap?0:hop)-(zap?0:150*Math.sin(Math.PI*hop));
 const given=!zap&&u>turn;
 const wp=zap?keys(u,[{v:pose('cheer')},{t:1.1,v:pose('shrug')},{t:turn+.1,v:pose('panic')},{t:turn+.8,v:pose('hips')}]):keys(u,[{v:pose('cheer')},{t:1.3,v:pose('point',{sr:'fist',hr:[150,-250],er:-16}),d:.25},{t:turn+.05,v:pose('hips'),d:.25},{t:turn+.55,v:pose('cheer')}]);
 const wf=zap?keys(u,[{v:face('joy')},{t:1.1,v:face('worry',{px:.8,sweat:0})},{t:turn,v:face('shock',{sweat:0}),d:.1},{t:turn+.8,v:face('smug',{px:.7})}]):keys(u,[{v:face('joy')},{t:1.2,v:face('happy',{px:.8})},{t:turn+.5,v:face('joy')}]);
 if(u<.95||given)wp.y=(wp.y||0)-Math.abs(Math.sin(u*8))*26*(u<.95?1:good);
 // loser: alone in the rain, then the choice
 const lp=zap?keys(u,[{v:pose('sit')},{t:1.15,v:pose('shrug')},{t:1.6,v:pose('lounge',{y:12}),d:.35},{t:turn,v:pose('panic',{y:-70}),d:.08},{t:turn+.75,v:pose('sit'),d:.25}]):keys(u,[{v:pose('sit')},{t:1.55,v:pose('stand',{hr:[120,-250],er:-20,sr:'open'}),d:.3},{t:turn+.02,v:pose('stand',{hr:[96,-440],er:18,sr:'fist'}),d:.2},{t:turn+.55,v:pose('cheer',{sr:'fist'})}]);
 const lf=zap?keys(u,[{v:face('cry')},{t:1.1,v:face('smug')},{t:1.65,v:face('sleepy')},{t:turn,v:face('scream',{pale:0}),d:.05},{t:turn+.75,v:face('worry',{sweat:0})}]):keys(u,[{v:face('cry')},{t:1.4,v:face('worry',{sweat:0,tears:0,px:.8,by:-20})},{t:turn,v:face('effort'),d:.12},{t:turn+.5,v:face('joy')}]);
 if(!zap&&u>turn)lp.y=(lp.y||0)-Math.abs(Math.sin(u*8+1))*26*good;
 ground(ctx,lx,gy+16,130);ground(ctx,wx,gy+(hop>.9||zap?16:-116),110,zap||hop<.9?0:.28);
 const wO={...Wn,outfit:{...Wn.outfit,hat:crown()}},zapK=zap&&u>turn&&u<turn+.55,sooty=zap&&u>=turn+.55;
 const lO={species:L.species,outfit:{...L.outfit,hat:zap?(c=>{hurt2(c);if(sooty){c.fillStyle='rgba(30,20,40,.45)';c.beginPath();c.ellipse(0,0,132,118,0,0,TAU);c.fill();line(c,p=>{for(let i=-3;i<=3;i++){p.moveTo(i*22,-120);p.lineTo(i*34,-178-hash(i+9)*20)}},INK,10)}}):u<turn?hurt2:hurt1}};
 drawChar(ctx,wO,wp,blink(wf,u,1),u,{x:wx,y:wy,s:1,flip:!F,holdR:!zap&&!given&&u>1.05?hammer:null});
 if(zapK&&Math.floor(u*22)%2){ctx.save();ctx.filter='none';ctx.restore()}
 drawChar(ctx,lO,lp,blink(lf,u),u,{x:lx,y:gy+14,s:1,flip:F,holdR:given?hammer:null});
 // his private rain cloud
 const cl=zap?1:1-tw(u,turn-.1,turn+.35);if(cl>0){at(ctx,lx,560-(1-cl)*260,0,.95*(.5+.5*cl),c=>{c.globalAlpha=cl;cloud(c,0,0,1.25,'#737b9c','#4c5374');c.globalAlpha=1});if(!sooty||zap)line(ctx,P(p=>{for(let i=0;i<13;i++){const x=lx-150+i*25,y=640+((hash(i)+u*1.7)%1)*620;p.moveTo(x,y);p.lineTo(x-7,y+44*cl)}}),`rgba(170,215,255,${.75*cl})`,6)}
 if(zapK)at(ctx,lx,610,0,1,c=>ink(c,p=>poly(p,[[24,0],[-56,170],[-4,160],[-60,350],[66,120],[14,130],[80,0]]),{fill:'#fff27a',lw:9,sh:0}));
 if(good>0)for(let i=0;i<46;i++){const a=u-turn,x=hash(i)*W+Math.sin(a*3+i)*30,y=-80+((hash(i*5)*900+a*(520+hash(i*3)*420))%1700);at(ctx,x,y,a*5+i,1,c=>{c.fillStyle=['#ff5a7a','#ffd23e','#3aa0ff','#4cc35a','#fff'][i%5];c.fillRect(-11,-7,22,14);c.strokeStyle=INK;c.lineWidth=3;c.strokeRect(-11,-7,22,14)})}
 if(!zap&&u>turn&&u<turn+.6)for(let i=0;i<9;i++){const k=(u-turn)/.6,a=i*TAU/9;star(ctx,lx+Math.cos(a)*(90+210*E.out(k)),900+Math.sin(a)*(90+210*E.out(k)),(1-k)*1.3,k*3)}
 ctx.restore();
 // titles: his word breaks and becomes the winner's word
 const lX=ls<0?278:806,wX=ls<0?806:278,sz=w=>fitSize(ctx,w,400,150),s=Math.min(sz(lw),sz(ww))*1.0;
 if(!zap){const f=inv(u,turn-.25,turn+.25);if(f<1)label(ctx,lw,lX,372+E.in(f)*900,s,{rot:ls*(.035+f*.9),fill:lin(ctx,0,-120,0,0,'#fff','#ffc4c4')});if(u>turn+.05)label(ctx,ww,lX,372,s,{s:pop(u,turn+.05,.5),rot:ls*.03,fill:lin(ctx,0,-120,0,0,'#fff','#ffe98a')})}
 else label(ctx,lw,lX,372+(u>turn?26:0),s,{rot:ls*(.035+(u>turn?.12+noise(u*16)*.02*(1-inv(u,turn,turn+.8)):0)),fill:lin(ctx,0,-120,0,0,'#fff','#ff9a9a')});
 label(ctx,ww,wX,372,s,{rot:-ls*.03,s:1+.1*kick(u,0,.4),fill:lin(ctx,0,-120,0,0,'#fff','#ffe98a')});
 const fl=Math.max(kick(u,0,.25)*.8,zap?kick(u,turn,.22)*.8:kick(u,turn,.2)*.35);if(fl>0){ctx.fillStyle=`rgba(255,255,255,${fl})`;ctx.fillRect(0,0,W,H)}
 // iris closes to black: joins the flash of the first frame
 const ir=inv(u,EP-.5,EP-.04);if(ir>0){const r=1300*(1-E.io(ir));ctx.fillStyle='#14060f';ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(zap?lx:W/2,880,Math.max(0,r),0,TAU,true);ctx.fill('evenodd');if(r>4){ctx.strokeStyle=INK;ctx.lineWidth=16;ctx.beginPath();ctx.arc(zap?lx:W/2,880,r,0,TAU);ctx.stroke()}}
}
const card=(ctx,t,txt,last)=>{if(t<0||t>1.5)return;const s=t<.22?lerp(2.4,1,E.out(t/.22)):1-E.in(inv(t,1.2,1.5)),sz=fitSize(ctx,txt,760,170);if(s>.02)at(ctx,540,1600,-.045+(t<.5?noise(t*30)*.02:0),s,c=>{ink(c,p=>poly(p,[[-430,-128],[442,-146],[424,46],[-446,34]]),{fill:last?'#ff3324':'#ffcf1f',lw:14,sh:[-12,-12]});label(c,txt,0,sz*.32-54,sz,{fill:'#fff'})})};
const SAGA_HOOKS=['Same two. Three chances.','It was funny the first time.','Watch what he does at the end.','He got three chances. Count them.','The danger grows. The excuses don\'t change.','Same choice every time. Until the last one.','One small choice, repeated.','He kept choosing easy. Look what it cost.'];
const SAGA_LINES=['Day 1 looks the same for both. Day 100 never does.','Nobody loses in one day. It happens one small choice at a time.','The hard way gets easier. The easy way gets harder.','Small effort, every day. That is the whole secret.','You are always one decision away from switching sides.','It is never too late to pick up the hammer.'];
const SAGA_ASK=['Which side were you on this week?','What would you pick up today if you stopped waiting?','At which part would you have changed?','Be honest: how many chances have you used?','What is your Day 1 going to be?','Save this for the day you want to quit.'];
/** three chapters (stories) -> one long story */
export function saga(id,ch){const h=hstr(id),r=rng(h);r();const pick=a=>a[Math.floor(r()*a.length)];const ls=ch[0].swap?1:-1,days=pick(DAYS),zap=r()<.3;
 const span=[];let T=0;ch.forEach((c,i)=>{const d=c.dur/SPEED[i];span.push([T,d,SPEED[i]]);T+=d});const eT=T,dur=Math.round((T+EP)*30)/30,turn=eT+2.15;
 const sfx=[],drops=[];ch.forEach((c,i)=>{const[a,d,v]=span[i];for(const s of c.sfx)if(s.t/v<d-.02)sfx.push({...s,t:a+s.t/v});for(const q of c.drops||[0])drops.push(a+q/v);sfx.push({t:a+.18,type:'impact',gain:.9})});
 sfx.push({t:eT,type:'boom',gain:.7},{t:eT+.1,type:'crowd_cheer',gain:.55},{t:eT+.3,type:'rain',gain:.4},{t:eT+1,type:'whoosh',gain:.7},{t:turn-.9,type:'riser',gain:.7},...(zap?[{t:turn-1,type:'snore',gain:.6},{t:turn,type:'thunder'},{t:turn+.05,type:'scream',gain:.8},{t:turn+.8,type:'fail_trombone',gain:.7}]:[{t:turn,type:'magic'},{t:turn+.05,type:'impact'},{t:turn+.3,type:'crowd_cheer',gain:.8},{t:turn+.4,type:'coins',gain:.6}]),{t:dur-.5,type:'whoosh',gain:.8});drops.push(eT,turn);
 const role=k=>{const n=[...new Set(ch.flatMap(c=>c.cast[k]))];return ch.every(c=>c.composed)?n:n.filter(x=>x!=='rabbit')};
 const L0=ch[2].labels,words=ls<0?[L0[0],L0[1]]:[L0[1],L0[0]];
 const hooks=[...ch[0].hooks.slice(0,3),...[0,1].map(()=>pick(SAGA_HOOKS))].filter((x,i,a)=>a.indexOf(x)===i);
 const cov=ch[2].coverT??ch[2].dur*.7;
 return{id,saga:true,zap,swap:ls>0,theme:ch[0].theme,dur,labels:ch[0].labels,altLabels:ch[0].altLabels||[],cast:{left:role('left'),right:role('right')},hooks,
  captions:[0,1,2].map(()=>`${pick(SAGA_LINES)}\n\n${pick(SAGA_ASK)}`).concat(ch[0].captions.slice(0,1)),tags:[...new Set(ch.flatMap(c=>c.tags||[]))].slice(0,8),musicMood:ch[0].musicMood,coverT:span[2][0]+cov/SPEED[2],coverText:ch[2].coverText,sfx:sfx.sort((a,b)=>a.t-b.t),drops,chapters:ch.map(c=>c.id),days,
  draw(ctx,t,env){const win=ls<0?'right':'left',los=ls<0?'left':'right';let i=span.findIndex(([a,d])=>t<a+d-1e-6);
   if(i<0){ending(ctx,Math.min(EP,t-eT),{L:env.cast[los],Wn:env.cast[win],ls,words,zap,seed:h%97});return}
   const[a,,v]=span[i],hat=(c,f)=>f?{...c,outfit:{...c.outfit,hat:f}}:c,cast={...env.cast};if(i){cast[los]=hat(cast[los],i==1?hurt1:hurt2);cast[win]=hat(cast[win],i==1?medal:crown(.86))}
   ctx.save();ch[i].draw(ctx,(t-a)*v,{...env,dur:ch[i].dur,cast,labels:i?ch[i].labels:env.labels});ctx.restore();card(ctx,t-a-.12,days[i],i==2)}}}
