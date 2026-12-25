// cat, wolf, penguin, monkey
import {INK,TAU,blob,ell,rr,P,ink,line,at,darker,lighter,noise,lin} from './rt.js';
import {head,both,ears,noses} from './species-kit.js';
const whisk=(c,x,y,l,col)=>both(c,k=>line(k,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+l*.5,y-10,x+l,y-12);p.moveTo(x-2,y+16);p.quadraticCurveTo(x+l*.5,y+16,x+l*.96,y+24)},col,6));
export default {
 // tuxedo cat: midnight fur, white blaze, neon eyes
 cat:{look:{type:'hoodie',c:'#ff5a7a',c2:'#fff',pants:'#2b2f4a'},fur:'#4b4a78',arm:'#454470',leg:'#454470',paw:'#fdf6f0',foot:'#fdf6f0',belly:'#fdf6f0',shape:head(144,116,1.08),
  back:ears.pointy(78,-74,62,104,'#4b4a78','#ff9db4'),
  marks(c){c.fillStyle='#fdf6f0';c.beginPath();c.moveTo(0,-74);c.bezierCurveTo(12,-20,20,4,58,22);c.bezierCurveTo(112,30,118,84,70,140);c.lineTo(-70,140);c.bezierCurveTo(-118,84,-112,30,-58,22);c.bezierCurveTo(-20,4,-12,-20,0,-74);c.fill();
   both(c,k=>{k.fillStyle='#33325a';k.beginPath();k.moveTo(152,6);k.quadraticCurveTo(116,14,100,4);k.quadraticCurveTo(118,-6,152,-16);k.moveTo(152,46);k.quadraticCurveTo(124,46,112,34);k.quadraticCurveTo(126,28,152,26);k.fill()});
   c.fillStyle='#33325a';for(const x of[-34,0,34]){c.beginPath();c.moveTo(x-10,-130);c.lineTo(x+10,-130);c.lineTo(x*.72,-86+Math.abs(x)*.1);c.fill()}},
  over(c){whisk(c,112,50,66,'#fdf6f0');whisk(c,112,50,66,'#2a2440');whisk(c,112,48,64,'#fff')},
  tail(c,t){const w=Math.sin(t*3.4)*26;c.save();line(c,p=>{p.moveTo(-34,8);p.bezierCurveTo(-120,40,-170,-10,-146,-84);p.bezierCurveTo(-134,-126,-176-w,-150,-196-w,-118)},INK,46);line(c,p=>{p.moveTo(-34,8);p.bezierCurveTo(-120,40,-170,-10,-146,-84);p.bezierCurveTo(-134,-126,-176-w,-150,-196-w,-118)},'#4b4a78',30);line(c,p=>{p.moveTo(-152,-112);p.bezierCurveTo(-152,-134,-178-w,-146,-196-w,-118)},'#fdf6f0',30);c.restore()},
  face:{x:56,y:-10,r:37,my:62,mw:74,lid:'#3b3a64',iris:'#b7e31a',brow:'#1a1430'},nose:noses.btn(30,17,15,'#ff7d95')},
 // wolf: steel blue, icy mask, shaggy cheeks, one fang
 wolf:{look:{type:'suit',c:'#8e2f3f',c2:'#ffcf3a',pants:'#2a2536'},fur:'#6b8cc4',arm:'#5f7fb6',leg:'#5f7fb6',paw:'#3f5482',foot:'#3f5482',belly:'#e8f1ff',
  shape:[[0,-122],[96,-104],[136,-34],[150,24],[186,52],[142,66],[156,100],[104,98],[62,126],[0,134],[-62,126],[-104,98],[-156,100],[-142,66],[-186,52],[-150,24],[-136,-34],[-96,-104]],
  back:ears.pointy(80,-82,60,112,'#6b8cc4','#f2b9c6','#3f5482'),
  marks(c){both(c,k=>{k.fillStyle='#eaf3ff';k.beginPath();k.moveTo(0,28);k.bezierCurveTo(24,14,30,-20,42,-54);k.bezierCurveTo(72,-84,112,-54,116,-8);k.bezierCurveTo(128,24,160,40,200,46);k.lineTo(170,150);k.lineTo(0,150);k.fill()});
   c.fillStyle='#3f5482';c.beginPath();c.moveTo(-34,-134);c.lineTo(34,-134);c.lineTo(12,-70);c.lineTo(0,-22);c.lineTo(-12,-70);c.fill()},
  over(c){ink(c,p=>{p.moveTo(-40,-108);p.quadraticCurveTo(-64,-140,-52,-168);p.quadraticCurveTo(-36,-146,-20,-144);p.quadraticCurveTo(-22,-178,10,-192);p.quadraticCurveTo(6,-162,24,-146);p.quadraticCurveTo(40,-158,64,-156);p.quadraticCurveTo(54,-128,42,-106);p.lineTo(14,-86);p.lineTo(2,-66);p.lineTo(-12,-88);p.quadraticCurveTo(-28,-92,-40,-108);p.closePath()},{fill:'#5574ab',lw:8,sh:[-6,-8]})},
  tail(c,t){at(c,-44,6,-.05+Math.sin(t*3)*.16,.82,c=>ink(c,p=>poly8(p),{fill:'#6b8cc4',lw:9,inside:c=>{c.fillStyle='#eaf3ff';c.beginPath();c.ellipse(-206,-62,56,66,.4,0,TAU);c.fill()}}))},
  face:{x:56,y:-12,r:32,my:66,mw:82,muzzle:{w:66,h:42,y:48,c:'#ffffff'},lid:'#5574ab',iris:'#f0a012',brow:'#1c1f3a'},
  nose(c,t,f){noses.btn(28,27,24,'#20202e')(c);if(['smile','smug','flat','frown'].includes(f.mouth))ink(c,p=>{p.moveTo(24,70);p.lineTo(42,64);p.lineTo(36,92);p.closePath()},{fill:'#fff',lw:5,sh:0})}},
 // penguin: navy hood, white heart face, orange beak and feet
 penguin:{look:{type:'vest',c:'#ffb020',c2:'#fff',pants:'#27335c'},fur:'#2f4a8f',arm:'#2a4383',leg:'#ff9a2e',paw:'#2a4383',foot:'#ff9a2e',belly:'#ffffff',shape:head(138,130,1.12),
  marks(c){c.fillStyle='#fff';c.beginPath();c.moveTo(0,-46);c.bezierCurveTo(24,-96,112,-92,118,-20);c.bezierCurveTo(136,40,122,112,60,140);c.lineTo(-60,140);c.bezierCurveTo(-122,112,-136,40,-118,-20);c.bezierCurveTo(-112,-92,-24,-96,0,-46);c.fill()},
  over(c,t){const w=Math.sin(t*3)*4;ink(c,p=>{p.moveTo(-24,-122);p.quadraticCurveTo(-46+w,-160,-66+w,-162);p.quadraticCurveTo(-30+w,-176,-10,-146);p.quadraticCurveTo(-4+w,-190,30+w,-196);p.quadraticCurveTo(14+w,-172,16,-146);p.quadraticCurveTo(34+w,-168,58+w,-164);p.quadraticCurveTo(38,-148,28,-120);p.quadraticCurveTo(0,-112,-24,-122);p.closePath()},{fill:'#2f4a8f',lw:8,sh:[-6,-6]})},
  tail(c){ink(c,p=>blob(p,[[-20,0],[-86,-6],[-124,28],[-84,44],[-24,36]]),{fill:'#2a4383',lw:9})},
  face:{x:54,y:-16,r:35,my:64,mw:70,muzzle:{w:58,h:34,y:62,c:'#ffd9a0'},lid:'#dfe8fb',iris:'#2f7fe0'},
  nose(c,t,f){const o=['open','scream','o'].includes(f.mouth)?-5:0;ink(c,p=>{p.moveTo(-46,40+o);p.quadraticCurveTo(-30,14+o,0,10+o);p.quadraticCurveTo(30,14+o,46,40+o);p.quadraticCurveTo(22,46+o,0,62+o);p.quadraticCurveTo(-22,46+o,-46,40+o);p.closePath()},{fill:'#ff9a2e',lw:7,sh:[-4,-8],hi:[5,6]});c.fillStyle='#8a4210';for(const s of[-1,1]){c.beginPath();c.ellipse(s*11,28+o,3.6,5,s*.4,0,TAU);c.fill()}}},
 // monkey: red-brown, peach heart face, big ears, curly tail
 monkey:{look:{type:'tee',c:'#35c46a',pants:'#3a4a7a',shoes:'#ffcf3a'},fur:'#8a4630',arm:'#7d3e2a',leg:'#7d3e2a',paw:'#f2b184',belly:'#ffd0a0',shape:head(130,126,1.04),
  back(c,t){both(c,(k,s)=>at(k,142,-6,Math.sin(t*2+s)*.05,1,k=>{ink(k,p=>ell(p,0,0,48,54),{fill:'#8a4630',lw:9,sh:[-6,-8]});ink(k,p=>ell(p,4,4,28,34),{fill:'#ffc393',lw:0,sh:[5,6]})}))},
  marks(c){c.fillStyle='#ffd3a6';c.beginPath();c.moveTo(0,-40);c.bezierCurveTo(22,-92,108,-84,106,-14);c.bezierCurveTo(104,10,96,20,104,40);c.bezierCurveTo(126,90,70,150,0,150);c.bezierCurveTo(-70,150,-126,90,-104,40);c.bezierCurveTo(-96,20,-104,10,-106,-14);c.bezierCurveTo(-108,-84,-22,-92,0,-40);c.fill()},
  over(c,t){const w=Math.sin(t*2.6)*4;ink(c,p=>{p.moveTo(-36,-112);p.quadraticCurveTo(-58,-146,-34+w,-166);p.quadraticCurveTo(-26,-146,-12,-142);p.quadraticCurveTo(-14,-176,18+w,-188);p.quadraticCurveTo(14,-160,24,-144);p.quadraticCurveTo(36,-152,54+w,-150);p.quadraticCurveTo(50,-126,36,-110);p.quadraticCurveTo(0,-98,-36,-112);p.closePath()},{fill:'#6f3524',lw:8,sh:[-6,-8]})},
  tail(c,t){const w=Math.sin(t*3)*14;for(const[col,lw]of[[INK,38],['#7d3e2a',23]])line(c,p=>{p.moveTo(-30,10);p.bezierCurveTo(-110,50,-190,10,-176+w,-80);p.bezierCurveTo(-168+w,-140,-96+w,-136,-104+w,-88);p.bezierCurveTo(-110+w,-62,-140+w,-70,-138+w,-90)},col,lw)},
  face:{x:50,y:-20,r:35,my:64,mw:88,muzzle:{w:88,h:50,y:58,c:'#ffe3c2'},lid:'#eeb483',iris:'#7a3d14',brow:'#5a2718'},
  nose(c){c.fillStyle='#8a4630';for(const s of[-1,1]){c.beginPath();c.ellipse(s*13,34,7,5.5,s*.5,0,TAU);c.fill()}line(c,p=>{p.moveTo(-22,24);p.quadraticCurveTo(0,14,22,24)},'#c67a50',5)}}
};
function poly8(p){p.moveTo(10,10);p.quadraticCurveTo(-60,-40,-110,-76);p.lineTo(-106,-96);p.quadraticCurveTo(-170,-118,-240,-92);p.quadraticCurveTo(-222,-74,-226,-60);p.lineTo(-246,-48);p.quadraticCurveTo(-200,-6,-168,18);p.lineTo(-160,38);p.quadraticCurveTo(-90,56,10,30);p.closePath()}
