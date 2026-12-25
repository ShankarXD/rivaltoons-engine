// EXCUSES vs PRACTICE: one shot each against a giant robot goalkeeper with a countdown on its chest.
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,darker,blob,poly,ell,rr,P,ink,line,at,lin,rad,shake,ground} from '../rt.js';
import {drawChar,pose,face,blink} from '../rig.js';
import {LX,RX,GY,burst,debris,puff,starP,dizzy,sparkles,confetti,zoomLines,labels,flash,cam} from './a-lib.js';
const ST='#9db1cf',ST2='#6f83a8',YE='#ffc62b';
function ball(ctx,x,y,s,r,fire=0,t=0,dir=-Math.PI/2){at(ctx,x,y,0,s,c=>{if(fire>.02)at(c,0,0,dir+Math.PI/2,1,c=>{for(const[k,col,lw]of[[1,'#ff4a1c',9],[.72,'#ff9b1f',0],[.44,'#fff07a',0]]){const f=i=>noise(t*16+i*3,i+k)*16;ink(c,p=>blob(p,[[-62*k,8],[-66*k+f(1)*.4,-46*k],[-34*k+f(2),-120*k*fire],[-14*k,-74*k],[6+f(3),-172*k*fire],[24*k,-80*k],[46*k+f(4),-124*k*fire],[66*k,-40*k],[62*k,10],[0,60*k]]),{fill:col,lw,sh:0})}});
 at(c,0,0,r,1,c=>ink(c,p=>ell(p,0,0,46,46),{fill:'#fff',lw:8,sh:0,inside:c=>{const pent=(x,y,q,a)=>{c.beginPath();for(let i=0;i<5;i++){const b=a+i*TAU/5;c.lineTo(x+Math.cos(b)*q,y+Math.sin(b)*q)}c.closePath();c.fillStyle='#2b2f4a';c.fill()};pent(0,0,17,-.94);for(let i=0;i<5;i++){const a=i*TAU/5-.94+TAU/10;pent(Math.cos(a)*43,Math.sin(a)*43,16,a);}line(c,p=>{for(let i=0;i<5;i++){const a=i*TAU/5-.94;p.moveTo(Math.cos(a)*17,Math.sin(a)*17);p.lineTo(Math.cos(a)*32,Math.sin(a)*32)}},'#2b2f4a',4)}}));
 c.fillStyle='rgba(30,10,60,.2)';c.beginPath();c.arc(0,0,42,.2,2.4);c.arc(-12,-14,44,2.2,.2,true);c.fill()})}
