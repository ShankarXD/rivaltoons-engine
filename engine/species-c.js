// bear, frog, lion, dog
import {INK,TAU,blob,ell,rr,P,ink,line,at,darker,lighter,noise} from './rt.js';
import {head,both,ears,noses} from './species-kit.js';
const tri=(y,w,h,c)=>ctx=>{ink(ctx,p=>blob(p,[[-w*.55,y-h*.5],[w*.55,y-h*.5],[w,y-h*.1],[w*.35,y+h*.5],[0,y+h*.8],[-w*.35,y+h*.5],[-w,y-h*.1]]),{fill:c,lw:5,sh:0});ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(-w*.35,y-h*.25,w*.26,h*.15,-.2,0,TAU);ctx.fill()};
export default {
 bear:{look:{type:'overalls',c:'#ff6a4d',c2:'#3b5bb5'},fur:'#8a5632',arm:'#7b4a29',leg:'#7b4a29',paw:'#5d351c',belly:'#d9a873',foot:'#4a2815',shape:head(150,126,1.12),
  back(c,t){both(c,k=>{ink(k,p=>ell(p,102,-96,47,46),{fill:'#7b4a29',lw:9.5,sh:[-9,-10]});ink(k,p=>ell(p,97,-88,25,25),{fill:'#d99a72',lw:0,sh:[6,8]})})},
  marks(c){c.fillStyle='#a56b41';both(c,k=>{k.beginPath();k.ellipse(112,66,56,44,-.4,0,TAU);k.fill()});c.beginPath();c.ellipse(0,-120,46,30,0,0,TAU);c.fill()},
  over(c,t){const w=noise(t*1.6,4)*4;ink(c,p=>{p.moveTo(-34,-118);p.quadraticCurveTo(-44,-150,-20+w,-164);p.quadraticCurveTo(-14,-148,-4,-142);p.quadraticCurveTo(2,-166,28+w,-168);p.quadraticCurveTo(24,-146,38,-120);p.quadraticCurveTo(2,-104,-34,-118);p.closePath()},{fill:'#6b3f21',lw:8,sh:[-6,-8]})},
  tail(c){ink(c,p=>ell(p,-62,12,27,25),{fill:'#7b4a29',lw:9})},
  face:{x:54,y:-22,r:33,my:64,mw:72,muzzle:{w:76,h:50,y:50,c:'#e8c194'},iris:'#7b3f14',brow:'#3a1f10'},nose:tri(24,30,28,'#2b1712')},
 frog:{look:{type:'tee',c:'#ffcf3a',pants:'#5a3b28',shoes:'#e5332e'},fur:'#55c14a',arm:'#48b03e',leg:'#48b03e',paw:'#3a9c38',belly:'#e8f7b0',foot:'#3a9c38',shape:[[0,-92],[70,-90],[128,-50],[164,16],[150,78],[92,116],[0,128],[-92,116],[-150,78],[-164,16],[-128,-50],[-70,-90]],
  back(c){both(c,k=>ink(k,p=>ell(p,66,-88,57,58),{fill:'#55c14a',lw:9.5,sh:[-9,-11],hi:[6,8],ha:.25}))},
  marks(c){c.fillStyle='#e8f7b0';c.beginPath();c.moveTo(-170,56);c.quadraticCurveTo(0,20,170,56);c.lineTo(150,170);c.lineTo(-150,170);c.fill();c.fillStyle='#3a9c38';for(const[x,y,r]of[[-122,-16,15],[-98,-42,9],[128,-10,12],[104,-36,8],[0,-66,11]]){c.beginPath();c.ellipse(x,y,r,r*.8,0,0,TAU);c.fill()}},
  over(c){c.fillStyle='#55c14a';both(c,k=>{k.beginPath();k.ellipse(62,-66,45,34,0,0,TAU);k.fill()})},
  face:{x:66,y:-86,r:40,my:46,mw:112,lid:'#3a9c38',iris:'#d9731a',brow:'#1d5a24'},
  nose(c){c.fillStyle='#246b2a';both(c,k=>{k.beginPath();k.ellipse(15,8,6,5,.5,0,TAU);k.fill()})}},
 lion:{look:{type:'vest',c:'#d9303f',c2:'#ffcf3a',pants:'#3a4a7a'},fur:'#f3ab3c',arm:'#e59a2c',leg:'#e59a2c',paw:'#d88a20',belly:'#ffe3a8',shape:head(132,118,1.08),
  back(c,t){const n=15,ring=(R,r,col,o,sh)=>{for(let j=0;j<n;j++){const i=(j*2)%n,a=i*TAU/n+o,w=Math.sin(t*2+i*1.7)*.035;at(c,Math.cos(a)*R*1.03,6+Math.sin(a)*R*.94,a+w,1,k=>ink(k,p=>{p.moveTo(-60,-36);p.quadraticCurveTo(r*.55,-44,r,-4);p.quadraticCurveTo(r*.6,42,-60,36);p.closePath()},{fill:col,lw:9,sh}))}};
   ring(126,82,'#8d3f17',.12,[-6,-8]);ring(108,66,'#b9561f',.33,0);c.fillStyle='#b9561f';c.beginPath();c.ellipse(0,6,134,122,0,0,TAU);c.fill();both(c,k=>{ink(k,p=>ell(p,98,-98,30,30),{fill:'#f3ab3c',lw:9});ink(k,p=>ell(p,95,-93,15,15),{fill:'#8d3f17',lw:0,sh:0})})},
  marks(c){c.fillStyle='#ffd079';both(c,k=>{k.beginPath();k.ellipse(92,66,56,42,-.3,0,TAU);k.fill()})},
  over(c,t){const w=noise(t*1.8,2)*5;ink(c,p=>{p.moveTo(-58,-98);p.quadraticCurveTo(-68,-150,-30+w,-160);p.quadraticCurveTo(-24,-142,-14,-138);p.quadraticCurveTo(0,-178,30+w,-172);p.quadraticCurveTo(26,-150,36,-142);p.quadraticCurveTo(56,-150,66,-138);p.quadraticCurveTo(68,-114,54,-96);p.quadraticCurveTo(24,-74,2,-72);p.quadraticCurveTo(-30,-78,-58,-98);p.closePath()},{fill:'#b9561f',lw:8.5,sh:[-7,-9]})},
  tail(c,t){const w=Math.sin(t*3)*20;const q=p=>{p.moveTo(0,8);p.bezierCurveTo(-90,30,-120,-40,-158,-70+w)};line(c,q,INK,32);line(c,q,'#e59a2c',17);at(c,-160,-72+w,-2.4+w*.01,1,k=>ink(k,p=>{p.moveTo(-20,-20);p.quadraticCurveTo(30,-40,72,0);p.quadraticCurveTo(30,38,-20,20);p.closePath()},{fill:'#8d3f17',lw:8}))},
  face:{x:52,y:-20,r:33,my:62,mw:74,muzzle:{w:72,h:44,y:48,c:'#fff0cf'},iris:'#3f8f5a',brow:'#6d2c0e'},nose:tri(22,30,26,'#8a2f2a')},
 dog:{look:{type:'hoodie',c:'#3aa0ff',pants:'#374151',shoes:'#fff'},fur:'#f4dcb4',arm:'#eccf9f',leg:'#eccf9f',paw:'#f4e3c6',belly:'#fff6e6',shape:head(134,124,1.08),
  back(){},
  marks(c){c.fillStyle='#b8743a';c.beginPath();c.ellipse(66,-34,64,72,.25,0,TAU);c.fill();c.fillStyle='#fff7ea';c.beginPath();c.moveTo(-16,-150);c.quadraticCurveTo(2,-60,-26,20);c.lineTo(26,20);c.quadraticCurveTo(12,-60,16,-150);c.fill()},
  over(c,t,f){const up=f.eye>1.2?-.5:f.mouth=='open'?-.16:0;both(c,(k,s)=>at(k,96,-92,up+noise(t*2,s+9)*.06,1,k=>ink(k,p=>blob(p,[[-34,-18],[6,-32],[48,-8],[74,62],[66,132],[34,142],[10,96],[-4,34]]),{fill:s>0?'#8d5023':'#c98a4e',lw:9.5,sh:[-10,-12],hi:[5,7],ha:.18})))},
  tail(c,t){at(c,-46,4,.25+Math.sin(t*11)*.3,1,c=>ink(c,p=>{p.moveTo(10,20);p.quadraticCurveTo(-80,10,-112,-84);p.quadraticCurveTo(-84,-110,-72,-74);p.quadraticCurveTo(-46,-22,14,-14);p.closePath()},{fill:'#b8743a',lw:9}))},
  face:{x:52,y:-18,r:34,my:62,mw:72,muzzle:{w:72,h:46,y:48,c:'#fffaf0'},lid:'#c79a64',iris:'#4a6fb5',brow:'#5a3416'},nose:noses.btn(22,32,27)}
};
