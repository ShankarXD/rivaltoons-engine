// Panda, tiger, pig, rabbit.
import {INK,TAU,blob,ell,rr,P,ink,line,at,darker,lighter,noise} from './rt.js';
import {head,both,ears,noses} from './species-kit.js';
const stripe=(k,a,b,c)=>{k.beginPath();k.moveTo(...a);k.quadraticCurveTo(...b,...c);k.quadraticCurveTo(b[0],b[1]+17,a[0],a[1]+24);k.fill()};
const whisk=c=>both(c,k=>line(k,p=>{p.moveTo(92,44);p.quadraticCurveTo(128,34,164,38);p.moveTo(92,58);p.quadraticCurveTo(130,60,160,72)},INK,5));
export default {
 panda:{look:{type:'hoodie',c:'#2fb56b',c2:'#eafff0',pants:'#33405e',shoes:'#ffcf3a'},fur:'#f6f3ee',arm:'#2c2a36',leg:'#2c2a36',paw:'#2c2a36',belly:'#ffffff',foot:'#2c2a36',shape:head(148,124,1.1),
  back:(c,t)=>ears.round(104,-94,41,'#2c2a36','#56516a')(c,t),
  marks(c){both(c,k=>{k.fillStyle='#2c2a36';k.beginPath();k.moveTo(20,-18);k.bezierCurveTo(26,-62,84,-62,104,-22);k.bezierCurveTo(124,20,122,58,94,60);k.bezierCurveTo(58,60,12,34,20,-18);k.fill()})},
  over(c,t){const w=noise(t*1.4,3)*4;ink(c,p=>{p.moveTo(-26,-112);p.quadraticCurveTo(-28,-150,-4+w,-146);p.quadraticCurveTo(8,-172,34+w,-158);p.quadraticCurveTo(24,-144,30,-112);p.quadraticCurveTo(2,-100,-26,-112);p.closePath()},{fill:'#f6f3ee',lw:8,sh:[-6,-8]})},
  tail(c){ink(c,p=>ell(p,-56,14,30,27),{fill:'#2c2a36',lw:9,sh:0})},
  face:{x:58,y:-4,r:32,my:62,mw:74,muzzle:{w:56,h:36,y:50,c:'#ffffff'},lid:'#454056',iris:'#7a4a1e',brow:'#2c2a36',dark:true},nose:noses.btn(34,24,20)},
 tiger:{look:{type:'tank',c:'#2467d8',c2:'#fff',pants:'#232a45',shoes:'#fff'},fur:'#ffa01f',arm:'#f79414',leg:'#f79414',paw:'#f79414',belly:'#fff3dd',foot:'#fff0d8',shape:head(144,122,1.14),
  back:(c,t)=>{ears.round(98,-92,40,'#ffa01f','#ffd9c2')(c,t);both(c,k=>{ink(k,p=>blob(p,[[118,14],[178,28],[152,54],[172,84],[128,92],[96,60]]),{fill:'#fff3dd',lw:9,sh:[-6,-8]})})},
  marks(c){c.fillStyle='#fff3dd';both(c,k=>{k.fillStyle='#fff3dd';k.beginPath();k.ellipse(98,74,66,48,-.35,0,TAU);k.fill();k.beginPath();k.ellipse(56,-54,36,24,.2,0,TAU);k.fill();
    k.fillStyle='#33191f';stripe(k,[164,-36],[126,-34],[106,-14]);stripe(k,[170,4],[134,4],[112,20]);stripe(k,[170,48],[140,44],[120,54]);k.beginPath();k.moveTo(28,-132);k.quadraticCurveTo(40,-106,30,-82);k.quadraticCurveTo(58,-104,56,-132);k.fill()});
   c.fillStyle='#33191f';c.beginPath();c.moveTo(-12,-132);c.quadraticCurveTo(-9,-84,0,-62);c.quadraticCurveTo(9,-84,12,-132);c.fill()},
  over:whisk,
  tail(c,t){at(c,-44,8,Math.sin(t*3.2)*.16,1,c=>{const p=P(p=>{p.moveTo(6,8);p.bezierCurveTo(-80,34,-150,0,-134,-70);p.bezierCurveTo(-128,-112,-160,-128,-182,-116)});line(c,p,INK,50);line(c,p,'#ffa01f',33);c.save();c.setLineDash([17,31]);c.lineCap='butt';c.strokeStyle='#33191f';c.lineWidth=33;c.stroke(p);c.restore();ink(c,p=>ell(p,-184,-116,20,20),{fill:'#33191f',lw:6,sh:0})})},
  face:{x:54,y:-10,r:35,my:64,mw:80,muzzle:{w:66,h:40,y:52,c:'#ffffff'},iris:'#d8a013',brow:'#33191f'},nose:noses.btn(32,25,20,'#e8566f')},
 pig:{look:{type:'overalls',c:'#fff2d8',c2:'#e5503a',shoes:'#5a3b28'},fur:'#ff9fb6',arm:'#fb93ac',leg:'#fb93ac',paw:'#fb93ac',belly:'#ffd2dc',foot:'#8a4a5a',shape:head(150,122,1.1),
  back(c,t){},
  over(c,t){both(c,(k,s)=>{const f=noise(t*2,s+4)*7;ink(k,p=>{p.moveTo(44,-112);p.quadraticCurveTo(88,-176,146,-150);p.quadraticCurveTo(168,-104,154+f,-52);p.quadraticCurveTo(116,-62,106,-90);p.closePath()},{fill:'#ff86a2',lw:9,sh:[-9,-10],inside:q=>{q.fillStyle='#e8607f';q.beginPath();q.ellipse(132+f*.4,-100,17,40,-.25,0,TAU);q.fill()}})});line(c,p=>{p.moveTo(-10,-120);p.quadraticCurveTo(-14,-150,-34,-152);p.moveTo(6,-121);p.quadraticCurveTo(10,-154,32,-150)},INK,8)},
  tail(c,t){at(c,-60,2,Math.sin(t*8)*.12,1,c=>{const p=P(p=>{p.moveTo(6,4);p.bezierCurveTo(-60,20,-66,-44,-26,-36);p.bezierCurveTo(6,-26,-40,22,-78,-20)});line(c,p,INK,28);line(c,p,'#ff86a2',13)})},
  face:{x:58,y:-26,r:33,my:74,mw:78,iris:'#3f7fc4',brow:'#a23c56'},
  nose(c,t,f){const w=noise(t*3,8)*1.5;ink(c,p=>blob(p,[[0,-4],[42,2],[56,26+w],[42,51],[0,57],[-42,51],[-56,26+w],[-42,2]]),{fill:'#ff7f9d',lw:8,sh:[-6,-8],hi:[6,7]});c.fillStyle='#8c2c48';for(const s of[-1,1]){c.beginPath();c.ellipse(s*19,28,9,14,s*.12,0,TAU);c.fill()}}},
 rabbit:{look:{type:'tee',c:'#ff5a9d',c2:'#fff',pants:'#3b3f78',shoes:'#29b6a6'},fur:'#c9d4f2',arm:'#bccaee',leg:'#bccaee',paw:'#f4f7ff',belly:'#f7f9ff',foot:'#f4f7ff',shape:head(134,120,1.12),buck:true,
  back(c,t,f){const alarm=f.eye>1.2?1:0;both(c,(k,s)=>{const w=noise(t*1.5,s)*8,fold=s>0&&!alarm;
    ink(k,p=>blob(p,[[24,-90],[22+w*.4,-190],[54+w,-278-alarm*14],[92+w,-262-alarm*14],[108+w*.5,-180],[88,-84]]),{fill:'#c9d4f2',lw:9,inside:q=>{q.fillStyle='#ffa9c4';q.beginPath();q.ellipse(64+w*.6,-170,20,80,.1,0,TAU);q.fill()}});
    if(fold)ink(k,p=>blob(p,[[22+w*.5,-214],[56+w,-250],[108+w,-222],[146+w,-150],[116+w,-132],[72+w,-184]]),{fill:'#aebde8',lw:9,sh:[-8,-10]})})},
  marks(c){both(c,k=>{k.fillStyle='#f7f9ff';k.beginPath();k.ellipse(84,76,74,48,-.3,0,TAU);k.fill()});c.fillStyle='#f7f9ff';c.beginPath();c.moveTo(-20,-130);c.quadraticCurveTo(-4,-60,0,20);c.quadraticCurveTo(4,-60,20,-130);c.fill()},
  over(c,t){ink(c,p=>blob(p,[[-34,-108],[-26,-140],[-4,-134],[14,-150],[28,-130],[40,-106],[0,-92]]),{fill:'#f7f9ff',lw:8,sh:[-6,-8]});both(c,k=>line(k,p=>{p.moveTo(98,46);p.quadraticCurveTo(130,40,158,48);p.moveTo(96,60);p.quadraticCurveTo(128,64,150,78)},'#4a4f78',4.5))},
  tail(c,t){ink(c,p=>blob(p,[[-50,-16],[-78,-30],[-100,-6],[-104,20],[-78,40],[-50,30]]),{fill:'#fff',lw:9,sh:[-6,-8]})},
  face:{x:52,y:-14,r:36,my:58,mw:74,muzzle:{w:62,h:36,y:46,c:'#ffffff'},iris:'#8a3fd0',brow:'#4a4f78'},nose:noses.btn(27,18,16,'#ff6f94')}
};