export function fist(ctx,x,y,r,s,o={}){at(ctx,x,y,r,s,c=>{ink(c,p=>rr(p,-52,-118,104,56,14),{fill:ST2,lw:11});ink(c,p=>rr(p,-96,-78,192,160,46),{fill:lin(c,0,-80,0,90,'#ff7a4a','#e0332e'),lw:12,sh:[-16,-18],hi:[9,10]});for(let i=0;i<4;i++)ink(c,p=>rr(p,-94+i*47,6,48,84,20),{fill:'#ff5a3a',lw:10,sh:[-6,-10],hi:[4,6]});ink(c,p=>rr(p,o.flip?34:-104,-34,70,52,24),{fill:'#ff7a4a',lw:10});ink(c,p=>rr(p,-60,-66,120,22,10),{fill:YE,lw:8,sh:0})})}
const tube=(c,a,b,w)=>{const p=P(p=>{p.moveTo(...a);p.lineTo(...b)});line(c,p,INK,w+22);line(c,p,ST2,w);c.save();c.translate(-w*.12,-w*.1);line(c,p,ST,w*.6);c.restore();const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(L/44);line(c,p=>{for(let i=1;i<n;i++){const x=lerp(a[0],b[0],i/n),y=lerp(a[1],b[1],i/n),nx=-(b[1]-a[1])/L*w*.42,ny=(b[0]-a[0])/L*w*.42;p.moveTo(x-nx,y-ny);p.lineTo(x+nx,y+ny)}},'rgba(30,20,60,.45)',6)};
/** robot, origin = chest centre. o:{t,hl,hr (hand pos local), num, red, hole, head:[dx,dy,r], lx,ly, mouth, noL,noR,glitch} */
function robot(ctx,x,y,r,s,t,o){at(ctx,x,y,r,s,c=>{const red=o.red||0;
 for(const q of[-1,1]){tube(c,[q*110,190],[q*130,430],92);ink(c,p=>rr(p,q*140-104,420,208,96,30),{fill:ST,lw:12,sh:[-12,-18]})}
 const arm=(q,h)=>{const sh=[q*268,-120],mx=(sh[0]+h[0])/2+q*90,my=(sh[1]+h[1])/2-10;tube(c,sh,[mx,my],66);tube(c,[mx,my],h,58);ink(c,p=>ell(p,mx,my,50,50),{fill:YE,lw:11,sh:[-9,-11]})};
 if(!o.noL)arm(-1,o.hl);if(!o.noR)arm(1,o.hr);
 // neck + head
 const hd=o.head||[0,0,0];const nk=P(p=>{const n=7;for(let i=0;i<=n;i++){const k=i/n;p[i?'lineTo':'moveTo']((i%2?26:-26)+hd[0]*k,lerp(-180,-250+hd[1],k))}});line(c,nk,INK,30);line(c,nk,ST2,14);
 // torso
 ink(c,p=>blob(p,[[0,-206],[190,-196],[250,-110],[196,90],[130,212],[0,222],[-130,212],[-196,90],[-250,-110],[-190,-196]],true,.8),{fill:rad(c,-90,-120,30,430,'#d4e0f2',[.45,ST],ST2),lw:13,sh:[-30,-26],hi:[13,15],ha:.4,inside:c=>{c.save();c.beginPath();c.rect(-300,130,600,46);c.clip();c.fillStyle=YE;c.fillRect(-300,130,600,46);c.fillStyle='#2b2340';for(let i=-8;i<9;i++)poly2(c,[[i*50,176],[i*50+24,176],[i*50+50,130],[i*50+26,130]]);c.restore();line(c,p=>{p.moveTo(-300,130);p.lineTo(300,130);p.moveTo(-300,176);p.lineTo(300,176)},INK,8);c.fillStyle='#53658c';for(const[a,b]of[[-190,-140],[190,-140],[-176,60],[176,60]]){c.beginPath();c.arc(a,b,10,0,TAU);c.fill()}}});
 for(const q of[-1,1])ink(c,p=>ell(p,q*262,-128,78,76),{fill:'#ff5a3a',lw:12,sh:[-14,-16],hi:[8,9]});
 // chest clock
 ink(c,p=>ell(p,0,-20,128,128),{fill:ST2,lw:12,sh:0});ink(c,p=>ell(p,0,-20,106,106),{fill:red>.5?'#4a0716':'#101a33',lw:9,sh:0});
 if(o.hole){ink(c,p=>poly(p,Array.from({length:14},(_,i)=>{const a=i*TAU/14,R=(i%2?104:150)*o.hole;return[Math.cos(a)*R,-20+Math.sin(a)*R]})),{fill:o.sky||'#ff8a3a',lw:13,sh:0,inside:c=>{c.fillStyle='rgba(255,240,140,.75)';c.beginPath();c.arc(0,-20,70,0,TAU);c.fill()}});line(c,p=>{for(let i=0;i<5;i++){const a=Math.floor(t*16)*1.3+i*1.26;p.moveTo(Math.cos(a)*120,-20+Math.sin(a)*120);p.lineTo(Math.cos(a+.2)*165,-20+Math.sin(a+.2)*165);p.lineTo(Math.cos(a)*200,-20+Math.sin(a)*200)}},'#fff38a',9)}
 else{const f=clamp(o.frac??1);c.strokeStyle=red>.5?'#ff3a48':f<.35?'#ff8a1f':'#45f0b0';c.lineWidth=14;c.lineCap='round';c.beginPath();c.arc(0,-20,88,-Math.PI/2,-Math.PI/2+TAU*Math.max(.001,f));c.stroke();c.font=`${o.num.length>1?100:122}px "Luckiest Guy"`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=red>.5?'#ff5a5a':'#fff';at(c,0,-10,0,o.ns||1,c=>c.fillText(o.num,0,0))}
 // head
 at(c,hd[0],-318+hd[1],hd[2]||0,1,c=>{line(c,p=>{p.moveTo(0,-80);p.lineTo(0,-122)},INK,16);ink(c,p=>ell(p,0,-132,20,20),{fill:red>.5?(Math.sin(t*22)>0?'#ff3a48':'#fff'):YE,lw:9,sh:0});for(const q of[-1,1])ink(c,p=>rr(p,q*138-22,-44,44,84,14),{fill:'#ff5a3a',lw:11});
  ink(c,p=>blob(p,[[0,-92],[104,-82],[138,-10],[116,78],[0,92],[-116,78],[-138,-10],[-104,-82]],true,.85),{fill:rad(c,-50,-50,10,230,'#e2ebf8',[.5,ST],ST2),lw:12,sh:[-18,-18],hi:[9,10]});
  ink(c,p=>rr(p,-108,-48,216,72,32),{fill:'#1a1030',lw:10,sh:0});for(const q of[-1,1]){const X=q*48+(o.lx||0)*16,Y=-12+(o.ly||0)*10;if(o.dead){line(c,p=>{p.moveTo(X-18,Y-18);p.lineTo(X+18,Y+18);p.moveTo(X+18,Y-18);p.lineTo(X-18,Y+18)},'#ff5a5a',11);continue}if(o.happy){line(c,p=>{p.moveTo(X-26,Y+12);p.quadraticCurveTo(X,Y-34,X+26,Y+12)},'#ff5a5a',11);continue}const R=o.fear?12:26;c.fillStyle='rgba(255,60,60,.35)';c.beginPath();c.arc(X,Y,R+12,0,TAU);c.fill();c.fillStyle='#ff3a3a';c.beginPath();if(o.fear)c.arc(X,Y,R+4,0,TAU);else{c.moveTo(X-q*30,Y+4);c.lineTo(X+q*32,Y-28);c.lineTo(X+q*30,Y+18);c.lineTo(X-q*18,Y+22)}c.fill();c.fillStyle='#fff';c.beginPath();c.arc(X,Y+2,7,0,TAU);c.fill()}
  const mo=o.mouth||0;ink(c,p=>rr(p,-62,38,124,26+mo*34,10),{fill:'#1a1030',lw:9,sh:0});for(let i=0;i<4;i++){c.fillStyle='#ffd9a0';c.fillRect(-54+i*28,42,22,9);c.fillRect(-54+i*28,51+mo*34,22,9)}});
 if(o.front)o.front(c)})}
