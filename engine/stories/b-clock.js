// SCROLL vs STUDY — a clock monster shuts the pencil walls. One scrolls, one stacks books into stairs.
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,blob,poly,ell,rr,P,ink,line,at,lin,rad,shake,ground} from '../rt.js';
import {drawChar,pose,face,blink} from '../rig.js';
import {star,sparkles,hit,puffs,chunks,rock,titles,flash,phone} from './b-kit.js';
const G=1370,D=12.2,BC=['#ff4f5e','#ffc02e','#2fb46a','#3a8dff','#a55bff','#ff8a2a','#22c3c9','#ff6fae'];
const LAND=[2.0,2.45,2.9,3.35,3.8,4.25];
/** alarm-clock monster. rem 0..10 seconds left */
export function clock(ctx,x,y,s,t,o){const{rem=5,open=0,px=0,py=0,red=0,ring=0}=o;at(ctx,x,y,(o.r||0)+Math.sin(t*46)*.05*ring,s,c=>{const j=open*120,body=mix('#28b8c8','#f0362f',red),bd=mix('#1a8fa6','#b81f2c',red);
 // legs+arms
 for(const q of[-1,1]){c.save();c.scale(q,1);ink(c,p=>rr(p,92,160+j*.7,46,90,18),{fill:bd,lw:10,sh:[-8,0]});
  const b=Math.sin(t*50)*7*ring;ink(c,p=>{p.moveTo(36,-196);p.lineTo(104,-168);p.lineTo(92,-140);p.lineTo(28,-168);p.closePath()},{fill:'#8893a8',lw:8,sh:0});at(c,118+b,-206,.6,1,c=>{ink(c,p=>{p.moveTo(-82,26);p.quadraticCurveTo(-78,-62,0,-66);p.quadraticCurveTo(78,-62,82,26);p.closePath()},{fill:'#ffc93a',lw:10,sh:[-12,-12],hi:[10,10]});ink(c,p=>ell(p,0,-70,15,15),{fill:'#ffe88a',lw:8,sh:0})});c.restore()}
 at(c,Math.sin(t*50)*16*ring,-228,Math.sin(t*50)*.3*ring,1,c=>ink(c,p=>{rr(p,-7,-30,14,60,6)},{fill:'#8893a8',lw:7,sh:0}));ink(c,p=>ell(p,Math.sin(t*50)*24*ring,-258,22,20),{fill:'#e0453c',lw:8});
 // jaw
 ink(c,p=>{p.moveTo(-196,30);p.bezierCurveTo(-214,150+j,-110,206+j,0,208+j);p.bezierCurveTo(110,206+j,214,150+j,196,30);p.closePath()},{fill:bd,lw:12,sh:[-16,-18]});
 if(open>.02)ink(c,p=>{p.moveTo(-166,30);p.bezierCurveTo(-176,120+j,-90,166+j,0,168+j);p.bezierCurveTo(90,166+j,176,120+j,166,30);p.closePath()},{fill:'#5a1023',lw:9,sh:0,inside:c=>{c.fillStyle='#ff5f7c';c.beginPath();c.ellipse(Math.sin(t*13)*8,172+j,96,60+j*.3,0,0,TAU);c.fill();line(c,p=>{p.moveTo(0,130+j);p.lineTo(0,190+j)},'#d43f5e',8);
   for(let i=-3;i<=3;i++)ink(c,p=>poly(p,[[i*44-20,176+j-Math.abs(i)**2*7],[i*44,122+j-Math.abs(i)**2*8],[i*44+20,176+j-Math.abs(i)**2*7]]),{fill:'#fff',lw:6,sh:0})}});
 // head (rim + dial)
 ink(c,p=>{p.moveTo(-204,44);p.bezierCurveTo(-240,-130,-110,-206,0,-206);p.bezierCurveTo(110,-206,240,-130,204,44);p.quadraticCurveTo(0,74,-204,44);p.closePath()},{fill:body,lw:12,sh:[-18,-14],hi:[12,14],ha:.35});
 ink(c,p=>{p.moveTo(-164,20);p.bezierCurveTo(-190,-104,-90,-168,0,-168);p.bezierCurveTo(90,-168,190,-104,164,20);p.quadraticCurveTo(0,44,-164,20);p.closePath()},{fill:mix('#fffbea','#ffd0c4',red),lw:9,sh:[0,14],sa:.12,inside:c=>line(c,p=>{for(let i=0;i<13;i++){const a=Math.PI+i*Math.PI/12;p.moveTo(Math.cos(a)*158,24+Math.sin(a)*178);p.lineTo(Math.cos(a)*(i%3?142:130),24+Math.sin(a)*(i%3?162:150))}},'#8a6a72',8)});
 for(let i=-3;i<=3;i++)ink(c,p=>poly(p,[[i*46-22,52-Math.abs(i)*4],[i*46,104-Math.abs(i)*8],[i*46+22,52-Math.abs(i)*4]]),{fill:'#fff',lw:7,sh:[-5,0]});
 // eyes
 for(const q of[-1,1]){at(c,q*70,-46,0,[q,1],c=>{ink(c,p=>poly(p,[[-46,-30],[46,-54],[58,6],[20,36],[-40,24]]),{fill:'#fff',lw:9,sh:[0,9],inside:c=>{c.fillStyle='#ff2f2a';c.beginPath();c.arc(q*px*22,py*18,21,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.arc(q*px*22,py*18,11,0,TAU);c.fill()}});line(c,p=>{p.moveTo(-54,-26);p.lineTo(66,-74)},INK,22)})}
 // hands as nose: minute hand sweeps to 12
 const a=-rem/10*Math.PI*1.4;at(c,0,-22,a,1,c=>ink(c,p=>poly(p,[[-9,8],[-6,-92],[-20,-92],[0,-130],[20,-92],[6,-92],[9,8]]),{fill:'#e0312c',lw:7,sh:0}));ink(c,p=>ell(p,0,-18,17,17),{fill:'#ffc93a',lw:8});
 // digital countdown on brow
 at(c,0,-318,0,1+.18*kick(t%1,0,.3),c=>{ink(c,p=>rr(p,-66,-34,132,66,16),{fill:'#1c1430',lw:9,sh:0});c.fillStyle=rem<=3?'#ff4438':'#7dff9a';c.font='54px "Luckiest Guy"';c.textAlign='center';c.fillText('0:'+String(Math.ceil(rem)).padStart(2,'0'),0,20)})})}
const pencil=(c,x,y,l,col,brk=0)=>at(c,x,y,0,1,c=>{const w=34;ink(c,p=>rr(p,-30,-w,l*(1-brk*.5)+30,w*2,4),{fill:col,lw:9,sh:[0,-16]});c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,-w*.62,l*(1-brk*.5)-8,14);if(brk<.5){ink(c,p=>poly(p,[[l,-w],[l+74,0],[l,w],[l-10,w*.4],[l+2,0],[l-10,-w*.4]]),{fill:'#ffe0b0',lw:9,sh:[0,-10]});ink(c,p=>poly(p,[[l+48,-12],[l+76,0],[l+48,12]]),{fill:'#2a2234',lw:6,sh:0})}else ink(c,p=>poly(p,[[l*.5-6,-w],[l*.5+26,-w*.5],[l*.5+4,-w*.1],[l*.5+30,w*.3],[l*.5-6,w]]),{fill:'#ffe0b0',lw:8,sh:0})});
/** wall whose spike tips sit at x (dir 1 = left wall) */
function wall(ctx,x,dir,t,brk=0){ctx.save();ctx.translate(x,0);ctx.scale(dir,1);ctx.translate(-190,0);
 for(let i=0;i<9;i++)pencil(ctx,0,-60+i*200+(dir<0?70:0),104+(i%2)*26,BC[(i*3+(dir<0?2:0))%8],i>=4&&i<=7?brk:0);
 ink(ctx,p=>rr(p,-1200,-120,1214,2200,10),{fill:lin(ctx,-240,0,14,0,'#7a4fb0','#a274d8'),lw:11,sh:[-22,0],inside:c=>{line(c,p=>{for(let j=0;j<18;j++){const y=-100+j*120;p.moveTo(-1200,y);p.lineTo(20,y);for(let i=0;i<8;i++){const X=-(i*160+(j%2)*80+30);p.moveTo(X,y);p.lineTo(X,y+120)}}},'rgba(50,20,90,.55)',8);c.fillStyle='rgba(255,255,255,.16)';for(let j=0;j<18;j++)for(let i=0;i<8;i++)c.fillRect(-(i*160+(j%2)*80+20)-0,-92+j*120,92,12)}});
 ink(ctx,p=>rr(p,-34,-120,48,2200,6),{fill:'#ffc93a',lw:10,sh:[-10,0],inside:c=>{c.fillStyle='#3a2a50';for(let i=0;i<36;i++){c.beginPath();c.moveTo(-40,i*64-120);c.lineTo(20,i*64-152);c.lineTo(20,i*64-120);c.lineTo(-40,i*64-88);c.fill()}}});ctx.restore()}
