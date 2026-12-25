// SOFA vs GYM: a furious living boulder is coming down the mountain. One eats, one trains.
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,darker,lighter,blob,poly,ell,rr,P,ink,line,at,lin,rad,shake,cloud,ground} from '../rt.js';
import {drawChar,pose,face,blink,SPECIES} from '../rig.js';
import {LX,RX,GY,burst,debris,puff,dizzy,sparkles,confetti,zoomLines,labels,flash,cam} from './a-lib.js';
const ROCK=[[-20,-204],[70,-190],[150,-138],[198,-50],[190,54],[140,146],[52,198],[-56,192],[-142,146],[-196,44],[-186,-66],[-120,-160]];
/** living boulder, radius ~200 */
export function rock(ctx,x,y,r,s,t,o={}){const op=o.open??.4,hot=o.hot??1;at(ctx,x,y,r,s,c=>{
 for(const q of[-1,1])ink(c,p=>{p.moveTo(q*96,-164);p.quadraticCurveTo(q*150,-250,q*232,-252);p.quadraticCurveTo(q*226,-170,q*166,-108);p.closePath()},{fill:'#e9d9bb',lw:12,sh:[-10,-10]});
 ink(c,p=>poly(p,ROCK),{fill:rad(c,-70,-80,20,310,'#a893b8',[.5,'#7d6a92'],'#4e3f66'),lw:14,sh:[-30,-30],hi:[12,14],ha:.3,inside:c=>{
  c.fillStyle='rgba(255,255,255,.13)';poly2(c,[[-120,-160],[-20,-204],[-40,-120],[-120,-90]]);poly2(c,[[-196,44],[-150,10],[-130,90],[-142,146]]);c.fillStyle='rgba(20,5,50,.2)';poly2(c,[[198,-50],[140,-30],[150,70],[190,54]]);poly2(c,[[52,198],[70,140],[-30,150],[-56,192]]);
  const g=.75+.25*Math.sin(t*9);const cr=p=>{p.moveTo(-190,-20);p.lineTo(-140,-34);p.lineTo(-126,4);p.lineTo(-100,-4);p.moveTo(30,-204);p.lineTo(16,-160);p.lineTo(44,-140);p.moveTo(196,10);p.lineTo(150,24);p.lineTo(146,64);p.moveTo(-90,170);p.lineTo(-70,140);p.lineTo(-96,124)};line(c,cr,`rgba(255,90,20,${.5*hot})`,26*g);line(c,cr,mix('#4e3f66','#ffd23e',hot),9)}});
 if(o.crack){line(c,p=>{p.moveTo(170,-10);p.lineTo(90,-40);p.lineTo(60,20);p.lineTo(0,-20);p.lineTo(-40,60);p.lineTo(-150,30);p.moveTo(60,20);p.lineTo(90,130);p.moveTo(0,-20);p.lineTo(-20,-190)},INK,24);line(c,p=>{p.moveTo(170,-10);p.lineTo(90,-40);p.lineTo(60,20);p.lineTo(0,-20);p.lineTo(-40,60);p.lineTo(-150,30);p.moveTo(60,20);p.lineTo(90,130);p.moveTo(0,-20);p.lineTo(-20,-190)},'#fff3a0',12)}
 for(const q of[-1,1]){const X=q*70,Y=-42;ink(c,p=>ell(p,X,Y,43*(o.fear?1.2:1),43*(o.fear?1.25:1)),{fill:'#fff',lw:11,sh:0});c.fillStyle='#ff4a1c';c.beginPath();c.arc(X-q*7+(o.lx||0)*14,Y+8*(o.fear?0:1),o.fear?11:21,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.arc(X-q*7+(o.lx||0)*14,Y+8*(o.fear?0:1),o.fear?6:11,0,TAU);c.fill();
  ink(c,p=>poly(p,o.fear?[[X-q*52,Y-86],[X+q*52,Y-58],[X+q*50,Y-38],[X-q*50,Y-62]]:[[X-q*62,Y+4],[X+q*62,Y-50],[X+q*58,Y-86],[X-q*54,Y-34]]),{fill:'#54436e',lw:9,sh:0})}
 const h=36+op*96;ink(c,p=>{p.moveTo(-96,34);p.quadraticCurveTo(0,8,96,34);p.quadraticCurveTo(106,34+h*.7,70,30+h);p.quadraticCurveTo(0,42+h,-70,30+h);p.quadraticCurveTo(-106,34+h*.7,-96,34);p.closePath()},{fill:'#4a0d1d',lw:11,sh:0,inside:c=>{c.fillStyle='#ff6a2b';c.beginPath();c.ellipse(0,46+h,58,h*.42,0,0,TAU);c.fill();for(let i=0;i<4;i++){const X=-88+i*46;ink(c,p=>poly(p,[[X,8],[X+38,8],[X+32,42+op*12],[X+8,46+op*12]]),{fill:'#e9d9bb',lw:7,sh:0})}for(let i=0;i<3;i++){const X=-58+i*44;ink(c,p=>poly(p,[[X,60+h],[X+34,60+h],[X+28,12+h],[X+6,14+h]]),{fill:'#e9d9bb',lw:7,sh:0})}}})})}
const poly2=(c,p)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill()};
const chunk=(c,i)=>ink(c,p=>poly(p,[[-34,-18],[2,-38],[36,-12],[26,28],[-16,34],[-38,10]]),{fill:['#7d6a92','#a893b8','#655380'][i%3],lw:8,sh:[-8,-9]});
const sofaB=c=>{ink(c,p=>{p.moveTo(-176,-40);p.lineTo(-170,-218);p.quadraticCurveTo(-166,-256,-120,-258);p.quadraticCurveTo(0,-272,120,-258);p.quadraticCurveTo(166,-256,170,-218);p.lineTo(176,-40);p.closePath()},{fill:'#e8467c',lw:10,sh:[-14,-18],hi:[8,10],inside:c=>{line(c,p=>{p.moveTo(0,-270);p.lineTo(0,-100)},'#a82456',7);c.fillStyle='#a82456';for(const x of[-86,86])for(const y of[-206,-150]){c.beginPath();c.arc(x,y,7,0,TAU);c.fill()}}});ink(c,p=>rr(p,-168,-120,336,66,24),{fill:'#ff6d9d',lw:10,sh:[0,-14]});ink(c,p=>rr(p,-172,-64,344,50,12),{fill:'#d23568',lw:10,sh:[0,-12]});for(const q of[-1,1])ink(c,p=>rr(p,q*140-14,-18,28,24,6),{fill:'#7a4524',lw:8})};
const sofaF=c=>{for(const q of[-1,1])ink(c,p=>rr(p,q*180-34,-168,68,152,30),{fill:'#ff5a8d',lw:10,sh:[-10,-12],hi:[7,8]})};
const FOOD=[ // burger, pizza, soda, donut, drumstick
 c=>{ink(c,p=>{p.moveTo(-46,-6);p.quadraticCurveTo(-44,-50,0,-50);p.quadraticCurveTo(44,-50,46,-6);p.closePath()},{fill:'#f0a445',lw:8});ink(c,p=>blob(p,[[-52,-4],[-20,4],[0,-4],[26,6],[52,-4],[46,10],[-46,10]]),{fill:'#56c96b',lw:6,sh:0});ink(c,p=>rr(p,-46,6,92,18,8),{fill:'#7a3d1e',lw:7,sh:0});ink(c,p=>rr(p,-44,22,88,22,10),{fill:'#f0a445',lw:8})},
 c=>{ink(c,p=>poly(p,[[-48,-36],[48,-36],[4,56]]),{fill:'#ffd23e',lw:8});ink(c,p=>rr(p,-56,-50,112,22,11),{fill:'#d98a3d',lw:8});for(const[x,y]of[[-14,-12],[18,-8],[2,20]])ink(c,p=>ell(p,x,y,10,10),{fill:'#e5332e',lw:5,sh:0})},
 c=>{line(c,p=>{p.moveTo(6,-40);p.lineTo(18,-84);p.lineTo(40,-88)},INK,17);line(c,p=>{p.moveTo(6,-40);p.lineTo(18,-84);p.lineTo(40,-88)},'#fff',8);ink(c,p=>poly(p,[[-36,-38],[36,-38],[26,50],[-26,50]]),{fill:'#3aa0ff',lw:8,inside:c=>{c.fillStyle='#fff';c.fillRect(-50,-14,100,26)}});ink(c,p=>rr(p,-42,-50,84,18,8),{fill:'#fff',lw:7})},
 c=>{const p=P(p=>{ell(p,0,0,50,46);ell(p,0,0,17,15)});ctxDonut(c,p)}
];
function ctxDonut(c,p){c.fillStyle='#ff8fc4';c.fill(p,'evenodd');c.strokeStyle=INK;c.lineWidth=8;c.stroke(p);const C=['#fff','#ffd23e','#3aa0ff'];for(let i=0;i<9;i++){const a=i*.7;at(c,Math.cos(a)*32,Math.sin(a)*30,a*2,1,c=>{c.fillStyle=C[i%3];c.fillRect(-7,-3,14,6)})}}
const tub=c=>{ink(c,p=>poly(p,[[-46,-30],[46,-30],[34,60],[-34,60]]),{fill:'#fff',lw:8,inside:c=>{c.fillStyle='#e5332e';for(let i=-2;i<3;i++)c.fillRect(i*30-7,-40,15,120)}});for(let i=0;i<7;i++)ink(c,p=>ell(p,-39+i*13,-34-(i%2)*12,14,13),{fill:'#fff3b8',lw:6,sh:0})};
const headband=t=>c=>{const w=Math.sin(t*9)*9;ink(c,p=>{p.moveTo(104,-88);p.quadraticCurveTo(160,-104+w,196,-70+w);p.lineTo(182,-50+w);p.quadraticCurveTo(150,-78,112,-70);p.closePath()},{fill:'#c71f2c',lw:7,sh:0});ink(c,p=>{p.moveTo(-126,-70);p.quadraticCurveTo(0,-110,126,-70);p.lineTo(120,-98);p.quadraticCurveTo(0,-138,-116,-98);p.closePath()},{fill:'#ff3a48',lw:8,sh:[0,-9]})};
const plate=(c,x,r,col)=>ink(c,p=>rr(p,x-13,-r,26,r*2,9),{fill:col,lw:8,sh:[-5,-10]});
const muscles=(sp,p,m)=>c=>{if(m<.05)return;const col=sp.arm||sp.fur;for(const[s,h,b]of[[-1,p.hl,p.el],[1,p.hr,p.er]]){const a=[p.hip[0]+s*50,p.hip[1]-134],dx=h[0]-a[0],dy=h[1]-a[1],L=Math.hypot(dx,dy)||1,q=[(a[0]+h[0])/2-dy/L*b*2,(a[1]+h[1])/2+dx/L*b*2],k=.38,u=1-k,X=u*u*a[0]+2*u*k*q[0]+k*k*h[0],Y=u*u*a[1]+2*u*k*q[1]+k*k*h[1];at(c,X,Y,Math.atan2(q[1]-a[1],q[0]-a[0]),1,c=>{ink(c,p=>ell(p,0,-5*s*-1,30+13*m,17+16*m),{fill:col,lw:7.5,sh:[-6,-8],hi:[5,6]});line(c,p=>{p.moveTo(-10,-6);p.quadraticCurveTo(2,-14*m-4,14,-6)},darker(col,.4),5)})}};
const belly=(o,sp,hy,f)=>c=>{if(f<.04)return;const col=o.type=='none'||!o.c?sp.fur:o.type=='overalls'?(o.c2||o.c):o.c;ink(c,p=>ell(p,0,hy-58,70+74*f,72+34*f),{fill:col,lw:9.5,sh:[-16,-16],hi:[8,9],inside:c=>{const y=hy-58+34*f+10;c.fillStyle=sp.belly||sp.fur;c.beginPath();c.ellipse(0,y+86,190,84,0,0,TAU);c.fill();line(c,p=>p.ellipse(0,y+86,190,84,0,Math.PI,TAU),INK,7);line(c,p=>{p.moveTo(-6,y+18);p.lineTo(6,y+26);p.moveTo(6,y+18);p.lineTo(-6,y+26)},INK,5)}})};
const EAT=[1.5,2.1,2.7,3.3,3.85],JUMPS=[4.75,5.45,6.15];
export default {id:'sofa-gym-boulder',theme:'fitness',dur:12,labels:['SOFA','GYM'],altLabels:[['SNACK','TRAIN'],['REST','REPS'],['LAZY','HUNGRY'],['TOMORROW','TODAY']],
 cast:{left:['panda','raccoon','sloth','pig'],right:['tiger','fox','beaver']},
 hooks:['It was rolling toward both of them.','Only one of them trained for this.','You don\'t get strong on the day you need it.'],
 captions:['You don\'t get strong on the day you need it. 🪨\n\nWould you catch it or ride it?','One more snack. One more rep. Same boulder. 💪\n\nSend this to your gym partner who "starts Monday".','Everybody wants the last 3 seconds. Nobody wants the first 4.\n\nWhat day of training are you on?'],
 tags:['gym','gymmotivation','fitness','discipline','workout','animation','cartoon','motivation'],musicMood:'gym phonk',coverT:8.7,coverText:'GET STRONG',
 sfx:[{t:0,type:'explosion',gain:1},{t:.05,type:'scream',gain:.8},{t:.35,type:'growl',gain:.7},{t:.75,type:'whoosh',gain:.8},{t:1.3,type:'step',pan:.4},{t:1.5,type:'bite',pan:-.4,gain:.6},{t:1.7,type:'step',pan:.4},{t:2.05,type:'whoosh',pan:.4,gain:.6},{t:2.1,type:'bite',pan:-.4,gain:.6},{t:2.45,type:'whoosh',pan:.4,gain:.6},{t:2.7,type:'slip',pan:-.4,gain:.5},{t:2.95,type:'impact',pan:.4,gain:.8},{t:3.3,type:'bite',pan:-.4,gain:.6},{t:3.5,type:'hammer',pan:.4,gain:.6},{t:3.85,type:'boing',pan:-.4,gain:.8},{t:4.02,type:'punch',pan:.4},{t:4.2,type:'punch',pan:.4},{t:4.38,type:'punch',pan:.4},{t:4.45,type:'explosion',pan:.4,gain:.5},{t:4.75,type:'boom',gain:1.1},{t:4.85,type:'growl'},{t:5.2,type:'gasp',pan:-.4},{t:5.45,type:'boom'},{t:5.7,type:'boing',pan:-.4},{t:6.15,type:'boom',gain:1.1},{t:6.2,type:'riser',gain:.8},{t:6.6,type:'heartbeat'},{t:7,type:'explosion',gain:1.2,pan:-.3},{t:7.1,type:'scream',pan:-.4},{t:7.75,type:'impact',gain:1.2,pan:.3},{t:7.85,type:'car_skid',pan:.3,gain:.7},{t:8.2,type:'heartbeat'},{t:8.5,type:'riser',gain:.7},{t:9.0,type:'punch',gain:1.3,pan:.2},{t:9.05,type:'impact'},{t:9.22,type:'explosion',gain:1.2},{t:9.5,type:'crowd_cheer',gain:.6,pan:.4},{t:9.75,type:'slip',pan:-.4},{t:10.05,type:'boing',pan:-.4},{t:10.2,type:'scream',pan:-.4,gain:.9},{t:10.9,type:'riser',gain:.8},{t:11.2,type:'growl'},{t:11.78,type:'boom',gain:1.2}],
 drops:[0,7],
 draw(ctx,t,env){
  const L=env.cast.left,R=env.cast.right,sl=SPECIES[L.species],sr=SPECIES[R.species],gy=GY;
  const red=t<1.2?1-tw(t,.55,1.15):tw(t,4.5,5.6)*(1-tw(t,9.2,10)*.85),win=tw(t,9.25,9.9)*(1-tw(t,11,11.5));
  const hits=[0,...JUMPS,7,7.75,9.02,9.24];
  ctx.save();shake(ctx,t,[24,14,14,17,32,20,26,20].reduce((s,a,i)=>s+a*kick(t,hits[i],i==0?.9:.55),0)+(t<.7?8:0)+(t>7.8&&t<9?6:0)+3*tw(t,2,4.6)*(t<4.7?1:0));
  cam(ctx,1.03+.03*tw(t,0,12,'lin')+.09*kick(t,7,.5)+.06*kick(t,7.75,.5)+.05*tw(t,7.9,8.95)*(t<9.02?1:0)+.12*kick(t,9.02,.35),540,1000);
  // sky
  ctx.fillStyle=lin(ctx,0,0,0,1200,mix('#18a6e8','#3a1038',red),mix('#7fe0ff','#b32a3e',red),mix('#fff2c4','#ff9b3a',red));ctx.fillRect(-90,-90,W+180,1400);
  at(ctx,540,520,t*.08,1,c=>{for(let i=0;i<14;i++){c.rotate(TAU/14);c.fillStyle=`rgba(255,240,170,${.2+.1*red})`;c.beginPath();c.moveTo(-20,-80);c.lineTo(20,-80);c.lineTo(110,-1100);c.lineTo(-110,-1100);c.fill()}});
  for(const[x,y,s,v]of[[150,130,1,9],[900,100,.95,-8],[250,540,.55,10],[930,560,.6,-9]])cloud(ctx,x+Math.sin(t*.52)*v*3,y,s,mix('#ffffff','#7c2f4e',red),mix('#d2f0ff','#511a40',red));
  // mountains
  const m1=mix('#e79a5b','#6b2546',red),m2=mix('#d2733c','#4d1a3c',red),m3=mix('#f3b06a','#8c3148',red);
  ink(ctx,p=>poly(p,[[-90,1300],[-90,860],[20,800],[90,820],[130,900],[250,960],[330,1300]]),{fill:m1,lw:9,sh:[-30,0]});ink(ctx,p=>poly(p,[[W+90,1300],[W+90,820],[1010,770],[930,790],[900,900],[800,950],[740,1300]]),{fill:m1,lw:9,sh:[-30,0]});
  ink(ctx,p=>poly(p,[[150,1300],[260,1090],[330,1000],[390,840],[430,760],[455,655],[520,640],[610,645],[640,700],[668,800],[740,920],[800,1040],[930,1300]]),{fill:lin(ctx,0,640,0,1250,m3,m2),lw:10,sh:[-60,0],sa:.16,inside:c=>{line(c,p=>{p.moveTo(540,640);p.bezierCurveTo(380,730,470,770,600,800);p.bezierCurveTo(760,850,380,900,440,980);p.bezierCurveTo(500,1060,700,1080,560,1300)},mix('#ffe3ab','#d9654a',red),52);line(c,p=>{for(const[x,y]of[[430,860],[690,960],[350,1090],[760,1130]]){p.moveTo(x-36,y);p.lineTo(x+36,y+6)}},'rgba(90,30,30,.35)',8)}});
  // ground
  ctx.fillStyle=lin(ctx,0,1190,0,1920,mix('#ffcf82','#b8483e',red),mix('#e08a3e','#4a1836',red));ctx.fillRect(-90,1215,W+180,900);line(ctx,p=>{p.moveTo(-90,1215);p.lineTo(W+90,1215)},INK,9);
  ctx.fillStyle=mix('#ffe3ab','#d9654a',red);poly2(ctx,[[500,1220],[620,1220],[980,2000],[100,2000]]);line(ctx,p=>{p.moveTo(500,1220);p.lineTo(100,2000);p.moveTo(620,1220);p.lineTo(980,2000)},mix('#c97a35','#5b1c3a',red),8);
  const cact=(x,y,s)=>at(ctx,x,y,Math.sin(t*2+x)*.02,s,c=>{const f=mix('#2fae6a','#1f4a4e',red);for(const q of[-1,1]){const p=P(p=>{p.moveTo(0,-120+q*20);p.quadraticCurveTo(q*74,-110+q*20,q*70,-190+q*16)});line(c,p,INK,50);line(c,p,f,34)}ink(c,p=>rr(p,-32,-270,64,280,32),{fill:f,lw:9});line(c,p=>{p.moveTo(-8,-230);p.lineTo(-8,-20);p.moveTo(12,-240);p.lineTo(12,-20)},'rgba(10,40,40,.35)',5)});
  cact(1050,1262,.72);cact(24,1262,.7);cact(80,1880,1.2);cact(1010,1850,1.1);
  for(let i=0;i<16;i++){const x=hash(i*3)*1100-10,y=1500+hash(i*7)*400;ink(ctx,p=>ell(p,x,y,16+22*hash(i),10+12*hash(i)),{fill:mix('#c97a35','#5b1c3a',red),lw:6,sh:[-4,-5]})}
  // ground cracks grow with danger
  const ck=tw(t,2,4.7,'lin')*.4+tw(t,4.75,6.4)*.6;if(ck>0&&t<11.9)line(ctx,p=>{for(const[q,o]of[[-1,0],[1,3]]){p.moveTo(540,1440);let x=540,y=1440;const n=Math.floor(ck*9)+1;for(let i=0;i<n;i++){x+=q*(36+20*hash(i+o));y+=(hash(i*3+o)-.4)*50;p.lineTo(x,y)}}},'#4a1836',11);
  // boulder path
  const b=keys(t,[{v:[540,760,1.62]},{t:.6,v:[540,590,.32],d:.6,e:'io'},{t:1.7,v:[450,700,.36],d:.9,e:'io'},{t:2.7,v:[620,775,.44],d:.9,e:'io'},{t:3.6,v:[520,850,.54],d:.8,e:'io'},{t:4.45,v:[540,560,.72],d:.18,e:'out'},{t:4.63,v:[540,1010,.92],d:.12,e:'in'},{t:4.95,v:[540,640,.95],d:.32,e:'out'},{t:5.27,v:[540,1010,1.0],d:.18,e:'in'},{t:5.7,v:[540,640,1.0],d:.28,e:'out'},{t:5.98,v:[540,1010,1.05],d:.17,e:'in'},{t:6.4,v:[420,560,1.1],d:.4,e:'out'},{t:6.8,v:[LX,1140,1.1],d:.2,e:'in'},{t:7.2,v:[446,1140,1.08],d:.55,e:'in'},{t:7.76,v:[462,1140,1.08],d:.3,e:'out'},{t:8.6,v:[446,1140,1.08],d:.35}]);
  const rl=t<.6?Math.sin(t*19)*.13:t<1.25?tw(t,.6,1.2)*TAU*1:t<4.45?(b[0]-540)*.03:t<7.2?Math.sin(t*3)*.12:-.0+(t<7.76?E.in(inv(t,7.2,7.76))*TAU:TAU+.1*Math.sin(t*30));
  const land=Math.max(...JUMPS.map(a=>kick(t,a,.22)),kick(t,7,.2));
  const alive=t<9.24,crk=t>9.02;
  const boulder=()=>{if(!alive)return;const sq=1-.16*land;at(ctx,b[0]+(crk?noise(t*50)*16:0),b[1]+200*b[2]*(1-sq),0,[2-sq,sq],c=>{if(t<.6||t>4.45)rock(c,0,0,rl,b[2],t,{open:t<.7?.7+.3*Math.sin(t*22):t>4.6?.5+.4*Math.sin(t*12):.2,crack:crk,fear:t>8.35,lx:t>5&&t<7?-.6:t>7.75?1:0});else rock(c,0,0,rl,b[2]*(1+.06*Math.abs(Math.sin(t*9))),t,{open:.4+.3*Math.sin(t*8)})})};
  const back=t<6.5;if(back){if(t>4.6)ground(ctx,540,1232,190*b[2],.3);boulder()}
  if(t>1.4&&t<4.5)for(let i=0;i<5;i++){const k=(t*2+i*.2)%1;ink(ctx,p=>ell(p,b[0]+(hash(i)-.5)*70,b[1]+44-k*46,20*(1-k)+3,17*(1-k)+3),{fill:'#ffeccb',lw:5,sh:0})}
  if(t<.75)for(const q of[-1,1])for(let i=0;i<6;i++){const k=(t*2.4+i/6)%1;ink(ctx,p=>ell(p,540+q*(200+k*300),1180-k*90+i*8,(60-30*k),(50-26*k)),{fill:'#ffe0b0',lw:7,sh:[-8,-9],sa:.12})}
  JUMPS.forEach(a=>{puff(ctx,t,a,540,1225,{n:10,s:1.6,c:'#ffe0b0'});debris(ctx,t,a,540,1200,{up:1,n:9,v:420,f:chunk})});
  // LEFT ------------------------------------------------
  const fat=EAT.reduce((s,a)=>s+E.elastic(inv(t,a+.12,a+.7))*.2,0),sat=t>1.2&&t<5.62,stuck=t>=5.62&&t<7,crushed=t>=7&&t<9.24,fall=t>=9.24;
  const lp=keys(t,[{v:pose('panic',{hl:[-140,-420],hr:[140,-420]})},{t:.72,v:pose('shrug'),d:.2},{t:1.2,v:pose('sit',{y:-86,hl:[-96,-150],hr:[70,-130]}),d:.28},{t:4.78,v:pose('sit',{y:-86,hl:[-150,-250],hr:[150,-250],sl:'open',sr:'open'}),d:.12},{t:5.1,v:pose('sit',{y:-86,hl:[-160,-120],hr:[160,-120],lean:.12}),d:.2},{t:5.62,v:pose('panic',{y:-60}),d:.1},{t:5.8,v:pose('panic',{y:0,lean:.1}),d:.15},{t:9.2,v:pose('panic')},{t:9.75,v:pose('sit',{hl:[-120,-110],hr:[120,-110]}),d:.15},{t:10.08,v:pose('panic',{sq:1}),d:.12}]);
  const lf=keys(t,[{v:face('scream')},{t:.7,v:face('smug'),d:.2,e:'io'},{t:1.45,v:face('happy',{px:.4})},{t:2.5,v:face('smug',{px:.3,py:.2})},{t:3.2,v:face('happy')},{t:4.05,v:face('sleepy')},{t:4.78,v:face('shock'),d:.1},{t:5.1,v:face('effort')},{t:5.62,v:face('worry',{px:.6}),d:.1},{t:6.3,v:face('scream',{py:-.5}),d:.12},{t:9.7,v:face('shock',{ps:.7})},{t:10.05,v:face('scream'),d:.08}]);
  const chew=Math.max(...EAT.map(a=>kick(t,a+.12,.5)));if(chew>.05&&sat){lf.mouth='flat';lf.mo=1;lp.head=[0,Math.sin(t*34)*5,0]}
  for(const a of EAT)if(t>a-.32&&t<a+.13){lf.mouth='open';lf.mo=1.05;lf.joy=0;lf.eye=1.05}
  const run=t<.7||stuck?1:0;if(run){const q=t*(stuck?17:21);lp.fl=[-52-(stuck?20:0),-Math.max(0,Math.sin(q))*66];lp.fr=[52+(stuck?20:0),-Math.max(0,-Math.sin(q))*66];lp.y=-Math.abs(Math.sin(q))*18;lp.rot=Math.sin(q)*.05}
  if(t>5.1&&t<5.62)lp.x=Math.sin(t*40)*7;
  const guyL=(x,y,s,o={})=>at(ctx,x,y,o.r||0,[s*(1+.22*fat),s],c=>drawChar(c,L,lp,blink(lf,t),t,{x:0,y:0,s:1.02,flip:o.flip,front:belly(L.outfit,sl,lp.hip[1],fat),holdL:sat&&t<4.8?tub:null}));
  const wob=1+.05*land;
  if(sat||(t>.95&&t<1.25))at(ctx,LX,gy+8,0,(t<1.25?E.back(inv(t,.95,1.2)):1)*wob,sofaB);
  if(stuck)at(ctx,LX,gy-70+lp.y,lp.rot+Math.sin(t*17)*.05,.94,c=>{sofaB(c);sofaF(c)});
  // empties pile
  EAT.forEach((a,i)=>{if(t>a+.3&&t<7){const k=inv(t,a+.3,a+.6);at(ctx,[66,452,112,410,40][i],lerp(1100,gy+[34,30,58,62,72][i],E.bounce(k)),k*6+[.2,1.7,.1,2,.4][i],.62,FOOD[2])}});
  if(t<7){ground(ctx,LX,gy+16,sat?190:120);guyL(LX,gy+12,1)}
  if(sat)at(ctx,LX,gy+8,0,wob,sofaF);
  EAT.forEach((a,i)=>{const k=inv(t,a-.4,a+.12);if(k>0&&k<1)at(ctx,lerp(-60,LX+4,k),lerp(720,1040,k*k)-150*Math.sin(k*3.14),k*5-5,1-.45*E.in(k),FOOD[i%4])});
  if(t>4.05&&t<4.7){for(let i=0;i<3;i++){const k=((t-4.05)*1.3+i*.33)%1;at(ctx,LX+90+k*80,900-k*150,.2,.5+k*.6,c=>{c.font='70px "Luckiest Guy"';c.lineWidth=16;c.strokeStyle=INK;c.lineJoin='round';c.strokeText('Z',0,0);c.fillStyle='#fff';c.fillText('Z',0,0)})}}
  // RIGHT ------------------------------------------------
  const mus=tw(t,1.6,4.5,'lin')*.75+.25*tw(t,7.7,8.2),band=t>4.9;
  const rp=keys(t,[{v:pose('panic',{hl:[-140,-420],hr:[140,-420]})},{t:.7,v:pose('hips'),d:.2},{t:4.72,v:pose('stand',{hl:[-90,-230],hr:[90,-230]}),d:.12},{t:5.0,v:pose('stand',{hl:[-122,-350],hr:[122,-350],el:-26,er:26}),d:.2},{t:5.6,v:pose('hips',{lean:-.05}),d:.2},{t:6.4,v:pose('stand',{hl:[-150,-260],hr:[-90,-220],lean:-.1,fl:[-70,0],fr:[80,0],el:10,er:20}),d:.25},{t:7.55,v:pose('stand',{hl:[-172,-300],hr:[-150,-200],sl:'open',sr:'open',lean:-.2,fl:[-20,0],fr:[120,0],el:20,er:26}),d:.15},{t:8.62,v:pose('stand',{hl:[-160,-260],sl:'open',hr:[150,-250],sr:'fist',lean:.12,er:-50,el:20,fl:[-40,0],fr:[100,0],head:[0,0,.05]}),d:.3},{t:8.96,v:pose('stand',{hr:[-190,-290],hl:[70,-220],lean:-.34,el:40,er:4,fl:[-60,0],fr:[120,0]}),d:.07},{t:9.6,v:pose('cheer',{hl:[-150,-400],hr:[150,-400],el:-44,er:44,sl:'fist',sr:'fist'}),d:.25}]);
  const rf=keys(t,[{v:face('scream')},{t:.68,v:face('angry',{px:0,mouth:'flat'}),d:.15},{t:1.25,v:face('effort')},{t:2.0,v:face('focus',{px:0,py:0})},{t:2.92,v:face('effort')},{t:3.95,v:face('rage',{red:0})},{t:4.5,v:face('happy')},{t:4.75,v:face('worry',{px:-.6,py:-.3,sweat:0}),d:.1},{t:5.5,v:face('smug',{px:-.5})},{t:6.4,v:face('angry',{px:-.8})},{t:7.76,v:face('effort',{red:.3}),d:.06},{t:8.1,v:face('rage',{red:.45,px:-.7})},{t:8.96,v:face('rage',{red:.1,px:-.8,mouth:'open',mo:.8}),d:.05},{t:9.55,v:face('joy')},{t:10.6,v:face('smug',{px:-.9,py:.2})}]);
  let rx=RX,hold=null,hold2=null,fr=null,rs=1.02+.1*tw(t,1.6,4.6,'lin'),behind=null;
  if(t<.7){const q=t*21+2;rp.fl=[-52,-Math.max(0,Math.sin(q))*66];rp.fr=[52,-Math.max(0,-Math.sin(q))*66];rp.y=-Math.abs(Math.sin(q))*18;rp.rot=Math.sin(q)*.05}
  if(t>1.15&&t<2){const a=.5+.5*Math.sin((t-1.15)*15),b2=1-a,db=c=>{ink(c,p=>rr(p,-34,-9,68,18,6),{fill:'#c9d3e0',lw:7,sh:0});plate(c,-40,34,'#3aa0ff');plate(c,40,34,'#3aa0ff')};rp.hl=[-118,lerp(-170,-330,a)];rp.hr=[118,lerp(-170,-330,b2)];rp.el=lerp(6,-30,a);rp.er=lerp(-6,30,b2);hold=db;hold2=db;rp.y=-6*a}
  else if(t>=2&&t<2.9){const ph=(t-2)*TAU*2.3,h=Math.max(0,Math.sin(ph+1.2));rp.hl=[-138,-200];rp.hr=[138,-200];rp.y=-70*h;rp.kl=30;rp.kr=-30;rp.fl=[-44,-10];rp.fr=[44,-10];const rope=c=>{const cy=lerp(-900,150,.5-.5*Math.cos(ph));const p=P(p=>{p.moveTo(-142,-200);p.bezierCurveTo(-280,lerp(-200,cy,.8),-170,cy,0,cy);p.bezierCurveTo(170,cy,280,lerp(-200,cy,.8),142,-200)});line(c,p,INK,19);line(c,p,'#ffd23e',9)};if(Math.sin(ph)>0)fr=rope;else behind=rope}
  else if(t>=2.9&&t<3.95){const reps=[3.12,3.42,3.72],k=reps.reduce((m,a)=>Math.max(m,E.out(inv(t,a-.12,a))*(1-E.in(inv(t,a+.06,a+.18)))),0),n=1+reps.filter(a=>t>a-.13).length,y=lerp(-292,-612,k);rp.hl=[-120,y];rp.hr=[120,y];rp.el=lerp(30,0,k);rp.er=-rp.el;rp.y=8*(1-k);rp.sq=lerp(.94,1.03,k);fr=c=>at(c,0,y,Math.sin(t*20)*.02,1,c=>{ink(c,p=>rr(p,-206,-9,412,18,8),{fill:'#d5deea',lw:8,sh:0});for(const q of[-1,1])for(let i=0;i<n;i++)plate(c,q*(158+i*21),56+i*12-(i%2)*8,['#ff3a48','#3aa0ff','#ffd23e','#4cc35a'][i])})}
  else if(t>=3.95&&t<4.6){const J=[4.02,4.2,4.38],k=Math.max(...J.map((a,i)=>i%2?0:kick(t,a,.16))),k2=kick(t,4.2,.16);rp.hr=[lerp(60,164,k),-250];rp.hl=[lerp(40,164,k2),-230];rp.lean=.12;rp.er=-30*(1-k);rx=RX-50;}
  rx+=t>7.76&&t<8.96?lerp(-24,10,tw(t,7.76,8.3)):0;if(t>7.76&&t<8.96){rp.x+=Math.sin(t*60)*3;rx+=0}else if(t>=8.96)rx+=lerp(10,0,tw(t,9.5,9.9))-60*kick(t,8.96,.5);if(t>9.8)rp.y-=Math.abs(Math.sin(t*7))*16;
  const ro={...R.outfit,...(R.outfit.type=='tank'?{}:{type:'tank'}),...(band?{hat:headband(t)}:{})};
  // training rock
  if(t>3.75&&t<4.45){const k=[4.02,4.2,4.38].filter(a=>t>a).length;at(ctx,975+noise(t*40)*5*k,gy-150,0,pop(t,3.75,.25)*.66,c=>{ink(c,p=>poly(p,ROCK),{fill:'#c98a5a',lw:13,sh:[-30,-30]});if(k)line(c,p=>{p.moveTo(-190,0);p.lineTo(-90,-30);p.lineTo(-60,40);p.lineTo(k*40,-10);p.moveTo(-90,-30);p.lineTo(-60,-150)},INK,13)});at(ctx,975,gy,0,1,c=>ink(c,p=>poly(p,[[-60,10],[-40,-40],[40,-40],[60,10]]),{fill:'#8a5a2c',lw:9}))}
  const guyR=()=>{ground(ctx,rx,gy+16,120);if(behind)at(ctx,rx,gy+14+rp.y,0,rs,behind);const mf=muscles(sr,rp,mus);drawChar(ctx,{...R,outfit:ro},rp,blink(rf,t,1),t,{x:rx,y:gy+14,s:rs,holdL:hold,holdR:hold2,armsBehind:false,front:c=>{mf(c);fr?.(c)}})};
  if(t>9.24)confetti(ctx,t,9.4,560,1060);
  guyR();
  // distance sign
  if(t>1&&t<6.9){const d=Math.round(lerp(900,0,inv(t,1.2,6.7)**.8)/10)*10;at(ctx,540,1420,Math.sin(t*(8+t*2))*.012*t,pop(t,1.0)*(1+.1*land),c=>{ink(c,p=>rr(p,-8,-110,16,110,5),{fill:'#8d99ab',lw:8});at(c,0,-150,Math.PI/4,1,c=>ink(c,p=>rr(p,-58,-58,116,116,16),{fill:d<300?'#ff5a36':'#ffd23e',lw:10,sh:0}));c.font='44px "Luckiest Guy"';c.textAlign='center';c.textBaseline='middle';c.fillStyle=INK;c.fillText(d+'m',0,-144)})}
  [4.02,4.2].forEach(a=>burst(ctx,t,a,900,gy-250,80,{d:.16,n:8}));burst(ctx,t,4.38,950,gy-180,150,{d:.25});debris(ctx,t,4.4,975,gy-150,{n:12,v:380,f:(c,i)=>ink(c,p=>poly(p,[[-30,-16],[2,-30],[30,-10],[20,26],[-20,26]]),{fill:'#c98a5a',lw:7})});
  // big boulder in front
  if(!back){if(alive)ground(ctx,b[0],gy+16,200,.3*clamp((b[1]-300)/800));boulder();
   if(crushed){const a=rl-.95*tw(t,7.3,7.8),R0=lerp(120,185,tw(t,7.3,7.8));const px=b[0]+Math.sin(a)*R0*.9,py=b[1]-Math.cos(a)*R0*.9;at(ctx,px,py,a+Math.sin(t*24)*.06,.62,c=>at(c,0,250,0,[1+.22*fat,1],c=>drawChar(c,L,{...pose('panic',{hl:[-190,-330],hr:[190,-330],fl:[-130,-60],fr:[130,-60],el:0,er:0})},lf,t,{x:0,y:0,s:1.02,front:belly(L.outfit,sl,-150,fat)})))}}
  burst(ctx,t,7,LX,1180,380,{c:'#ff5a36',d:.4});puff(ctx,t,7,LX,gy,{n:10,s:1.4,c:'#ffe0b0'});debris(ctx,t,7.02,LX,1200,{n:18,v:560,up:1,d:.95,cs:['#e8467c','#ff6d9d','#d23568','#fff']});
  burst(ctx,t,7.76,690,1080,240,{d:.35});if(t>7.76&&t<8.5)puff(ctx,t,7.8,rx+70,gy+6,{n:7,s:1,c:'#ffe0b0',d:.7});
  if(t>7.8&&t<8.96)line(ctx,p=>{for(let i=0;i<8;i++){const a=i*TAU/8+Math.floor(t*14)*.4,r=70+hash(i+Math.floor(t*14))*30;p.moveTo(690+Math.cos(a)*r,1090+Math.sin(a)*r);p.lineTo(690+Math.cos(a)*(r+46),1090+Math.sin(a)*(r+46))}},'#fff6a8',10);
  burst(ctx,t,9.02,650,1080,300,{d:.2,c:'#ffd23e'});burst(ctx,t,9.24,470,1130,470,{d:.42,n:16});debris(ctx,t,9.25,470,1120,{n:26,v:760,d:1.1,f:chunk});puff(ctx,t,9.26,470,gy,{n:12,s:1.7,c:'#ffe0b0',d:.8});
  // left falls from sky, then rides mini boulders away
  if(fall){const k=inv(t,9.24,9.75),ride=t>10.05,q=tw(t,10.02,10.3,'out');
   const y=k<1?lerp(1000,gy+12,k)-720*k*(1-k):gy+12-150*q,x=lerp(470,LX,k)+(ride?Math.sin(t*5)*26:0);if(ride){const w=t*22;lp.fl=[-50,-Math.max(0,Math.sin(w))*70];lp.fr=[50,-Math.max(0,-Math.sin(w))*70];lp.rot=Math.sin(t*8)*.12}else if(k<1)lp.rot=(1-k)*-6;
   if(k>=1&&t<10.05)dizzy(ctx,t,LX,820,130);
   if(t>9.85){for(const[i,ox]of[[0,-86],[1,86],[2,0]]){const kk=tw(t,9.85+i*.05,10.08+i*.05,'out');rock(ctx,lerp(-140-i*80,x+ox,kk),gy-(i==2?34:52)+Math.sin(t*20+i)*4,t*9+i,.36,t,{open:.6})}}
   ground(ctx,x,gy+20,150);if(k<1)at(ctx,x,y-260,lp.rot,1,c=>{lp.rot=0;at(c,0,260,0,[1+.22*fat,1],c=>drawChar(c,L,lp,lf,t,{s:1.02,front:belly(L.outfit,sl,lp.hip[1],fat)}))});else guyL(x,y,.96)}
  puff(ctx,t,9.75,LX,gy,{n:9,s:1.1,c:'#ffe0b0'});
  if(win>0)sparkles(ctx,t,win,600,560,440,760,10);
  zoomLines(ctx,t,Math.max(kick(t,0,.7),kick(t,7,.45),.55*tw(t,7.8,8.9)*(t<9.02?1:0),kick(t,9.02,.5)),t>7.5&&t<9.6?640:540,1000);
  ctx.restore();
  labels(ctx,env,t,[0,7,10.1],[7.76,9.02,9.24]);
  flash(ctx,Math.max(kick(t,0,.3),kick(t,4.75,.2)*.4,kick(t,7,.28)*.75,kick(t,9.02,.1)*.6,kick(t,9.24,.3)*.9));
  // LOOP: the next one lands on the camera
  if(t>11.15){const k=inv(t,11.15,11.8),s=lerp(.5,11.5,E.in(k));rock(ctx,lerp(620,540,k),lerp(-200,900,E.out(Math.min(1,k*1.7)))-45*s*E.in(k),(1-k)*-3,s,t,{open:.5+.6*k});const q=tw(t,11.7,11.82,'lin');if(q>0)flash(ctx,q,'38,8,22')}
 }};