const poly2=(c,p)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill()};
const phone=t=>c=>at(c,8,-16,-.1,1,c=>{ink(c,p=>rr(p,-26,-48,52,92,11),{fill:'#262a3a',lw:7,sh:0});c.save();c.beginPath();c.roundRect(-18,-39,36,72,5);c.clip();c.fillStyle='#8df0ff';c.fillRect(-20,-40,40,80);for(let i=-1;i<3;i++){c.fillStyle=['#ff5a7a','#ffd23e','#7b52d6'][(i+3)%3];c.fillRect(-14,-20+i*46-(t*120)%46,28,34)}c.restore()});
const crutch=c=>{line(c,p=>{p.moveTo(0,-70);p.lineTo(-4,170)},INK,26);line(c,p=>{p.moveTo(0,-70);p.lineTo(-4,170)},'#c98645',12);ink(c,p=>rr(p,-46,-94,92,30,14),{fill:'#ff5a7a',lw:8})};
const wrapHat=c=>{ink(c,p=>{p.moveTo(-124,-62);p.quadraticCurveTo(0,-104,124,-62);p.lineTo(112,-104);p.quadraticCurveTo(0,-152,-112,-104);p.closePath()},{fill:'#fff',lw:8,sh:[0,-9],inside:c=>line(c,p=>{for(let i=-5;i<6;i++){p.moveTo(i*28,-160);p.lineTo(i*28+34,-50)}},'rgba(120,130,170,.5)',5)});at(c,56,-96,.3,1,c=>{c.fillStyle='#ff4f6d';c.fillRect(-7,-20,14,40);c.fillRect(-20,-7,40,14)})};
const violin=c=>at(c,0,-6,-.5,1,c=>{ink(c,p=>rr(p,-6,-128,12,80,5),{fill:'#4b2c1c',lw:7});ink(c,p=>blob(p,[[0,-62],[30,-46],[20,-22],[36,6],[0,30],[-36,6],[-20,-22],[-30,-46]]),{fill:'#c9562a',lw:8,sh:[-7,-7]});line(c,p=>{p.moveTo(-4,-110);p.lineTo(-4,14);p.moveTo(4,-110);p.lineTo(4,14)},'#ffe9b0',3)});
const bow=c=>{line(c,p=>{p.moveTo(-96,-6);p.lineTo(70,-6)},INK,15);line(c,p=>{p.moveTo(-96,-6);p.lineTo(70,-6)},'#e6ae69',6)};
const castLeg=(x,y)=>c=>ink(c,p=>rr(p,x-32,y-92,64,84,20),{fill:'#fff',lw:8,inside:c=>line(c,p=>{for(let i=0;i<4;i++){p.moveTo(x-40,y-80+i*24);p.lineTo(x+40,y-92+i*24)}},'rgba(120,130,170,.55)',5)});
const cup=c=>{for(const q of[-1,1])line(c,p=>{p.moveTo(q*50,-120);p.bezierCurveTo(q*110,-130,q*96,-50,q*34,-52)},INK,28),line(c,p=>{p.moveTo(q*50,-120);p.bezierCurveTo(q*110,-130,q*96,-50,q*34,-52)},'#ffcb2e',12);ink(c,p=>{p.moveTo(-62,-140);p.lineTo(62,-140);p.quadraticCurveTo(58,-44,12,-30);p.lineTo(14,-4);p.lineTo(42,8);p.lineTo(42,26);p.lineTo(-42,26);p.lineTo(-42,8);p.lineTo(-14,-4);p.lineTo(-12,-30);p.quadraticCurveTo(-58,-44,-62,-140);p.closePath()},{fill:'#ffcb2e',lw:9,sh:[-13,-8],hi:[9,8],ha:.6});at(c,0,-94,0,1,c=>ink(c,starP(26),{fill:'#fff',lw:5,sh:0}))};
const HIT=[2.55,2.9,3.25];
export default {id:'excuses-practice-boss',theme:'discipline',dur:12.4,labels:['EXCUSES','PRACTICE'],altLabels:[['TALK','TRAIN'],['VICTIM','FIGHTER'],['COMPLAIN','REPEAT'],['LUCK','WORK']],
 cast:{left:['raccoon','rabbit','pig','fox'],right:['fox','rabbit','tiger','beaver']},
 hooks:['One shot. Ten seconds to get ready.','He had an excuse for everything except the final.','Nobody saw the practice. Everybody saw the shot.'],
 captions:['Ten seconds. One made excuses, one made reps. 🤖⚽\n\nWhat excuse are you dropping today?','The final boss doesn\'t care why you weren\'t ready.\n\nSend this to a friend with a big day coming.','Nobody claps for practice. That\'s why it works. 🔥\n\nWhat are you practising right now?'],
 tags:['discipline','practice','noexcuses','football','mindset','animation','cartoon','motivation'],musicMood:'epic phonk',coverT:8.78,coverText:'ONE SHOT',
 sfx:[{t:0,type:'boom',gain:1.2},{t:.03,type:'explosion',gain:.8},{t:.12,type:'gasp',gain:.8},{t:.3,type:'horn',gain:.5},{t:.75,type:'whoosh',gain:.6},{t:1.2,type:'clock_tick'},{t:1.42,type:'boing',pan:.4,gain:.8},{t:1.7,type:'notification',pan:-.4,gain:.5},{t:1.85,type:'step',pan:.4},{t:2.1,type:'step',pan:.4},{t:2.35,type:'step',pan:.4},{t:2.4,type:'slip',pan:-.4,gain:.6},{t:2.55,type:'punch',pan:.4},{t:2.9,type:'punch',pan:.4},{t:3.25,type:'impact',pan:.4,gain:.9},{t:3.45,type:'fail_trombone',pan:-.4,gain:.45},{t:3.55,type:'fire',pan:.4},{t:3.85,type:'whoosh',pan:.4},{t:4.2,type:'magic',pan:.4,gain:.6},{t:4.4,type:'clock_tick'},{t:4.7,type:'buzzer',gain:1.1},{t:4.75,type:'boom'},{t:5.2,type:'heartbeat'},{t:5.55,type:'step',pan:-.3},{t:5.8,type:'slip',pan:-.4},{t:5.95,type:'boing',pan:-.3,gain:.6},{t:6.3,type:'laugh',gain:.7},{t:6.55,type:'riser',gain:.6},{t:6.95,type:'impact',gain:1.2},{t:7.1,type:'punch',pan:-.4,gain:1.2},{t:7.12,type:'scream',pan:-.3,gain:.8},{t:7.5,type:'slip',pan:-.3,gain:.8},{t:7.95,type:'growl'},{t:8.2,type:'fire',pan:.4},{t:8.3,type:'heartbeat'},{t:8.62,type:'punch',gain:1.3,pan:.3},{t:8.66,type:'whoosh'},{t:8.92,type:'explosion',gain:1.2},{t:9.35,type:'explosion',gain:1},{t:9.5,type:'crowd_cheer',gain:.8},{t:9.9,type:'sparkle',pan:.4},{t:10.25,type:'engine',pan:-.3,gain:.8},{t:10.4,type:'scream',pan:-.4},{t:11.2,type:'riser',gain:.8},{t:11.6,type:'whoosh'},{t:12.2,type:'impact',gain:1.2}],
 drops:[0,7.05],
 draw(ctx,t,env){
  const L=env.cast.left,R=env.cast.right,gy=GY,D=12.4;
  const alarm=t<1.2?1-tw(t,.6,1.15):tw(t,4.65,4.9)*(1-tw(t,9.3,9.8)),win=tw(t,9.45,10)*(1-tw(t,11.4,11.8)),blinkA=alarm*(.75+.25*Math.sin(t*12));
  ctx.save();shake(ctx,t,30*kick(t,0,.9)+14*kick(t,4.72,.6)+10*kick(t,5.85,.25)+30*kick(t,7.05,.7)+12*kick(t,8.05,.4)+16*kick(t,8.62,.3)+36*kick(t,8.92,.7)+26*kick(t,9.35,.7)+9*tw(t,11.2,11.9));
  const zm=tw(t,8.1,8.58)*(1-tw(t,8.62,8.75));cam(ctx,1.03+.03*tw(t,0,12,'lin')+.07*kick(t,0,.5)+.08*kick(t,7.05,.4)+.1*zm+.08*kick(t,8.92,.5),lerp(540,700,zm),1000,-.015*zm);
  // night stadium
  ctx.fillStyle=lin(ctx,0,0,0,1100,mix('#123a8c','#2a0c3a',alarm),mix('#2f7fe0','#7a1a48',alarm),mix('#8fd8ff','#ff6a4a',alarm));ctx.fillRect(-90,-90,W+180,1400);
  for(let i=0;i<26;i++){const x=hash(i)*W,y=hash(i*3)*560;ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(x,y,2+2.5*hash(i*7)*(1+.5*Math.sin(t*3+i)),0,TAU);ctx.fill()}
  // light beams
  for(const[x,q]of[[70,1],[1010,-1]]){ctx.save();ctx.globalAlpha=.32;for(let i=0;i<3;i++){const a=q*(.12+i*.24+Math.sin(t*.8+i)*.04);ctx.fillStyle=lin(ctx,x,480,x+Math.sin(a)*1100,1500,mix('#fffbe0','#ffb0a0',alarm),'rgba(255,255,255,0)');ctx.beginPath();ctx.moveTo(x-10,500);ctx.lineTo(x+10,500);ctx.lineTo(x+Math.sin(a+.07)*1300,500+Math.cos(a)*1300);ctx.lineTo(x+Math.sin(a-.07)*1300,500+Math.cos(a)*1300);ctx.fill()}ctx.restore()}
  // stands with crowd
  ink(ctx,p=>{p.moveTo(-90,760);p.quadraticCurveTo(540,900,W+90,760);p.lineTo(W+90,1260);p.lineTo(-90,1260);p.closePath()},{fill:mix('#2c4a9a','#4a1546',alarm),lw:10,sh:0});
  const CC=['#ff5a7a','#ffd23e','#4cc35a','#3aa0ff','#ff8a1f','#b46bff','#ffffff'],hype=Math.max(win,kick(t,4.72,.8),kick(t,7.05,.7),t<.6?1:0,.12);
  for(let r=0;r<6;r++)for(let i=0;i<24;i++){const x=-20+i*48+(r%2)*24,cv=((x-540)/540)**2,y=1212-(5-r)*66-cv*70+20-Math.abs(Math.sin(t*9+i*1.7+r))*20*hype;ctx.fillStyle=INK;ctx.beginPath();ctx.arc(x,y,20,0,TAU);ctx.fill();ctx.fillRect(x-22,y+12,44,40);ctx.fillStyle=mix(CC[(i*3+r*5)%7],'#5a1a4a',.28+alarm*.3);ctx.beginPath();ctx.arc(x,y,15,0,TAU);ctx.fill();ctx.fillRect(x-17,y+17,34,40)}
  // floodlights
  for(const x of[70,1010])at(ctx,x,490,0,1,c=>{line(c,p=>{p.moveTo(0,40);p.lineTo(0,420)},INK,30);line(c,p=>{p.moveTo(0,40);p.lineTo(0,420)},'#8d99ab',14);ink(c,p=>rr(p,-84,-52,168,96,14),{fill:'#3a4468',lw:9,sh:0});for(let i=0;i<6;i++)ink(c,p=>ell(p,-52+(i%3)*52,-26+Math.floor(i/3)*44,18,18),{fill:mix('#fffbd0','#ff6a5a',blinkA),lw:6,sh:0})});
  // pitch
  ctx.fillStyle=mix('#35b552','#1d6f5c',alarm);ctx.fillRect(-90,1205,W+180,900);ctx.fillStyle=mix('#45cc62','#2a8a68',alarm);for(let i=-7;i<7;i+=2)poly2(ctx,[[540+i*80,1205],[540+(i+1)*80,1205],[540+(i+1)*270,2000],[540+i*270,2000]]);
  line(ctx,p=>{p.moveTo(-90,1205);p.lineTo(W+90,1205)},INK,9);line(ctx,p=>{p.moveTo(140,1232);p.lineTo(940,1232);p.moveTo(140,1232);p.lineTo(-60,1500);p.lineTo(1140,1500);p.lineTo(940,1232);p.moveTo(330,1500);p.quadraticCurveTo(540,1640,750,1500)},'rgba(255,255,255,.75)',11);
  // goal
  const gl=p=>{p.moveTo(120,1236);p.lineTo(120,470);p.lineTo(960,470);p.lineTo(960,1236)};line(ctx,p=>{for(let i=1;i<14;i++){p.moveTo(120+i*60,470);p.lineTo(120+i*60,1236)}for(let i=1;i<13;i++){p.moveTo(120,470+i*60);p.lineTo(960,470+i*60)}},'rgba(255,255,255,.2)',5);line(ctx,gl,INK,42);line(ctx,gl,'#fff',24);
  // ROBOT
  const boom=t>9.35,rb=keys(t,[{v:[540,885,1.08]},{t:.65,v:[540,850,.94],d:.5,e:'io'},{t:4.7,v:[540,880,1.06],d:.25},{t:6.15,v:[510,920,1.08],d:.3},{t:6.6,v:[540,880,1.06],d:.25},{t:7.95,v:[565,885,1.08],d:.2},{t:8.92,v:[530,860,1.05],d:.08}]);
  const n=t<1.2?10:Math.max(0,Math.ceil(10*(1-inv(t,1.2,4.7)))),tk=(inv(t,1.2,4.7)*10)%1;
  const S=rb[2],lo=(x,y)=>[(x-rb[0])/S,(y-rb[1])/S];
  let hR=keys(t,[{v:lo(540,1240)},{t:.6,v:[330,150],d:.4},{t:4.7,v:[380,-330],d:.2},{t:5.2,v:[330,150],d:.3},{t:7.95,v:[400,-350],d:.2},{t:8.05,v:[330,60],d:.1},{t:8.66,v:[90,60],d:.12}]),
      hL=keys(t,[{v:[-370,-260]},{t:.6,v:[-330,150],d:.4},{t:4.7,v:[-380,-330],d:.2},{t:5.2,v:[-330,150],d:.3},{t:6.2,v:[-190,250],d:.3},{t:6.78,v:[-250,190],d:.12},{t:6.93,v:[-110,300],d:.05},{t:7.3,v:[-330,150],d:.3},{t:7.95,v:[-400,-350],d:.2},{t:8.05,v:[-330,60],d:.1},{t:8.66,v:[-90,60],d:.12}]);
  if(t>8.92){hR=[330+noise(t*20)*20,-60];hL=[-330+noise(t*21,3)*20,-60]}
  const hop=t>1.2&&t<4.7?Math.sin(t*5)*6:0,look=t<1.2?0:t<4.7?Math.sin(t*1.8):t<7.6?-1:1;
  const headO=t>8.92?[noise(t*30)*14,-20-30*kick(t,8.92,.3),noise(t*24,4)*.2]:t>6.15&&t<6.7?[-60*tw(t,6.15,6.35),60*tw(t,6.15,6.35),-.16]:[0,hop,Math.sin(t*2)*.03];
  if(!boom){ground(ctx,rb[0],1236,330,.35);robot(ctx,rb[0]+(t>8.92?noise(t*44)*12:0),rb[1]+hop*.5,t>8.92?-.05:0,S*(1+.0),t,{hl:hL,hr:hR,num:String(n),frac:t<1.2?1:1-inv(t,1.2,4.7),ns:1+.35*(1-Math.min(1,tk*4))*(t>1.2&&t<4.7?1:0),red:alarm>.5?1:0,hole:t>8.92?pop(t,8.92,.2):0,head:headO,lx:look,ly:t>1.2&&t<7.6?.8:0,mouth:t<.6?.7+.3*Math.sin(t*30):t>4.7&&t<5.2||t>7.95&&t<8.3?.9:t>6.3&&t<6.75||t>7.2&&t<7.7?.5+.4*Math.sin(t*36):0,happy:(t>6.35&&t<6.75)||(t>7.2&&t<7.8),fear:t>8.64&&t<8.92,dead:t>8.92});
   const fw=(h,f)=>fist(ctx,rb[0]+h[0]*S,rb[1]+h[1]*S+(f&&t<.6?50:46),0,S*.92,{flip:f});fw(hL,false);fw(hR,true)}
  else{ // broken lower half
   at(ctx,540,850,0,1.08,c=>{for(const q of[-1,1]){tube(c,[q*110,250],[q*130,400],92);ink(c,p=>rr(p,q*140-104,390,208,96,30),{fill:ST,lw:12,sh:[-12,-18]})}ink(c,p=>poly(p,[[-170,300],[-150,170],[-90,220],[-40,140],[20,210],[80,130],[120,210],[165,180],[170,300]]),{fill:ST2,lw:12,sh:[-14,-16]})});
   for(let i=0;i<6;i++){const k=(t*.7+i/6)%1;ink(ctx,p=>ell(p,540+(hash(i)-.5)*170+k*40,1010-k*300,(22+34*k)*(1-k*.6),(20+30*k)*(1-k*.6)),{fill:mix('#5b5670','#c9c4d8',k),lw:6*(1-k)+1,sh:[-7,-9]})}
   const hk=inv(t,9.35,10.15);at(ctx,540+(hk<1?hk*30:30),hk<1?560-900*hk*(1-hk)+440*hk*hk:1000,hk*9.6+.2,.8,c=>robotHead(c,t))}
  // fist crater + dust in hook
  if(t<.9){ground(ctx,540,1350,190,.4);line(ctx,p=>{for(let i=0;i<9;i++){const a=i*Math.PI/8;p.moveTo(540+Math.cos(a)*130,1345+Math.sin(a)*26);p.lineTo(540+Math.cos(a+.1)*220,1350+Math.sin(a)*60);p.lineTo(540+Math.cos(a)*300,1352+Math.sin(a)*96)}},'rgba(30,20,50,'+(1-tw(t,.6,.9))+')',10)}
  puff(ctx,t,-.02,540,1400,{n:9,s:1.1,d:.7,c:'#e9e2d0'});debris(ctx,t,-.02,540,1330,{n:14,v:560,up:1,cs:['#35b552','#8a5a2c','#45cc62']});
  // LEFT -----------------------------------------------------------
  const gone=t>=7.05&&t<8.15;
  const lp=keys(t,[{v:pose('panic',{y:-20})},{t:.72,v:pose('shrug'),d:.2},{t:1.25,v:pose('lounge',{x:-20,y:8}),d:.3},{t:2.4,v:pose('stand',{hl:[-126,-190],hr:[70,-330],er:-40,fr:[64,-26],head:[0,8,-.12],lean:-.06}),d:.25},{t:3.45,v:pose('stand',{hl:[-20,-236],el:52,hr:[84,-236],er:-50,head:[-6,8,.16]}),d:.22},{t:4.7,v:pose('panic',{y:-34}),d:.1},{t:4.95,v:pose('shrug',{y:0}),d:.2},{t:5.4,v:pose('run',{x:-60,lean:-.1}),d:.2},{t:5.72,v:pose('stand',{x:20,rot:-.35,fr:[150,-190],kr:-10,fl:[-30,0],hl:[-160,-330],hr:[120,-350],sl:'open',sr:'open'}),d:.12},{t:5.9,v:pose('sit',{x:-10,rot:0,hl:[-120,-110],hr:[120,-110],sl:'open',sr:'open'}),d:.16},{t:6.45,v:pose('sit',{x:-10,hl:[-150,-240],hr:[150,-240],sl:'open',sr:'open'}),d:.2},{t:8.15,v:pose('sit',{hl:[-120,-110],hr:[120,-110]})},{t:9.4,v:pose('shrug'),d:.2},{t:10.2,v:pose('panic'),d:.12}]);
  const lf=keys(t,[{v:face('shock')},{t:.72,v:face('smug',{px:-.2}),d:.2,e:'io'},{t:1.35,v:face('smug',{py:.7,px:.2})},{t:2.4,v:face('cry')},{t:3.45,v:face('cry',{mouth:'open',mo:.6})},{t:4.7,v:face('shock',{py:-.6,px:.4}),d:.08},{t:5.35,v:face('effort')},{t:5.74,v:face('shock',{ps:.7})},{t:6.0,v:face('worry',{px:.6,py:.6})},{t:6.5,v:face('scream',{py:-.3}),d:.12},{t:8.15,v:face('shock',{ps:.5})},{t:9.0,v:face('shock',{px:.6})},{t:9.5,v:face('worry',{px:.8})},{t:10.2,v:face('scream'),d:.08}]);
  if(t>2.4&&t<3.45)lp.head=[0,8+Math.sin(t*20)*4,-.12+Math.sin(t*10)*.04];
  if(t>3.45&&t<4.7){const b=Math.sin(t*11);lp.hr=[84+b*26,-236-b*12];lp.head=[-6,8,.16+b*.05]}
  if(t>5.4&&t<5.72){const w=t*24;lp.fl=[-60,-Math.max(0,Math.sin(w))*60];lp.fr=[60,-Math.max(0,-Math.sin(w))*60]}
  const hurt=t>2.42&&t<11.8,cuff=t>2.42&&t<4.72;
  const outL={...L.outfit,hat:hurt?wrapHat:undefined};
  const grab=t>10.3;
  if(!gone&&!grab){const dr=t>=8.15&&t<8.5?lerp(-900,0,E.bounce(inv(t,8.15,8.5))):0;ground(ctx,LX+lp.x,gy+16,t>1.3&&t<2.4?165:115);
   drawChar(ctx,{...L,outfit:outL},lp,blink(lf,t),t,{x:LX,y:gy+14+dr,s:1.02,holdL:t>1.3&&t<2.35?phone(t):t>2.45&&t<3.45?crutch:t>3.5&&t<4.72?violin:null,holdR:t>3.5&&t<4.72?bow:null,front:cuff?castLeg(lp.fr[0],lp.fr[1]):null});
   if(t>8.5&&t<9.5)dizzy(ctx,t,LX,850,130)}
  if(t>1.35&&t<2.35)at(ctx,LX+170,gy+4,0,pop(t,1.35),c=>{ink(c,p=>rr(p,-44,-70,88,74,12),{fill:'#fff',lw:8,sh:[-8,-8]});c.fillStyle='#ff4f6d';c.fillRect(-9,-58,18,50);c.fillRect(-25,-42,50,18)});
  if(t>3.55&&t<4.7)for(let i=0;i<4;i++){const k=((t-3.55)*1.1+i*.25)%1;if((t-3.55)*1.1+i*.25<1&&i)continue;at(ctx,LX+110+k*90+Math.sin(k*8)*20,1010-k*330,Math.sin(t*6+i)*.3,Math.sin(k*3.1)*1.1,c=>{line(c,p=>{p.moveTo(14,-6);p.lineTo(14,-62);p.lineTo(44,-52)},INK,18);ink(c,p=>ell(p,0,0,18,14,-.3),{fill:'#7fdcff',lw:7,sh:0});line(c,p=>{p.moveTo(14,-6);p.lineTo(14,-62);p.lineTo(44,-52)},'#7fdcff',7)})}
  // left's ball
  if(t>4.95&&t<7.05){let bx=LX+190,by=gy-24,bs=.9,br=0;if(t>5.8){const k=tw(t,5.8,6.75,'out');bx=lerp(LX+170,rb[0]-60,k);by=lerp(gy-24,1262,k)-Math.abs(Math.sin(k*9))*26*(1-k);br=k*7;bs=lerp(.9,.82,k)}if(t>6.95){const k=inv(t,6.95,7.05);bx=lerp(rb[0]-60,LX,k);by=lerp(1262,1080,k);bs=lerp(.82,2.6,k);br+=k*9}ball(ctx,bx,by,bs*pop(t,4.95),br,0,t);}
  if(t>5.86&&t<6.4){const k=inv(t,5.86,6.4);at(ctx,LX+250+k*200,1200-k*120,k*8,1,c=>{ink(c,p=>poly(p,[[-20,-10],[20,-14],[24,8],[-18,14]]),{fill:'#4cc35a',lw:6})})}
  burst(ctx,t,5.92,LX,gy-20,120,{d:.22});puff(ctx,t,5.92,LX,gy,{n:8,s:1,c:'#dff5d8'});
  // RIGHT ----------------------------------------------------------
  const rp=keys(t,[{v:pose('panic',{y:-20})},{t:.7,v:pose('hips'),d:.2},{t:1.2,v:pose('shrug',{hl:[-120,-210],hr:[120,-210]}),d:.15},{t:1.42,v:pose('shrug',{sq:.9,head:[0,12,.1]}),d:.06},{t:1.62,v:pose('stand',{hl:[-130,-240],hr:[130,-240],sl:'open',sr:'open'}),d:.2},{t:2.45,v:pose('hips'),d:.15},{t:3.5,v:pose('stand',{hl:[-120,-160],hr:[120,-160],sq:.92,kl:30,kr:-30}),d:.2},{t:4.25,v:pose('point',{hr:[110,-470],er:26,lean:0}),d:.15},{t:4.72,v:pose('hips'),d:.12},{t:6.95,v:pose('panic',{hl:[-120,-330],hr:[120,-330]}),d:.1},{t:7.5,v:pose('hips',{lean:.04}),d:.25},{t:8.1,v:pose('stand',{x:-60,lean:-.3,fr:[-110,-70],kr:-60,fl:[0,0],hl:[-150,-330],hr:[120,-300],sl:'open',sr:'open'}),d:.4,e:'io'},{t:8.57,v:pose('stand',{x:10,y:-20,lean:-.32,fr:[176,-230],kr:10,fl:[-40,0],hl:[140,-300],hr:[-160,-250]}),d:.06},{t:9.2,v:pose('hips'),d:.25},{t:9.5,v:pose('cheer'),d:.2}]);
  const rf=keys(t,[{v:face('shock')},{t:.68,v:face('focus',{px:0,py:-.4}),d:.15},{t:1.42,v:face('shock',{ps:.6}),d:.05},{t:1.65,v:face('focus',{px:0,py:.7})},{t:2.35,v:face('angry',{px:.6})},{t:3.3,v:face('smug',{px:-.2})},{t:3.6,v:face('effort')},{t:4.25,v:face('happy')},{t:4.72,v:face('focus',{px:-.5,py:-.3}),d:.1},{t:6.95,v:face('shock',{px:-.6}),d:.08},{t:7.5,v:face('angry',{px:.4})},{t:8.05,v:face('rage',{red:.15,px:.5})},{t:8.58,v:face('rage',{red:0,mouth:'open',mo:.9,px:.6}),d:.05},{t:9.2,v:face('smug',{px:.4})},{t:9.5,v:face('joy')}]);
  let cx=RX,B=null;const fire=t<3.4?0:.35+.65*tw(t,3.4,4.2);
  if(t>.95&&t<1.42)B=[RX,lerp(500,820,E.in(inv(t,1.0,1.42))),t*4];else if(t<1.75&&t>=1.42){const k=inv(t,1.42,1.75);B=[RX+90*k,820-200*k*(1-k)*3+330*k*k,t*6]}
  else if(t>=1.75&&t<2.45){const u=(t-1.75)/.235,i=Math.floor(u),k=u-i,s=i%2?1:-1,y0=1175,x0=RX+s*78,x1=RX-s*78;B=[lerp(x1,x0,k),y0-190*4*k*(1-k)*.8,t*9];const f=s<0?'fr':'fl';const lift=Math.max(1-k*3,(k-.6)*2.5,0);const q=B[0]>RX?'fr':'fl';rp[q]=[q=='fr'?86:-86,-110*lift-6];rp.y=-6;void f}
  else if(t>=2.45&&t<3.45){cx=lerp(RX,RX-70,tw(t,2.4,2.55));const i=HIT.findIndex(h=>t<h+.35),h=HIT[Math.max(0,i)],pw=clamp((t-(h-.12))/.06),a=t<h?E.in(pw):1-E.out(inv(t,h+.04,h+.22));rp.fr=[lerp(48,150,a),lerp(0,-150,a)];rp.lean=-.2*a;rp.hl=[lerp(-66,-140,a),lerp(-168,-300,a)];const k=inv(t,h,h+.09),b=inv(t,h+.09,h+.28);if(t<h)B=[cx+140,1300-60*a,t*8];else if(i==2&&k>=1){B=[lerp(985,RX-20,E.out(inv(t,3.34,3.5))),lerp(1120,820,E.out(inv(t,3.34,3.5))),t*12]}else B=k<1?[lerp(cx+150,985,k),lerp(1230,1100,k),t*12]:[lerp(985,cx+140,b),lerp(1100,1300,b)-160*b*(1-b),t*8]}
  else if(t>=3.45&&t<4.25){const k=inv(t,3.62,4.2);rp.y-=1000*k*(1-k)*.85;rp.rot=-TAU*E.io(k);if(k>0&&k<1){rp.kl=50;rp.kr=-50;rp.fl=[-60,-50];rp.fr=[60,-50];rp.sq=1}const a=t*13;B=[RX+Math.cos(a)*lerp(20,190,Math.sin(Math.min(1,k*1.2)*3.14)),lerp(820,820,k)-60-180*Math.sin(k*3.14)*.4+Math.sin(a)*70,t*16];if(k<=0)B=[RX-20,810,t*16]}
  else if(t>=4.25&&t<4.72)B=[RX+112,1370-565,t*12];
  else if(t>=4.72&&t<8.6){const k=tw(t,4.72,4.95,'in');B=[lerp(RX+112,RX-152,k),lerp(805,gy-24,E.bounce(k)),t>8.1?0:-k*6];}
  // practice board
  if(t>2.38&&t<3.7){const hk=HIT.filter(h=>t>h+.08).length,dead=hk>2;if(!dead)at(ctx,1000,gy+6,.03*Math.sin(t*50)*Math.max(...HIT.map(h=>kick(t,h+.08,.2))),pop(t,2.38,.2),c=>{ink(c,p=>rr(p,-10,-190,20,196,6),{fill:'#8a5a2c',lw:9});ink(c,p=>ell(p,0,-262,112,112),{fill:'#fff',lw:10,sh:0});for(const[r,q]of[[84,'#ff4f6d'],[54,'#fff'],[27,'#ff4f6d']])ink(c,p=>ell(p,0,-262,r,r),{fill:q,lw:5,sh:0});if(hk)line(c,p=>{p.moveTo(-4,-262);p.lineTo(-50,-300);p.lineTo(-60,-350);p.moveTo(-4,-262);p.lineTo(40,-230);if(hk>1){p.lineTo(90,-250);p.moveTo(-4,-262);p.lineTo(-30,-200);p.lineTo(-10,-152);p.moveTo(-4,-262);p.lineTo(30,-330)}},INK,10)})}
  const shot=t>=8.58;const fl=t>=7.5;
  if(!(t>=3.45&&t<4.25&&false))ground(ctx,cx+(fl?-1:1)*rp.x,gy+16,112*(rp.y<-60?.7:1));
  if(t>3.4&&t<9.4){const a=fire*(t>8.05?1.5:.6)*(1-tw(t,9,9.4));ctx.save();ctx.globalAlpha=.6*clamp(a);for(let i=0;i<9;i++){const k=(t*1.6+hash(i))%1;ink(ctx,p=>ell(p,cx+(hash(i*3)-.5)*330,gy-k*620,(17-15*k),(24-20*k)),{fill:i%2?'#ffb01f':'#ff5a1c',lw:5,sh:0})}ctx.restore()}
  if(!(t>=3.45&&t<4.25))drawChar(ctx,R,rp,blink(rf,t,1),t,{x:cx,y:gy+14,s:1.02,flip:fl});
  else{const y0=rp.y,ro=rp.rot;rp.y=0;rp.rot=0;at(ctx,cx,gy+14+y0-280,ro,1,c=>drawChar(c,R,rp,rf,t,{x:0,y:280,s:1.02}))}
  if(B)ball(ctx,B[0],B[1],.95*(t<1.1?pop(t,.95,.2):1)*(1+.35*tw(t,8.0,8.5)*(fl?1:0)),B[2],t>=3.45?fire*(t>4.8&&t<8?.55:1):0,t);
  burst(ctx,t,1.42,RX,810,100,{d:.2,n:9});HIT.forEach((h,i)=>burst(ctx,t,h+.08,985,1110,i==2?190:100,{d:.24,n:9}));debris(ctx,t,3.33,1000,1110,{n:12,v:420,cs:['#fff','#ff4f6d','#8a5a2c']});
  if(t>1.42&&t<1.75)dizzy(ctx,t,RX,820,100,.8);
  // the shot
  if(shot&&t<8.92){const k=inv(t,8.6,8.92),bx=q=>lerp(RX-170,540,q)-190*Math.sin(q*3.14)*-.9,by=q=>lerp(1230,835,E.out(q)),s=q=>lerp(1.5,1.25,q);for(let i=7;i>0;i--){const q=k-i*.075;if(q>0)ink(ctx,p=>ell(p,bx(q),by(q),(50-i*5)*s(q),(50-i*5)*s(q)),{fill:['#fff07a','#ffb01f','#ff5a1c'][Math.min(2,Math.floor(i/2.6))],lw:7,sh:0})}if(k>0)ball(ctx,bx(k),by(k),s(k),t*30,1.25,t,Math.atan2(by(Math.max(0,k-.1))-by(k),bx(Math.max(0,k-.1))-bx(k)))}
  burst(ctx,t,8.6,RX-170,1220,230,{d:.24,c:'#ff8a1f'});burst(ctx,t,8.92,540,830,420,{d:.36,n:16});debris(ctx,t,8.93,540,830,{n:16,v:640,cs:[ST,ST2,YE,'#101a33']});
  if(t>8.92&&t<9.35){const k=inv(t,8.95,9.35);if(k>0)ball(ctx,540+k*60,830-900*k,1.1*(1-k*.75),t*20,1,t,Math.PI/2)}
  burst(ctx,t,9.35,540,850,560,{d:.45,n:18,c:'#ff8a1f'});debris(ctx,t,9.36,540,850,{n:26,v:820,d:1.15,f:(c,i)=>i%3?ink(c,p=>poly(p,[[-34,-20],[10,-32],[36,-4],[16,30],[-26,24]]),{fill:[ST,'#ff5a3a',YE][i%3],lw:8,sh:[-7,-8]}):ink(c,p=>{ell(p,0,0,26,26);ell(p,0,0,9,9)},{fill:ST2,lw:7,sh:0})});
  // trophy
  if(t>9.75){const k=E.bounce(inv(t,9.75,10.15));at(ctx,RX,lerp(100,640,k)-(t>10.15?Math.abs(Math.sin(t*7))*10:0),Math.sin(t*5)*.06,.98,cup)}
  confetti(ctx,t,9.45,480,1070,44);if(win>0)sparkles(ctx,t,win,620,560,420,760,10);
  // left hits the camera glass
  if(gone){const k=inv(t,7.05,7.14),sl=E.in(inv(t,7.4,8.12)),s=lerp(1,1.75,k);if(k>=1){ctx.save();ctx.globalAlpha=1-sl;line(ctx,p=>{for(let i=0;i<11;i++){const a=i*TAU/11+.2,r=250+230*hash(i);p.moveTo(330+Math.cos(a)*150,850+Math.sin(a)*150);p.lineTo(330+Math.cos(a+.08)*r*.8,850+Math.sin(a+.08)*r*.8);p.lineTo(330+Math.cos(a)*r*1.3,850+Math.sin(a)*r*1.3)}},'rgba(255,255,255,.85)',7);ctx.restore()}
   drawChar(ctx,{...L,outfit:outL},pose('panic',{hl:[-196,-430],hr:[196,-430],el:0,er:0,sl:'open',sr:'open',fl:[-120,-50],fr:[120,-50],kl:20,kr:-20,sq:1-.1*kick(t,7.14,.3)}),face('shock',{eye:1.35,ps:.5,mouth:'o',mo:1.2,sweat:0}),t,{x:lerp(LX,335,k),y:lerp(gy,1590,k)+sl*1300,s})
   if(t<7.7)at(ctx,lerp(LX,335,k)+0,lerp(1060,862,k)+sl*1300,0,1,c=>{line(c,p=>{for(let i=0;i<8;i++){const a=i*TAU/8;p.moveTo(Math.cos(a)*300,Math.sin(a)*300);p.lineTo(Math.cos(a)*360,Math.sin(a)*360)}},`rgba(255,255,255,${1-inv(t,7.1,7.6)})`,12)})}
  // rocket fist takes the loser for a ride
  if(t>10.0&&t<12.1){const off=t>11.55?t-11.55:0;const k=tw(t,10.0,10.3,'in'),c0=inv(t,10.3,11.6),a=-Math.PI/2+c0*TAU*1.0;const fx=t<10.3?lerp(-240,LX,k):LX+26+Math.sin(c0*TAU*1.5)*90,fy=t<10.3?lerp(700,900,k):lerp(900,770,E.out(Math.min(1,c0*2)))+Math.sin(t*11)*26,r=t<10.3?-1.2*(1-k):Math.sin(t*7)*.16;void a;
   if(grab)at(ctx,fx,fy+30+1700*off*off,r+Math.sin(t*13)*.14,1,c=>{lp.fl=[-60+Math.sin(t*22)*40,-30];lp.fr=[60+Math.sin(t*22+2)*40,-30];drawChar(c,{...L,outfit:outL},lp,lf,t,{x:0,y:600,s:.98})});
   if(!off)at(ctx,fx,fy,r,1,c=>{for(const[w,l,col]of[[52,190,'#ff4a1c'],[34,130,'#ffb01f'],[16,80,'#fff07a']])ink(c,p=>{p.moveTo(-w,-112);p.quadraticCurveTo(-w*.6+noise(t*20,w)*14,-112-l*.6,noise(t*24,w)*20,-112-l-noise(t*30,w)*24);p.quadraticCurveTo(w*.6,-112-l*.6,w,-112);p.closePath()},{fill:col,lw:w>40?9:0,sh:0})});if(!off)fist(ctx,fx,fy,r,.86,{})}
  // foreground fans
  for(let i=0;i<8;i++){const x=50+i*140,y=1900-Math.abs(Math.sin(t*8+i*2))*34*Math.max(.25,hype);at(ctx,x,y,0,1,c=>{const col=mix(CC[(i*2+1)%7],'#2a1040',.45);for(const q of[-1,1])if((i+q)%3)line(c,p=>{p.moveTo(q*44,30);p.lineTo(q*66,-92)},INK,34),line(c,p=>{p.moveTo(q*44,30);p.lineTo(q*66,-92)},col,20);ink(c,p=>{ell(p,0,0,52,52)},{fill:col,lw:9});ink(c,p=>rr(p,-70,46,140,140,40),{fill:darker(col,.2),lw:9})})}
  if(alarm>0){ctx.fillStyle=`rgba(255,30,60,${.09*blinkA})`;ctx.fillRect(-90,-90,W+180,H+180)}
  zoomLines(ctx,t,Math.max(kick(t,0,.7),kick(t,4.72,.4)*.6,kick(t,7.05,.45),zm*.75,kick(t,8.92,.5)),lerp(540,700,zm),1000);
  ctx.restore();
  labels(ctx,env,t,[0,7.05,10.3],[3.33,8.62,8.92]);
  flash(ctx,Math.max(kick(t,0,.32),kick(t,4.72,.2)*.4,kick(t,7.05,.2)*.7,kick(t,8.92,.22)*.9,kick(t,9.35,.25)*.7));
  if(t>8.45&&t<8.58)flash(ctx,.28,'20,5,40');
  // LOOP: rocket fist punches the camera
  if(t>11.55){const k=inv(t,11.55,12.2),s=lerp(.86,15,E.in(k));fist(ctx,lerp(LX+30,540,E.out(k)),lerp(700,930,k),lerp(-.4,0,k),s);const b=tw(t,12.12,12.24,'lin');if(b>0)flash(ctx,b,'30,6,24')}
 }};
function robotHead(c,t){ink(c,p=>rr(p,-160,-44,44,84,14),{fill:'#ff5a3a',lw:11});ink(c,p=>rr(p,116,-44,44,84,14),{fill:'#ff5a3a',lw:11});ink(c,p=>blob(p,[[0,-92],[104,-82],[138,-10],[116,78],[0,92],[-116,78],[-138,-10],[-104,-82]],true,.85),{fill:rad(c,-50,-50,10,230,'#e2ebf8',[.5,ST],ST2),lw:12,sh:[-18,-18],hi:[9,10]});ink(c,p=>rr(p,-108,-48,216,72,32),{fill:'#1a1030',lw:10,sh:0});line(c,p=>{for(const X of[-48,48]){p.moveTo(X-18,-30);p.lineTo(X+18,6);p.moveTo(X+18,-30);p.lineTo(X-18,6)}},'#ff5a5a',11);ink(c,p=>rr(p,-50,42,100,24,10),{fill:'#1a1030',lw:9,sh:0});const s=P(p=>{for(let i=0;i<=6;i++)p[i?'lineTo':'moveTo'](i%2?22:-22,96+i*13)});line(c,s,INK,24);line(c,s,ST,10)}
