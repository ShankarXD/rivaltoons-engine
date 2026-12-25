// SPEND vs SAVE: a giant living bill is due. One buys toys, one feeds a pig until it is a bank vault.
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,blob,poly,ell,rr,P,ink,line,at,lin,rad,shake,cloud,ground} from '../rt.js';
import {drawChar,pose,face,blink} from '../rig.js';
import {LX,RX,GY,burst,debris,puff,starP,dizzy,sparkles,coin,zoomLines,labels,flash,cam} from './a-lib.js';
const PAPER='#fffbea';
const txt=(c,s,x,y,sz,col,r=0,f='Luckiest Guy')=>at(c,x,y,r,1,c=>{c.font=`${sz}px "${f}"`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,0,0)});
/** paper face. o:{open,eye:'angry'|'dizzy'|'yum',teeth(0..1 broken),stamp} */
export function bill(ctx,x,y,r,s,t,o={}){const op=clamp(o.open??0,0,1.2),bot=150+op*170;at(ctx,x,y,r,s,c=>{
 const zz=[];for(let i=0;i<=8;i++)zz.push([180-i*45,bot+(i%2?34:0)]);const w=Math.sin(t*6)*5;
 ink(c,p=>{p.moveTo(-176,-222);p.lineTo(176,-222);p.bezierCurveTo(166,-90,192+w,20,180,bot);zz.slice(1).forEach(q=>p.lineTo(...q));p.bezierCurveTo(-192-w,20,-166,-90,-176,-222);p.closePath()},{fill:PAPER,lw:12,sh:[-20,-10],sa:.2,inside:c=>{
  if(o.red){c.fillStyle='rgba(255,60,50,.2)';c.fillRect(-300,-300,600,900)}
  txt(c,'BILL',0,-190,46,'#2b2340');c.fillStyle='rgba(60,50,90,.35)';for(let i=0;i<3;i++){c.fillRect(-150,20+i*28,34+hash(i)*20,9);c.fillRect(120-hash(i*3)*14,20+i*28,34,9)}
  txt(c,'$$$',-128,bot-26,30,'#e5332e',-.1);txt(c,'$$$',128,bot-26,30,'#e5332e',.1)}});
 // roll on top (horns)
 ink(c,p=>rr(p,-214,-272,428,62,31),{fill:'#f1e6c4',lw:12,sh:[0,-18]});for(const q of[-1,1]){ink(c,p=>ell(p,q*208,-241,27,36),{fill:PAPER,lw:10,sh:0});line(c,p=>{p.arc(q*208,-241,13,0,5)},INK,6)}
 // mouth
 const mh=34+op*230;ink(c,p=>{p.moveTo(-138,18);p.quadraticCurveTo(0,-14,138,18);p.quadraticCurveTo(152,18+mh*.6,112,18+mh);p.quadraticCurveTo(0,30+mh,-112,18+mh);p.quadraticCurveTo(-152,18+mh*.6,-138,18);p.closePath()},{fill:'#5a0f28',lw:11,sh:0,inside:c=>{c.fillStyle='#2c0616';c.beginPath();c.ellipse(0,24+mh*.4,92,mh*.36,0,0,TAU);c.fill();c.fillStyle='#ff5a7a';c.beginPath();c.ellipse(Math.sin(t*9)*10,34+mh,72,mh*.36,0,0,TAU);c.fill();
  const br=o.teeth||0;for(let i=0;i<6;i++){const X=-138+i*46,b=hash(i*3+1)<br;ink(c,p=>poly(p,b?[[X,-14],[X+46,-14],[X+38,16],[X+26,6],[X+12,20]]:[[X,-14],[X+46,-14],[X+23,30+Math.min(op*46,40)]]),{fill:'#fff',lw:7,sh:[-5,0]});if(op>.12)ink(c,p=>poly(p,[[X+20,46+mh],[X+62,46+mh],[X+41,b?8+mh:mh-14-op*22]]),{fill:'#fff',lw:7,sh:[-5,0]})}}});
 // eyes
 for(const q of[-1,1]){const X=q*76,Y=-78;if(o.eye=='dizzy'){ink(c,p=>ell(p,X,Y,48,50),{fill:'#fff',lw:10,sh:0});line(c,p=>{for(let i=0;i<=26;i++){const a=i*.55+t*9*q,R=i*1.55;i?p.lineTo(X+Math.cos(a)*R,Y+Math.sin(a)*R):p.moveTo(X,Y)}},INK,7);continue}
  if(o.eye=='yum'){line(c,p=>{p.moveTo(X-42,Y+16);p.quadraticCurveTo(X,Y-52,X+42,Y+16)},INK,14);continue}
  ink(c,p=>ell(p,X,Y,48,52),{fill:'#fff46b',lw:10,sh:[0,12],sa:.2,inside:c=>{c.fillStyle='#e5332e';c.beginPath();c.arc(X+(o.lx||0)*16,Y+10+(o.ly||0)*14,24,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.ellipse(X+(o.lx||0)*16,Y+10+(o.ly||0)*14,8,19,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(X-9+(o.lx||0)*16,Y,6,0,TAU);c.fill()}});
  ink(c,p=>poly(p,[[X-q*66,Y+2],[X+q*66,Y-60],[X+q*56,Y-88],[X-q*60,Y-30]]),{fill:'#2b2340',lw:6,sh:0})}
 if(o.stamp)at(c,0,-10,-.2,o.stamp,c=>{c.globalAlpha=.94;ink(c,p=>rr(p,-190,-74,380,148,22),{fill:'rgba(255,255,255,.88)',lw:16,ink:'#17a34a',sh:0});txt(c,'PAID',0,8,142,'#17a34a')})})}
/** receipt body: ribbon along bezier a,b,c,d with half width w0->w1 */
function ribbon(ctx,a,b,c0,d,w0,w1,t,wob=20){const N=26,pt=[];for(let i=0;i<=N;i++){const k=i/N,u=1-k,f=q=>u*u*u*a[q]+3*u*u*k*b[q]+3*u*k*k*c0[q]+k*k*k*d[q];pt.push([f(0)+Math.sin(k*9-t*5)*wob*Math.sin(k*3.14),f(1)])}
 const nrm=i=>{const p=pt[Math.max(0,i-1)],q=pt[Math.min(N,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[-(q[1]-p[1])/l,(q[0]-p[0])/l]};const L=[],R=[];pt.forEach((p,i)=>{const n=nrm(i),w=lerp(w0,w1,i/N);L.push([p[0]+n[0]*w,p[1]+n[1]*w]);R.push([p[0]-n[0]*w,p[1]-n[1]*w])});
 ink(ctx,p=>poly(p,[...L,...R.reverse()]),{fill:PAPER,lw:11,sh:[-14,-6],sa:.16});R.reverse();
 const m=(i,k)=>[lerp(R[i][0],L[i][0],k),lerp(R[i][1],L[i][1],k)];line(ctx,p=>{for(let i=1;i<N;i++){p.moveTo(...m(i,.16));p.lineTo(...m(i,.2+.34*hash(i)));p.moveTo(...m(i,.72));p.lineTo(...m(i,.86))}},'rgba(70,55,100,.5)',Math.max(3,(w0+w1)*.045));line(ctx,p=>{for(let i=5;i<N;i+=7){p.moveTo(...m(i,.14));p.lineTo(...m(i,.86))}},'#e5332e',Math.max(4,(w0+w1)*.06))}
/** steel piggy bank. g=armor 0..1 */
function piggy(ctx,x,y,s,t,o){if(s<=0)return;const g=o.g||0,st='#a9b8cc',pk='#ff8fb0';const body=mix(pk,st,g);at(ctx,x,y,o.r||0,Array.isArray(s)?s:[s,s],c=>{
 for(const q of[-1,1])ink(c,p=>rr(p,q*92-38,-64,76,66,18),{fill:darker2(body),lw:10});
 for(const q of[-1,1])ink(c,p=>{p.moveTo(q*66,-300);p.quadraticCurveTo(q*112,-372,q*166,-346);p.quadraticCurveTo(q*170,-278,q*136,-236);p.closePath()},{fill:darker2(body),lw:10,sh:[-8,-8]});
 ink(c,p=>blob(p,[[0,-326],[112,-298],[176,-190],[150,-78],[72,-32],[-72,-32],[-150,-78],[-176,-190],[-112,-298]]),{fill:rad(c,-60,-250,20,330,mix(body,'#ffffff',.5),[.5,body],mix(body,'#3b3560',.25)),lw:11,sh:[-22,-22],hi:[12,14],ha:.4,inside:c=>{if(g>0){c.save();c.globalAlpha=g;line(c,p=>{p.moveTo(-190,-250);p.quadraticCurveTo(0,-268,190,-250);p.moveTo(-190,-92);p.quadraticCurveTo(0,-66,190,-92);p.moveTo(0,-330);p.lineTo(0,-262)},'#4a5674',8);c.fillStyle='#4a5674';for(let i=-4;i<=4;i++){c.beginPath();c.arc(i*37,-280+Math.abs(i)*3,6,0,TAU);c.arc(i*37,-54-Math.abs(i)*4,6,0,TAU);c.fill()}c.restore()}}});
 // slot
 ink(c,p=>rr(p,-46,-334,92,20,10),{fill:g>.4?'#ffd23e':'#d85c80',lw:8,sh:0});c.fillStyle=INK;c.fillRect(-28,-327,56,6);
 // face
 for(const q of[-1,1]){if(o.happy){line(c,p=>{p.moveTo(q*74-22,-204);p.quadraticCurveTo(q*74,-244,q*74+22,-204)},INK,11)}else{ink(c,p=>ell(p,q*74,-212,23,26),{fill:'#fff',lw:8,sh:0});c.fillStyle=INK;c.beginPath();c.arc(q*74+(o.lx||0)*8,-210,12,0,TAU);c.fill();if(g>.4)line(c,p=>{p.moveTo(q*40,-232);p.lineTo(q*104,-256)},INK,14)}}
 ink(c,p=>ell(p,0,-164,54,40),{fill:mix('#ff7196','#ffd23e',g),lw:9,sh:[-7,-9],hi:[6,7]});c.fillStyle='#5a1f38';for(const q of[-1,1]){c.beginPath();c.ellipse(q*19,-164,9,14,0,0,TAU);c.fill()}
 if(g>.6)at(c,0,-84,(o.wheel||0),(g-.6)*2.5,c=>{line(c,p=>{for(let i=0;i<4;i++){const a=i*TAU/4+.78;p.moveTo(0,0);p.lineTo(Math.cos(a)*48,Math.sin(a)*48)}},INK,20);line(c,p=>{for(let i=0;i<4;i++){const a=i*TAU/4+.78;p.moveTo(0,0);p.lineTo(Math.cos(a)*46,Math.sin(a)*46)}},'#ffd23e',9);ink(c,p=>ell(p,0,0,24,24),{fill:'#ffd23e',lw:8,sh:[-4,-5]})})})}
const darker2=c=>mix(c,'#5a4a80',.22);
function car(ctx,x,y,r,s,t,sp){at(ctx,x,y,r,s,c=>{ink(c,p=>{p.moveTo(-226,-40);p.quadraticCurveTo(-232,-92,-168,-98);p.quadraticCurveTo(-120,-104,-92,-110);p.quadraticCurveTo(-46,-172,30,-168);p.quadraticCurveTo(92,-164,126,-108);p.quadraticCurveTo(206,-100,222,-62);p.lineTo(224,-28);p.lineTo(-220,-26);p.closePath()},{fill:'#ff2f45',lw:11,sh:[-8,-22],hi:[5,9],ha:.5,inside:c=>{c.fillStyle='#ffd23e';c.fillRect(-260,-60,520,13)}});ink(c,p=>{p.moveTo(-64,-108);p.quadraticCurveTo(-30,-152,16,-150);p.lineTo(16,-108);p.closePath();p.moveTo(32,-150);p.quadraticCurveTo(76,-146,98,-108);p.lineTo(32,-108);p.closePath()},{fill:'#a8ecff',lw:8,sh:0});ink(c,p=>rr(p,-240,-138,84,18,8),{fill:'#2b2340',lw:7,sh:0});ink(c,p=>ell(p,206,-76,17,14),{fill:'#fff6a8',lw:7,sh:0});
 for(const q of[-1,1])at(c,q*132,-26,sp,1,c=>{ink(c,p=>ell(p,0,0,44,44),{fill:'#2b2340',lw:9,sh:0});ink(c,starP(28,.5),{fill:'#ffd23e',lw:5,sh:0})})})}
const tv=(c,t)=>{ink(c,p=>rr(p,-118,-160,236,150,14),{fill:'#2b2340',lw:10,sh:0});c.save();c.beginPath();c.roundRect(-102,-145,204,120,6);c.clip();c.fillStyle=lin(c,-100,-140,100,-20,'#3ae0ff','#7b52ff','#ff4fa0');c.fillRect(-110,-150,220,130);for(let i=0;i<5;i++)at(c,-80+((i*53+t*110)%200),-84+Math.sin(t*4+i*2)*32,t*2+i,.7,c=>{c.fillStyle='#fff';c.fill(starP(24))});c.restore();ink(c,p=>rr(p,-40,-14,80,14,5),{fill:'#2b2340',lw:8,sh:0})};
const box=(c,i=0)=>{ink(c,p=>rr(p,-80,-62,160,62,6),{fill:['#ff8a1f','#9b5cff','#29b6a6'][i%3],lw:9,sh:[-8,-10]});ink(c,p=>rr(p,-88,-74,176,24,6),{fill:['#ffb45c','#bd8fff','#5fe0d0'][i%3],lw:8,sh:0})};
const cash=(c,w=0)=>{ink(c,p=>{p.moveTo(-40,-20);p.quadraticCurveTo(0,-30-w,40,-20);p.lineTo(40,20);p.quadraticCurveTo(0,10-w,-40,20);p.closePath()},{fill:'#56c96b',lw:6,sh:0});line(c,p=>ell(p,0,-4-w*.5,10,11),'#1c7a38',5)};
const wad=c=>{for(let i=2;i>=0;i--)at(c,4-i*5,-26-i*10,-.12*i,1,c=>cash(c))};
const flair=(o)=>c=>{if(o.shade>0)at(c,0,lerp(-260,-14,E.bounce(o.shade)),0,1,c=>{for(const q of[-1,1])ink(c,p=>{p.moveTo(q*10,-26);p.lineTo(q*104,-30);p.quadraticCurveTo(q*104,28,q*56,30);p.quadraticCurveTo(q*14,28,q*10,-26);p.closePath()},{fill:lin(c,0,-30,0,30,'#3b2a6b','#ff5aa0'),lw:9,sh:0,inside:c=>{c.fillStyle='rgba(255,255,255,.55)';at(c,q*56-14,0,.5,1,c=>c.fillRect(-5,-50,11,100))}});line(c,p=>{p.moveTo(-14,-20);p.lineTo(14,-20)},INK,13)});
 if(o.crown>0)at(c,0,lerp(-420,-112,E.bounce(o.crown)),-.06,1,c=>{ink(c,p=>poly(p,[[-78,14],[-90,-62],[-44,-24],[0,-86],[44,-24],[90,-62],[78,14]]),{fill:'#ffcb2e',lw:9,sh:[-10,-8],hi:[6,6]});for(const[x,q]of[[-40,'#ff4f6d'],[0,'#3aa0ff'],[40,'#ff4f6d']])ink(c,p=>ell(p,x,-4,10,10),{fill:q,lw:5,sh:0})})};
const barrel=c=>{ink(c,p=>blob(p,[[-74,-186],[0,-178],[74,-186],[98,-110],[80,-34],[0,-24],[-80,-34],[-98,-110]]),{fill:'#b9783f',lw:10,sh:[-18,-8],inside:c=>{line(c,p=>{for(let i=-2;i<=2;i++){p.moveTo(i*34,-200);p.quadraticCurveTo(i*44,-110,i*34,0)}},'#7f4c22',6);c.fillStyle='#8d99ab';c.fillRect(-120,-162,240,20);c.fillRect(-120,-66,240,20)}});line(c,p=>{p.moveTo(-58,-182);p.lineTo(-40,-262);p.moveTo(58,-182);p.lineTo(40,-262)},INK,17);line(c,p=>{p.moveTo(-58,-182);p.lineTo(-40,-262);p.moveTo(58,-182);p.lineTo(40,-262)},'#8a5a2c',8)};
const stampT=c=>{ink(c,p=>rr(p,-26,-70,52,86,16),{fill:'#c98645',lw:9});ink(c,p=>ell(p,0,-84,40,34),{fill:'#e6ae69',lw:9,sh:[-8,-9]});ink(c,p=>rr(p,-120,10,240,44,12),{fill:'#17a34a',lw:10,sh:[-8,-10]})};
const moth=(ctx,x,y,t,s)=>at(ctx,x,y,Math.sin(t*5)*.3,s,c=>{const f=Math.abs(Math.sin(t*24));for(const q of[-1,1])ink(c,p=>{p.moveTo(0,0);p.quadraticCurveTo(q*50*(f+.25),-54,q*62*(f+.2),-10);p.quadraticCurveTo(q*46*(f+.2),30,0,10);p.closePath()},{fill:'#d9c9ae',lw:6,sh:0});ink(c,p=>ell(p,0,0,9,22),{fill:'#8a7458',lw:5,sh:0})});
const COIN=[1.35,1.72,2.09,2.46],PLATE=[3.05,3.45,3.85];
export default {id:'money-spend-save',theme:'money',dur:12,labels:['SPEND','SAVE'],altLabels:[['FLEX','SAVE'],['BUY','BUILD'],['LOOK RICH','GET RICH'],['WANT','NEED']],
 cast:{left:['pig','raccoon','fox','tiger'],right:['rabbit','panda','beaver','fox']},
 hooks:['The bill always comes.','Same money. One of them was only renting it.','He looked rich for 30 days.'],
 captions:['He looked rich. Until the bill showed up hungry. 🧾\n\nWhich one were you last month?','Look rich or be safe. Most people only get to pick one. 🐷\n\nSend this to the friend who says "it was on sale".','Broke is loud. Savings are quiet. Until day 30.\n\nWhat was your worst impulse buy?'],
 tags:['money','savings','moneytips','discipline','mindset','animation','cartoon','motivation'],musicMood:'dark phonk',coverT:6.98,coverText:'BILL DAY',
 sfx:[{t:0,type:'growl',gain:1.1},{t:.02,type:'boom'},{t:.14,type:'gasp',gain:.8},{t:.75,type:'whoosh',gain:.7},{t:1.35,type:'coins',pan:.4,gain:.7},{t:1.5,type:'pop',pan:-.4},{t:1.72,type:'ding',pan:.4,gain:.5},{t:1.98,type:'impact',pan:-.4,gain:.6},{t:2.09,type:'coins',pan:.4,gain:.7},{t:2.46,type:'ding',pan:.4,gain:.5},{t:2.55,type:'sparkle',pan:-.4},{t:3.05,type:'hammer',pan:.4},{t:3.12,type:'car_skid',pan:-.4,gain:.8},{t:3.45,type:'hammer',pan:.4},{t:3.85,type:'hammer',pan:.4},{t:3.95,type:'cash',pan:-.4},{t:4.2,type:'laugh',pan:-.4,gain:.6},{t:4.75,type:'thunder',gain:.8},{t:4.85,type:'growl'},{t:5.35,type:'boing',pan:-.4},{t:5.6,type:'heartbeat'},{t:5.95,type:'whoosh',pan:.4},{t:6,type:'heartbeat'},{t:6.1,type:'riser',gain:.8},{t:6.9,type:'whoosh'},{t:7.05,type:'bite',gain:1.2},{t:7.1,type:'explosion',gain:.9},{t:7.2,type:'scream',pan:-.4},{t:8.05,type:'whoosh'},{t:8.27,type:'hammer',gain:1.3,pan:.4},{t:8.3,type:'impact',gain:1.1},{t:8.45,type:'slip',gain:.6},{t:8.95,type:'boing',pan:.4},{t:9.0,type:'coins',pan:.4},{t:9.42,type:'impact',gain:1.1},{t:9.5,type:'crowd_cheer',gain:.5},{t:10.12,type:'growl'},{t:10.3,type:'scream',pan:-.4},{t:10.9,type:'riser',gain:.8},{t:11.1,type:'whoosh'},{t:11.82,type:'bite',gain:1.2}],
 drops:[0,7.05],
 draw(ctx,t,env){
  const storm=t<1.3?1-tw(t,.55,1.2):tw(t,4.6,6.4)*(1-.0*t),sun=tw(t,8.7,9.5)*(1-tw(t,10.9,11.4));
  const L=env.cast.left,R=env.cast.right;
  ctx.save();shake(ctx,t,20*kick(t,0,.9)+12*kick(t,3.2,.25)+8*kick(t,4.8,.5)+26*kick(t,7.05,.8)+30*kick(t,8.27,.6)+16*kick(t,9.42,.4)+6*tw(t,10.8,11.6));
  cam(ctx,1.03+.03*tw(t,0,12,'lin')+.07*kick(t,7.05,.6)+.09*kick(t,8.27,.5)+.05*kick(t,9.42,.4)+.03*kick(t,3.2,.3));
  // sky
  ctx.fillStyle=lin(ctx,0,0,0,1200,mix('#2a7dff','#1b1340',storm),mix('#6ac8ff','#5a2a66',storm),mix('#ffe9b8','#e0566a',storm));ctx.fillRect(-90,-90,W+180,1400);
  if(storm>0)at(ctx,540,900,0,1,c=>{c.globalAlpha=storm*.5;for(let i=0;i<14;i++){const a=i*TAU/14+t*.12;c.fillStyle='rgba(255,90,90,.35)';c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*1500,Math.sin(a)*1500);c.lineTo(Math.cos(a+.2)*1500,Math.sin(a+.2)*1500);c.fill()}c.globalAlpha=1});
  for(const[x,y,s,v]of[[140,130,1,9],[880,110,.9,-8],[560,470,.6,11],[60,560,.5,8],[1000,540,.6,-9]])cloud(ctx,x+Math.sin(t*.52)*v*3,y,s,mix('#ffffff','#6d3f78',storm),mix('#d8ecff','#40215a',storm));
  for(const[a,x]of[[0,190],[4.75,860],[7.05,860],[10.12,150]])if(t>=a&&t<a+.17){ctx.save();ctx.translate(x,60);ink(ctx,p=>poly(p,[[20,0],[-60,240],[-6,228],[-90,520],[74,180],[20,192],[96,0]]),{fill:'#fff6a8',sh:0,lw:8});ctx.restore()}
  // the bill, drawn behind or in front of the town
  const h=keys(t,[{v:[540,735,1.55,0]},{t:.62,v:[540,1060,.4,0],d:.6,e:'in'},{t:1.5,v:[430,900,.42,-.1],d:1},{t:2.7,v:[640,820,.5,.1],d:1},{t:3.9,v:[470,760,.56,-.08],d:.8},{t:4.72,v:[560,715,.98,0],d:.35},{t:6.35,v:[600,690,1.02,.14],d:.5},{t:6.85,v:[262,1120,1.22,-.1],d:.19,e:'in'},{t:7.3,v:[440,740,1,.08],d:.35},{t:7.95,v:[500,690,1.02,-.16],d:.22},{t:8.14,v:[RX,900,1.12,.12],d:.13,e:'in'},{t:8.29,v:[560,745,.95,-.3],d:.4},{t:9.42,v:[560,900,.95,-.1],d:.08,e:'in'},{t:9.86,v:[545,1290,.02,3],d:.26,e:'in'}]);
  const op=t<.6?.75+.25*Math.sin(t*20):t<4.7?.12+.1*Math.sin(t*8):keys(t,[{v:.1},{t:4.75,v:.95,d:.15},{t:5.4,v:.25},{t:6.3,v:.5},{t:6.8,v:1.15,d:.1},{t:7.05,v:0,d:.06,e:'lin'},{t:8.02,v:1.15,d:.12},{t:8.27,v:.18,d:.04,e:'lin'},{t:8.4,v:.55},{t:9.42,v:0,d:.05}])+(t>7.25&&t<7.95?.16+.16*Math.sin(t*34):0);
  const eye=t>7.2&&t<7.9?'yum':t>8.27?'dizzy':'angry';
  const dragon=()=>{if(t>10.12)return;const s=h[2];ribbon(ctx,[540+(h[0]-540)*.2,1330],[lerp(900,300,(h[0]+300)/1300),1180],[h[0]+(540-h[0])*.6,h[1]+60*s],[h[0],h[1]+(t>6.8?-120:-60)*s],70,130*s,t,18);bill(ctx,h[0]+noise(t*20)*(t<.6||t>8.27?6:0),h[1]+Math.sin(t*4)*8,h[3]+(t>8.35&&t<9.4?Math.sin(t*9)*.1:0),s,t,{open:op,eye,lx:t>1.2&&t<4.7?Math.sin(t*2):t>5&&t<7?-.9:t>7.9&&t<8.3?1:0,ly:t>4.8?.8:0,teeth:t>8.27?.65:0,stamp:t>9.44?1.0+.5*kick(t,9.44,.15):0})};
  // big second notice
  const h2=keys(t,[{t:10.1,v:[300,1500,.8,0]},{t:10.12,v:[545,725,1.06,.1],d:.36},{t:10.95,v:[520,740,1.15,-.05],d:.25}]);
  const dragon2=()=>{if(t<10.12||t>11.2)return;ribbon(ctx,[330,1400],[60,1150],[820,900],[h2[0],h2[1]-60],80,150,t,24);bill(ctx,h2[0],h2[1]+Math.sin(t*5)*10,h2[3],h2[2],t,{open:.55+.3*Math.sin(t*16),red:1,lx:-.9,ly:.7})};
  const front=t>6.8;
  if(!front&&t>.95)dragon();
  // town
  const far=mix('#7fb4e8','#4a2a62',storm),mid=mix('#4f86cf','#33204f',storm);
  for(const[seed,col,y0,n]of[[3,far,1090,13],[9,mid,1170,11]])for(let i=0;i<n;i++){const w=W/n+16,x=i*(W+60)/n-30,hh=90+190*hash(i*seed)*(1-Math.exp(-(((i+.5)/n-.5)**2)*22))+30;ink(ctx,p=>rr(p,x,y0-hh,w,hh+140,8),{fill:col,lw:7,sh:[-16,0],sa:.12});ctx.fillStyle=storm>.3?'rgba(255,205,90,.8)':'rgba(255,255,255,.55)';for(let r=0;r<Math.floor(hh/44);r++)for(let q=0;q<3;q++)if(hash(i*17+r*5+q+seed)>.35)ctx.fillRect(x+16+q*26,y0-hh+18+r*42,13,20)}
  if(t<=.95)dragon();
  // plaza
  ctx.fillStyle=lin(ctx,0,1190,0,1920,mix('#ffd9a0','#7a4a72',storm),mix('#f0a765','#3d2356',storm));ctx.fillRect(-90,1205,W+180,900);line(ctx,p=>{p.moveTo(-90,1205);p.lineTo(W+90,1205)},INK,9);
  line(ctx,p=>{for(let i=-9;i<=9;i++){p.moveTo(540+i*70,1210);p.lineTo(540+i*230,1960)}for(const y of[1262,1345,1465,1630,1830]){p.moveTo(-90,y);p.lineTo(W+90,y)}},mix('#d98a4c','#2c1744',storm),6);
  for(const x of[-10,1090])at(ctx,x,1250,0,1,c=>{ink(c,p=>blob(p,[[-110,10],[-96,-84],[-30,-126],[50,-112],[108,-60],[112,10]]),{fill:mix('#46c25a','#2d5a55',storm),lw:9})});
  // foreground scenery under the app UI
  for(let i=0;i<11;i++){const x=hash(i*3)*1040+20,y=1560+hash(i*7)*300;at(ctx,x,y,0,1,c=>{c.globalAlpha=.9;coin(c,0,0,.55+hash(i)*.4,.9+hash(i*5)*.5,hash(i)*3)})}
  for(const[x,q]of[[90,1],[990,-1]])at(ctx,x,1900,0,[1.5*q,1.5],c=>{for(let i=-2;i<=2;i++)ink(c,p=>{p.moveTo(-14,0);p.quadraticCurveTo(i*60-20,-100,i*76,-150+Math.abs(i)*30);p.quadraticCurveTo(i*50+24,-70,16,0);p.closePath()},{fill:mix('#38b050','#26505a',storm),lw:7})});
  const gy=GY;
  // calendar easel: countdown to the bill
  if(t>.9&&t<7.02){const d=t<4.75?Math.max(0,Math.ceil(30*(1-inv(t,1.2,4.75)))):0,fl=(inv(t,1.2,4.75)*30)%1;at(ctx,540,1352,Math.sin(t*9)*.03*(d<8?1.6:.4),pop(t,.95)*(1+.12*kick(t,4.75,.4)),c=>{line(c,p=>{p.moveTo(-50,0);p.lineTo(-20,-120);p.moveTo(50,0);p.lineTo(20,-120)},INK,14);ink(c,p=>rr(p,-74,-184,148,140,14),{fill:'#fff',lw:9,inside:c=>{c.fillStyle='#e5332e';c.fillRect(-90,-190,180,42)}});txt(c,'DAYS',0,-164,27,'#fff');txt(c,String(d),0,-90,82,d<8?'#e5332e':'#2b2340');if(t<4.7&&fl<.5){c.globalAlpha=1-fl*2;at(c,30*fl,-100+fl*50,fl*1.4,1,c=>ink(c,p=>rr(p,-60,-40,120,80,8),{fill:'#fff',lw:6,sh:0}));c.globalAlpha=1}})}
  // LEFT stuff
  const eaten=t>=7.05,suck=tw(t,6.94,7.05,'in');
  if(!eaten)at(ctx,lerp(0,LX,suck),lerp(0,1250,suck),0,1-suck*.9,c=>{
   const wob=t>4.75?Math.sin(t*26)*3*kick(t,4.75,1.4):0;
   const drop=(a,x,y,f,s=1)=>{if(t<a)return;const k=inv(t,a,a+.16),q=kick(t,a+.16,.25);at(c,x+wob,lerp(y-900,y,k*k),0,[s*(1+q*.25),s*(1-q*.25)],f)};
   drop(1.45,92,gy-20,c=>box(c,0),.95);drop(1.62,98,gy-80,c=>box(c,1),.95);drop(1.95,104,gy-140,c=>tv(c,t),.92);
   if(t>3.0){const k=tw(t,3.05,3.35,'out');car(c,lerp(-330,318,k)+wob,gy+2,-.09*kick(t,3.28,.35),1,t,t<3.4?t*-20:0)}
   drop(3.6,70,gy+34,c=>box(c,2),.95)});
  puff(ctx,t,1.6,95,gy,{n:6,s:.7});puff(ctx,t,2.1,100,gy,{n:6,s:.7});puff(ctx,t,3.22,470,gy,{n:7,s:.8});
  // LEFT character
  const wrap=tw(t,10.24,10.55);
  const lp=keys(t,[{v:pose('panic')},{t:.75,v:pose('shrug')},{t:1.22,v:pose('point',{hr:[120,-400],er:-20,sr:'fist',hl:[-66,-168],el:62}),d:.2},{t:2.0,v:pose('cheer')},{t:2.55,v:pose('hips',{lean:-.08,head:[0,0,-.06]})},{t:3.12,v:pose('cheer',{y:-60}),d:.12},{t:3.4,v:pose('hips',{y:0}),d:.15},{t:3.85,v:pose('shrug',{hl:[-150,-390],hr:[150,-390]})},{t:4.78,v:pose('hips',{head:[-6,0,.1]}),d:.15},{t:5.2,v:pose('phone',{hl:[-52,-190],hr:[58,-190],el:40,er:-40}),d:.25},{t:5.95,v:pose('shrug'),d:.2},{t:6.75,v:pose('panic',{y:-30}),d:.1},{t:6.95,v:pose('panic',{x:-90,y:0}),d:.12},{t:7.1,v:pose('panic',{x:-50,y:-150,rot:-.3}),d:.14,e:'out'},{t:7.3,v:pose('panic',{x:-30,y:0,rot:0}),d:.22,e:'in'},{t:8.3,v:pose('sit',{x:-30,hl:[-116,-160],hr:[116,-160]}),d:.2},{t:10.13,v:pose('panic',{x:-30}),d:.15}]);
  const lf=keys(t,[{v:face('shock')},{t:.7,v:face('smug',{px:.4}),d:.2,e:'io'},{t:1.5,v:face('happy')},{t:2.5,v:face('smug')},{t:3.1,v:face('joy'),d:.12},{t:4.78,v:face('shock',{py:-.6}),d:.1},{t:5.2,v:face('worry',{py:1,px:0}),d:.15},{t:5.95,v:face('worry',{px:.9}),d:.2},{t:6.72,v:face('scream'),d:.08},{t:8.3,v:face('cry')},{t:10.12,v:face('scream'),d:.08}]);
  if(t>3.85&&t<4.7){lp.hl[1]+=Math.sin(t*22)*24;lp.hr[1]-=Math.sin(t*22)*24}if(t>7.35&&t<8.3)lp.x+=Math.sin(t*50)*4;
  const own=t>1.62&&!eaten,lo={...L.outfit,...(own?{shoes:'#ffcb2e'}:{}),...(eaten?{type:'none',shoes:undefined}:{}),hat:!eaten&&t>2.5?flair({shade:inv(t,2.5,2.85),crown:inv(t,2.75,3.05)}):undefined};
  const lx=lerp(LX-14+74*tw(t,1.2,1.45)*(1-tw(t,6.6,6.8)),LX-6,wrap),ly=lerp(gy+14,1130,wrap);
  const leftGuy=()=>{if(wrap<.3)ground(ctx,lx+lp.x,gy+16,112);if(!(t>6.98&&t<7.1))drawChar(ctx,{...L,outfit:lo},lp,blink(lf,t),t,{x:lx,y:ly,s:1.02,holdR:t>1.2&&t<2?wad:null,holdL:t>5.2&&t<5.95?c=>at(c,40,-4,0,1,c=>{ink(c,p=>poly(p,[[-56,-6],[0,8],[0,58],[-56,42]]),{fill:'#8a5a2c',lw:8});ink(c,p=>poly(p,[[56,-6],[0,8],[0,58],[56,42]]),{fill:'#a8743c',lw:8})}):null,front:eaten?barrel:null});
   if(wrap>0)at(ctx,lx,ly,0,1,c=>{for(let i=0;i<3;i++){const y=-60-i*58;ink(c,p=>{p.moveTo(-128*wrap-10,y-22);p.quadraticCurveTo(0,y+16,128*wrap+10,y-34);p.lineTo(128*wrap+10,y+12);p.quadraticCurveTo(0,y+62,-128*wrap-10,y+22);p.closePath()},{fill:PAPER,lw:9,sh:[-6,-10],inside:c=>line(c,p=>{for(let q=-5;q<5;q++){p.moveTo(q*26,y+4);p.lineTo(q*26+14,y+5)}},'rgba(70,55,100,.5)',6)})}})};
  if(t<=6.98||t>=7.32)leftGuy();
  if(t>5.3&&t<6.6)moth(ctx,LX+100+Math.sin(t*4)*60,lerp(1160,700,E.out(inv(t,5.3,6.6))),t,.9);
  // cash rain
  if(t>3.85&&t<5.6)for(let i=0;i<22;i++){const T=t-3.85-hash(i)*.7;if(T<0)continue;const q=hash(i*3)-.5;at(ctx,LX+66+q*(260+260*T),860-560*T+640*T*T,T*6+i,[Math.cos(T*9+i)||.1,1],c=>cash(c,6))}
  // RIGHT: pig
  const inPig=t>=6.3,grow=[...COIN,...PLATE].reduce((a,s)=>a+E.back(inv(t,s+.1,s+.3)),0),ps=t<1?0:lerp(.42,1.0,grow/7)+.2*tw(t,5.9,6.4)+.0;
  const pg=PLATE.reduce((a,s)=>a+tw(t,s+.02,s+.12,'lin'),0)/3,pq=Math.max(...COIN.map(s=>kick(t,s+.1,.25)),...PLATE.map(s=>kick(t,s+.03,.2)),kick(t,6.35,.3),1.5*kick(t,8.27,.35),kick(t,8.95,.35)),px=lerp(905,RX+18,tw(t,5.9,6.4));
  const hatch=pop(t,8.92,.4),rp=keys(t,[{v:pose('panic')},{t:.7,v:pose('hips'),d:.2},{t:1.05,v:pose('stand'),d:.2},{t:4.1,v:pose('cheer')},{t:4.78,v:pose('hips',{head:[0,0,-.05]}),d:.15},{t:5.6,v:pose('point',{hr:[150,-250]}),d:.2},{t:8.92,v:pose('cheer')},{t:9.15,v:pose('cheer',{hl:[-60,-470],hr:[70,-470],sl:'fist',sr:'fist'})},{t:9.34,v:pose('stand',{hl:[-150,-300],hr:[-190,-260],el:10,er:20,lean:-.2}),d:.08},{t:9.7,v:pose('cheer'),d:.25}]);
  const rf=keys(t,[{v:face('shock')},{t:.68,v:face('focus',{px:0,py:0}),d:.15},{t:1.2,v:face('happy',{px:.6,py:.1})},{t:2.95,v:face('effort')},{t:4.05,v:face('joy')},{t:4.78,v:face('worry',{px:-.6,py:-.5,sweat:0}),d:.1},{t:5.55,v:face('smug',{px:.6})},{t:8.9,v:face('joy')},{t:9.2,v:face('effort')},{t:9.65,v:face('joy')}]);
  const popUp=()=>{ // winner out of hatch
   if(t<8.92)return;const up=lerp(120,0,hatch);ctx.save();ctx.beginPath();ctx.rect(0,0,W,gy-ps*318);ctx.clip();const st=t>9.12&&t<9.42;drawChar(ctx,R,rp,rf,t,{x:px,y:gy-ps*318+190+up*2.4-(t>9.7?Math.abs(Math.sin(t*7))*16:0),s:.92,holdL:null});ctx.restore()};
  const pigDraw=()=>{ground(ctx,px,gy+12,150*ps+20);piggy(ctx,px+(t>8.27?noise(t*40)*10*kick(t,8.27,.5):0),gy+6,[ps*(1+pq*.09),ps*(1-pq*.1)],t,{g:pg,lx:t>4.7?-.8:-.4,happy:t>8.5||t<1.3,wheel:tw(t,4.2,4.6)*6+tw(t,6.35,6.8)*9})};
  if(t>.95){popUp();pigDraw();if(t>8.92)at(ctx,px+62*ps,gy-ps*318,hatch*1.9-.0,1,c=>ink(c,p=>rr(p,-90*ps,-20,100*ps,24,10),{fill:'#ffd23e',lw:9,sh:0}))}
  puff(ctx,t,6.36,px,gy,{n:8});
  if(!inPig){let cx=lerp(RX,RX-86,tw(t,.95,1.25)),hold=null;
   if(t>1.1&&t<2.8){const n=COIN.find(s=>t<s+.12)??9,k=clamp(1-(n-t)/.25),g=n<9?E.io(k):0;rp.hr=[lerp(96,168,g),lerp(-230,-230-ps*110,g)];rp.er=-30;rp.lean=.06+.1*g;if(n<9&&t<n)hold=c=>coin(c,6,-34,1,t*3)}
   else if(t>=2.8&&t<4.05){const n=PLATE.find(s=>t<s+.1)??9,k=n<9?clamp(1-(n-t)/.3):0,sw=lerp(-1.75,.25,E.in(k));rp.hr=[92+Math.cos(sw)*74,-226+Math.sin(sw)*84];rp.hl=[70,-160];rp.holdRotR=sw+1.25;rp.lean=.12+.08*k;hold=c=>{ink(c,p=>rr(p,-8,-96,16,130,7),{fill:'#c98645'});ink(c,p=>rr(p,-40,-128,86,44,10),{fill:'#8d99ab',sh:[-6,-10],hi:[5,6]})}}
   const j=inv(t,5.95,6.3);if(j>0){cx=lerp(cx,px,j);rp.y=-900*j*(1-j)-340*j;rp.rot=j*.2}
   if(j<=0)ground(ctx,cx,gy+16,110);at(ctx,0,0,0,1,()=>drawChar(ctx,R,rp,blink(rf,t,1),t,{x:cx,y:gy+14,s:1.02*(1-j*j*.75),holdR:hold}))}
  for(const s of COIN)if(t>s&&t<s+.14)coin(ctx,lerp(RX+100,905,inv(t,s,s+.14)),lerp(1130,gy-ps*330,inv(t,s,s+.14)),.8,t*9);
  PLATE.forEach((s,i)=>burst(ctx,t,s,870,gy-150-i*50,90,{d:.22,n:9}));
  // town-front dragon
  if(front)dragon();dragon2();if(t>10.12)leftGuy();
  if(t>6.98&&t<7.32&&eaten){leftGuy()}
  burst(ctx,t,7.05,LX+20,1230,330,{c:'#ff5a36',d:.4});debris(ctx,t,7.07,LX+20,1200,{n:18,v:560,up:1,d:.95,cs:['#ff2f45','#2b2340','#ffd23e','#9b5cff','#a8ecff']});
  if(t>7.1&&t<8.6){const k=(t-7.1)/1.5;at(ctx,LX+60+k*480,1200-900*k+1500*k*k*.78,k*20,1,c=>{ink(c,p=>ell(p,0,0,44,44),{fill:'#2b2340',lw:9,sh:0});ink(c,starP(28,.5),{fill:'#ffd23e',lw:5,sh:0})})}
  burst(ctx,t,8.27,RX-20,1000,360,{d:.42});debris(ctx,t,8.28,RX-20,980,{n:16,v:620,f:(c,i)=>ink(c,p=>poly(p,[[-22,-20],[22,-20],[0,34]]),{fill:'#fff',lw:7,sh:[-5,0]})});
  if(t>8.4&&t<9.42)dizzy(ctx,t,h[0],h[1]-270,170,1.2);
  // stamp
  if(t>9.0&&t<9.75){const k=tw(t,9.32,9.42,'in'),b=tw(t,9.55,9.75);at(ctx,lerp(RX+10,560,k)+b*200,lerp(560,800,k)-b*120,lerp(.1,-.2,k),pop(t,9.0,.3)*(1+k*.5)*(1-b*.8),stampT)}
  burst(ctx,t,9.43,560,900,380,{c:'#4be07c',d:.26,n:14});
  if(t>10.02&&t<11.6){const k=inv(t,10.08,10.6);at(ctx,545+k*20,1330-Math.abs(Math.sin(k*6.3))*70*(1-k),k*5,pop(t,10.03,.25),c=>{ink(c,p=>poly(p,[[-50,-20],[-28,-52],[10,-44],[42,-50],[56,-8],[40,36],[4,50],[-34,42]]),{fill:PAPER,lw:9});line(c,p=>{p.moveTo(-28,-52);p.lineTo(-6,-10);p.lineTo(42,-50);p.moveTo(-6,-10);p.lineTo(4,50);p.moveTo(-6,-10);p.lineTo(-50,-20)},'rgba(70,55,100,.6)',6);txt(c,'PAID',4,12,30,'#17a34a',-.2)})}
  // coin fountain
  if(t>8.95)for(let i=0;i<20;i++){const T=((t-8.95)*.8+hash(i))%1,on=(t-8.95)*.8+hash(i)>=1||hash(i)<.35;if(!on)continue;const q=hash(i*7)-.5;coin(ctx,px+q*620*T,gy-ps*330-620*T+1150*T*T,.75,t*8+i,i)}
  if(sun>0){ctx.save();ctx.globalAlpha=sun*.5;ctx.globalCompositeOperation='screen';for(let i=0;i<5;i++){const a=.1+i*.15+Math.sin(t+i)*.02;ctx.fillStyle=lin(ctx,980,-60,700,1400,'rgba(255,225,120,.8)','rgba(255,200,80,0)');ctx.beginPath();ctx.moveTo(1000,-80);ctx.lineTo(1100-Math.sin(a)*1700,1500);ctx.lineTo(1100-Math.sin(a+.075)*1700,1500);ctx.fill()}ctx.restore();sparkles(ctx,t,sun,620,600,430,700)}
  if(storm>0){ctx.fillStyle=lin(ctx,0,0,W,0,`rgba(40,10,70,${.1*storm})`,`rgba(40,10,70,${.08*storm*(1-sun)})`);ctx.fillRect(-90,-90,W+180,H+180)}
  zoomLines(ctx,t,Math.max(kick(t,0,.6),kick(t,7.05,.45),kick(t,8.27,.45)*.9),540,900);
  ctx.restore();
  labels(ctx,env,t,[0,7.05,10.2],[8.27,9.43]);
  flash(ctx,Math.max(kick(t,0,.32),kick(t,4.75,.25)*.6,kick(t,7.05,.3)*.8,kick(t,8.27,.25)*.7,kick(t,10.12,.2)*.5));
  // LOOP: second notice swallows the camera
  if(t>11.18){const k=inv(t,11.18,11.86),s=lerp(1.15,9,E.in(k));bill(ctx,lerp(520,540,k),lerp(740,960-150*s,E.in(k)),0,s,t,{open:.7+.5*E.out(k),red:1});const b=tw(t,11.76,11.88,'lin');if(b>0)flash(ctx,b,'44,6,22')}
 }};
