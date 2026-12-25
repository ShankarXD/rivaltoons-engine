// SHORTCUT vs STEPS — slime floods up the mountain. One rides a free rocket, one climbs step by step.
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,blob,poly,ell,rr,P,ink,line,at,lin,rad,shake,cloud,ground} from '../rt.js';
import {drawChar,pose,face,blink} from '../rig.js';
import {star,sparkles,hit,puffs,chunks,rock,speedLines,titles,flash} from './b-kit.js';
const G=1370,LX=250,D=12.3,SM=-500,GR='#86e22c',GD='#3f9a1e';
// right climber: [time, x, worldY]
const HOPS=[[1.3,872,1308],[1.75,742,1246],[2.2,872,1184],[2.65,742,1122],[3.1,872,1060],[3.55,742,960],[3.9,872,860],[4.25,742,760],[4.6,872,660],[4.93,742,560]];
const BRK=5.1,UP=5.78,HANG=[872,460];const FAST=[...Array(8)].map((_,i)=>[6.08+i*.265,i==7?770:i%2?872:742,460-120*(i+1)]);
const camY=t=>t<3.5?0:t<4.95?550*inv(t,3.5,4.95)**1.15:t<5.7?550:550+1080*(E.out(inv(t,5.8,8.25))*.25+.75*inv(t,5.8,8.25));
export function slime(ctx,x,y,s,open,t,o={}){at(ctx,x,y,o.r||0,s,c=>{const j=open*150,px=o.px||0,py=o.py||0,w=k=>noise(t*3,k)*10;
 // eye stalks
 for(const[ex,ey,er,k]of[[-140,-300,58,1],[6,-356,74,2],[150,-296,54,3]]){const X=ex+w(k)*1.6,Y=ey+w(k+5);line(c,p=>{p.moveTo(ex*.7,-120);p.quadraticCurveTo(ex*.6,-220,X,Y)},INK,66);line(c,p=>{p.moveTo(ex*.7,-120);p.quadraticCurveTo(ex*.6,-220,X,Y)},GR,46);
  ink(c,p=>ell(p,X,Y,er+12,er+12),{fill:GR,lw:10,sh:[-10,-12]});ink(c,p=>ell(p,X,Y,er,er),{fill:'#fffde8',lw:8,sh:[0,8],inside:c=>{c.fillStyle='#ff3d7f';c.beginPath();c.arc(X+px*er*.4,Y+py*er*.4,er*.5,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.ellipse(X+px*er*.4,Y+py*er*.4,er*.17,er*.4,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(X+px*er*.4-er*.18,Y+py*er*.4-er*.2,er*.12,0,TAU);c.fill();
   at(c,X,Y-er*.62,(k-2)*-.28,1,c=>{c.fillStyle='#6cc51f';c.fillRect(-er*2,-er*2,er*4,er*2);line(c,p=>{p.moveTo(-er*2,0);p.lineTo(er*2,0)},INK,10)})}})}
 // body
 ink(c,p=>blob(p,[[0,-214+w(1)],[150,-180],[240+w(2),-50],[262,130],[320,330+j],[340,760],[-340,760],[-320,330+j],[-262,130],[-240+w(3),-50],[-150,-180]]),{fill:lin(c,0,-210,0,520,'#a9f24a',GR,GD),lw:12,sh:[-26,-16],hi:[14,16],ha:.4,inside:c=>{c.fillStyle='rgba(40,120,20,.35)';for(const[a,b,q]of[[-190,-60,22],[196,-20,28],[-226,200,34],[214,230,24],[120,-140,16],[-90,-160,18]]){c.beginPath();c.arc(a,b,q,0,TAU);c.fill()}}});
 // mouth
 const mh=44+j*1.9;ink(c,p=>{p.moveTo(-186,-46);p.quadraticCurveTo(0,-10-open*50,186,-46);p.bezierCurveTo(236,mh*.6,130,mh,0,mh);p.bezierCurveTo(-130,mh,-236,mh*.6,-186,-46);p.closePath()},{fill:'#4a0f3a',lw:11,sh:0,inside:c=>{c.fillStyle='#ff5fa0';c.beginPath();c.ellipse(Math.sin(t*11)*12,mh+4,120,30+j*.6,0,0,TAU);c.fill();c.fillStyle='#fffbe0';for(let i=-3;i<=3;i++)ink(c,p=>poly(p,[[i*50-26,-52+Math.abs(i)*2],[i*50,18+j*.12-Math.abs(i)*6],[i*50+26,-52+Math.abs(i)*2]]),{fill:'#fffbe0',lw:7,sh:[-4,0]});if(open>.2)for(let i=-2;i<=2;i++)ink(c,p=>poly(p,[[i*54-24,mh+20-i*i*8],[i*54,mh-50-i*i*10],[i*54+24,mh+20-i*i*8]]),{fill:'#fffbe0',lw:7,sh:0})}});
 for(const q of[-120,40,136])line(c,p=>{const l=40+j*.6+w(q);p.moveTo(q,-30);p.quadraticCurveTo(q+6,10,q,l*.8)},'rgba(190,255,120,.85)',9)})}
function rocket(ctx,x,y,r,t,o={}){at(ctx,x,y,r+(o.lit?noise(t*30)*.02:0),o.s||1,c=>{const f=o.flame||0;
 if(f>0)for(const[col,k]of[['#ff4a1c',1],['#ffb02e',.68],['#fff3a0',.38]]){const l=(300+noise(t*24,k*9)*60)*f*k,w=66*k;const p=P(p=>{p.moveTo(-w,276);p.quadraticCurveTo(-w*1.5,276+l*.5,noise(t*20)*20,284+l);p.quadraticCurveTo(w*1.5,276+l*.5,w,276);p.closePath()});if(k==1)ink(c,p,{fill:col,lw:10,sh:0});else{c.fillStyle=col;c.fill(p)}}
 for(const q of[-1,1]){c.save();c.scale(q,1);ink(c,p=>{p.moveTo(56,150);p.quadraticCurveTo(130,190,136,300);p.lineTo(54,262);p.closePath()},{fill:'#3a5bd8',lw:9,sh:[-8,-8]});c.restore()}
 ink(c,p=>poly(p,[[-40,252],[40,252],[56,284],[-56,284]]),{fill:'#5b6684',lw:9});
 ink(c,p=>{p.moveTo(-54,20);p.quadraticCurveTo(-84,130,-60,258);p.lineTo(60,258);p.quadraticCurveTo(84,130,54,20);p.quadraticCurveTo(0,-14,-54,20);p.closePath()},{fill:'#ff4657',lw:10,sh:[-20,-8],hi:[10,8],inside:c=>{c.fillStyle='#fff6e6';c.fillRect(-100,196,200,34);c.fillStyle='#fff6e6';c.fillRect(-100,16,200,30)}});
 at(c,0,118,-.09,1,c=>{ink(c,p=>rr(p,-52,-30,104,58,8),{fill:'#ffe25a',lw:7,sh:0});c.fillStyle=INK;c.font='42px "Luckiest Guy"';c.textAlign='center';c.fillText('FREE',0,15)});
 const pl=o.peel||0;for(const[a,b,q]of[[-30,180,.5],[36,64,-.6]])at(c,a,b,q+pl*1.2,1,c=>ink(c,p=>rr(p,-40,-12,80,24,3),{fill:'#c9cfda',lw:6,sh:[0,-6]}));
 ink(c,p=>rr(p,-70,-6,140,30,14),{fill:'#6b3b22',lw:9,sh:[0,-8]});
 if(o.fuse){line(c,p=>{p.moveTo(62,240);p.quadraticCurveTo(110,220,116-o.fuse*30,170+o.fuse*40)},INK,12);star(c,116-o.fuse*30,166+o.fuse*40,1.2+.4*Math.sin(t*40),t*9)}})}
const umbrella=flip=>c=>at(c,0,0,0,1,c=>{line(c,p=>{p.moveTo(0,20);p.lineTo(0,-190)},INK,18);line(c,p=>{p.moveTo(0,20);p.lineTo(0,-190)},'#e6ae69',8);at(c,0,-190,0,[1-.35*flip,lerp(1,-1.25,flip)],c=>ink(c,p=>{p.moveTo(-130,24);p.quadraticCurveTo(-110,-84,0,-92);p.quadraticCurveTo(110,-84,130,24);p.quadraticCurveTo(98,2,66,24);p.quadraticCurveTo(34,2,0,24);p.quadraticCurveTo(-34,2,-66,24);p.quadraticCurveTo(-98,2,-130,24);p.closePath()},{fill:'#ff7ab0',lw:9,sh:[-14,-10],inside:c=>{c.fillStyle='#fff';c.beginPath();c.moveTo(-66,30);c.quadraticCurveTo(-50,-70,0,-96);c.quadraticCurveTo(-10,-60,0,30);c.moveTo(66,30);c.quadraticCurveTo(110,-40,40,-96);c.lineTo(130,-60);c.lineTo(130,30);c.fill()}}))});
const soot=(c,t)=>{c.fillStyle='rgba(28,20,36,.72)';for(const[x,y,r]of[[-92,-52,30],[-70,-84,26],[84,-70,34],[112,30,26],[-108,46,24],[-20,-104,26],[34,98,20]]){c.beginPath();c.ellipse(x,y,r,r*.8,x,0,TAU);c.fill()}for(let i=0;i<4;i++){const k=(t*1.4+i/4)%1;c.fillStyle=`rgba(60,50,76,${.8*(1-k)})`;c.beginPath();c.arc(-60+i*40+Math.sin(t*5+i)*8,-130-k*120,14+k*20,0,TAU);c.fill()}};
const step=(ctx,x,y,t,o={})=>at(ctx,x,y,o.r||0,[o.w||1,1],c=>{ink(c,p=>poly(p,[[-92,0],[96,0],[84,34],[40,52],[-60,46],[-84,30]]),{fill:'#c08a5c',lw:9,sh:[-8,-12]});ink(c,p=>{p.moveTo(-100,4);p.quadraticCurveTo(-104,-20,-70,-18);p.lineTo(76,-18);p.quadraticCurveTo(108,-18,102,4);p.quadraticCurveTo(86,26,64,8);p.quadraticCurveTo(44,30,18,8);p.quadraticCurveTo(-10,24,-36,8);p.quadraticCurveTo(-70,30,-100,4);p.closePath()},{fill:'#fff',lw:8,sh:[0,-8],sa:.14})});
const mount=(ctx,x,y,s,a,b,snow)=>at(ctx,x,y,0,s,c=>ink(c,p=>{p.moveTo(-420,700);p.lineTo(-420,360);p.lineTo(-190,90);p.lineTo(-130,130);p.lineTo(0,-120);p.lineTo(110,40);p.lineTo(160,10);p.lineTo(420,380);p.lineTo(420,700);p.closePath()},{fill:lin(c,0,-120,0,560,a,b),lw:9,sh:[-60,-10],sa:.18,inside:c=>{c.fillStyle=snow;c.beginPath();c.moveTo(-160,170);c.lineTo(-96,120);c.lineTo(-54,164);c.lineTo(-10,96);c.lineTo(36,150);c.lineTo(70,92);c.lineTo(180,130);c.lineTo(180,-200);c.lineTo(-200,-200);c.fill()}}));
export default {id:'summit-shortcut-steps',theme:'patience',dur:D,labels:['SHORTCUT','STEPS'],altLabels:[['FAST','STEADY'],['LUCK','WORK'],['HYPE','HABIT'],['CHEAT','CLIMB']],
 cast:{left:['monkey','fox','wolf','pig'],right:['penguin','cat','sloth','panda']},
 hooks:['The free rocket had one problem.','He laughed from above. Then the fuel ran out.','The slime was one step behind him.'],
 captions:['He passed him in one second. He lost everything in the next. 🚀\n\nWhich one are you building: a rocket or a staircase?','One more step. Even when the last one breaks. 🏔️\n\nSend this to someone who is still climbing.','Shortcuts look fast from the ground. Look again from the top. 🚩\n\nHave you ever paid for a shortcut?'],
 tags:['motivation','discipline','patience','success','animation','cartoon','consistency'],musicMood:'intense phonk',coverT:7.72,coverText:'NO REFUNDS',
 sfx:[{t:0,type:'growl',gain:1.1},{t:.02,type:'boom'},{t:.12,type:'gasp',gain:.8},{t:.75,type:'splash'},{t:1.3,type:'step',pan:.4},{t:1.45,type:'ding',pan:-.4},{t:1.75,type:'step',pan:.4},{t:2.2,type:'step',pan:.4},{t:2.3,type:'boing',pan:-.4},{t:2.65,type:'step',pan:.4},{t:2.75,type:'fire',pan:-.4,gain:.7},{t:3.0,type:'laugh',pan:-.4,gain:.7},{t:3.1,type:'step',pan:.4},{t:3.5,type:'explosion',pan:-.3,gain:.8},{t:3.55,type:'whoosh',gain:1},{t:3.9,type:'step',pan:.4},{t:4.25,type:'step',pan:.4},{t:4.35,type:'bite',pan:-.4},{t:4.6,type:'step',pan:.4},{t:5.1,type:'impact',pan:.3},{t:5.12,type:'gasp',pan:.4},{t:5.35,type:'heartbeat'},{t:5.45,type:'laugh',pan:-.4,gain:.8},{t:5.65,type:'heartbeat'},{t:5.8,type:'whoosh',pan:.4,gain:.7},{t:6.1,type:'step',pan:.4},{t:6.25,type:'engine',pan:-.4,gain:.7},{t:6.35,type:'step',pan:.4},{t:6.3,type:'riser',gain:.8},{t:6.62,type:'step',pan:.4},{t:7.0,type:'explosion',gain:1.1},{t:7.3,type:'pop',pan:-.4},{t:7.62,type:'boing',pan:-.4},{t:7.7,type:'scream',pan:-.4},{t:8.17,type:'splash',pan:-.4,gain:1.1},{t:8.6,type:'impact',pan:.4,gain:.9},{t:8.65,type:'crowd_cheer',pan:.3,gain:.6},{t:9.0,type:'growl',pan:-.4,gain:.8},{t:9.2,type:'sparkle',pan:.4},{t:9.6,type:'punch',pan:-.4},{t:10.2,type:'scream',pan:-.4,gain:.8},{t:11,type:'riser',gain:.7},{t:11.4,type:'growl',gain:1.1},{t:11.85,type:'wave'}],
 drops:[0,7],
 draw(ctx,t,env){
  const C=camY(t),win=tw(t,7.9,9.2),L=env.cast.left,R=env.cast.right,speed=t>3.5&&t<4.95||t>5.8&&t<8.2;
  const sl=keys(t,[{v:1440},{t:.6,v:1640,d:.7,e:'io'},{t:1.6,v:1560,d:1.8,e:'io'},{t:4.2,v:1470,d:.3,e:'io'},{t:4.7,v:1560,d:.4,e:'io'},{t:5.15,v:1462,d:.55,e:'io'},{t:5.9,v:1600,d:.5,e:'io'},{t:7.8,v:1500,d:.8,e:'io'},{t:11,v:1460,d:.5,e:'io'}]);
  ctx.save();shake(ctx,t,20*kick(t,0,.9)+18*kick(t,3.5,.7)+14*kick(t,4.35,.4)+14*kick(t,5.1,.4)+26*kick(t,7,.8)+14*kick(t,8.17,.4)+12*kick(t,8.6,.3)+10*kick(t,9.6,.25));
  const z=1.02+.02*tw(t,0,D,'lin')+.04*kick(t,3.5,.4)+.07*kick(t,7,.6)+.04*kick(t,8.6,.4)+.05*tw(t,5.1,5.3)*(1-tw(t,5.75,6));ctx.translate(W/2,1000);ctx.scale(z,z);ctx.translate(-W/2,-1000);
  // sky
  const u=C/1630;ctx.fillStyle=lin(ctx,0,-60,0,1500,mix('#3b1fa0','#1677e8',win),mix('#a043e0','#4db4ff',win),mix('#ff6fb0','#ffd98a',win),'#ffc27a');ctx.fillRect(-80,-80,W+160,H+160);
  for(let i=0;i<26;i++){ctx.globalAlpha=(.35+.6*u)*(1-win)*(.5+.5*Math.sin(t*4+i));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(hash(i)*W,hash(i*5)*700,3+hash(i*9)*4,0,TAU);ctx.fill()}ctx.globalAlpha=1;
  if(win>0)at(ctx,770,760,t*.1,1,c=>{c.globalAlpha=win;c.fillStyle=rad(c,0,0,60,520,'rgba(255,246,170,1)','rgba(255,220,110,0)');c.beginPath();c.arc(0,0,520,0,TAU);c.fill();for(let i=0;i<14;i++){c.rotate(TAU/14);c.fillStyle='rgba(255,248,190,.42)';c.beginPath();c.moveTo(-20,-100);c.lineTo(20,-100);c.lineTo(110,-1100);c.lineTo(-110,-1100);c.fill()}c.globalAlpha=1});
  mount(ctx,250,760+C*.22,1.15,'#8d6be0','#e58ad0','#fff3ff');mount(ctx,860,860+C*.26,1,'#7a5ad2','#d877c8','#fbe8ff');mount(ctx,520,1010+C*.4,.95,'#5d48b8','#b85fc0','#efe2ff');
  for(let i=0;i<7;i++){const y=((hash(i*3)*2100+C*(.55+.25*hash(i)))%2100)-160;cloud(ctx,(hash(i*7)*1000+Math.sin(t*.51+i)*30),y,.7+hash(i)*.5,mix('#ffd3ee','#ffffff',win),mix('#d58ae0','#cfe6ff',win))}
  // MONSTER (behind)
  const m=keys(t,[{v:{x:540,y:930,s:1.02,o:1}},{t:.62,v:{x:500,y:2000,s:1,o:.3},d:.6,e:'in'},{t:2.0,v:{x:520,y:1660,s:.62,o:0},d:.6},{t:3.95,v:{x:300,y:1800,s:.95,o:.2},d:.2},{t:4.12,v:{x:268,y:1290,s:1,o:1},d:.2,e:'out'},{t:4.34,v:{x:268,y:1380,s:1,o:0},d:.08,e:'in'},{t:4.75,v:{x:420,y:1960,s:.9,o:0},d:.4,e:'in'},{t:5.15,v:{x:470,y:1530,s:.74,o:.5},d:.35},{t:5.9,v:{x:420,y:1960,s:.9,o:0},d:.4,e:'in'},{t:7.6,v:{x:276,y:1660,s:.95,o:.9},d:.4},{t:8.17,v:{x:276,y:1720,s:.95,o:.2},d:.1},{t:8.5,v:{x:276,y:1150,s:.92,o:.75},d:.45},{t:10.1,v:{x:276,y:1130,s:.94,o:1},d:.2}]);
  const mpx=keys(t,[{v:0},{t:2.2,v:-1,d:.1},{t:2.9,v:1,d:.1},{t:3.5,v:-1,d:.1},{t:5,v:1,d:.1},{t:7.5,v:0,d:.1}]),mo={px:mpx,py:t>7.3&&t<8.17||t>2&&t<4||t>5&&t<6?-1:t>8.4?.9:.2,r:noise(t*2.4)*.05};
  slime(ctx,m.x,m.y,m.s,clamp(m.o+(t<.6?noise(t*20)*.1:0)),t,mo);
  const roar=t<1.25;
  // CLIFF (world)
  ctx.save();ctx.translate(0,C);
  const cl=P(p=>{p.moveTo(600,SM+4);p.lineTo(622,SM+110);p.lineTo(604,SM+230);p.lineTo(640,SM+420);const n=9;for(let i=0;i<=n;i++)p.lineTo(612+(i%2?34:-6)-i*3,SM+560+i*170);p.lineTo(560,2300);p.lineTo(1300,2300);p.lineTo(1300,SM+500);p.lineTo(1040,SM+260);p.lineTo(970,SM+110);p.lineTo(980,SM);p.closePath()});
  ink(ctx,cl,{fill:lin(ctx,560,0,1100,0,'#7c8fe6','#5566c4'),lw:11,sh:[34,0],sa:.2,inside:c=>{for(let i=0;i<16;i++){const y=SM+60+i*165,x=680+hash(i)*300;c.fillStyle='rgba(255,255,255,.17)';c.beginPath();poly(c,[[x-90,y],[x+10,y-60],[x+120,y-20],[x+60,y+50],[x-40,y+60]]);c.fill();line(c,p=>{p.moveTo(x+60,y+80);p.lineTo(x+20,y+120);p.lineTo(x+60,y+160)},'rgba(30,30,110,.4)',8);if(i%2){c.fillStyle='#fff';c.beginPath();c.ellipse(1040,y+60,90,26,0,0,TAU);c.fill()}}}});
  // altitude signs
  for(let i=0;i<6;i++){const y=1180-i*300;at(ctx,1000,y,.05*(i%2?1:-1),1,c=>{ink(c,p=>rr(p,-52,-24,104,48,7),{fill:'#e6ae69',lw:7,sh:[-4,-6]});c.fillStyle=INK;c.font='30px "Luckiest Guy"';c.textAlign='center';c.fillText((i+1)+'00 M',0,11)})}
  // summit cap
  ink(ctx,p=>{p.moveTo(570,SM+30);p.quadraticCurveTo(576,SM-14,660,SM-10);p.lineTo(930,SM-10);p.quadraticCurveTo(1010,SM-10,1010,SM+34);p.quadraticCurveTo(1050,SM+130,990,SM+130);p.quadraticCurveTo(950,SM+190,904,SM+120);p.quadraticCurveTo(860,SM+210,800,SM+130);p.quadraticCurveTo(740,SM+190,700,SM+110);p.quadraticCurveTo(650,SM+170,612,SM+104);p.quadraticCurveTo(560,SM+100,570,SM+30);p.closePath()},{fill:'#fff',lw:10,sh:[-10,-24],sa:.16});
  // start ledges + steps
  ink(ctx,p=>{p.moveTo(600,G+20);p.quadraticCurveTo(610,G-6,680,G-4);p.lineTo(1300,G-4);p.lineTo(1300,G+90);p.lineTo(720,G+110);p.lineTo(640,G+70);p.closePath()},{fill:'#c08a5c',lw:10,sh:[0,-24]});ink(ctx,p=>{p.moveTo(592,G+24);p.quadraticCurveTo(590,G-14,660,G-14);p.lineTo(1300,G-14);p.lineTo(1300,G+26);p.quadraticCurveTo(940,G+50,860,G+24);p.quadraticCurveTo(800,G+56,740,G+26);p.quadraticCurveTo(640,G+58,592,G+24);p.closePath()},{fill:'#fff',lw:9,sh:[0,-10],sa:.14});
  for(const[a,x,y]of[...HOPS,[0,...HANG],...FAST.slice(0,7)]){const gone=y===560&&t>BRK;if(gone||y+C<-100||y+C>1900)continue;step(ctx,x,y+6*kick(t,a+.18,.2),t,{w:a?1:1.45,r:y===560&&t>4.93?noise(t*40)*.06:0})}
  ctx.restore();
  chunks(ctx,t,BRK,742,560+C,{n:14,vx:260,vy:300,d:1.1},rock('#c08a5c'));hit(ctx,t,BRK,742,570+C,70);
  if(roar)slime(ctx,m.x,m.y,m.s,clamp(m.o+(t<.6?noise(t*20)*.1:0)),t,mo);
  // LEFT ledge pillar (world) — bitten off at 4.34
  if(t<4.36){at(ctx,0,C,0,1,c=>{ink(c,p=>{p.moveTo(16,G);p.lineTo(40,G+110);p.lineTo(90,G+220);p.lineTo(70,2300);p.lineTo(420,2300);p.lineTo(400,G+230);p.lineTo(462,G+100);p.lineTo(484,G);p.closePath()},{fill:'#7c8fe6',lw:10,sh:[-34,0]});ink(c,p=>{p.moveTo(6,G+22);p.quadraticCurveTo(4,G-14,70,-14+G);p.lineTo(430,G-14);p.quadraticCurveTo(500,G-14,494,G+22);p.quadraticCurveTo(450,G+66,400,G+30);p.quadraticCurveTo(330,G+72,270,G+28);p.quadraticCurveTo(200,G+66,140,G+30);p.quadraticCurveTo(60,G+66,6,G+22);p.closePath()},{fill:'#fff',lw:9,sh:[0,-12],sa:.14})})}
  if(t>4.0&&t<4.9)slime(ctx,m.x,m.y,m.s,clamp(m.o),t,mo);
  chunks(ctx,t,4.34,260,1370,{n:14,vx:420,vy:700},rock('#7c8fe6'));hit(ctx,t,4.34,268,1330,150);
  // LEFT ------------------------------------------------
  const fly=t>=3.5&&t<7,RXX=388;const seat=G+4-290;
  const fp=keys(t,[{v:[RXX,seat,0]},{t:3.5,v:[330,-900,.05],d:.62,e:'in'},{t:4.5,v:[-420,1150,.5],d:.01},{t:5.12,v:[262,900,-.04],d:.5},{t:6.3,v:[262,960,.16],d:.2},{t:6.55,v:[236,890,-.3],d:.2},{t:6.78,v:[280,930,.26],d:.18}]);
  if(fly){fp[0]+=Math.sin(t*3)*8+(t>6.25?noise(t*24)*12:0);fp[1]+=Math.sin(t*4)*12;fp[2]+=t>6.25?noise(t*18)*.12:0}
  let lx=196,ly=G+8,rot=0;
  let lp=keys(t,[{v:pose('panic',{hl:[-170,-360],hr:[170,-360]})},{t:.75,v:pose('stand',{hl:[-120,-160],hr:[60,-330],er:36}),d:.2},{t:1.4,v:pose('point',{hr:[150,-300],hl:[-66,-168],el:60}),d:.15},{t:2.28,v:pose('sit',{hl:[-104,-150],hr:[84,-110],fl:[-104,40],fr:[104,40],kl:36,kr:-36}),d:.25},{t:2.7,v:pose('sit',{hl:[-128,-440],hr:[128,-170],sl:'open',fl:[-104,40],fr:[104,40],kl:36,kr:-36}),d:.15},{t:3.42,v:pose('sit',{hl:[-60,-84],hr:[60,-84],fl:[-112,64],fr:[112,64],kl:30,kr:-30}),d:.1},{t:5.35,v:pose('sit',{hr:[190,-260],sr:'point',er:-6,hl:[-70,-90],fl:[-104,50],fr:[104,50],kl:36,kr:-36}),d:.2},{t:6.28,v:pose('sit',{hl:[-150,-240],hr:[150,-240],sl:'open',sr:'open',fl:[-110,40],fr:[110,40],kl:36,kr:-36}),d:.1},{t:7.0,v:pose('panic',{hl:[-160,-240],hr:[160,-240],fl:[-80,-30],fr:[80,-30]}),d:.06},{t:7.28,v:pose('stand',{hl:[-120,-190],hr:[172,-290],er:10,fl:[-50,-6],fr:[46,-20]}),d:.1},{t:7.66,v:pose('panic',{hl:[-170,-420],hr:[160,-400],fl:[-96,-60],fr:[96,-40]}),d:.08},{t:8.17,v:pose('panic',{hl:[-150,-430],hr:[150,-430]}),d:.1}]);
  let lf=keys(t,[{v:face('scream')},{t:.72,v:face('worry',{sweat:0,px:.5}),d:.1},{t:1.4,v:face('happy',{px:.8}),d:.1},{t:2.0,v:face('smug',{px:.8})},{t:2.7,v:face('joy'),d:.1},{t:3.46,v:face('shock',{py:-1}),d:.05},{t:3.6,v:face('joy'),d:.1},{t:5.3,v:face('joy'),d:.1},{t:5.95,v:face('smug',{px:.9,py:.5}),d:.1},{t:6.28,v:face('worry',{py:1}),d:.06},{t:6.6,v:face('scream',{py:1}),d:.06},{t:7.0,v:face('shock',{ps:.3,sweat:0,pale:0}),d:.04},{t:7.3,v:face('happy',{py:-.6}),d:.1},{t:7.66,v:face('scream',{py:1}),d:.05},{t:9.6,v:face('shock',{py:-1}),d:.04},{t:9.95,v:face('scream',{py:-.8}),d:.08},{t:10.9,v:face('cry'),d:.08},{t:11.3,v:face('scream',{py:-1}),d:.06}]);
  if(t<.8)lp.lean=Math.sin(t*14)*.1;
  const mounted=t>=2.3&&t<7;
  if(t>=2.0&&t<2.3){const k=inv(t,2.02,2.3);lx=lerp(196,RXX,E.io(k));ly=lerp(G+8,seat+66,k)-150*Math.sin(Math.PI*k)}
  else if(mounted){lx=fp[0];ly=fp[1]+66;rot=fp[2]}
  else if(t>=7){const y0=1085;ly=t<7.28?y0-30*tw(t,7,7.1,'out'):t<7.66?y0-30+80*inv(t,7.28,7.66):t<8.17?lerp(y0+50,1590,E.in(inv(t,7.66,8.17))**.7):lerp(1590,1560,tw(t,8.4,8.7))+Math.sin(t*6)*10;lx=lerp(272,268,1);rot=t>7.28&&t<8.17?Math.sin(t*9)*.09:t>8.17?Math.sin(t*7)*.06:0}
  if(t>1.02&&t<7){const a=pop(t,1.02,.45);if(!mounted)rocket(ctx,RXX,seat-(1-a)*0,0,t,{s:a||.001})}
  if(!mounted&&t<2.05)ground(ctx,lx,G+14,120);if(t<2.3)drawChar(ctx,L,lp,blink(lf,t),t,{x:lx,y:ly,s:1.02});
  const peel=t>6.3?tw(t,6.3,6.9):0;
  if(mounted){ctx.save();ctx.translate(lx,ly-66);ctx.rotate(rot);const fl=t<3.5?0:t<6.25?1:(Math.sin(t*40)>.2?.75:.12)*(1-peel*.4);const vib=t>2.75&&t<3.5?noise(t*40)*5:0;rocket(ctx,vib,0,0,t,{flame:fl,lit:t>2.75,peel,fuse:t>2.7&&t<3.5?inv(t,2.7,3.5)+.01:0});drawChar(ctx,L,lp,blink(lf,t),t,{x:vib,y:66,s:1.02});ctx.restore()}
  // exhaust + smoke trail
  if(t>3.45&&t<4.9)for(let i=0;i<12;i++){const a=3.5+i*.045,k=inv(t,a,a+.95);if(k<=0||k>=1)continue;at(ctx,345+(hash(i)-.5)*(140+240*k),G+20-i*118+C*.6-k*30,0,(1-k*k)*(1.1+hash(i*3)),c=>ink(c,p=>ell(p,0,0,58,54),{fill:i%3?'#fff':'#ffd9a8',lw:7,sh:[-10,-14]}))}
  if(t>6.25&&t<7)for(let i=0;i<6;i++){const k=((t-6.25)*2+i/6)%1;at(ctx,fp[0]+Math.sin(i*5)*70+k*40,fp[1]+250-k*260,0,.5+k,c=>{c.globalAlpha=1-k;ink(c,p=>ell(p,0,0,34,32),{fill:'#5a4a6a',lw:6,sh:[-6,-8]});c.globalAlpha=1})}
  // RIGHT ------------------------------------------------
  let rx=800,ry=G+8,arc=0;const H2=[...HOPS,...FAST];
  for(const[a,x,y]of H2){if(t<a)break;const k=inv(t,a,a+.19);arc=k<1?Math.sin(Math.PI*k):0;rx=lerp(rx,x,E.io(k));ry=lerp(ry,y+8,k)-74*arc}
  let hanging=t>BRK&&t<UP+.2;
  if(hanging){const k=tw(t,BRK,BRK+.2,'in'),u2=tw(t,UP,UP+.2,'io');rx=lerp(742,HANG[0]-6,k);ry=lerp(lerp(568,HANG[1]+476,k)-90*Math.sin(Math.PI*inv(t,BRK,BRK+.2)),HANG[1]+8,u2)}
  else if(t>=UP+.2&&t<FAST[0][0]){rx=HANG[0];ry=HANG[1]+8}
  const climb=n=>pose('run',{hl:n?[-156,-390]:[-140,-200],hr:n?[146,-200]:[156,-390],el:n?-20:30,er:n?-30:20,sl:'open',sr:'open',fl:[-60,n?-36:0],fr:[60,n?0:-36],lean:.1});
  const nH=H2.filter(h=>t>=h[0]).length;
  let rp=t<.75?pose('panic',{hl:[-170,-360],hr:[170,-360]}):t<1.2?pose('hips'):climb(nH%2);
  if(hanging){const q=Math.sin(t*20);rp=pose('cheer',{hl:[-126,-474],hr:[126,-474],sl:'fist',sr:'fist',el:-26,er:26,fl:[-50+q*26,4+q*18],fr:[50+q*26,4-q*18],kl:20,kr:-20,lean:Math.sin(t*6)*.06});if(t>UP)rp=keys(t,[{v:rp},{t:UP,v:pose('stand',{hl:[-90,-120],hr:[90,-120]}),d:.2}])}
  const top=t>FAST[7][0]+.19;
  if(top)rp=keys(t,[{v:pose('stand')},{t:8.14,v:pose('stand',{hr:[120,-450],hl:[60,-420],er:10}),d:.18},{t:8.5,v:pose('stand',{hr:[140,-230],hl:[110,-170],lean:.12}),d:.1,e:'in'},{t:8.85,v:pose('cheer',{hr:[150,-300],er:-20,sr:'fist'}),d:.2},{t:10.1,v:pose('hips',{hr:[150,-300],er:-20}),d:.2},{t:10.8,v:pose('cheer'),d:.2}]);
  let rf=keys(t,[{v:face('scream')},{t:.72,v:face('angry',{px:0,py:-.6}),d:.1},{t:1.25,v:face('effort'),d:.1},{t:2.0,v:face('angry',{px:-.5,py:.4})},{t:2.5,v:face('effort')},{t:3.5,v:face('shock',{px:-1}),d:.05},{t:3.9,v:face('effort'),d:.1},{t:4.4,v:face('worry',{px:-.6,py:.8}),d:.1},{t:BRK,v:face('scream',{py:1}),d:.05},{t:5.5,v:face('rage',{px:0,py:-1}),d:.1},{t:6.0,v:face('effort'),d:.1},{t:7.05,v:face('shock',{px:-1}),d:.05},{t:7.45,v:face('effort'),d:.1},{t:8.2,v:face('happy'),d:.1},{t:8.6,v:face('joy'),d:.08},{t:10.1,v:face('smug',{px:-.9,py:.7}),d:.1},{t:10.8,v:face('joy'),d:.1}]);
  if(t<.8)rp.lean=-Math.sin(t*14)*.1;if(arc>0&&!top)rp.sq=1+.07*arc;
  if(top)ry-=t>8.9&&t<10.1||t>10.8?Math.abs(Math.sin(t*7))*26:0;
  // flag
  if(t>8.05){const dn=t<8.5?1:0,k=pop(t,8.05,.3),fx=rx+146,fy=t<8.5?SM+C-60:lerp(SM+C-60,SM+C,E.in(inv(t,8.5,8.6)));at(ctx,fx,fy,.04*kick(t,8.6,.6)*Math.sin(t*50),k,c=>{ink(c,p=>rr(p,-9,-700,18,700,8),{fill:'#e6ae69',lw:8});ink(c,p=>ell(p,0,-706,17,17),{fill:'#ffc93a',lw:7});const f=i=>Math.sin(t*8-i*1.1)*14*i/3;ink(c,p=>{p.moveTo(-9,-684);for(let i=1;i<=4;i++)p.quadraticCurveTo(-9-i*56+28,-684+f(i-.5),-9-i*56,-684+f(i));p.lineTo(-190,-620+f(3.4));p.lineTo(-233,-552+f(4));for(let i=3;i>=0;i--)p.quadraticCurveTo(-9-i*56-28,-552+f(i+.5),-9-i*56,-552+f(i));p.closePath()},{fill:'#ff3d5a',lw:9,sh:[0,-14]});star(c,-96,-618+f(1.6),1.35,Math.sin(t*3)*.1,'#ffe25a')})}
  if(!hanging&&!arc)ground(ctx,rx,ry+C+6,100,.2);
  drawChar(ctx,R,rp,blink(rf,t,1),t,{x:rx,y:ry+C,s:1.02});
  if(t>3.55&&t<4.4){const k=inv(t,3.6,4.4);for(let i=0;i<5;i++)at(ctx,560+i*40+k*60,ry+C-240-hash(i)*160-k*50,0,Math.sin(k*3.14)*(.6+hash(i)*.6),c=>ink(c,p=>ell(p,0,0,34,32),{fill:'#fff',lw:6,sh:[-6,-8]}))}
  for(const[a,x,y]of H2)puffs(ctx,t,a+.18,x,y+C,{n:5,v:90,r:20,d:.36,lw:5,up:.3});
  hit(ctx,t,8.6,rx+146,SM+C,90);puffs(ctx,t,8.6,rx+140,SM+C,{n:10,v:190});
  // LEFT falling / stuck, drawn over
  if(t>=7){
   if(t>8.15){const w=t*5;ink(ctx,p=>blob(p,[[lx-170,1700],[lx-150+Math.sin(w)*8,1450],[lx-70,1412+Math.sin(w+1)*8],[lx+60,1410+Math.sin(w+2)*8],[lx+150,1450],[lx+176,1700]]),{fill:GR,lw:9,sh:[-16,-10]})}
   drawChar(ctx,{...L,outfit:{...L.outfit,hat:(c,q)=>{soot(c,q);if(t>9.6)at(c,18,-128,.22,1,c=>ink(c,p=>{p.moveTo(-60,10);p.quadraticCurveTo(-46,-80,0,-112);p.quadraticCurveTo(46,-80,60,10);p.quadraticCurveTo(0,26,-60,10);p.closePath()},{fill:'#ff4657',lw:9,sh:[-10,-8],hi:[7,8]}))}}},lp,lf,t,{x:lx,y:ly,s:1.02,flip:false,holdR:t>7.25&&t<8.17?umbrella(tw(t,7.6,7.68)):null});
   if(t>8.15){const w=t*5;ink(ctx,p=>{p.moveTo(lx-190,1760);p.bezierCurveTo(lx-186,1480,lx-140,1452+Math.sin(w)*8,lx-90,1462);p.bezierCurveTo(lx-40,1500+Math.sin(w+1)*8,lx+30,1500,lx+80,1462+Math.sin(w+2)*8);p.bezierCurveTo(lx+140,1440,lx+186,1500,lx+190,1760);p.closePath()},{fill:lin(ctx,0,1450,0,1700,'#a9f24a',GR),lw:9,sh:0,hi:[8,10],ha:.4})
    ;for(const q of[-1,1]){const p0=[lx+q*70,1470],p1=[lx+q*(96+Math.sin(w+q)*8),1300];for(const[cc,ww]of[[INK,34],[GR,18]])line(ctx,p=>{p.moveTo(...p0);p.quadraticCurveTo(lx+q*130,1400,...p1)},cc,ww)}}
   if(t>9.2&&t<9.62){const k=inv(t,9.2,9.6);at(ctx,lx+20,lerp(300,ly-560,E.in(k)),k*9,1,c=>ink(c,p=>{p.moveTo(-60,10);p.quadraticCurveTo(-46,-80,0,-112);p.quadraticCurveTo(46,-80,60,10);p.quadraticCurveTo(0,26,-60,10);p.closePath()},{fill:'#ff4657',lw:9}))}
   hit(ctx,t,9.6,lx+10,ly-440,80)}
  // EXPLOSION
  if(t>7&&t<7.75){const k=inv(t,7,7.5),e=E.out(k);if(k<1)at(ctx,262,1170,k,.35+e*1.15,c=>{c.globalAlpha=1-k**3;for(const[col,r]of[['#ff4a1c',300],['#ffb02e',220],['#fff6c0',130]])ink(c,p=>{const n=13;for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=r*(i%2?.66:1+hash(i)*.18);i?p.lineTo(Math.cos(a)*q,Math.sin(a)*q):p.moveTo(q,0)}p.closePath()},{fill:col,lw:r==300?12:0,sh:0});c.globalAlpha=1})}
  chunks(ctx,t,7,262,1040,{n:18,vx:620,vy:900,d:1.2},(c,i)=>i%3?ink(c,p=>poly(p,[[-26,-18],[22,-22],[28,14],[-18,22]]),{fill:i%2?'#ff4657':'#fff6e6',lw:7,sh:[-4,-5]}):ink(c,p=>rr(p,-34,-11,68,22,3),{fill:'#c9cfda',lw:6,sh:0}));
  puffs(ctx,t,7.12,262,1040,{n:12,v:330,r:52,d:.8,col:'#6b5a7c'});puffs(ctx,t,3.5,RXX,G+20,{n:14,v:360,r:58,d:.7,col:'#fff'});
  speedLines(ctx,t,speed?.5:0);
  // win sparkle + confetti
  if(win>0){for(let i=0;i<30;i++){const q=t-8.6-hash(i)*.4;if(q<0||q>3)continue;at(ctx,770+(i%2?1:-1)*(150+hash(i*3)*300)*E.out(clamp(q/.6)),1060-520*E.out(clamp(q/.5))*(.4+.6*hash(i*5))+q*q*110,q*6+i,1-inv(q,2.4,3),c=>{c.scale(1,Math.cos(q*9+i));ink(c,p=>rr(p,-13,-9,26,18,3),{fill:['#ff4f5e','#ffc02e','#2fb46a','#3a8dff','#a55bff'][i%5],lw:5,sh:0})})}sparkles(ctx,t,600,500,440,600,win,8)}
  // front slime
  const Y=(x,a,ph)=>sl+a+Math.sin(x*.009+t*2.2+ph)*14+Math.sin(x*.021-t*2.6+ph)*8;
  for(const[a,ph,c1,c2,hl]of[[0,0,'#a9f24a','#4fae22','#e4ff9a'],[120,2,'#6fcf2a','#3c931c','rgba(228,255,154,.5)'],[250,4,'#4fae22','#22631a','rgba(228,255,154,.3)']]){const p=P(p=>{p.moveTo(-90,H+90);for(let x=-90;x<=W+90;x+=36)p.lineTo(x,Y(x,a,ph));p.lineTo(W+90,H+90);p.closePath()});ctx.fillStyle=lin(ctx,0,sl+a,0,sl+a+300,c1,c2);ctx.fill(p);const q=P(p=>{for(let x=-90;x<=W+90;x+=36)x==-90?p.moveTo(x,Y(x,a,ph)):p.lineTo(x,Y(x,a,ph))});if(!a)line(ctx,q,INK,20);line(ctx,q,hl,9)}
  for(let i=0;i<12;i++){const r=t*(.5+hash(i)*.5)+hash(i*3),k=r%1,x=hash(i*11+Math.floor(r))*W;at(ctx,x,sl+60+(i%5)*76-k*30,0,k<.85?k*(.6+hash(i)*.9):0,c=>{ink(c,p=>ell(p,0,0,30,30),{fill:'#c6ff6a',lw:7,sh:[-6,-7]});c.fillStyle='#fff';c.beginPath();c.arc(-10,-11,6,0,TAU);c.fill()})}
  for(const[a,x,n,p]of[[.05,540,14,1],[4.36,268,16,1.1],[5.3,820,7,.5],[8.17,268,20,1.15],[7.75,500,5,.5]])chunks(ctx,t,a,x,sl,{n,vx:380*p,vy:950*p,d:.95},(c,i)=>ink(c,q=>ell(q,0,0,24,27),{fill:i%2?GR:'#c6ff6a',lw:6,sh:[-5,-6]}));
  ctx.restore();
  titles(ctx,t,env,[2.3,3.5,7.0],[4.0,UP,8.6],[7,8.2]);
  flash(ctx,kick(t,7,.25)*.85+kick(t,3.5,.18)*.4);flash(ctx,kick(t,0,.24),'150,230,50');
  // LOOP: slime swallows the lens
  if(t>11.25){const k=inv(t,11.25,12.05);slime(ctx,lerp(276,540,E.out(k)),lerp(1130,860,E.io(k)),lerp(.92,7.5,E.in(k)),1,t,{px:0,py:.3});flash(ctx,tw(t,11.98,12.2,'lin'),'150,230,50')}
 }};
