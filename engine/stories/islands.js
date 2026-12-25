// LATER vs NOW — a monster wave is coming. One scrolls, one builds a boat.
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,blob,poly,ell,rr,P,ink,line,at,lin,rad,label,fitSize,shake,cloud,ground} from '../rt.js';
import {drawChar,pose,face,blink} from '../rig.js';
const LX=262,RX=812;
const wood='#c98645',wood2='#e6ae69';
function palm(ctx,x,y,t,s=1,storm=0,cut=0){at(ctx,x,y,0,s,c=>{const sw=Math.sin(t*1.6)*8+storm*(26+noise(t*3)*22);
 c.save();if(cut>0){c.translate(0,-46);c.rotate(E.in(cut)*1.45);c.translate(0,46)}
 const top=[52+sw,-600];const tr=P(p=>{p.moveTo(-34,10);p.bezierCurveTo(-34,-200,-2+sw*.2,-420,top[0]-20,top[1]);p.lineTo(top[0]+22,top[1]);p.bezierCurveTo(44+sw*.2,-420,20,-200,38,10);p.closePath()});
 ink(c,tr,{fill:'#b9783f',lw:9,sh:[-16,-4],inside:c=>line(c,p=>{for(let i=0;i<15;i++){const k=i/15,xx=lerp(0,top[0],k*k),yy=lerp(-14,top[1],k);p.moveTo(xx-44,yy+6);p.quadraticCurveTo(xx,yy+20,xx+46,yy)}},'#7f4c22',6)});
 const leaf=(a,l,col)=>{const w=Math.sin(t*2.2+a*3)*.05+storm*(.16+noise(t*5,a)*.1);at(c,top[0],top[1],a+w,1,c=>{ink(c,p=>{p.moveTo(0,0);p.bezierCurveTo(l*.3,-62,l*.78,-46,l,56);const n=6;for(let i=n;i>0;i--){const k=i/n-.08,x=l*k,y=lerp(0,52,k*k)-6;p.lineTo(x+4,y+40*Math.sin(Math.min(1,k*1.3)*3)+16);p.lineTo(x-l*.06,y)}p.closePath()},{fill:col,lw:8,sh:[0,-16]});line(c,p=>{p.moveTo(6,-2);p.bezierCurveTo(l*.3,-36,l*.7,-24,l*.92,34)},'#1f7a35',5)})};
 for(const[a,l]of[[-2.75,220],[-2.1,200],[-.95,210],[-.25,230]])leaf(a,l,'#2fa548');
 c.save();c.scale(-1,1);c.translate(-top[0]*2,0);for(const[a,l]of[[-.5,215],[.25,190]])leaf(a,l,'#45c45a');c.restore();for(const[a,l]of[[-.62,215],[.2,185]])leaf(a,l,'#45c45a');
 for(const[x,y]of[[-24,14],[24,20],[0,34]])ink(c,p=>ell(p,top[0]+x,top[1]+y,24,24),{fill:'#7a4524',lw:7,sh:[-6,-7]});c.restore()})}
