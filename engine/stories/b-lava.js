// GREED vs SHARE — stone pillars over lava. One hugs gold, one splits his last bread. Who gets lifted out?
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,blob,poly,ell,rr,P,ink,line,at,lin,rad,shake,cloud,ground} from '../rt.js';
import {drawChar,pose,face,blink} from '../rig.js';
import {star,sparkles,hit,puffs,chunks,rock,titles,flash,birdie} from './b-kit.js';
const LX=262,RX=812,G=1370,ROCK='#8a5f86',ROCK2='#a87aa0';
const gold=(c,x,y,s=1,r=0,m=0)=>at(c,x,y,r,s,c=>{ink(c,p=>{p.moveTo(-54,18);p.lineTo(-40,-18);p.lineTo(40,-18);p.lineTo(54,18);if(m){p.quadraticCurveTo(48,18+m*40,36,20);p.quadraticCurveTo(14,18+m*76,0,20);p.quadraticCurveTo(-24,18+m*48,-54,18)}p.closePath()},{fill:lin(c,0,-18,0,18,'#ffe865','#ffb71f'),lw:7,sh:[-7,-9],sa:.18});line(c,p=>{p.moveTo(-28,-8);p.lineTo(6,-8)},'#fffbd0',6)});
const crackL=(c,k,seed,col)=>line(c,p=>{for(let j=0;j<3;j++){let x=(hash(j+seed)-.5)*260,y=0;p.moveTo(x,y);for(let i=1;i<=5*k;i++){x+=(hash(i*3+j+seed)-.5)*76;y+=34+hash(i+j*5)*26;p.lineTo(x,y)}}},col,8);
function pillar(ctx,x,y,w,t,o){at(ctx,x,y,o.r||0,1,c=>{const p=P(p=>{p.moveTo(-w,0);p.quadraticCurveTo(-w-14,30,-w+16,54);p.lineTo(-w*.8,120);p.lineTo(-w*.9,190);p.lineTo(-w*.62,330);p.lineTo(-w*.7,800);p.lineTo(w*.7,800);p.lineTo(w*.6,330);p.lineTo(w*.86,200);p.lineTo(w*.78,110);p.lineTo(w-10,56);p.quadraticCurveTo(w+14,26,w,0);p.quadraticCurveTo(w*.4,-14,0,-10);p.quadraticCurveTo(-w*.5,-14,-w,0);p.closePath()});
 ink(c,p,{fill:lin(c,0,0,0,420,ROCK2,ROCK,'#ff7a3a'),lw:9.5,sh:[-26,-6],inside:c=>{c.fillStyle='#c79ac0';c.beginPath();c.ellipse(0,-2,w*1.1,24,0,0,TAU);c.fill();line(c,p=>{p.moveTo(-w,86);p.lineTo(-w*.3,96);p.lineTo(-w*.1,150);p.moveTo(w,150);p.lineTo(w*.35,140);p.lineTo(w*.2,86);p.moveTo(-w*.5,210);p.lineTo(w*.1,226);p.moveTo(w*.1,226);p.lineTo(w*.2,300)},'rgba(70,30,80,.45)',7);
  if(o.crack>0){crackL(c,o.crack,o.seed,'#ff5a1a');crackL(c,o.crack,o.seed,'#ffd23e')}}});
 })}
