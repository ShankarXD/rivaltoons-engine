// Species = look of head + tail + default outfit `look`. face:{x,y,r eye centre/size, my mouth y, mw mouth width, muzzle:{w,h,y,c}, lid,brow,iris,dark}
import {INK,TAU,blob,ell,rr,P,ink,line,at,darker,lighter,noise} from './rt.js';
import {head,both,ears,noses} from './species-kit.js';
import A from './species-a.js';import B from './species-b.js';import C from './species-c.js';
export const SPECIES={
 sloth:{look:{type:'hoodie',c:'#7b52d6',pants:'#2b2f4a'},fur:'#b98d63',arm:'#a97c53',leg:'#a97c53',paw:'#a97c53',claws:true,belly:'#e2c49c',shape:head(142,122,1.02),
  back(c){}, marks(c){c.fillStyle='#f3dfbd';c.beginPath();c.ellipse(0,14,122,98,0,0,TAU);c.fill();both(c,k=>{k.fillStyle='#6b4630';k.beginPath();k.moveTo(14,-14);k.bezierCurveTo(24,-66,92,-58,112,-10);k.bezierCurveTo(140,30,150,62,136,74);k.bezierCurveTo(108,66,96,46,66,40);k.bezierCurveTo(34,38,10,20,14,-14);k.fill()})},
  over(c,t){ink(c,p=>{p.moveTo(-58,-104);p.quadraticCurveTo(-46,-160,-14,-134);p.quadraticCurveTo(-6,-178,24,-138);p.quadraticCurveTo(50,-164,60,-104);p.quadraticCurveTo(30,-92,16,-78);p.quadraticCurveTo(4,-96,-12,-82);p.quadraticCurveTo(-24,-98,-58,-104);p.closePath()},{fill:'#a0744c',lw:8,sh:[-8,-10]})},
  face:{x:56,y:-6,r:33,my:62,mw:78,lid:'#53341f',iris:'#7a4a1e',brow:'#3b2418'},nose:noses.btn(38,28,24)},
 beaver:{look:{type:'overalls',c:'#ffcf3a',c2:'#2f6fd0'},fur:'#a4622f',arm:'#97572a',leg:'#97572a',paw:'#7d4620',belly:'#dba871',foot:'#4b2c1c',shape:head(136,130,1.08),buck:true,
  back:ears.round(100,-96,33,'#97572a','#5f3319'),
  marks(c){c.fillStyle='#c98a50';both(c,k=>{k.beginPath();k.ellipse(98,62,64,56,.3,0,TAU);k.fill()})},
  over(c){line(c,p=>{p.moveTo(-20,-128);p.quadraticCurveTo(-24,-156,-44,-160);p.moveTo(0,-130);p.quadraticCurveTo(2,-164,18,-170);p.moveTo(18,-128);p.quadraticCurveTo(28,-148,44,-148)},INK,9)},
  tail(c,t){at(c,-52,16,.55+Math.sin(t*6)*.08,1,c=>{ink(c,p=>blob(p,[[20,-8],[-40,-46],[-128,-50],[-172,0],[-128,50],[-40,42]]),{fill:'#5c3a28',lw:9,inside:c=>{line(c,p=>{for(let i=-9;i<9;i++){p.moveTo(i*24-60,-90);p.lineTo(i*24+60,90);p.moveTo(i*24+60,-90);p.lineTo(i*24-60,90)}},'#3f2518',5)}})})},
  face:{x:50,y:-26,r:36,my:58,mw:84,muzzle:{w:84,h:44,y:46,c:'#e8bd88'},iris:'#5a7a1e'},nose:noses.btn(18,32,26)},
 raccoon:{look:{type:'vest',c:'#ff6a2b',pants:'#374151'},fur:'#8f97a6',arm:'#7b8392',leg:'#7b8392',paw:'#4a4f5c',belly:'#d5d9e2',shape:head(146,120,1.1),
  back:ears.pointy(76,-84,54,78,'#7b8392','#3c3f4b'),
  marks(c){both(c,k=>{k.fillStyle='#eef1f6';k.beginPath();k.ellipse(66,-42,66,34,.35,0,TAU);k.fill();k.beginPath();k.ellipse(112,64,60,40,-.5,0,TAU);k.fill();k.fillStyle='#363945';k.beginPath();k.moveTo(8,-10);k.bezierCurveTo(30,-58,96,-52,128,4);k.bezierCurveTo(140,34,120,46,96,40);k.bezierCurveTo(56,38,14,34,8,-10);k.fill()});c.fillStyle='#4a4f5c';c.beginPath();c.moveTo(-13,-140);c.lineTo(13,-140);c.lineTo(8,20);c.lineTo(-8,20);c.fill()},
  tail(c,t){at(c,-46,6,-.5+Math.sin(t*3)*.12,1,c=>ink(c,p=>blob(p,[[10,10],[-60,-34],[-140,-70],[-190,-50],[-176,0],[-90,40]]),{fill:'#8f97a6',lw:9,inside:c=>{c.fillStyle='#3c3f4b';for(const x of[-60,-105,-150])at(c,x,-20,.4,1,k=>k.fillRect(-10,-90,22,180));c.fillRect(-210,-90,38,120)}}))},
  face:{x:56,y:-6,r:34,my:62,mw:74,muzzle:{w:60,h:38,y:50,c:'#eef1f6'},lid:'#262833',iris:'#c98a1c'},nose:noses.btn(28,22,20)},
 fox:{look:{type:'tee',c:'#29b6a6',pants:'#333a55',shoes:'#e5332e'},fur:'#f07a26',arm:'#e06c1c',leg:'#5b2c1c',paw:'#43221a',belly:'#fff0dc',foot:'#43221a',shape:head(140,118,1.16),
  back:ears.pointy(72,-78,60,108,'#f07a26','#ffd9c0','#43221a'),
  marks(c){both(c,k=>{k.fillStyle='#fff3e2';k.beginPath();k.moveTo(0,40);k.bezierCurveTo(50,30,100,0,200,20);k.lineTo(160,160);k.lineTo(0,160);k.fill()})},
  tail(c,t){at(c,-44,6,-.35+Math.sin(t*3)*.14,1,c=>ink(c,p=>blob(p,[[10,10],[-70,-46],[-160,-84],[-226,-62],[-190,10],[-96,48]]),{fill:'#f07a26',lw:9,inside:c=>{c.fillStyle='#fff3e2';c.beginPath();c.ellipse(-216,-44,58,70,.3,0,TAU);c.fill()}}))},
  face:{x:54,y:-10,r:34,my:62,mw:72,muzzle:{w:50,h:34,y:46,c:'#fff8ee'},iris:'#2f8f4e'},nose:noses.btn(28,20,18)}
};
Object.assign(SPECIES,A,B,C);