const book=(c,x,y,w,col,r=0,i=0)=>at(c,x,y,r,1,c=>{ink(c,p=>rr(p,-w/2,-62,w,62,10),{fill:col,lw:9,sh:[-6,-12],hi:[4,6]});c.fillStyle='rgba(255,255,255,.75)';c.fillRect(-w/2+28,-58,14,54);c.fillRect(w/2-46,-58,14,54);c.fillStyle='rgba(20,10,50,.35)';c.fillRect(-w*.18,-40,w*.36,18)});
const openBook=(col,t,fl=0)=>c=>at(c,0,0,0,1,c=>{for(const q of[-1,1]){c.save();c.scale(q,1);ink(c,p=>{p.moveTo(0,-4);p.lineTo(82,-30);p.lineTo(82,46);p.lineTo(0,66);p.closePath()},{fill:col,lw:8,sh:[-5,-6]});c.restore()}for(const q of[-1,1]){c.save();c.scale(q,1);ink(c,p=>{p.moveTo(0,-10);p.quadraticCurveTo(40,-42,74,-34);p.lineTo(74,28);p.quadraticCurveTo(40,20,0,52);p.closePath()},{fill:'#fffaf0',lw:6,sh:0});c.restore()}if(fl){const k=(t*5)%1,a=Math.cos(k*Math.PI);ink(c,p=>{p.moveTo(0,-10);p.quadraticCurveTo(36*a,-60,70*a,-44);p.lineTo(70*a,18);p.quadraticCurveTo(36*a,4,0,52);p.closePath()},{fill:'#fff',lw:5,sh:0})}});
const specs=c=>{for(const q of[-1,1]){line(c,p=>rr(p,q*55-44,-52,88,84,30),INK,17);line(c,p=>rr(p,q*55-44,-52,88,84,30),'#ff4f5e',8)}line(c,p=>{p.moveTo(-12,-18);p.quadraticCurveTo(0,-28,12,-18)},INK,15);line(c,p=>{p.moveTo(-12,-18);p.quadraticCurveTo(0,-28,12,-18)},'#ff4f5e',7)};
const cap=(c,t)=>at(c,0,-118,-.07,1,c=>{ink(c,p=>{p.moveTo(-70,-6);p.lineTo(-74,34);p.quadraticCurveTo(0,58,74,34);p.lineTo(70,-6);p.closePath()},{fill:'#2b2a6a',lw:9});ink(c,p=>poly(p,[[0,-74],[142,-24],[0,28],[-142,-24]]),{fill:'#3d3c96',lw:9,sh:[0,-12]});const w=Math.sin(t*6)*10;line(c,p=>{p.moveTo(0,-24);p.quadraticCurveTo(80,-20,108,0);p.lineTo(110+w,48)},INK,14);line(c,p=>{p.moveTo(0,-24);p.quadraticCurveTo(80,-20,108,0);p.lineTo(110+w,48)},'#ffc93a',7);ink(c,p=>poly(p,[[100+w,44],[122+w,44],[128+w,84],[94+w,84]]),{fill:'#ffc93a',lw:6,sh:0})});
const paper=(c,txt,col)=>{ink(c,p=>poly(p,[[-74,-92],[62,-96],[76,88],[-66,96]]),{fill:'#fffdf4',lw:8,sh:[-8,-8]});line(c,p=>{for(let i=0;i<4;i++){p.moveTo(-50,-60+i*40);p.lineTo(46,-62+i*40)}},'#c9d4ea',6);at(c,2,4,-.16,1,c=>{c.font=`${txt.length>1?104:138}px "Luckiest Guy"`;c.textAlign='center';c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=18;c.strokeText(txt,0,46);c.fillStyle=col;c.fillText(txt,0,46)})};
const BH=62;
export default {id:'clock-scroll-study',theme:'focus',dur:D,labels:['SCROLL','STUDY'],altLabels:[['PHONE','BOOKS'],['SWIPE','LEARN'],['5 MORE MIN','START'],['WASTE','BUILD']],
 cast:{left:['cat','sloth','monkey','panda'],right:['monkey','penguin','beaver','panda']},
 hooks:['The exam room is getting smaller.','He had 10 seconds. He opened his phone.','Every book was a step out.'],
 captions:['The walls were closing and he said "one more video". ⏰\n\nHow many hours did your phone take this week?','Every page he read became a step out. 📚\n\nSend this to the friend who has an exam tomorrow.','Your phone will die at 1%. What you learned will not. 🔋\n\nScroll or study tonight?'],
 tags:['studymotivation','exam','discipline','focus','animation','cartoon','students'],musicMood:'intense phonk',coverT:9.75,coverText:'TIME IS UP',
 sfx:[{t:0,type:'buzzer'},{t:.02,type:'boom'},{t:.12,type:'gasp',gain:.7},{t:.65,type:'whoosh'},{t:1,type:'clock_tick'},{t:1.3,type:'boing',pan:-.5,gain:.7},{t:1.5,type:'camera',pan:.5,gain:.4},{t:2,type:'impact',pan:.4,gain:.7},{t:2.02,type:'clock_tick'},{t:2.45,type:'impact',pan:.4,gain:.6},{t:2.6,type:'notification',pan:-.5,gain:.7},{t:2.9,type:'impact',pan:.4,gain:.6},{t:3,type:'clock_tick'},{t:3.35,type:'impact',pan:.4,gain:.6},{t:3.4,type:'laugh',pan:-.5,gain:.7},{t:3.8,type:'impact',pan:.4,gain:.6},{t:4,type:'clock_tick'},{t:4.25,type:'impact',pan:.4,gain:.7},{t:4.7,type:'growl',gain:.9},{t:4.95,type:'boom',gain:.9},{t:5.2,type:'pop',pan:-.5,gain:1},{t:5.25,type:'slip',pan:-.5},{t:5.75,type:'notification',pan:-.5,gain:.8},{t:6.0,type:'heartbeat'},{t:6.4,type:'fail_trombone',pan:-.4,gain:.8},{t:6.1,type:'step',pan:.4},{t:6.42,type:'step',pan:.4},{t:6.74,type:'step',pan:.4},{t:6.5,type:'riser',gain:.8},{t:7.1,type:'boom'},{t:7.12,type:'buzzer',gain:.7},{t:7.2,type:'scream',pan:-.4},{t:7.7,type:'chop',pan:.5,gain:1},{t:7.72,type:'impact',pan:.5},{t:8.1,type:'slip',pan:-.4},{t:8.15,type:'boing',pan:-.4},{t:8.6,type:'magic',pan:.5},{t:8.7,type:'crowd_cheer',pan:.4,gain:.6},{t:9.3,type:'punch',pan:-.3},{t:9.9,type:'scream',pan:-.3,gain:.8},{t:10.6,type:'clock_tick'},{t:10.9,type:'clock_tick'},{t:11.05,type:'riser',gain:.7},{t:11.3,type:'buzzer',gain:.7},{t:11.95,type:'impact',gain:1.1}],
 drops:[0,7.1],
 draw(ctx,t,env){
  const rem=t<1.1?10*tw(t,.55,1.1):Math.max(0,10-(t-1.1)*1.62),red=t<1.1?1-tw(t,.55,1.1):tw(t,4.7,5.0),win=tw(t,8.5,9.2);
  const stepK=n=>{let k=0;for(let i=0;i<n;i++)k+=tw(t,2+i,2.16+i,'out');return k};
  // wall tips
  const wl0=t<1.2?lerp(96,8,tw(t,.55,1.05,'out')):0,wl=t<1.2?wl0:8+stepK(3)*12+46*tw(t,4.95,5.2,'back')+20*tw(t,6,6.2)+175*tw(t,7.1,8.15,'in');
  const wr=t<1.2?W-wl0:W-8-stepK(3)*8-22*tw(t,4.95,5.2)-10*tw(t,6,6.2)-44*tw(t,7.1,7.7,'in');
  const brk=tw(t,7.7,7.76);
  ctx.save();shake(ctx,t,20*kick(t,0,.9)+4*Math.max(kick(t,2,.2),kick(t,3,.2),kick(t,4,.2))+18*kick(t,4.95,.6)+22*kick(t,7.1,.8)+16*kick(t,7.7,.4)+14*kick(t,9.3,.35)+5*tw(t,10.6,11.4));
  const z=1.02+.02*tw(t,0,D,'lin')+.05*kick(t,4.95,.4)+.06*kick(t,7.1,.6)+.05*kick(t,9.3,.35);ctx.translate(W/2,960);ctx.scale(z,z);ctx.translate(-W/2,-960);
  // room
  ctx.fillStyle=lin(ctx,0,-60,0,1320,mix('#1c2f8a','#5a1038',red*.75),mix('#2d5fd0','#a3264a',red*.75),mix('#58a6f0','#ff7a4a',red*.75));ctx.fillRect(-80,-80,W+160,1500);
  line(ctx,p=>{for(let j=0;j<14;j++){const y=-40+j*104;p.moveTo(-80,y);p.lineTo(W+80,y);for(let i=0;i<9;i++){const x=i*150+(j%2)*75-60;p.moveTo(x,y);p.lineTo(x,y+104)}}},'rgba(20,16,80,.2)',7);
  // glow behind clock
  ctx.fillStyle=rad(ctx,540,690,60,560,mix('#9fe8ff','#ffcf6a',red),mix('#58a6f0','#ff7a4a',red)+'00');ctx.fillRect(-80,0,W+160,1400);
  // floating chalk symbols
  for(let i=0;i<9;i++){const x=80+hash(i*3)*920,y=470+((hash(i*7)*800+t*-26*(1+hash(i)))%800+800)%800;at(ctx,x,y,Math.sin(t+i)*.3,.8+hash(i)*.4,c=>{c.globalAlpha=.3;c.fillStyle='#fff';c.font='78px "Luckiest Guy"';c.textAlign='center';c.fillText(['A','+','7','?','=','B','%','3','X'][i],0,26);c.globalAlpha=1})}
  // chandelier chains hold the clock
  const cy=keys(t,[{v:760},{t:.6,v:708,d:.4},{t:4.7,v:752,d:.25},{t:7.1,v:752,d:.2},{t:8.9,v:780,d:.4},{t:9.12,v:740,d:.14},{t:9.26,v:850,d:.08,e:'in'},{t:9.45,v:760,d:.35},{t:11.0,v:800,d:.4}]),cs=keys(t,[{v:.98},{t:.6,v:.8,d:.4},{t:4.7,v:.94,d:.25},{t:5.5,v:.84,d:.4},{t:7.1,v:.96,d:.15},{t:8.3,v:.86,d:.4}]),cx=keys(t,[{v:540},{t:8.7,v:470,d:.4},{t:11,v:540,d:.4}]);
  for(const q of[-1,1])for(let i=0;i<16;i++)line(ctx,p=>ell(p,cx+q*66,cy-230-i*44,i%2?7:13,24),i%2?'#5b6684':'#8893a8',9);
  // exit door on back wall
  const dy=1016,dx=826,op=tw(t,8.35,8.75,'back');at(ctx,dx,dy,0,1,c=>{ink(c,p=>{p.moveTo(-138,0);p.lineTo(-138,-330);p.quadraticCurveTo(0,-470,138,-330);p.lineTo(138,0);p.closePath()},{fill:'#6a45a4',lw:10,sh:[-10,-10]});const d=P(p=>{p.moveTo(-112,0);p.lineTo(-112,-316);p.quadraticCurveTo(0,-432,112,-316);p.lineTo(112,0);p.closePath()});ink(c,d,{fill:lin(c,0,-400,0,0,'#fffbd0','#ffe25a','#ffb52e'),lw:9,sh:0,inside:c=>{c.save();c.translate(112,0);c.scale(1-op*.86,1);ink(c,p=>rr(p,-226,-440,226,450,4),{fill:'#b9652f',lw:9,sh:[-14,0],inside:c=>line(c,p=>{for(let i=1;i<4;i++){p.moveTo(-i*56,-440);p.lineTo(-i*56,10)}},'#7f4322',8)});ink(c,p=>ell(p,-190,-170,17,17),{fill:'#ffc93a',lw:7});c.restore()}});ink(c,p=>rr(p,-168,-8,336,30,8),{fill:'#8a62c8',lw:9,sh:[0,-8]});at(c,0,-468,0,1+.06*Math.sin(t*6),c=>{ink(c,p=>rr(p,-74,-32,148,60,12),{fill:win>0||Math.sin(t*8)>-.2?'#2fe07a':'#1f9a58',lw:8,sh:0});c.fillStyle='#fff';c.font='46px "Luckiest Guy"';c.textAlign='center';c.fillText('EXIT',0,16)})});
  if(op>0){ctx.save();ctx.globalAlpha=clamp(op)*.75;ctx.globalCompositeOperation='screen';for(let i=0;i<7;i++){const a=2.0+i*.34+Math.sin(t*1.4+i)*.04;ctx.fillStyle=rad(ctx,dx,dy-200,60,1000,'rgba(255,236,140,.75)','rgba(255,220,90,0)');ctx.beginPath();ctx.moveTo(dx,dy-200);ctx.lineTo(dx+Math.cos(a)*1100,dy-200+Math.sin(a)*1100);ctx.lineTo(dx+Math.cos(a+.13)*1100,dy-200+Math.sin(a+.13)*1100);ctx.fill()}ctx.restore()}
  const cop=keys(t,[{v:1},{t:.6,v:.05,d:.3},{t:4.7,v:.9,d:.12},{t:5.4,v:.08,d:.3},{t:7.1,v:1,d:.1},{t:8.2,v:.1,d:.3},{t:9.1,v:.8,d:.12},{t:9.26,v:.1,d:.06},{t:9.9,v:.45,d:.1},{t:11,v:1,d:.4}])+(t<.6?noise(t*22)*.08:0);
  const cpx=keys(t,[{v:0},{t:1.2,v:-1,d:.1},{t:2,v:1,d:.1},{t:2.7,v:-1,d:.1},{t:3.6,v:1,d:.1},{t:4.7,v:0,d:.1},{t:5.2,v:-1,d:.1},{t:6.2,v:1,d:.1},{t:7.1,v:0,d:.1},{t:7.8,v:1,d:.1},{t:8.6,v:-1,d:.1}]);
  clock(ctx,cx,cy,cs,t,{rem,open:Math.max(0,cop),px:cpx,py:.7,red,ring:Math.max(1-tw(t,.4,.7),kick(t,4.7,1),t>7.1?1-tw(t,7.9,8.2):0,tw(t,10.9,11.2)),r:t>9.1&&t<9.4?.12:0});
  // floor
  ctx.fillStyle=lin(ctx,0,1290,0,H,mix('#ffb84f','#ff8a4a',red*.6),mix('#e07f2c','#c0402e',red*.6),'#7a2f5a');ctx.fillRect(-80,1296,W+160,800);line(ctx,p=>{p.moveTo(-80,1296);p.lineTo(W+80,1296)},INK,10);
  line(ctx,p=>{for(let i=-5;i<=5;i++){p.moveTo(540+i*120,1300);p.lineTo(540+i*330,H+60)}for(const y of[1372,1476,1620,1810]){p.moveTo(-80,y);p.lineTo(W+80,y)}},'rgba(120,40,40,.32)',8);
  // scattered papers & supplies in the lower zone
  for(let i=0;i<6;i++)at(ctx,90+i*190+hash(i)*60,1600+hash(i*3)*220,(hash(i*5)-.5)*1.6,1.05,c=>{ink(c,p=>rr(p,-66,-46,132,92,5),{fill:'#fffaf0',lw:7,sh:[-6,-8]});line(c,p=>{for(let k=0;k<3;k++){p.moveTo(-44,-20+k*22);p.lineTo(40,-20+k*22)}},'#a9bfe6',6)});
  wall(ctx,wl+(t<1.2?90:26),1,t,0);wall(ctx,wr-(t<1.2?90:40),-1,t,brk);
  // LEFT: beanbag
  const L=env.cast.left,R=env.cast.right,popT=5.2;
  if(t>1.0){const a=pop(t,1.0,.4)*(1-tw(t,7.2,7.8)),fl=tw(t,popT,popT+.25,'out');at(ctx,248,G+26,0,[a*(1+.24*fl+.12*kick(t,1.35,.3)),a*(1-.78*fl-.14*kick(t,1.35,.3))],c=>ink(c,p=>blob(p,[[-170,-8],[-190,-90],[-130,-190],[-50,-176],[60,-112],[170,-96],[196,-30],[160,2],[0,8]]),{fill:'#ff8a2a',lw:10,sh:[-22,-24],inside:c=>line(c,p=>{p.moveTo(-130,-190);p.quadraticCurveTo(-60,-90,-100,10);p.moveTo(-50,-176);p.quadraticCurveTo(40,-90,30,10)},'rgba(150,50,10,.45)',8)}))}
  chunks(ctx,t,popT,190,G-90,{n:18,vx:420,vy:760,d:1.3,g:1100},(c,i)=>ink(c,p=>ell(p,0,0,17,17),{fill:'#fff',lw:6,sh:[-4,-5]}));hit(ctx,t,popT,140,G-110,70);
  // squash of the loser between wall and book stack
  const sqz=tw(t,7.95,8.2,'back'),thin=lerp(1,.6,sqz);
  let lp=keys(t,[{v:pose('stand',{hl:[-150,-330],hr:[-120,-240],lean:-.16,sl:'open',sr:'open',el:20,er:-20,fl:[-20,0],fr:[96,0]})},{t:.6,v:pose('shrug'),d:.2},{t:1.1,v:pose('lounge',{x:4,y:-26}),d:.35},{t:5.2,v:pose('sit',{y:0,hl:[-120,-300],hr:[96,-130],sl:'open'}),d:.15},{t:5.6,v:pose('sit',{hl:[36,-168],hr:[70,-166],el:46,er:-46,head:[6,8,.08]}),d:.2},{t:7.1,v:pose('panic',{y:-20}),d:.12},{t:7.45,v:pose('stand',{hl:[-140,-330],hr:[-112,-230],lean:-.18,sl:'open',sr:'open',el:20,er:-20,fl:[-10,0],fr:[110,0]}),d:.14},{t:7.95,v:pose('stand',{hl:[-172,-400],hr:[172,-400],sl:'open',sr:'open',el:10,er:-10,fl:[-30,0],fr:[30,0]}),d:.12}]);
  let lf=keys(t,[{v:face('scream',{px:-.6})},{t:.6,v:face('worry',{px:.4,sweat:0}),d:.1},{t:1.1,v:face('smug',{px:.3,py:.6}),d:.1},{t:3.25,v:face('joy'),d:.1},{t:4.1,v:face('smug',{px:.3,py:.6}),d:.1},{t:5.0,v:face('worry',{px:-.8}),d:.08},{t:5.2,v:face('shock'),d:.05},{t:5.7,v:face('focus',{px:.5,py:.7})},{t:6.0,v:face('worry',{px:.5,py:.7})},{t:6.42,v:face('scream',{py:.6}),d:.06},{t:7.1,v:face('scream',{px:-1}),d:.05},{t:7.45,v:face('effort',{px:-.8}),d:.08},{t:7.95,v:face('scream'),d:.05},{t:9.3,v:face('shock',{px:0}),d:.05},{t:9.85,v:face('cry'),d:.1},{t:10.9,v:face('scream',{py:-1}),d:.08}]);
  if(t<.6){lp.lean+=noise(t*20)*.03;lp.y=0}
  const lx=keys(t,[{v:266},{t:1.1,v:226,d:.3},{t:5.2,v:252,d:.15},{t:7.1,v:290,d:.15},{t:7.5,v:384,d:.65,e:'in'},{t:8.05,v:398,d:.1}]);
  const lounging=t>1.35&&t<5.2,ly=G+12-(lounging?16:0)-(t>5.2&&t<5.6?120*Math.sin(Math.PI*inv(t,5.2,5.6)):0);
  if(lounging){lp.y+=Math.sin(t*8)*2;lp.hr=[lp.hr[0],lp.hr[1]+Math.sin(t*9)*5];if(t>3.25&&t<4.1)lp.fl=[lp.fl[0],lp.fl[1]-40*Math.abs(Math.sin(t*18))]}
  const low=t>5.7,dead=t>6.42;
  // hearts from phone
  const drawL=()=>{ground(ctx,lx,G+16,130*thin);ctx.save();ctx.translate(lx,ly);ctx.scale(thin*(1+.05*Math.sin(t*20)*sqz),1+.17*sqz+.02*Math.sin(t*20)*sqz);
   drawChar(ctx,L,lp,blink(lf,t),t,{x:0,y:0,s:1.02,holdL:t>1.25&&t<5.2||t>5.55&&t<7.1?phone(t,{low:low&&!dead,dead}):null});ctx.restore()};
  // ---- books & right character
  // each landing adds TWO books: [column,row]
  const SL=[[3,0],[2,0],[3,1],[1,0],[2,1],[3,2]],CX=[0,540,674,826],BW=[0,150,150,176];
  const TOP=[G+12,G+14-2*BH,G+14-4*BH,G+14-6*BH];
  const drawBooks=()=>{SL.forEach(([c,r],i)=>{const a=LAND[i];if(t<a-.24)return;const k=inv(t,a-.24,a),x=CX[c]+(hash(i*3)-.5)*14,base=G+14-r*2*BH-(1-E.in(k))*620-6*kick(t,a+.05,.2);for(const q of[0,1])book(ctx,x+(q?-5:5),base-q*BH,BW[c]+(q?-10:6),BC[(i*2+q*3+1)%8],(1-k)*.4+(hash(i+q*4)-.5)*.02,i)})};
  if(t>1.4)drawBooks();
  LAND.forEach((a,i)=>{const[c,r]=SL[i];puffs(ctx,t,a,CX[c],G+14-r*2*BH,{n:7,v:120,r:24,d:.45,col:'#fff3dc'});hit(ctx,t,a,CX[c],G-60-r*2*BH,70)});
  // right char path: reads left of the stack, then climbs 6.1 6.42 6.74 and to the door sill 8.2
  const hopT=[[6.05,CX[1],TOP[1]],[6.4,CX[2],TOP[2]],[6.75,CX[3],TOP[3]],[8.0,dx,dy-4]];let rx=t<1.2?lerp(814,664,tw(t,.7,1.15)):664,ry=G+12,hopS=0;
  // while books fall he backs left a little
  rx=t>2.6&&t<6.05?lerp(664,600,tw(t,2.55,2.75)):rx;
  for(const[a,x,y]of hopT){if(t<a)break;const k=inv(t,a,a+.26),x0=rx,y0=ry;rx=lerp(x0,x,E.io(k));ry=lerp(y0,y+2,k)-(a==8?50:130)*Math.sin(Math.PI*k);hopS=k<1?.08*Math.cos(k*6.3):hopS}
  const inDoor=t>8.26;
  let rp=keys(t,[{v:pose('stand',{hl:[120,-240],hr:[150,-330],lean:.16,sl:'open',sr:'open',el:20,er:-20,fl:[-96,0],fr:[20,0]})},{t:.65,v:pose('hips'),d:.2},{t:1.2,v:pose('stand',{hl:[-88,-116],hr:[96,-116],el:40,er:-40,head:[0,4,0]}),d:.2},{t:4.6,v:pose('point',{hr:[90,-440],er:-10,hl:[-84,-150]}),d:.15},{t:5.0,v:pose('panic',{hl:[-150,-250],hr:[150,-250]}),d:.1},{t:5.6,v:pose('hips'),d:.2},{t:6.0,v:pose('run'),d:.1},{t:7.1,v:pose('panic'),d:.1},{t:7.55,v:pose('stand',{hl:[-120,-300],hr:[140,-300],sl:'open',sr:'open'}),d:.1},{t:7.8,v:pose('cheer'),d:.12},{t:8.3,v:pose('cheer',{hl:[-110,-170],hr:[172,-290],sr:'fist',er:-10}),d:.15},{t:9.4,v:pose('cheer',{hr:[172,-290],sr:'fist',er:-10}),d:.2}]);
  let rf=keys(t,[{v:face('scream',{px:.6})},{t:.65,v:face('angry',{px:0,py:-.4}),d:.1},{t:1.25,v:face('focus',{px:0,py:.8}),d:.1},{t:4.55,v:face('happy',{py:-.8}),d:.1},{t:4.95,v:face('shock'),d:.06},{t:5.6,v:face('angry',{px:.6}),d:.1},{t:6.0,v:face('effort'),d:.1},{t:7.1,v:face('scream',{px:1}),d:.06},{t:7.76,v:face('joy'),d:.06},{t:8.6,v:face('joy')},{t:10.2,v:face('happy',{px:-.8,py:.4}),d:.1},{t:10.9,v:face('joy'),d:.1}]);
  // slam pose on each landing
  for(const a of LAND){const k=clamp(1-Math.abs(t-a+.02)/.2);if(k>0){rp.hr=[lerp(60,150,k),lerp(-120,t<a?-430:-210,k)];rp.sq=1-.05*k;rp.lean=.1*k}}
  const reading=t>1.35&&t<4.5&&!LAND.some(a=>t>a-.17&&t<a+.07);
  if(t>8.5)rp.y=-Math.abs(Math.sin(t*7))*20;
  const hat=t>1.25&&t<8.45?c=>specs(c):t>=8.45?(c,tt)=>at(c,0,(1-E.bounce(inv(t,8.45,8.85)))*-260,0,1,c=>cap(c,t)):undefined;
  const drawR=()=>{if(t<6.05)ground(ctx,rx,G+16,120);drawChar(ctx,{...R,outfit:{...R.outfit,hat}},rp,blink(rf,t,1),t,{x:rx,y:ry,s:inDoor?lerp(1.02,.94,tw(t,8.0,8.3)):1.02,front:reading?c=>at(c,4,-134,0,1.25,openBook(BC[(LAND.findIndex(a=>t<a)*2+1+8)%8],t,1)):undefined,holdR:t>8.6?c=>at(c,4,-86,.06+Math.sin(t*5)*.08,.92*pop(t,8.6,.4),c=>paper(c,'A+','#22b45a')):null})};
  if(t<8)drawL();drawR();
  if(t>=8)drawL();
  // light bulbs of knowledge
  for(const a of[1.6,2.25,3.15,4.05]){const k=inv(t,a,a+.5);if(k>0&&k<1)star(ctx,rx+130+k*30,900-k*90,Math.sin(k*3.14)*1.5,k*2)}
  // hearts from phone
  if(lounging)for(let i=0;i<4;i++){const k=((t-1.4)*.75+i/4)%1;at(ctx,300+Math.sin(k*7+i)*26,1190-k*330,Math.sin(t*3+i)*.2,Math.sin(k*3.14)*1.1,c=>ink(c,p=>{p.moveTo(0,20);p.bezierCurveTo(-44,-10,-22,-40,0,-16);p.bezierCurveTo(22,-40,44,-10,0,20);p.closePath()},{fill:['#ff4d6d','#4fd0ff'][i%2],lw:6,sh:[-4,-5]}))}
  // low battery bubble
  if(t>5.72&&t<6.95){const s=pop(t,5.72,.35)*(1-tw(t,6.8,6.95));at(ctx,300,800,.05+noise(t*20)*.04*(dead?1:0),s,c=>{ink(c,p=>{rr(p,-92,-56,184,112,18)},{fill:'#fff',lw:10,sh:[-8,-10]});ink(c,p=>rr(p,92,-22,20,44,6),{fill:'#fff',lw:9,sh:0});c.fillStyle=dead?'#c9c4d4':'#ff2f3e';if(!dead)c.fillRect(-76,-40,30,80);c.font='62px "Luckiest Guy"';c.textAlign='center';c.fillStyle=dead?'#ff2f3e':INK;c.fillText(dead?'0%':'1%',dead?0:20,24)})}
  // flying phone
  if(t>7.1&&t<8){const k=t-7.1;at(ctx,300+k*260,1100-900*k+1300*k*k,k*14,1,c=>phone(t,{dead:1})(c))}
  // F stamp
  if(t>9.2){const k=tw(t,9.2,9.3,'in');at(ctx,lerp(470,lx+4,k),lerp(900,G-520,k)+Math.sin(t*20)*2+250*tw(t,9.95,10.2,'bounce'),lerp(.8,.1,k),lerp(1.5,1,k),c=>paper(c,'F','#f0282e'))}
  hit(ctx,t,9.3,lx,G-500,130,'#ffb0b0',12,.35);puffs(ctx,t,9.3,lx,G-480,{n:8,v:200});
  // closing slam (loop)
  if(t>11.1){const end=tw(t,11.1,11.95,'in');wall(ctx,lerp(-20,760,end),1,t,0);wall(ctx,lerp(W+20,320,end),-1,t,0)}
  chunks(ctx,t,7.7,990,1130,{n:16,vx:380,vy:720,d:1.1,seed:3},(c,i)=>ink(c,p=>poly(p,[[-26,-12],[22,-14],[34,0],[20,13],[-26,12]]),{fill:BC[i%8],lw:6,sh:0}));hit(ctx,t,7.7,970,1130,110);
  puffs(ctx,t,8.08,lx-60,G-200,{n:9,v:200});puffs(ctx,t,8.08,lx+80,G-120,{n:7,v:160});
  for(const a of[2,3,4,4.95,6,7.1]){puffs(ctx,t,a,60,G+20,{n:5,v:120,r:28,d:.5,col:'#e6d4ff'});puffs(ctx,t,a,1020,G+20,{n:5,v:120,r:28,d:.5,col:'#e6d4ff'})}
  if(win>0){for(let i=0;i<26;i++){const a=8.6+hash(i)*.3,q=t-a;if(q<0||q>2.8)continue;at(ctx,dx+(i%2?1:-1)*(150+hash(i*3)*260)*E.out(clamp(q/.6)),dy-440-260*E.out(clamp(q/.5))*hash(i*5)+q*q*130+q*60,q*6+i,1-inv(q,2.3,2.8),c=>{c.scale(1,Math.cos(q*9+i));ink(c,p=>rr(p,-13,-9,26,18,3),{fill:BC[i%8],lw:5,sh:0})})}sparkles(ctx,t,620,560,400,560,win,7)}
  // ceiling dust
  for(let i=0;i<14;i++){const k=(t*.5+hash(i))%1;ctx.globalAlpha=.5*(1-k)*Math.max(.3,red);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(hash(i*7)*W,k*1300,3+hash(i)*5,0,TAU);ctx.fill()}ctx.globalAlpha=1;
  // danger vignette
  const dz=red*(.32+.18*Math.sin(t*9))*(1-win*.5);if(dz>0){ctx.fillStyle=rad(ctx,540,960,520,1240,'rgba(255,20,40,0)',`rgba(200,0,40,${dz})`);ctx.fillRect(-80,-80,W+160,H+160)}
  ctx.restore();
  titles(ctx,t,env,[1.4,5.2,9.3],[2.0,7.7,8.7],[9.3,10.2]);
  flash(ctx,kick(t,7.1,.25)*.6+kick(t,11.95,.2)*0);
  flash(ctx,tw(t,11.95,12.12,'lin'));flash(ctx,kick(t,0,.24));
 }};