function islet(ctx,x,y,t,o){at(ctx,x,y,0,1,c=>{ink(c,p=>{p.moveTo(-268,210);p.bezierCurveTo(-262,90,-206,10,-90,-6);p.bezierCurveTo(-20,-16,70,-14,120,-2);p.bezierCurveTo(212,14,262,96,268,210);p.closePath()},{fill:lin(c,0,-10,0,200,'#ffe7a3','#f4c56c'),lw:9,sh:[-30,-4],sa:.12,inside:c=>{c.fillStyle='rgba(190,120,40,.35)';for(let i=0;i<34;i++){c.beginPath();c.arc(hash(i+o)*480-240,hash(i*3+o)*170+14,2+hash(i*7)*3,0,TAU);c.fill()}line(c,p=>{p.moveTo(-160,72);p.quadraticCurveTo(-90,54,-30,74);p.moveTo(50,46);p.quadraticCurveTo(120,34,170,62)},'rgba(200,130,50,.45)',6)}})})}
export function shark(ctx,x,y,r,s,open,t){at(ctx,x,y,r,s,c=>{ink(c,p=>{p.moveTo(150,40);p.lineTo(238,-44);p.quadraticCurveTo(222,40,250,120);p.quadraticCurveTo(196,94,150,76);p.closePath()},{fill:'#5f7f9e',lw:10});ink(c,p=>{p.moveTo(-10,-92);p.quadraticCurveTo(40,-190,92,-196);p.quadraticCurveTo(80,-120,104,-62);p.closePath()},{fill:'#5f7f9e',lw:10});
 const up=-.38*open,dn=.42*open;
 at(c,-20,24,dn,1,c=>ink(c,p=>{p.moveTo(40,-6);p.lineTo(-140,-8);p.quadraticCurveTo(-190,4,-160,34);p.quadraticCurveTo(-60,84,60,64);p.closePath()},{fill:'#eef5fa',lw:10,sh:[0,-14]}));
 if(open>.05){ink(c,p=>{p.moveTo(30,18);p.lineTo(-150*Math.cos(up),-150*Math.sin(-up)*-1+20);p.lineTo(-150*Math.cos(dn),150*Math.sin(dn)*-1*-1+20);p.closePath()},{fill:'#7c1530',lw:0,sh:0})}
 at(c,-20,24,dn,1,c=>{for(let i=0;i<6;i++)ink(c,p=>poly(p,[[-146+i*27,-4],[-132+i*27,-34],[-118+i*27,-4]]),{fill:'#fff',lw:5,sh:0})});
 ink(c,p=>blob(p,[[20,-96],[100,-66],[170,10],[172,68],[110,84],[30,92],[10,40],[20,0]]),{fill:'#7fa3c4',lw:10,sh:0,inside:c=>{c.fillStyle='#eef5fa';c.beginPath();c.ellipse(70,96,130,46,-.1,0,TAU);c.fill()}});
 at(c,-20,24,up,1,c=>{ink(c,p=>{p.moveTo(60,-118);p.bezierCurveTo(-20,-136,-130,-104,-206,-40);p.quadraticCurveTo(-218,-14,-190,-4);p.lineTo(46,6);p.closePath()},{fill:'#7fa3c4',lw:10,sh:0,hi:[8,16],ha:.25});for(let i=0;i<7;i++)ink(c,p=>poly(p,[[-184+i*27,-3],[-170+i*27,30],[-156+i*27,-2]]),{fill:'#fff',lw:5,sh:0});
  ink(c,p=>ell(p,-62,-64,23,25),{fill:'#fff',lw:7,sh:0});c.fillStyle=INK;c.beginPath();c.arc(-68,-62,11,0,TAU);c.fill();line(c,p=>{p.moveTo(-100,-94);p.lineTo(-38,-84)},INK,13)});
 c.fillStyle='#7fa3c4';c.beginPath();c.ellipse(30,-34,46,56,0,0,TAU);c.fill();line(c,p=>{for(let i=0;i<3;i++){p.moveTo(74+i*20,-22);p.quadraticCurveTo(62+i*20,6,76+i*20,32)}},'#41617f',7);
 at(c,64,62,.4+Math.sin(t*16)*.2,1,c=>ink(c,p=>{p.moveTo(-24,0);p.quadraticCurveTo(0,70,64,92);p.quadraticCurveTo(50,30,36,-6);p.closePath()},{fill:'#5f7f9e',lw:9}))})}
function boat(ctx,x,y,r,t,o){at(ctx,x,y,r,1,c=>{const pl=o.planks;
 if(o.mast>0){c.save();c.translate(52,0);c.save();c.translate(0,-40);c.scale(1,E.back(o.mast));ink(c,p=>rr(p,-11,-560,22,560,8),{fill:wood});c.restore();
  if(o.sail>0){const b=Math.sin(t*3)*10;const h=390*E.back(o.sail);ink(c,p=>{p.moveTo(14,-586);p.quadraticCurveTo(150+b,-586+h*.45,176,-586+h);p.quadraticCurveTo(90,-560+h,14,-586+h);p.closePath()},{fill:'#fff8ea',lw:9,sh:[-20,-6],sa:.13,inside:c=>{c.fillStyle='#ff5a36';c.fillRect(0,-500,240,64);c.fillRect(0,-372,240,64)}});ink(c,p=>{p.moveTo(-14,-560);p.quadraticCurveTo(-120-b,-560+h*.5,-138,-600+h);p.lineTo(-14,-600+h);p.closePath()},{fill:'#ffd23e',lw:9,sh:[-12,-6]})
   ;const f=Math.sin(t*9)*9;ink(c,p=>{p.moveTo(6,-604);p.quadraticCurveTo(44,-640+f,92,-606-f);p.quadraticCurveTo(50,-588+f,6,-570);p.closePath()},{fill:'#29b6a6',lw:7,sh:0})}c.restore()}
 o.crew?.(c);
 const N=4;for(let i=0;i<N;i++){const k=clamp(pl-i);if(k<=0)continue;const w0=196-i*3,yy=62-i*36,tp=lerp(150,214,(i+1)/N),bt=lerp(150,214,i/N);at(c,0,yy-(1-E.out(k))*170,(1-E.out(k))*(i%2?.5:-.5),1,c=>ink(c,p=>{p.moveTo(-tp-8,-36);p.lineTo(tp+14,-36);p.lineTo(bt+6,2);p.lineTo(-bt,2);p.closePath()},{fill:i%2?wood:wood2,lw:9,sh:[0,-8],inside:c=>{line(c,p=>{p.moveTo(-150,-14);p.quadraticCurveTo(-60,-24,20,-14);p.moveTo(60,-20);p.lineTo(140,-16)},'rgba(110,60,20,.45)',5);c.fillStyle='#5b3414';for(const s of[-1,1]){c.beginPath();c.arc(s*(bt-24),-18,6,0,TAU);c.fill()}}}))}
 })}