export function golem(ctx,x,y,s,open,t,o={}){at(ctx,x,y,o.r||0,s,c=>{const j=open*150,px=o.px||0,py=o.py||0;
 // flame hair
 for(const[col,k]of[['#ff4a1c',1],['#ff9a1f',.72],['#ffe25a',.42]]){const p=P(p=>{p.moveTo(-190*k,-120);for(let i=0;i<7;i++){const a=(-165+i*55)*k,h=(120+70*hash(i+2)+24*noise(t*7,i))*k;p.quadraticCurveTo(a-14,-190-h*.4,a+10+noise(t*5,i+9)*14,-196-h);p.quadraticCurveTo(a+32*k,-190-h*.3,a+44*k,-150)}p.lineTo(190*k,-110);p.closePath()});if(k==1)ink(c,p,{fill:col,sh:0,lw:10});else{c.fillStyle=col;c.fill(p)}}
 // jaw
 ink(c,p=>poly(p,[[-186,20],[-206,96+j],[-120,176+j],[0,196+j],[124,176+j],[206,92+j],[186,20]]),{fill:'#5a3a66',lw:11,sh:[-14,-16],inside:c=>{if(open>.03){c.save();c.fillStyle=lin(c,0,30,0,150+j,'#a3123a','#ff5a1a','#ffc21f');c.beginPath();c.moveTo(-150,20);c.lineTo(-162,70+j);c.quadraticCurveTo(0,130+j,162,70+j);c.lineTo(150,20);c.fill();c.clip();
   ink(c,p=>{p.moveTo(-90,120+j);p.quadraticCurveTo(-80,30+j*.7,0,60+j*.62+Math.sin(t*14)*6);p.quadraticCurveTo(80,30+j*.7,90,120+j);p.lineTo(90,300+j);p.lineTo(-90,300+j);p.closePath()},{fill:'#ff5f7c',lw:7,sh:0});c.restore()}line(c,p=>{p.moveTo(-60,170+j);p.lineTo(-30,140+j);p.moveTo(70,180+j);p.lineTo(90,130+j)},'#ffb02e',8)}});
 for(let i=0;i<5;i++)ink(c,p=>poly(p,[[-140+i*60,84+j-Math.abs(i-2)*5],[-112+i*60,30+j-Math.abs(i-2)*3],[-88+i*60,86+j-Math.abs(i-2)*5]]),{fill:'#fff2d6',lw:7,sh:[-5,0]});
 // horns
 for(const q of[-1,1]){c.save();c.scale(q,1);ink(c,p=>{p.moveTo(150,-150);p.quadraticCurveTo(250,-170,262,-290);p.quadraticCurveTo(320,-170,214,-70);p.closePath()},{fill:'#f4dcc0',lw:10,sh:[-10,-10]});c.restore()}
 // skull
 ink(c,p=>poly(p,[[-226,-30],[-196,-150],[-120,-206],[-20,-222],[90,-212],[186,-160],[228,-36],[206,54],[120,40],[0,58],[-120,40],[-204,56]]),{fill:lin(c,0,-220,0,60,'#8a5a90','#653f72'),lw:11,sh:[-18,-20],hi:[12,14],ha:.2,inside:c=>{for(const[cl,w]of[['#ff5a1a',14],['#ffd84a',6]])line(c,p=>{p.moveTo(-10,-230);p.lineTo(14,-170);p.lineTo(-16,-138);p.lineTo(4,-104);p.moveTo(-230,-70);p.lineTo(-176,-54);p.lineTo(-168,-16);p.moveTo(230,-90);p.lineTo(182,-60);p.lineTo(190,0);p.moveTo(104,-214);p.lineTo(96,-176);p.lineTo(126,-150)},cl,w)}});
 for(let i=0;i<6;i++)ink(c,p=>poly(p,[[-170+i*60,42+(i%2)*4],[-140+i*60,104],[-112+i*60,44]]),{fill:'#fff2d6',lw:7,sh:[-5,0]});
 for(const q of[-1,1]){at(c,q*92,-58,0,[q,1],c=>{ink(c,p=>poly(p,[[-58,-8],[50,-52],[66,14],[18,42],[-44,30]]),{fill:'#ffef5a',lw:9,sh:[0,10],inside:c=>{c.fillStyle='#ff3b1c';c.beginPath();c.arc(q*px*24-4,2+py*18,20,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.ellipse(q*px*24-4,2+py*18,8,15,0,0,TAU);c.fill()}});ink(c,p=>poly(p,[[-76,-8],[-64,-36],[62,-90],[84,-52]]),{fill:'#5a3a66',lw:9,sh:0})})}
 line(c,p=>{p.moveTo(-26,8);p.lineTo(-12,-4);p.moveTo(26,8);p.lineTo(12,-4)},INK,11)})}
const loaf=(c,k=0)=>{if(k<=0){ink(c,p=>blob(p,[[-62,0],[-44,-32],[0,-38],[44,-32],[62,0],[36,24],[-36,24]]),{fill:'#e79a42',lw:8,sh:[-7,-10],hi:[5,6]});line(c,p=>{for(const x of[-26,0,26]){p.moveTo(x-8,-26);p.lineTo(x+8,-6)}},'#fff0c4',7)}else ink(c,p=>blob(p,[[-34,0],[-22,-30],[14,-30],[24,-12],[16,4],[26,20],[-20,24]]),{fill:'#e79a42',lw:7.5,sh:[-6,-8],inside:c=>{c.fillStyle='#fff0c4';c.fillRect(8,-40,40,80)}})};
const COLB=['#ffd23e','#ff7ab0','#4fd0ff'];
const GRAB=[1.75,2.2,2.65,3.1],EAT=[2.45,2.7,2.95];
const wave=(ctx,t,y,a,f,ph,col,foam)=>{const Y=x=>y+Math.sin(x*f+t*2.4+ph)*a+Math.sin(x*f*2.3-t*2+ph)*a*.4;const p=P(p=>{p.moveTo(-80,H+80);for(let x=-80;x<=W+80;x+=40)p.lineTo(x,Y(x));p.lineTo(W+80,H+80);p.closePath()});ctx.fillStyle=col;ctx.fill(p);line(ctx,P(p=>{for(let x=-80;x<=W+80;x+=40)x==-80?p.moveTo(x,Y(x)):p.lineTo(x,Y(x))}),foam,11)};
const D=12.4,SNAP=8.45;
export default {id:'lava-greed-share',theme:'greed',dur:D,labels:['GREED','SHARE'],altLabels:[['ALONE','TOGETHER'],['TAKE','GIVE'],['MINE','OURS'],['HOARD','HELP']],
 cast:{left:['wolf','raccoon','cat','pig'],right:['penguin','monkey','beaver','panda']},
 hooks:['He could have let go of the gold.','Same lava. One bread. One treasure.','What you give comes back with wings.'],
 captions:['He laughed at the one who gave his last bread away. Then the lava came up. 🌋\n\nWould you have let go of the gold?','Gold is heavy. Kindness has wings. 🐦\n\nSend this to the friend who always shares.','They threw him a rope too. He only had to open one hand. 🪙\n\nWhat are you holding on to that is holding you down?'],
 tags:['motivation','kindness','greed','karma','animation','cartoon','lifelessons'],musicMood:'intense phonk',coverT:10.1,coverText:'LET GO!',
 sfx:[{t:0,type:'boom'},{t:.03,type:'growl',gain:1},{t:.15,type:'gasp',gain:.8},{t:.35,type:'chop',gain:.7},{t:1.25,type:'impact',gain:.8,pan:-.5},{t:1.3,type:'coins',pan:-.5},{t:1.75,type:'cash',pan:-.5,gain:.7},{t:2.0,type:'chop',gain:.6,pan:.4},{t:2.2,type:'coins',pan:-.5},{t:2.45,type:'pop',pan:.5},{t:2.7,type:'pop',pan:.5},{t:2.95,type:'pop',pan:.5},{t:3.1,type:'coins',pan:-.5},{t:3.45,type:'whoosh',pan:.5,gain:.6},{t:3.7,type:'laugh',pan:-.5,gain:.8},{t:4.35,type:'boom',gain:.9},{t:4.4,type:'heartbeat'},{t:4.8,type:'growl'},{t:5.25,type:'impact',pan:.3},{t:5.7,type:'heartbeat'},{t:6.0,type:'riser',gain:.8},{t:6.45,type:'whoosh',pan:.4},{t:7.0,type:'bite',gain:1.1},{t:7.05,type:'boom'},{t:7.45,type:'boing',pan:-.4},{t:7.9,type:'clock_tick',gain:.7},{t:8.15,type:'clock_tick',gain:.8},{t:SNAP,type:'slip',pan:-.4},{t:8.8,type:'coins',pan:-.4,gain:1},{t:8.82,type:'impact',pan:-.4},{t:9.15,type:'growl',pan:-.4},{t:9.3,type:'scream',pan:-.4,gain:1},{t:9.5,type:'sparkle',pan:.4},{t:9.9,type:'laugh',pan:.4,gain:.6},{t:10.4,type:'fire',pan:-.4},{t:11.1,type:'riser',gain:.6},{t:11.65,type:'growl',gain:1.1},{t:12.2,type:'explosion',gain:.8}],
 drops:[0,7],
 draw(ctx,t,env){
  const hope=tw(t,7.4,9.2),lvl=keys(t,[{v:1450},{t:.7,v:1575,d:.7,e:'io'},{t:4.3,v:1500,d:.7,e:'io'},{t:6.4,v:1440,d:.8,e:'io'},{t:9,v:1475,d:.6,e:'io'},{t:11.4,v:1440,d:.6,e:'io'}]);
  ctx.save();shake(ctx,t,22*kick(t,0,1)+11*kick(t,1.25,.35)+14*kick(t,4.35,.9)+22*kick(t,5.25,.5)+24*kick(t,7,.7)+18*kick(t,8.82,.5)+7*tw(t,9.1,9.4)*(1-tw(t,10,10.6)));
  const z=1.03+.02*tw(t,0,D,'lin')+.05*kick(t,5.25,.4)+.07*kick(t,7,.6)+.05*kick(t,8.82,.4);ctx.translate(W/2,1000);ctx.scale(z,z);ctx.translate(-W/2,-1000);
  // sky + sun
  ctx.fillStyle=lin(ctx,0,-60,0,1200,'#3b1470','#a32a86','#ff6b3d','#ffc04a');ctx.fillRect(-80,-80,W+160,1500);
  if(hope>0){ctx.save();ctx.globalAlpha=hope;ctx.fillStyle=rad(ctx,900,430,40,760,'rgba(255,244,170,.95)',[.35,'rgba(255,205,90,.6)'],'rgba(255,170,60,0)');ctx.fillRect(-80,-80,W+160,1500);at(ctx,900,430,t*.12,1,c=>{for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillStyle='rgba(255,246,180,.32)';c.beginPath();c.moveTo(-20,-60);c.lineTo(20,-60);c.lineTo(80,-620);c.lineTo(-80,-620);c.fill()}});ctx.restore()}
  for(const[x,y,s,v]of[[150,130,1.1,12],[880,110,1,-10],[560,560,.62,14],[60,650,.7,9],[1010,640,.66,-11]])cloud(ctx,x+Math.sin(t*TAU/D)*v*2,y,s,mix('#7b3a94','#ffd9a0',hope*.8),mix('#54246e','#ff9f6b',hope*.8));
  // volcanoes
  const vol=(x,y,s,sd)=>at(ctx,x,y,0,s,c=>{for(let i=0;i<9;i++){const k=(t*.35+hash(i+sd))%1;c.fillStyle=`rgba(70,25,80,${.7*(1-k)})`;c.beginPath();c.arc(Math.sin(i*4+k*4)*40*k*2,-330-k*330,40+k*70,0,TAU);c.fill()}
   ink(c,p=>{p.moveTo(-400,60);p.quadraticCurveTo(-190,-120,-88,-330);p.lineTo(-40,-306);p.lineTo(0,-326);p.lineTo(50,-304);p.lineTo(94,-332);p.quadraticCurveTo(190,-120,400,60);p.closePath()},{fill:lin(c,0,-330,0,60,'#6a2c78','#8d3570'),lw:10,sh:[-40,-10],inside:c=>{for(const[col,w]of[['#ff5a1a',36],['#ffc93a',16]])line(c,p=>{p.moveTo(-10,-330);p.bezierCurveTo(30,-240,-60,-180,-20,-90);p.bezierCurveTo(10,-30,-40,10,-20,80);p.moveTo(60,-320);p.bezierCurveTo(70,-220,130,-160,120,-60)},col,w)}});
   for(let i=0;i<7;i++){const k=(t*.9+i/7)%1,a=(hash(i+sd)-.5)*2;c.fillStyle='#ffd23e';c.beginPath();c.arc(a*170*k,-330-300*k+420*k*k,9*(1-k)+3,0,TAU);c.fill()}});
  vol(150,1090,.95,1);vol(935,1090,.85,5);
  wave(ctx,t,1085,8,.012,0,lin(ctx,0,1080,0,1500,'#ffb52e','#ff5a1c'),'#fff0a0');
  wave(ctx,t,lerp(1230,1180,inv(1575-lvl,0,120)),12,.01,2,lin(ctx,0,1200,0,1600,'#ff8a24','#f23c1a'),'#ffd84a');
  // GOLEM
  const g=keys(t,[{v:{x:540,y:880,s:1.12,o:1}},{t:.62,v:{x:540,y:1900,s:1,o:.6},d:.6,e:'in'},{t:1.9,v:{x:540,y:1500,s:.5,o:0},d:.01},{t:2.1,v:{x:540,y:1350,s:.5,o:0},d:.5},{t:3.2,v:{x:540,y:1290,s:.56,o:.1},d:.4},{t:4.35,v:{x:540,y:1240,s:.82,o:.0},d:.4},{t:5.95,v:{x:540,y:1900,s:.9,o:0},d:.4,e:'in'},{t:6.4,v:{x:RX,y:1950,s:1,o:0},d:.01},{t:6.72,v:{x:RX-10,y:1420,s:1.02,o:1},d:.27,e:'out'},{t:6.98,v:{x:RX-10,y:1335,s:1.06,o:0},d:.08,e:'in'},{t:7.35,v:{x:RX,y:1960,s:1,o:0},d:.5,e:'in'},{t:8.3,v:{x:LX+16,y:1960,s:.98,o:0},d:.01},{t:9.0,v:{x:LX+16,y:1330,s:.98,o:.34},d:.45},{t:10.3,v:{x:LX+16,y:1322,s:.98,o:.75},d:.2},{t:11.0,v:{x:LX+16,y:1330,s:.98,o:.3},d:.2}]);
  const gPx=keys(t,[{v:0},{t:2.4,v:-1,d:.1},{t:3.1,v:1,d:.1},{t:3.7,v:-1,d:.1},{t:4.75,v:1,d:.12},{t:9,v:.1,d:.01}]),gopt={px:gPx,py:t>9?-1:t>6.4&&t<8?-.9:.2,r:noise(t*3)*.04};const go=g.o+(t<.7?noise(t*20)*.1:0);
  if(t<6.3)golem(ctx,g.x,g.y,g.s,clamp(go),t,gopt);
  // PILLARS
  const nG=GRAB.filter(x=>t>x).length,ly=G+GRAB.reduce((a,x)=>a+13*tw(t,x,x+.14,'back'),0)+20*tw(t,4.4,4.7)+620*tw(t,7.45,8.6,'in');
  const rw=lerp(204,112,tw(t,5.25,5.32)),ry=G+Math.sin(t*30)*4*kick(t,5.25,1.2)+640*tw(t,7.0,7.5,'in');
  // broken bridge
  const side=(x,y,d)=>{at(ctx,x,y,0,[d,1],c=>{const sw=Math.sin(t*2.4+d)*.1+.9*(1-tw(t,.25,.95,'bounce'));at(c,30,-6,1.38-sw,1,c=>{line(c,p=>{p.moveTo(-6,-34);p.lineTo(300,-34);p.moveTo(0,16);p.lineTo(300,16)},INK,17);line(c,p=>{p.moveTo(-6,-34);p.lineTo(300,-34);p.moveTo(0,16);p.lineTo(300,16)},'#f0c070',8);for(let i=0;i<5;i++)ink(c,p=>rr(p,16+i*56,-20,36,54,5),{fill:i%2?'#c98645':'#e6ae69',lw:7,sh:[-5,-5]})});ink(c,p=>rr(p,-20,-96,34,112,8),{fill:'#a4622f',lw:8,sh:[-7,0]});line(c,p=>{p.moveTo(-20,-62);p.lineTo(14,-54);p.moveTo(-20,-48);p.lineTo(14,-40)},'#f0c070',9)})};
  if(t<8.6){side(LX+168,ly,1);pillar(ctx,LX,ly,204,t,{crack:t<1?0:nG*.2+.3*tw(t,4.35,4.5),seed:3})}
  if(t<7.7){if(t<5.25)side(RX-168,ry,-1);pillar(ctx,RX+(204-rw)*.35,ry,rw,t,{crack:.4*tw(t,4.5,4.7)+.6*tw(t,5.25,5.4),seed:8})}
  chunks(ctx,t,.1,540,G-30,{n:9,vx:380,vy:240,d:1.1},(c,i)=>ink(c,p=>rr(p,-34,-12,68,24,4),{fill:i%2?'#c98645':'#e6ae69',lw:7,sh:0}));
  // fist slam on right pillar
  if(t>4.8&&t<6){const f=keys(t,[{v:[585,1720,0]},{t:4.85,v:[590,930,-.2],d:.24,e:'out'},{t:5.17,v:[650,1310,.3],d:.08,e:'in'},{t:5.5,v:[590,1800,0],d:.4,e:'in'}]);at(ctx,f[0],f[1],f[2],1,c=>{ink(c,p=>poly(p,[[-60,60],[-74,700],[74,700],[60,60]]),{fill:'#653f72',lw:10,sh:[-14,0]});ink(c,p=>poly(p,[[-96,-60],[-40,-96],[60,-92],[104,-40],[96,56],[30,90],[-60,84],[-106,20]]),{fill:'#8a5a90',lw:11,sh:[-16,-18],inside:c=>line(c,p=>{p.moveTo(-60,-80);p.lineTo(-30,-20);p.lineTo(-50,20);p.moveTo(70,-70);p.lineTo(50,-10)},'#ffb02e',9)});line(c,p=>{for(const x of[-44,4,50]){p.moveTo(x,88);p.lineTo(x,30)}},INK,8)})}
  chunks(ctx,t,5.25,650,G,{n:14,vx:420,vy:760},rock(ROCK2));hit(ctx,t,5.25,650,G-10,80);puffs(ctx,t,5.25,650,G,{col:'#e9c3dd',n:9,v:190});
  // LEFT chest + gold
  const chY=t<1.25?lerp(300,ly-4,E.in(inv(t,.85,1.25))):ly-4;
  if(t>.85&&t<8.6){at(ctx,LX+118,chY,t<1.25?.3*(1-inv(t,.85,1.25)):0,[1+.2*kick(t,1.25,.25),1-.25*kick(t,1.25,.25)],c=>{const op=tw(t,1.32,1.5,'back');at(c,0,-66,0,1,c=>{c.save();c.translate(0,-op*42);ink(c,p=>{p.moveTo(-78,20-op*14);p.quadraticCurveTo(-78,-42,0,-46);p.quadraticCurveTo(78,-42,78,20-op*14);p.closePath()},{fill:'#8c4a24',lw:9,inside:c=>{c.fillStyle='#ffc93a';c.fillRect(-50,-60,18,90);c.fillRect(32,-60,18,90)}});c.restore()});if(op>.2){for(let i=0;i<5-nG;i++)gold(c,-34+(i%3)*34,-76-(i>2?26:0),.62)}ink(c,p=>rr(p,-80,-66,160,70,8),{fill:'#b9652f',lw:9,inside:c=>{c.fillStyle='#ffc93a';c.fillRect(-52,-80,18,100);c.fillRect(34,-80,18,100)}});ink(c,p=>rr(p,-17,-62,34,34,6),{fill:'#ffe25a',lw:7})});
   if(t>1.35&&t<4.3)sparkles(ctx,t,LX+50,ly-230,150,130,.8,5)}
  puffs(ctx,t,1.25,LX+118,G,{col:'#e9c3dd',n:8,v:170});hit(ctx,t,1.25,LX+118,G-40,90);
  // LEFT character
  const hang=t>7.45&&t<SNAP,fallT=t-SNAP,golemTop=g.y-150*g.s;
  let lp=keys(t,[{v:pose('panic',{hl:[-190,-330],hr:[190,-330]})},{t:.8,v:pose('stand',{hr:[70,-330],hl:[-120,-160],er:40}),d:.2},{t:1.4,v:pose('cheer',{hl:[-150,-350],hr:[140,-300]}),d:.18},{t:1.62,v:pose('hug',{fl:[-52,0],fr:[52,0],kl:14,kr:-14,hip:[0,-140],hl:[-78,-92],hr:[80,-92],el:44,er:-44}),d:.18},{t:3.6,v:pose('point',{hr:[176,-300],hl:[-66,-112],el:44}),d:.18},{t:4.4,v:pose('hug',{fl:[-62,0],fr:[62,0],kl:24,kr:-24,hip:[0,-126],hl:[-78,-92],hr:[80,-92],el:44,er:-44}),d:.15},{t:7.4,v:pose('cheer',{hl:[-130,-486],hr:[74,-116],er:-44,sl:'fist',sr:'fist',fl:[-44,18],fr:[54,30]}),d:.15},{t:SNAP,v:pose('panic',{hl:[-170,-420],hr:[170,-420],fl:[-90,-40],fr:[96,-50]}),d:.1},{t:8.82,v:pose('sit',{hl:[-150,-330],hr:[96,-170],sr:'fist',sl:'open'}),d:.08},{t:10.35,v:pose('sit',{hl:[-150,-360],hr:[150,-360],sl:'open',sr:'open'}),d:.12}]);
  let lf=keys(t,[{v:face('scream')},{t:.75,v:face('worry',{py:-1,sweat:0}),d:.12},{t:1.4,v:face('happy',{px:.6,py:.4}),d:.1},{t:2.1,v:face('sneaky',{px:.3,py:.5})},{t:3.55,v:face('joy'),d:.1},{t:4.4,v:face('shock'),d:.08},{t:5.0,v:face('worry',{px:.8})},{t:5.3,v:face('shock',{px:.8}),d:.06},{t:6.2,v:face('angry',{px:.9})},{t:7.2,v:face('shock',{py:-1}),d:.06},{t:7.45,v:face('happy',{py:-.8}),d:.12},{t:7.75,v:face('effort'),d:.1},{t:8.05,v:face('rage',{px:.9}),d:.08},{t:SNAP,v:face('scream'),d:.05},{t:10.35,v:face('cry'),d:.08},{t:11.1,v:face('scream'),d:.08}]);
  let ly2=ly+12,lx=LX-46;
  if(t<1){lp.lean=Math.sin(t*13)*.13;lp.hl[1]+=Math.sin(t*26)*40;lp.hr[1]-=Math.sin(t*26)*40}
  for(const x of GRAB){const k=kick(t,x,.24);lp.hr[0]+=70*k;lp.sq=(lp.sq||1)-.12*k}
  if(t>4.4&&t<7.2)lp.hip=[noise(t*24)*4,lp.hip[1]];
  if(hang){ly2=G-10-62*tw(t,7.5,7.72,'back')+88*tw(t,7.72,8.4,'io')+noise(t*16)*3;lp.rot=Math.sin(t*5)*.05;lp.fl[1]+=Math.sin(t*22)*16;lp.fr[1]-=Math.sin(t*22)*16}
  else if(fallT>=0){const y0=G+16,surf=lvl-26,k=inv(t,SNAP,8.82);ly2=t<8.82?lerp(y0-70*Math.sin(k*Math.PI*.9),surf,k*k):Math.min(surf,golemTop);ly2=Math.min(ly2,1500);lx=lerp(LX-46,LX+14,k);if(t>9.1)lp.y=-Math.abs(Math.sin(t*10))*12}
  const nHead=nG+(t>GRAB[3]?0:0),melt=tw(t,9.6,10.3);
  const headBars=c=>{for(let i=0;i<Math.max(0,nG-1);i++)gold(c,Math.sin(t*4+i)*4*(i+1),-136-i*35-(1-pop(t,GRAB[i+1],.3))*90,.95,Math.sin(t*4+i)*.05)};
  const carry=c=>{if(nG<1||t>=SNAP)return;const s=pop(t,GRAB[0],.3);gold(c,0,-122,.9*s);if(nG>1)gold(c,-40,-90,.8);if(nG>2)gold(c,42,-88,.8);if(nG>3)gold(c,2,-58,.8)};
  if(!hang&&fallT<0)ground(ctx,lx,ly+10,130);
  if(t>=9){golem(ctx,g.x,g.y,g.s,clamp(go+.08*Math.sin(t*9)),t,gopt)}
  if(fallT>=0){const py=t<8.82?ly2+10:ly2+4;for(let i=0;i<7;i++){const a=t<8.82?inv(t,SNAP,8.82):1;gold(ctx,LX+14+[-120,-50,20,95,-80,60,-10][i]*lerp(.4,1.1,a),py+(i<4?8:-22)+(1-a)*(hash(i)*160-120),.95,(1-a)*4*hash(i)+(hash(i+3)-.5)*.3,melt*(.5+.5*hash(i)))}}
  drawChar(ctx,{...env.cast.left,outfit:{...env.cast.left.outfit,hat:nG>1&&t<SNAP?headBars:undefined}},lp,blink(lf,t),t,{x:lx,y:ly2,s:1.02,front:carry,holdR:t>8.82&&t<10.45?c=>gold(c,14,-14,.95,-.2,melt*1.6):null});
  if(t>10.3&&t<11.6)for(let i=0;i<5;i++){const k=((t-10.3)*1.6+i*.2)%1;ctx.fillStyle='#ffc93a';ctx.beginPath();ctx.ellipse(lx+(i%2?150:-150)+hash(i)*20,ly2-340+k*k*300,9,14,0,0,TAU);ctx.fill()}
  // seat smoke
  if(t>8.82)for(let i=0;i<4;i++){const k=((t-8.82)*1.3+i/4)%1;at(ctx,lx-110+i*70,ly2-40-k*150,0,.5+k*.5,c=>{c.globalAlpha=(1-k)*.85;ink(c,p=>ell(p,0,0,26,24),{fill:'#f3e3ff',lw:6,sh:[-5,-6]});c.globalAlpha=1})}
  // rope bird for LEFT
  if(t>7.05&&t<9.3){const bx=keys(t,[{v:[-120,500]},{t:7.05,v:[132,560],d:.35,e:'out'},{t:7.75,v:[132,600],d:.5},{t:SNAP,v:[150,470],d:.2},{t:8.85,v:[640,300],d:.5,e:'in'}]);const hx=lx-132,hy=ly2-490;
   const ex=t<SNAP?lerp(bx[0],hx,tw(t,7.2,7.45)):bx[0]+Math.sin(t*20)*20,ey=t<SNAP?lerp(bx[1]+150,hy-40,tw(t,7.2,7.45)):bx[1]+110;for(const[c,w]of[[INK,19],['#f0c070',9]])line(ctx,p=>{p.moveTo(bx[0],bx[1]+40);p.lineTo(ex,ey);if(t<SNAP&&t>7.45)p.lineTo(hx,hy+36)},c,w);
   if(t>7.8&&t<SNAP){const my=(bx[1]+hy)/2,k=tw(t,7.8,SNAP);line(ctx,p=>{for(let i=0;i<4;i++){p.moveTo(bx[0],my+i*7);p.lineTo(bx[0]+(i%2?1:-1)*(18+30*k),my-20*k+i*14)}},'#fff0b8',6)}
   birdie(ctx,bx[0],bx[1]+noise(t*20)*5,1.15,t,{col:'#8be04e',flap:1,v:40,eye:t<SNAP&&t>7.6?'effort':'',sweat:t>7.6&&t<SNAP,d:1})}
  hit(ctx,t,SNAP,132,740,60);
  // RIGHT character
  const up=t>6.72?tw(t,6.55,7.15,'io'):0,sway=t>6.8?Math.sin(t*2.6)*18:0,rx=RX-44+44*tw(t,5.25,5.4)+(t>6.8?-4:0)+sway,rot=t>6.8?-Math.sin(t*2.6+.6)*.07:0;
  let ryc=(t<6.5?G+12:G+12-236*up)+(t>7.6?Math.sin(t*2.1)*14:0)-24*kick(t,7.0,.3);
  let rp=keys(t,[{v:pose('panic',{hl:[-190,-330],hr:[190,-330]})},{t:.85,v:pose('hips'),d:.2},{t:1.3,v:pose('stand',{hl:[-84,-100],hr:[92,-100],er:-40,el:40}),d:.18},{t:1.92,v:pose('stand',{hl:[-120,-190],hr:[130,-190],el:30,er:-30}),d:.1},{t:2.2,v:pose('point',{hr:[150,-240],hl:[-100,-170],sr:'open'}),d:.15},{t:3.35,v:pose('cheer',{hl:[-84,-150],el:26}),d:.2},{t:3.85,v:pose('shrug'),d:.2},{t:4.4,v:pose('panic',{hl:[-150,-240],hr:[150,-240]}),d:.12},{t:5.25,v:pose('panic',{hl:[-200,-300],hr:[200,-300],fl:[-14,0],fr:[96,-70],kr:-50}),d:.1},{t:6.45,v:pose('cheer',{hl:[-118,-500],hr:[118,-500],sl:'fist',sr:'fist',fl:[-20,0],fr:[40,-10]}),d:.2},{t:7.0,v:pose('cheer',{hl:[-118,-500],hr:[118,-500],sl:'fist',sr:'fist',fl:[-70,-54],fr:[74,-60],kl:44,kr:-44,hip:[0,-130]}),d:.12},{t:7.7,v:pose('cheer',{hl:[-118,-500],hr:[118,-500],sl:'fist',sr:'fist',fl:[-40,8],fr:[60,0]}),d:.3}]);
  const rf=keys(t,[{v:face('scream')},{t:.8,v:face('worry',{sweat:0,px:.6}),d:.12},{t:1.35,v:face('calm',{py:.6})},{t:1.95,v:face('happy',{px:.8,py:.3}),d:.1},{t:3.3,v:face('joy'),d:.1},{t:3.9,v:face('worry',{px:-.8,sweat:0})},{t:4.4,v:face('shock'),d:.08},{t:5.25,v:face('scream'),d:.06},{t:6.1,v:face('shock',{py:-1}),d:.1},{t:6.5,v:face('happy',{py:-.8}),d:.1},{t:6.85,v:face('scream',{py:1}),d:.06},{t:7.55,v:face('happy',{px:-.7}),d:.15},{t:7.95,v:face('worry',{px:-1,py:.2}),d:.1},{t:8.95,v:face('happy',{px:-.4}),d:.12},{t:9.4,v:face('joy'),d:.1},{t:11.4,v:face('happy'),d:.1}]);
  if(t<1){rp.lean=-Math.sin(t*13+1)*.13;rp.hl[1]+=Math.sin(t*24)*40;rp.hr[1]-=Math.sin(t*24)*40}
  if(t>5.25&&t<6.45){rp.lean=Math.sin(t*11)*.16;rp.hl[1]+=Math.sin(t*22)*50;rp.hr[1]-=Math.sin(t*22)*50;rp.fr=[96,-70+Math.sin(t*16)*20]}
  if(t>8&&t<8.9){rp.hl=[-190,-300];rp.sl='point';rp.el=6}
  if(t<6.75)ground(ctx,rx,ry+12,t>5.25?84:120);
  // flock + trapeze
  if(t>5.95){const A=tw(t,5.95,6.5,'out'),cx=rx,cy=ryc-510*1.02;at(ctx,cx,ryc,rot,1,c=>{const by=-512+(1-A)*-500;const bs=[[-166,-566],[-62,-636],[66,-628],[168,-562]];bs.forEach(([x,y],i)=>{const X=x*lerp(2.2,1,A),Y=y+Math.sin(t*5+i*2)*8+(1-A)*-460;for(const[c1,w]of[[INK,16],['#f0c070',7]])line(c,p=>{p.moveTo(X,Y+36);p.lineTo(x<0?-118:118,by)},c1,w)});
    ink(c,p=>rr(p,-164,by-14,328,26,12),{fill:'#c98645',lw:8,sh:[0,-8]});
    bs.forEach(([x,y],i)=>birdie(c,x*lerp(2.2,1,A),y+Math.sin(t*5+i*2)*8+(1-A)*-460,1.12,t,{col:['#ffd23e','#ff7ab0','#4fd0ff','#ff9a3a'][i],flap:1,ph:i,v:30,eye:t>9?'joy':t>6.6&&t<7.6?'effort':'',d:x>0?-1:1}))})}
  rp.rot=rot;
  if(t<6.75||1)drawChar(ctx,env.cast.right,rp,blink(rf,t,1),t,{x:rx,y:ryc,s:1.02,front:t>1.3&&t<1.92?c=>at(c,8,-112,0,1.45*pop(t,1.3,.3),c=>loaf(c)):undefined,holdR:t>=1.92&&t<2.2?c=>loaf(c,1):null,holdL:t>=1.92&&t<2.3?c=>{c.scale(-1,1);loaf(c,1)}:null});
  puffs(ctx,t,1.92,RX-40,G-190,{col:'#ffe0a0',n:8,r:14,v:130,d:.4});
  // chicks being fed
  if(t>.95&&t<4.2)COLB.forEach((col,i)=>{const bx=RX+70+i*56,e=t>EAT[i],a=pop(t,.95+i*.12,.4),fly=tw(t,3.4+i*.14,4.1+i*.05,'in');const jy=-Math.abs(Math.sin(t*9+i*1.3))*(t<EAT[i]?20:t>EAT[i]+.4?26:0);
    if(t>2.15&&!e){const k=inv(t,2.1+i*.12,EAT[i]);if(k>0)at(ctx,lerp(rx+140,bx+20,k),lerp(G-240,G-70,k)-90*Math.sin(k*3.14),k*8,.62,c=>loaf(c,1))}
    birdie(ctx,bx+fly*140,G-46+jy-fly*1150,a*(.98+.16*tw(t,EAT[i],EAT[i]+.2,'back')),t,{col,flap:fly>0||t<EAT[i],v:fly>0?34:18,ph:i,open:t<EAT[i]?.6+.4*Math.sin(t*16+i):t<EAT[i]+.5?Math.abs(Math.sin(t*22)):0,eye:t>EAT[i]+.1?'joy':'',fat:1+.16*tw(t,EAT[i],EAT[i]+.25),d:-1})
    ;if(t>EAT[i]+.1&&t<EAT[i]+.9){const k=inv(t,EAT[i]+.1,EAT[i]+.9);at(ctx,bx,G-120-k*110,0,Math.sin(k*3.14)*1.1,c=>ink(c,p=>{p.moveTo(0,20);p.bezierCurveTo(-44,-10,-22,-40,0,-16);p.bezierCurveTo(22,-40,44,-10,0,20);p.closePath()},{fill:'#ff4d6d',lw:6,sh:[-4,-5]}))}});
  // golem bite under right
  if(t>=6.4&&t<8.2)golem(ctx,g.x,g.y,g.s,clamp(go),t,gopt);
  if(t>6.98&&t<7.4){hit(ctx,t,7.0,RX-10,1290,150,'#fff6a8',12,.32)}chunks(ctx,t,7.0,RX,1330,{n:14,vx:480,vy:800},rock(ROCK2));
  chunks(ctx,t,4.37,LX-120,G+40,{n:7,vx:200,vy:260},rock(ROCK2));
  if(hope>0)sparkles(ctx,t,600,470,440,800,hope,9);
  // front lava
  wave(ctx,t,lvl,14,.0085,1,lin(ctx,0,lvl,0,H,'#ffa32a',[.25,'#ff6a1c'],'#c91f2e'),'#fff2a0');
  for(let i=0;i<9;i++){const y=lvl+90+(i%5)*86,x=((hash(i)*1300+t*(12+i%3*9)*(i%2?1:-1))%1300+1300)%1300-110,w=70+hash(i*3)*80;at(ctx,x,y+Math.sin(t*2+i)*6,0,1,c=>ink(c,p=>blob(p,[[-w,0],[-w*.4,-20],[w*.5,-22],[w,2],[w*.4,22],[-w*.5,20]]),{fill:'#8a2242',lw:0,sh:[0,-12],sa:.35}))}
  for(let i=0;i<8;i++){const k=(t*(.7+hash(i)*.5)+hash(i*3))%1,x=hash(i*11+Math.floor(t*(.7+hash(i)*.5)+hash(i*3)))*W,s=k<.8?k:0;if(s)at(ctx,x,lvl+20+(i%3)*50,0,s*1.2,c=>ink(c,p=>p.arc(0,0,34,Math.PI,TAU),{fill:'#ffd23e',lw:7,sh:0}))}
  const splash=(a,x,n,p=1)=>chunks(ctx,t,a,x,lvl,{n,vx:360*p,vy:900*p,d:.9},(c,i)=>ink(c,q=>ell(q,0,0,24,26),{fill:i%2?'#ffd23e':'#ff7a1f',lw:6,sh:[-5,-6]}));
  splash(4.4,540,10);splash(6.75,RX,16,1.1);splash(8.83,LX,18,1.1);splash(9.05,LX,12);splash(.05,540,14,1.2);splash(8.1,LX+60,6,.6);
  // embers
  for(let i=0;i<34;i++){const k=(t*(.18+hash(i)*.2)+hash(i*7))%1;ctx.globalAlpha=Math.sin(k*3.14);ctx.fillStyle=i%3?'#ffd84a':'#fff';ctx.beginPath();ctx.arc(hash(i*3)*W+Math.sin(t*2+i)*26,1550-k*1400,4+hash(i)*6,0,TAU);ctx.fill()}ctx.globalAlpha=1;
  ctx.restore();
  titles(ctx,t,env,[1.5,3.6,8.82],[2.7,7.0,9.4],[8.82,9.7]);
  flash(ctx,kick(t,7,.25)*.7+kick(t,8.82,.15)*.35);flash(ctx,kick(t,0,.24),'255,176,40');
  // LOOP: golem gulps the camera
  if(t>11.6){const k=inv(t,11.6,12.25),s=lerp(.98,8.5,E.in(k));golem(ctx,lerp(LX+16,540,E.out(k)),lerp(1330,900-330*(s/8.5),E.io(k)),s,lerp(.4,1,tw(t,11.6,11.8)),t,{px:0,py:0});flash(ctx,tw(t,12.12,12.32,'lin'),'255,176,40')}
 }};