const phoneProp=(t)=>c=>{at(c,10,-24,-.1,1.42,c=>{ink(c,p=>rr(p,-26,-48,52,92,11),{fill:'#262a3a',lw:7,sh:0});c.fillStyle='#8df0ff';c.beginPath();c.roundRect(-18,-39,36,72,5);c.fill();c.save();c.beginPath();c.roundRect(-18,-39,36,72,5);c.clip();const o=(t*120)%46;for(let i=-1;i<3;i++){c.fillStyle=['#ff5a7a','#ffd23e','#7b52d6'][((i+Math.floor(t*120/46)*2)%3+3)%3];c.fillRect(-14,-36+i*46-o+20,28,34)}c.restore()})};
const axe=c=>{ink(c,p=>rr(p,-8,-120,16,160,7),{fill:wood});ink(c,p=>{p.moveTo(4,-122);p.quadraticCurveTo(48,-138,70,-150);p.quadraticCurveTo(88,-106,66,-62);p.quadraticCurveTo(40,-78,4,-82);p.closePath()},{fill:'#dfe8f0',sh:[-10,-6],hi:[5,5]});ink(c,p=>rr(p,-18,-124,30,46,6),{fill:'#e5332e',lw:7})};
const hammer=c=>{ink(c,p=>rr(p,-8,-96,16,130,7),{fill:wood});ink(c,p=>rr(p,-38,-126,82,42,10),{fill:'#8d99ab',sh:[-6,-10],hi:[5,6]})};
const capHat=c=>at(c,4,-118,-.08,1,c=>{ink(c,p=>blob(p,[[-92,-34],[0,-74],[92,-34],[84,6],[0,12],[-84,6]]),{fill:'#fff',sh:[-10,-12]});ink(c,p=>rr(p,-82,-8,164,30,8),{fill:'#1f3a7a'});ink(c,p=>{p.moveTo(-74,20);p.quadraticCurveTo(0,58,74,20);p.closePath()},{fill:'#1c1c2c',sh:0});ink(c,p=>ell(p,0,-22,18,18),{fill:'#ffd23e',lw:6})});
const STAGE_T=[2.55,2.95,3.35,3.75];
export default {id:'islands-later-now',theme:'procrastination',dur:12,labels:['LATER','NOW'],altLabels:[['SCROLL','BUILD'],['EXCUSES','ACTION'],['WAIT','WORK']],
 cast:{left:['sloth','raccoon','fox'],right:['beaver','fox','raccoon']},
 hooks:['The wave was always coming.','Same island. Same warning. Two choices.','He had the same 10 seconds.'],
 captions:['He laughed at the one who started early. Then the water came. 🌊\n\nWhat are you still leaving for "later"?','You don\'t need more time. You need to start. ⛵\n\nSend this to the friend who says "tomorrow".'],
 tags:['motivation','procrastination','discipline','hardwork','animation','cartoon','mindset'],musicMood:'intense phonk',coverT:9.35,coverText:'TOO LATE',
 sfx:[{t:0,type:'thunder',gain:1},{t:.02,type:'boom'},{t:.12,type:'gasp',gain:.8},{t:1.05,type:'boing',gain:.7},{t:1.35,type:'chop'},{t:1.65,type:'chop'},{t:1.95,type:'chop'},{t:2.05,type:'whoosh'},{t:2.45,type:'impact',gain:.8},{t:2.6,type:'hammer'},{t:3,type:'hammer'},{t:3.4,type:'hammer'},{t:3.8,type:'hammer'},{t:3.0,type:'notification',gain:.6,pan:-.5},{t:3.6,type:'laugh',gain:.6,pan:-.5},{t:4.15,type:'boing'},{t:4.5,type:'whoosh'},{t:4.7,type:'ding'},{t:4.8,type:'splash',pan:-.4,gain:.7},{t:5,type:'growl',gain:.6,pan:-.4},{t:5.6,type:'heartbeat'},{t:6.0,type:'heartbeat'},{t:6.2,type:'riser',gain:.8},{t:7,type:'thunder'},{t:7.05,type:'wave'},{t:7.15,type:'scream',pan:-.4},{t:8.05,type:'splash',pan:-.4},{t:8.3,type:'bite',pan:-.4},{t:8.6,type:'sparkle',pan:.4},{t:8.7,type:'laugh',gain:.7,pan:.4},{t:9.35,type:'splash',pan:-.4},{t:9.6,type:'bite',pan:-.4},{t:9.55,type:'scream',gain:.8,pan:-.4},{t:10.7,type:'riser',gain:.7},{t:11.25,type:'splash'},{t:11.45,type:'growl'},{t:11.78,type:'bite',gain:1.1}],
 drops:[0,7],
 draw(ctx,t,env){
  const storm=t<1.1?lerp(1,.0,tw(t,.55,1.1)):tw(t,4.4,6.8), sunR=tw(t,8,9.2), lvl=lerp(0,150,tw(t,1.4,6.6,'lin'))+lerp(0,170,tw(t,6.9,8.1));
  const flash=Math.max(kick(t,0,.16)*.8,kick(t,.42,.2)*.5,kick(t,7,.35),kick(t,5.8,.2)*.6);
  ctx.save();shake(ctx,t,20*kick(t,0,.9)+7*kick(t,2.45,.3)+18*kick(t,7,.8)+9*kick(t,8.3,.3)+9*kick(t,9.6,.3));
  // camera: slow push, punch-ins
  const z=1.03+.03*tw(t,0,12,'lin')+.05*kick(t,7,.6)+.04*kick(t,4.5,.4);ctx.translate(W/2,960);ctx.scale(z,z);ctx.translate(-W/2,-960);
  // sky
  ctx.fillStyle=lin(ctx,0,0,0,1150,mix('#0a86f0','#1d2547',storm),mix('#39b6ff','#3d4a78',storm),mix('#b9efff','#8c7fa8',storm));ctx.fillRect(-60,-60,W+120,1300);
  at(ctx,900,560,t*.1,1,c=>{c.globalAlpha=1-storm*.95;for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillStyle='rgba(255,240,150,.35)';c.beginPath();c.moveTo(-26,-90);c.lineTo(26,-90);c.lineTo(60,-300);c.lineTo(-60,-300);c.fill()}c.fillStyle='#ffe45c';c.beginPath();c.arc(0,0,84,0,TAU);c.fill();c.globalAlpha=1});
  const cc=mix('#ffffff','#5b6390',storm),c2=mix('#cfe6ff','#363d66',storm);
  for(const[x,y,s,v]of[[160,120,1.05,9],[830,90,.9,-7],[520,520,.6,12],[80,600,.55,8],[940,470,.7,-10]])cloud(ctx,x+Math.sin(t*.52)*v*3,y,s,cc,c2);
  // lightning
  for(const[a,x]of[[0,300],[.42,760],[5.8,420],[7,240]])if(t>=a&&t<a+.16){ctx.save();ctx.translate(x,120);const b=P(p=>poly(p,[[20,0],[-60,240],[-6,228],[-90,520],[74,180],[20,192],[96,0]]));ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=34;ctx.lineJoin='round';ctx.stroke(b);ink(ctx,b,{fill:'#fff6a8',sh:0,lw:7});ctx.restore()}
  // sea far
  const sea=mix('#1fa7d8','#27406e',storm),sea2=mix('#58d0ee','#4a6a9c',storm);
  ctx.fillStyle=lin(ctx,0,900,0,1500,sea2,sea);ctx.fillRect(-60,905,W+120,1100);
  // monster wave on horizon
  const mw=t<1.4?lerp(.62,.18,tw(t,.6,1.4)):lerp(.18,1,tw(t,2,7.1,'in'))*(1-tw(t,7.4,8.6)*.72);
  at(ctx,W/2,945,0,1,c=>{const h=760*mw,top=x=>-h*(.95+.13*Math.sin(x*.0125+1)+.05*Math.sin(x*.03+t*2))*Math.max(0,1-(Math.abs(x)/690)**5);
   ink(c,p=>{p.moveTo(-690,60);for(let x=-680;x<=680;x+=34)p.lineTo(x,top(x));p.lineTo(690,60);p.closePath()},{fill:lin(c,0,-h,0,60,mix('#4fc6e8','#3a5f98',storm),mix('#157fb8','#1a2c56',storm)),lw:10,sh:0,inside:c=>line(c,p=>{for(let i=-6;i<=6;i++){p.moveTo(i*105,60);p.bezierCurveTo(i*100+10,-h*.3,i*88+30,-h*.6,i*78+40,-h*.9)}},'rgba(255,255,255,.2)',12)});
   const f=[];for(let i=0;i<=20;i++){const x=-620+i*62;f.push([x,top(x)+Math.sin(t*5+i)*7,lerp(24,56,mw)*(.75+.45*hash(i))])}
   c.fillStyle=INK;for(const[x,y,r]of f){c.beginPath();c.arc(x,y,r+7,0,TAU);c.fill()}c.fillStyle=mix('#ffffff','#d5dcf2',storm);for(const[x,y,r]of f){c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}c.fillStyle='rgba(120,170,220,.4)';for(const[x,y,r]of f){c.beginPath();c.arc(x+r*.2,y+r*.35,r*.6,0,TAU);c.fill()}});
  // sun breaks through on the winner's side
  if(sunR>0){ctx.save();ctx.globalAlpha=sunR;ctx.fillStyle=lin(ctx,470,0,650,0,'rgba(66,178,255,0)','rgba(66,184,255,1)');ctx.fillRect(400,-60,760,1080);at(ctx,905,600,t*.15,.6+.4*sunR,c=>{for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillStyle='rgba(255,240,150,.4)';c.beginPath();c.moveTo(-26,-90);c.lineTo(26,-90);c.lineTo(66,-330);c.lineTo(-66,-330);c.fill()}c.fillStyle='#ffe45c';c.beginPath();c.arc(0,0,96,0,TAU);c.fill()});cloud(ctx,980,150+(1-sunR)*-120,.8);ctx.restore()}
  const wv=(y,a,f,ph,col,foam)=>{const p=P(p=>{p.moveTo(-80,H+80);for(let x=-80;x<=W+80;x+=36)p.lineTo(x,y+Math.sin(x*f+t*2.6+ph)*a+Math.sin(x*f*2.3-t*TAU/6*2+ph)*a*.35);p.lineTo(W+80,H+80);p.closePath()});ctx.fillStyle=col;ctx.fill(p);line(ctx,P(p=>{for(let x=-80;x<=W+80;x+=36){const q=y+Math.sin(x*f+t*2.6+ph)*a+Math.sin(x*f*2.3-t*TAU/6*2+ph)*a*.35;x==-80?p.moveTo(x,q):p.lineTo(x,q)}}),foam,9)};
  const big=1+storm*1.6;
  wv(1010,9*big,.011,0,mix('#2fb6e0','#2f4d80',storm),'rgba(255,255,255,.7)');
  if(sunR>0)wv(1010,9*big,.011,0,lin(ctx,470,0,680,0,'rgba(40,190,240,0)',`rgba(40,190,240,${.8*sunR})`),'rgba(0,0,0,0)');wv(1150-lvl*.2,11*big,.009,2,mix('#1d9fd2','#27406e',storm),'rgba(255,255,255,.55)');
  if(sunR>0)wv(1150-lvl*.2,11*big,.009,2,lin(ctx,470,0,680,0,'rgba(40,190,240,0)',`rgba(40,190,240,${.75*sunR})`),'rgba(0,0,0,0)');
  // ISLES
  const L=env.cast.left,R=env.cast.right,gy=1370;
  palm(ctx,LX-150,gy+10,t,1.02,storm);
  const cut=tw(t,1.98,2.45,'lin');if(t<2.75){ctx.save();ctx.globalAlpha=1-tw(t,2.5,2.75);palm(ctx,RX+130,gy+10,t,1.02,storm*.4,cut);ctx.restore()}
  islet(ctx,LX,gy,t,1);islet(ctx,RX,gy,t,9);
  if(t>2)ink(ctx,p=>rr(p,RX+106,gy-44,58,54,8),{fill:'#b9783f',lw:8});if(t>2)ink(ctx,p=>ell(p,RX+135,gy-44,29,10),{fill:'#f0cf95',lw:6,sh:0});
  // LEFT: beach towel, drink, character
  const hugT=tw(t,7.0,7.3),jump=t>7.05;
  const drink=c=>{ink(c,p=>ell(p,0,0,34,32),{fill:'#7a4524'});ink(c,p=>ell(p,0,-19,27,10),{fill:'#fff',lw:6,sh:0});line(c,p=>{p.moveTo(6,-20);p.lineTo(26,-70);p.lineTo(46,-76)},'#ff5a7a',9)};
  if(t<8.6){const fl=tw(t,5.6,8.4,'lin');at(ctx,LX+4+fl*70,gy+26-(t>5.4?(lvl-130)*.9:0),fl*.3,1,c=>ink(c,p=>{p.moveTo(-190,-12);p.lineTo(200,-12);p.lineTo(226,30);p.lineTo(-206,30);p.closePath()},{fill:'#ff5a7a',lw:8,inside:c=>{c.fillStyle='#fff';for(let i=-4;i<5;i++)c.fillRect(i*56,-20,24,60)}}));at(ctx,LX+196+fl*60,gy-8-(t>5.4?(lvl-120)*.9:0),Math.sin(t*3)*.2*fl,1,drink)}
  const lp=keys(t,[{v:pose('panic',{x:0,y:0})},{t:.75,v:pose('shrug',{})},{t:1.25,v:pose('lounge',{x:-26,y:12,hl:[-6,-120],el:-34,hr:[138,-232],er:34}),d:.45},{t:4.85,v:pose('sit',{hl:[-120,-150],hr:[96,-120],y:4}),d:.25},{t:5.7,v:pose('hips',{y:-4}),d:.35},{t:6.35,v:pose('point',{y:-14,hr:[170,-300]}),d:.3},{t:7.02,v:pose('panic',{y:-40}),d:.14},{t:7.25,v:pose('hug',{x:-24,y:-205,hl:[-104,-250],hr:[-78,-196],el:30,er:46,fl:[-86,-54],fr:[-52,-10],kl:-30,kr:-40,head:[22,-34,.1]}),d:.55,e:'io'}]);
  const lf=keys(t,[{v:face('shock')},{t:.72,v:face('smug',{px:-.3}),d:.2,e:'io'},{t:1.5,v:face('smug',{py:.25,px:.8})},{t:3.45,v:face('joy'),d:.12},{t:4.25,v:face('sleepy')},{t:4.85,v:face('worry',{py:1,px:0}),d:.12},{t:5.55,v:face('angry',{px:.9}),d:.2},{t:6.4,v:face('rage',{px:.9})},{t:7,v:face('scream'),d:.1}]);
  if(jump){lp.y-=Math.abs(Math.sin(t*9))*10+46*kick(t,8.25,.45)+46*kick(t,9.55,.45)+(lvl-200)*.3;lp.rot=noise(t*12)*.03}
  if(!jump)ground(ctx,LX+(t<1.4||t>4.9?0:30),gy+16,t>1.3&&t<4.9?170:110);
  const ph=t>1.35&&t<4.8;if(ph){const s=Math.sin(t*7)*5;lp.hr=[lp.hr[0],lp.hr[1]+s]}
  drawChar(ctx,L,lp,blink(lf,t),t,{x:LX+(jump?-6:0),y:gy+14,s:1.02,holdR:ph?phoneProp(t):null});
  // RIGHT
  const float=t>6.6?(lvl-138)*1.05:0,bob=t>6.8?Math.sin(t*3.1)*16:0,tilt=t>6.8?Math.sin(t*3.1+1)*.055:0,by=gy-18-float+bob;
  const planks=STAGE_T.reduce((a,s)=>a+tw(t,s-.12,s+.08,'lin'),0),aboard=t>6.55;
  const crewP=keys(t,[{v:pose('panic')},{t:.7,v:pose('hips'),d:.2},{t:.95,v:pose('work'),d:.2},{t:4.3,v:pose('point',{hr:[120,-430],er:-20,sr:'fist'}),d:.25},{t:4.8,v:pose('hips')},{t:5.5,v:pose('shrug',{flip:1,hl:[-170,-330],hr:[70,-160]}),d:.25},{t:6.45,v:pose('stand',{y:-120,hl:[-140,-360],hr:[140,-360],sl:'open',sr:'open',el:-20,er:20}),d:.25},{t:7.1,v:pose('stand',{hl:[-70,-165],el:60,hr:[126,-420],er:44,sr:'open'}),d:.3},{t:8.55,v:pose('cheer')}]);
  const crewF=keys(t,[{v:face('shock')},{t:.68,v:face('angry',{px:0,mouth:'flat'}),d:.15},{t:1.15,v:face('effort')},{t:4.45,v:face('happy')},{t:5.45,v:face('worry',{px:-.9,sweat:0})},{t:6.4,v:face('happy')},{t:7.1,v:face('smug',{px:-.6,eye:.75})},{t:8.5,v:face('joy')}]);
  if(!aboard){
   if(planks>0||t>4)boat(ctx,RX+34,by,0,t,{planks,mast:tw(t,4.05,4.35,'lin'),sail:tw(t,4.5,4.85,'lin')});
   let cx=RX-70,hold=null;
   if(t>1&&t<2.1){const k=((t-1.05)/.3)%1,sw=k<.55?lerp(-.9,-1.7,E.out(k/.55)):lerp(-1.7,.55,E.in((k-.55)/.45));crewP.hl=[40+Math.cos(sw)*60,-196+Math.sin(sw)*50];crewP.hr=[74+Math.cos(sw)*70,-200+Math.sin(sw)*66];crewP.holdRotR=sw+1.35;crewP.lean=.1+.14*(sw+1);hold=axe;cx=RX-24}
   else if(t>=2.1&&t<4.05){const n=STAGE_T.find(s=>t<s+.12)??9,k=clamp(1-(n-t)/.4),sw=lerp(-1.6,.5,E.in(k));crewP.hr=[96+Math.cos(sw)*58,-215+Math.sin(sw)*76];crewP.hl=[96,-120];crewP.holdRotR=sw+1.2;crewP.lean=.14+.08*k;hold=hammer;cx=RX-118}
   else if(t>=4.05)cx=lerp(RX-118,RX+10,tw(t,6.35,6.6));
   if(t>4.05)crewP.y-=140*Math.sin(Math.PI*inv(t,6.3,6.6));
   ground(ctx,cx,gy+16,110);drawChar(ctx,R,crewP,blink(crewF,t,1),t,{x:cx,y:gy+14,s:1.02,holdR:hold});
   for(const s of STAGE_T)if(t>s&&t<s+.25)at(ctx,RX+34,gy+10-STAGE_T.indexOf(s)*36,0,1+tw(t,s,s+.25)*1.2,c=>{c.globalAlpha=1-inv(t,s,s+.25);line(c,p=>{for(let i=0;i<8;i++){const a=i*TAU/8+.2;p.moveTo(Math.cos(a)*36,Math.sin(a)*36);p.lineTo(Math.cos(a)*66,Math.sin(a)*66)}},'#fff6a8',11);c.globalAlpha=1});
  }else boat(ctx,lerp(RX+34,RX-10,tw(t,6.8,8.4)),by,tilt,t,{planks:4,mast:1,sail:1,crew:c=>{drawChar(c,{...R,outfit:{...R.outfit,hat:t>7.3?capHat:undefined}},{...crewP,y:crewP.y-(t>8.5?Math.abs(Math.sin(t*7))*34:0)},blink(crewF,t,1),t,{x:-74,y:18,s:.98})}});
  for(const s of[1.35,1.65,1.95])for(let i=0;i<6;i++){const k=(t-s)/.5;if(k>0&&k<1)at(ctx,RX+110-hash(i+s)*150*k,gy-150-160*k*hash(i*3+s)*2+260*k*k,k*9+i,1,c=>ink(c,p=>rr(p,-13,-7,26,14,3),{fill:wood2,lw:5,sh:0}))}
  // golden light on winner
  if(sunR>0){ctx.save();ctx.globalAlpha=sunR*.5;ctx.globalCompositeOperation='screen';for(let i=0;i<5;i++){const a=.2+i*.16+Math.sin(t+i)*.02;ctx.fillStyle=lin(ctx,980,-60,600,1400,'rgba(255,225,120,.75)','rgba(255,200,80,0)');ctx.beginPath();ctx.moveTo(1000,-80);ctx.lineTo(1100-Math.sin(a)*1700,1500);ctx.lineTo(1100-Math.sin(a+.075)*1700,1500);ctx.fill()}ctx.restore();
   for(let i=0;i<9;i++){const k=(t*.8+hash(i))%1,s=Math.sin(k*3.14)*sunR;at(ctx,i%2?590+hash(i*5)*60:985+hash(i*5)*60,600+hash(i*9)*640,k*2,s*(.6+hash(i)*.7),c=>ink(c,p=>poly(p,[[0,-34],[8,-8],[34,0],[8,8],[0,34],[-8,8],[-34,0],[-8,-8]]),{fill:'#fff3a0',lw:5,sh:0}))}}
  // SHARKS (left)
  const fin=(x,y,d,s=1)=>at(ctx,x,y,0,[d*s,s],c=>ink(c,p=>{p.moveTo(-52,30);p.quadraticCurveTo(-20,-60,46,-88);p.quadraticCurveTo(28,-26,48,30);p.closePath()},{fill:'#5f7f9e',lw:9,hi:[6,7]}));
  const front=1520-lvl;
  if(t>5.1&&t<11.3){const a=(t-5.1)*1.7,k=tw(t,5.1,5.6);for(const o of[0,Math.PI]){const x=LX+20+Math.cos(a+o)*240,d=Math.sin(a+o)>0?1:-1;if(Math.sin(a+o)<=0||t<7.2)fin(x,front-6+Math.sin(a+o)*30+(1-k)*120,d,.95)}}
  for(const[s,x0]of[[8.0,430],[9.3,440]]){const k=inv(t,s,s+.95);if(k>0&&k<1){const px=lerp(x0+30,x0-150,k),py=front+130-430*4*k*(1-k)*.82;shark(ctx,px,py,lerp(.75,-.55,k),.92,k<.42?1:clamp(1-(k-.42)*14)+.02,t)}}
  // front water
  wv(front+18,13*big*.8,.0085,1,mix('rgb(0,0,0)'.startsWith('#')?'#fff':'#1593cc','#213a68',storm),'#ffffff');
  ctx.globalAlpha=.55;wv(front+110,14,.0075,4,mix('#0f7fb8','#1a2f58',storm),'rgba(255,255,255,.35)');ctx.globalAlpha=1;wv(front+230,14,.007,0,mix('#0b6da6','#152648',storm),'rgba(255,255,255,.22)');
  if(sunR>0)wv(front+18,13*big*.8,.0085,1,lin(ctx,470,0,680,0,'rgba(40,190,240,0)',`rgba(40,190,240,${.62*sunR})`),'rgba(0,0,0,0)');
  {const k=((t+.6)%6)/6,x=lerp(-300,1400,k);if(t>1.2&&t<11.4)at(ctx,x,front+300+Math.sin(t*2)*20,0,[-1.15,1.15],c=>{c.fillStyle='rgba(4,14,44,.38)';c.beginPath();c.ellipse(0,0,190,52,0,0,TAU);c.moveTo(30,-30);c.quadraticCurveTo(60,-120,100,-120);c.lineTo(90,-20);c.moveTo(150,0);c.lineTo(250,-80+Math.sin(t*9)*14);c.lineTo(228,0);c.lineTo(250,70+Math.sin(t*9)*14);c.fill()})
   for(let i=0;i<9;i++){const u=(t*.22+hash(i))%1;ctx.strokeStyle=`rgba(255,255,255,${.35*Math.sin(u*3.14)})`;ctx.lineWidth=5;ctx.beginPath();ctx.arc(hash(i*3)*W+Math.sin(t*2+i)*14,H-u*380,8+hash(i*5)*16,0,TAU);ctx.stroke()}}
  // splashes
  const spl=(a,x,n=12,p=1)=>{const k=(t-a)/.7;if(k<=0||k>=1)return;for(let i=0;i<n;i++){const an=-Math.PI*(.12+.76*hash(i+a)),v=(260+260*hash(i*3+a))*p;at(ctx,x+Math.cos(an)*v*k,front+Math.sin(an)*v*k*1.5+520*k*k*p,0,(1-k)*Math.min(1,k*5)*(.7+hash(i)*.9),c=>ink(c,q=>ell(q,0,0,22,24),{fill:'#c9f3ff',lw:6,sh:[-5,-6]}))}};
  spl(4.8,LX+120,7,.5);spl(8.03,440,14);spl(8.9,300,10,.8);spl(9.33,450,14);spl(10.2,300,10,.8);spl(7.05,140,16,1.2);spl(7.1,900,14,1.1);spl(11.2,520,18,1.3);
  // rain on losing side
  if(storm>.2){ctx.save();ctx.globalAlpha=storm*.55;line(ctx,P(p=>{for(let i=0;i<70;i++){const right=sunR,x=hash(i)*W*lerp(1.05,.5,right),y=((hash(i*7)+t*(1.6+hash(i*3)))%1)*1500;p.moveTo(x,y);p.lineTo(x-14,y+62)}}),'#cfe8ff',5);ctx.restore()}
  if(storm>0){ctx.fillStyle=lin(ctx,0,0,W,0,`rgba(20,20,70,${.26*storm})`,`rgba(20,20,70,${.2*storm*(1-sunR)})`);ctx.fillRect(-60,-60,W+120,H+120)}
  if(sunR>0){ctx.save();ctx.globalCompositeOperation='soft-light';ctx.fillStyle=lin(ctx,480,0,720,0,'rgba(255,236,170,0)',`rgba(255,236,170,${.55*sunR})`);ctx.fillRect(440,-60,760,H+120);ctx.restore()}
  ctx.restore();
  // labels
  const s1=t<.02?1:1,sz=l=>fitSize(ctx,l,400,150);
  label(ctx,env.labels[0],278,372,sz(env.labels[0]),{s:s1+.12*kick(t,7,.4)+.08*kick(t,0,.3),rot:-.035+noise(t*18)*.03*(t>7&&t<8?1:0),fill:lin(ctx,0,-120,0,0,'#fff','#ffd0d0')});
  label(ctx,env.labels[1],806,372,sz(env.labels[1]),{s:s1+.12*kick(t,8.5,.5)+.08*kick(t,0,.3),rot:.03,fill:lin(ctx,0,-120,0,0,'#fff','#fff0a0')});
  if(t<7){const n=7-Math.floor(t),k=t%1,hot=n<=3;at(ctx,540,566,hot?noise(t*20)*.05:0,(hot?1.12:1)+.35*(1-E.out(Math.min(1,k*3.5))),c=>{ink(c,p=>{for(let i=0;i<24;i++){const a=i*TAU/24+t*.25,q=i%2?86:104;p[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}p.closePath()},{fill:hot?'#ff3324':'#ffcf1f',lw:10,sh:[-8,-9]});c.font='128px "Luckiest Guy"';c.textAlign='center';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=22;c.strokeText(n,0,48);c.fillStyle='#fff';c.fillText(n,0,48)})}
  if(flash>0){ctx.fillStyle=`rgba(255,255,255,${flash*.62})`;ctx.fillRect(0,0,W,H)}
  // LOOP: shark swallows the camera, black, then thunder flash at t=0
  if(t>11.1){const k=inv(t,11.1,11.78),s=lerp(.45,5.6,E.in(k)),op=lerp(.5,1,E.out(k));at(ctx,540,lerp(front+420,1010+60*s*.4,E.out(Math.min(1,k*1.5))),noise(t*14)*.05,s,c=>{
    ink(c,p=>{p.moveTo(-34,-250);p.quadraticCurveTo(-10,-390,26,-420);p.quadraticCurveTo(30,-330,46,-250);p.closePath()},{fill:'#5f7f9e',lw:10});
    for(const d of[-1,1])ink(c,p=>{p.moveTo(d*210,60);p.quadraticCurveTo(d*360,90,d*420,220);p.quadraticCurveTo(d*300,210,d*180,190);p.closePath()},{fill:'#5f7f9e',lw:10});
    ink(c,p=>blob(p,[[0,-300],[150,-240],[236,-60],[244,120],[170,270],[0,310],[-170,270],[-244,120],[-236,-60],[-150,-240]]),{fill:'#7fa3c4',lw:11,hi:[12,14],inside:c=>{c.fillStyle='#eef5fa';c.beginPath();c.ellipse(0,250,270,230,0,0,TAU);c.fill()}});
    for(const d of[-1,1]){ink(c,p=>ell(p,d*118,-150,36,40),{fill:'#fff',lw:9,sh:0});c.fillStyle=INK;c.beginPath();c.arc(d*108,-142,16,0,TAU);c.fill();line(c,p=>{p.moveTo(d*170,-216);p.lineTo(d*74,-186)},INK,20)}
    c.fillStyle='#41617f';for(const d of[-1,1]){c.beginPath();c.ellipse(d*26,-104,9,6,0,0,TAU);c.fill()}
    const mw=190,mh=190*op,my=70;const m=P(p=>ell(p,0,my,mw,mh));ink(c,m,{fill:'#c23a55',lw:12,sh:0,inside:c=>{c.fillStyle='#7c1530';c.beginPath();c.ellipse(0,my+6,mw*.82,mh*.8,0,0,TAU);c.fill();c.fillStyle='#14060f';c.beginPath();c.ellipse(0,my+4,mw*.62,mh*.6,0,0,TAU);c.fill()}});
    for(let i=0;i<22;i++){const a=i*TAU/22,x=Math.cos(a)*mw*.97,y=my+Math.sin(a)*mh*.97,n=[-Math.cos(a),-Math.sin(a)],q=[-n[1],n[0]];ink(c,p=>poly(p,[[x+q[0]*24,y+q[1]*24],[x+n[0]*50,y+n[1]*50],[x-q[0]*24,y-q[1]*24]]),{fill:'#fff',lw:6,sh:0})}});
   const b=tw(t,11.66,11.8,'lin');if(b>0){ctx.fillStyle=`rgba(20,6,15,${b})`;ctx.fillRect(0,0,W,H)}}
 }};
