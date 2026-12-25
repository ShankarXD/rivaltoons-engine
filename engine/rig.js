// Cartoon animal rig. Character space: origin on ground between feet, y up is negative, ~560 tall.
import {INK,TAU,clamp,lerp,E,noise,mix,darker,lighter,blob,ell,rr,poly,P,ink,line,at,lin,rad,lerpAny} from './rt.js';
import {SPECIES} from './species.js';
export {SPECIES};
/** default pose: hip,lean,head[dx,dy,rot],hands,feet (absolute char space), elbow/knee bends (signed px), sq squash, hand shapes */
export const REST={hip:[0,-150],lean:0,head:[0,0,0],hl:[-105,-175],hr:[105,-175],fl:[-48,0],fr:[48,0],el:26,er:-26,kl:8,kr:-8,sq:1,rot:0,y:0,x:0,sl:'fist',sr:'fist',footL:-1,footR:1};
export const POSES={
 stand:{},
 sit:{hip:[0,-62],fl:[-92,-14],fr:[92,-14],kl:58,kr:-58,hl:[-86,-92],hr:[86,-92]},
 lounge:{hip:[6,-66],lean:-.38,head:[10,8,.22],fl:[150,-20],fr:[178,-34],kl:-60,kr:-70,hl:[28,-190],hr:[70,-196],el:46,er:-52,footL:1,footR:1},
 work:{hip:[0,-140],lean:.16,hl:[70,-190],hr:[128,-200],el:40,er:-30},
 cheer:{hl:[-128,-470],hr:[128,-470],el:-30,er:30,sl:'open',sr:'open',fl:[-52,-14],fr:[52,-4],kl:26,kr:-26},
 panic:{hl:[-132,-398],hr:[132,-398],el:-46,er:46,sl:'open',sr:'open',lean:0,head:[0,6,0]},
 hug:{hl:[96,-300],hr:[120,-250],el:-40,er:-20,fl:[70,-70],fr:[92,-30],kl:40,kr:30,hip:[4,-150]},
 point:{hr:[190,-330],er:-6,sr:'point',lean:.1,hl:[-84,-150]},
 hips:{hl:[-66,-168],hr:[66,-168],el:62,er:-62},
 shrug:{hl:[-150,-300],hr:[150,-300],el:46,er:-46,sl:'open',sr:'open',head:[0,14,.08]},
 run:{lean:.26,hl:[-80,-250],hr:[110,-260],el:50,er:-50,fl:[-90,-50],fr:[80,0],kl:-50,kr:-40},
 carry:{hl:[60,-250],hr:[120,-250],el:40,er:-34,lean:-.08},
 phone:{hl:[34,-262],hr:[66,-256],el:56,er:-50,head:[8,10,.1]}
};
export const FACES={
 calm:{eye:.62,px:0,py:0,ps:1,brow:0,by:0,mouth:'smile',mo:0},
 smug:{eye:.5,px:.3,py:.1,ps:1,brow:.12,by:-4,mouth:'smug',mo:0},
 sleepy:{eye:0,px:0,py:0,ps:1,brow:-.1,by:0,mouth:'smile',mo:0},
 focus:{eye:.82,px:.35,py:.45,ps:1,brow:.3,by:2,mouth:'flat',mo:0},
 happy:{eye:1,px:0,py:-.1,ps:1.12,brow:-.1,by:-10,mouth:'open',mo:.7},
 joy:{eye:0,joy:1,px:0,py:0,ps:1,brow:-.12,by:-14,mouth:'open',mo:1},
 angry:{eye:.72,px:.5,py:0,ps:.8,brow:.62,by:12,mouth:'frown',mo:0},
 rage:{eye:.8,px:.4,py:0,ps:.6,brow:.75,by:12,mouth:'grit',mo:1,red:.5},
 worry:{eye:1.08,px:.4,py:.1,ps:.7,brow:-.45,by:-10,mouth:'frown',mo:0,sweat:1},
 shock:{eye:1.3,px:0,py:0,ps:.42,brow:-.35,by:-26,mouth:'o',mo:1,sweat:1},
 scream:{eye:1.42,px:0,py:0,ps:.28,brow:-.55,by:-30,mouth:'scream',mo:1,sweat:1,pale:.55},
 cry:{eye:.35,px:0,py:.3,ps:1,brow:-.6,by:-4,mouth:'frown',mo:1,tears:1},
 sneaky:{eye:.45,px:.8,py:0,ps:.9,brow:.35,by:4,mouth:'smug',mo:0},
 effort:{eye:.4,px:.2,py:.2,ps:.8,brow:.55,by:8,mouth:'grit',mo:.6}
};
const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
function limb(ctx,a,b,bend,w,col,w2=w){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;const c=[mx-dy/L*bend*2,my+dx/L*bend*2];
 const p=P(q=>{q.moveTo(...a);q.quadraticCurveTo(...c,...b)});ctx.lineCap='round';ctx.strokeStyle=INK;ctx.lineWidth=w+15;ctx.stroke(p);ctx.strokeStyle=darker(col,.26);ctx.lineWidth=w;ctx.stroke(p);
 ctx.save();ctx.translate(-w*.1,-w*.1);ctx.strokeStyle=col;ctx.lineWidth=w*.74;ctx.stroke(p);ctx.restore();return{c,ang:Math.atan2(b[1]-c[1],b[0]-c[0]),pt:k=>{const u=1-k;return[u*u*a[0]+2*u*k*c[0]+k*k*b[0],u*u*a[1]+2*u*k*c[1]+k*k*b[1]]}}}
function hand(ctx,x,y,ang,shape,sp,side){at(ctx,x,y,ang,1,c=>{const col=sp.paw||sp.fur;if(side<0)c.scale(1,-1);
 if(sp.claws){[-15,0,15].forEach((o,i)=>ink(c,p=>{p.moveTo(18,o-8);p.quadraticCurveTo(56,o-10,shape=='open'?66:50,o+(shape=='open'?o*.4:16));p.quadraticCurveTo(38,o+8,18,o+8);p.closePath()},{fill:'#fff3da',lw:6,sh:[-3,-5]}));ink(c,p=>ell(p,6,0,29,27),{fill:col,lw:7.5});return}
 if(shape=='open'){[[-.75,30],[-.25,36],[.25,36],[.75,30]].forEach(([a,l])=>limb(c,[10,0],[10+Math.cos(a)*l,Math.sin(a)*l],0,17,col));limb(c,[0,0],[4,30],0,16,col);c.fillStyle=col;c.beginPath();c.arc(8,0,21,0,TAU);c.fill();line(c,p=>{p.arc(2,0,24,2.1,4.2)},INK,7)}
 else if(shape=='point'){limb(c,[8,-6],[52,-6],0,17,col);ink(c,p=>rr(p,-14,-22,40,46,18),{fill:col,lw:7.5})}
 else{ink(c,p=>rr(p,-16,-26,48,52,21),{fill:col,lw:7.5,sh:[-7,-7]});line(c,p=>{p.moveTo(30,-9);p.lineTo(17,-9);p.moveTo(31,7);p.lineTo(17,7)},INK,5)}})}
function foot(ctx,x,y,dir,o,sp){at(ctx,x,y,0,[dir,1],c=>{if(o.shoes){ink(c,p=>{p.moveTo(-26,-30);p.quadraticCurveTo(-4,-46,14,-32);p.quadraticCurveTo(60,-34,62,-6);p.quadraticCurveTo(62,4,50,4);p.lineTo(-26,4);p.quadraticCurveTo(-36,-14,-26,-30);p.closePath()},{fill:o.shoes,sh:[-4,-8],inside:c=>{c.fillStyle='#fff';c.fillRect(-60,-8,140,20)}});line(c,p=>{p.moveTo(14,-29);p.lineTo(22,-18);p.moveTo(25,-30);p.lineTo(32,-19)},'#fff',5)}
 else{ink(c,p=>blob(p,[[-26,-20],[6,-36],[44,-28],[64,-8],[48,4],[0,5],[-28,2]]),{fill:sp.foot||sp.paw||sp.fur,sh:[-5,-8]});line(c,p=>{p.moveTo(46,2);p.lineTo(43,-10);p.moveTo(30,3);p.lineTo(28,-10)},INK,5)}})}
function mouth(c,m,mo,w,sp,t){const dark='#5a1023',tongue='#ff6f7d';const teethTop=(y,h,ww)=>{c.fillStyle='#fff';c.fillRect(-ww,y,ww*2,h)};
 const buck=(y,h=30)=>{if(sp.buck)ink(c,p=>{rr(p,-17,y,17,h,5);rr(p,0,y,17,h,5)},{fill:'#fffbe8',lw:5,sh:0})};
 if(m=='smile'){buck(6);line(c,p=>{p.moveTo(-w*.55,-2);p.quadraticCurveTo(-w*.28,20,0,6);p.quadraticCurveTo(w*.28,20,w*.55,-2)},INK,7.5)}
 else if(m=='smug'){buck(6,24);line(c,p=>{p.moveTo(-w*.4,8);p.quadraticCurveTo(w*.2,18,w*.6,-14);p.moveTo(w*.5,-20);p.quadraticCurveTo(w*.68,-18,w*.68,-6)},INK,7.5)}
 else if(m=='flat'){buck(6,22);line(c,p=>{p.moveTo(-w*.4,6);p.quadraticCurveTo(0,2,w*.42,4)},INK,7.5)}
 else if(m=='frown'){const j=mo?noise(t*14,5)*3:0;line(c,p=>{p.moveTo(-w*.5,20+j);p.quadraticCurveTo(0,-14,w*.5,20-j)},INK,8);if(sp.buck)buck(4,20)}
 else if(m=='grit'){ink(c,p=>rr(p,-w*.55,-10,w*1.1,34,15),{fill:'#fff',lw:7,sh:[0,-6]});line(c,p=>{p.moveTo(-w*.5,7);p.lineTo(w*.5,7);for(let i=-2;i<=2;i++){p.moveTo(i*w*.2,-8);p.lineTo(i*w*.2,22)}},INK,4)}
 else if(m=='o'){ink(c,p=>ell(p,0,16,w*.3,w*.36*mo),{fill:dark,sh:0,inside:c=>{c.fillStyle=tongue;c.beginPath();c.ellipse(0,16+w*.34,w*.22,w*.18,0,0,TAU);c.fill()}});buck(-12,18)}
 else if(m=='open'){const h=w*.85*mo;ink(c,p=>{p.moveTo(-w*.62,-8);p.quadraticCurveTo(0,10,w*.62,-8);p.bezierCurveTo(w*.6,h*.95,w*.3,h,0,h);p.bezierCurveTo(-w*.3,h,-w*.6,h*.95,-w*.62,-8);p.closePath()},{fill:dark,sh:0,inside:c=>{c.fillStyle=tongue;c.beginPath();c.ellipse(0,h+2,w*.4,h*.45,0,0,TAU);c.fill();if(!sp.buck){c.fillStyle='#fff';c.beginPath();c.moveTo(-w*.7,-14);c.quadraticCurveTo(0,6,w*.7,-14);c.lineTo(w*.5,10);c.quadraticCurveTo(0,26,-w*.5,10);c.fill()}}});buck(-2,28)}
 else if(m=='scream'){const h=w*1.35*mo,j=noise(t*26,3)*5,k=noise(t*26,4)*5;ink(c,p=>blob(p,[[-w*.42,-16],[0,-22+j*.4],[w*.42,-16],[w*.62+j,h*.4],[w*.56,h*.86],[k,h],[-w*.56,h*.86],[-w*.62+k,h*.4]]),{fill:dark,sh:0,inside:c=>{c.fillStyle='#8c1a34';c.beginPath();c.ellipse(0,h*.42,w*.3,h*.3,0,0,TAU);c.fill();c.fillStyle='#d8455c';c.beginPath();c.ellipse(j*.6,h*.2,9,20,0,0,TAU);c.fill();c.fillStyle=tongue;c.beginPath();c.ellipse(j,h*.98,w*.42,h*.3,0,0,TAU);c.fill();line(c,p=>{p.moveTo(j,h*.76);p.lineTo(j*.8,h*.95)},'#d94a5e',5);c.fillStyle='#fff';for(let i=-3;i<3;i++){c.beginPath();c.roundRect(i*w*.17,-34,w*.16,34+(sp.buck&&(i==-1||i==0)?16:0),6);c.fill()}for(let i=-2;i<2;i++){c.beginPath();c.roundRect(i*w*.19,h-13,w*.17,30,6);c.fill()}},lw:9})}}
/** Draw head at origin. f=FACES-like object */
export function drawHead(ctx,sp,f,t,o={}){const scr=f.mouth=='scream'?1:0;const a=sp.face;ctx.save();if(scr)ctx.scale(.97,1.07);
 sp.back?.(ctx,t,f);
 const furG=c=>rad(c,-45,-70,20,230,lighter(sp.fur,.24),[.5,sp.fur],darker(sp.fur,.14));
 ink(ctx,p=>blob(p,sp.shape),{fill:furG(ctx),lw:9.5,sh:[-15,-19],hi:[9,11],ha:.22,inside:c=>{sp.marks?.(c,t,f);if(f.pale){c.fillStyle=lin(c,0,-150,0,40,`rgba(110,140,225,${f.pale})`,'rgba(110,140,225,0)');c.fillRect(-200,-200,400,300)}if(f.red){c.fillStyle=lin(c,0,-150,0,120,`rgba(255,40,30,${f.red})`,'rgba(255,40,30,0)');c.fillRect(-200,-200,400,350)}}});
 sp.over?.(ctx,t,f);
 const ey=a.y,ex=a.x,er=a.r;
 // cheeks
 if(!scr){ctx.fillStyle='rgba(255,90,110,.28)';for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(s*(ex+34),ey+48,24,14,0,0,TAU);ctx.fill()}}
 // muzzle + mouth
 const mz=a.muzzle;if(mz)ink(ctx,p=>blob(p,[[0,mz.y-mz.h*.8],[mz.w*.62,mz.y-mz.h*.5],[mz.w,mz.y+mz.h*.12],[mz.w*.6,mz.y+mz.h*.8],[0,mz.y+mz.h*.95],[-mz.w*.6,mz.y+mz.h*.8],[-mz.w,mz.y+mz.h*.12],[-mz.w*.62,mz.y-mz.h*.5]]),{fill:mz.c,lw:0,sh:[-6,-9],sa:.14});
 // eyes
 for(const s of[-1,1]){const open=f.eye,rx=er*(open>1?lerp(1,1.12,(open-1)*2.5):1),ry=er*1.14*(open>1?open*.98:1);
  if(open<.08){line(ctx,p=>{if(f.joy){p.moveTo(s*ex-er*.85,ey+10);p.quadraticCurveTo(s*ex,ey-er*1.05,s*ex+er*.85,ey+10)}else{p.moveTo(s*ex-er*.85,ey);p.quadraticCurveTo(s*ex,ey+er*.72,s*ex+er*.85,ey)}},a.dark?'#fff':INK,a.dark?14:9);if(a.dark)line(ctx,p=>{if(f.joy){p.moveTo(s*ex-er*.85,ey+10);p.quadraticCurveTo(s*ex,ey-er*1.05,s*ex+er*.85,ey+10)}else{p.moveTo(s*ex-er*.85,ey);p.quadraticCurveTo(s*ex,ey+er*.72,s*ex+er*.85,ey)}},'#fff',8);continue}
  ink(ctx,p=>ell(p,s*ex,ey,rx,ry,s*.06),{fill:'#fff',lw:8,sh:[0,7],sa:.13,inside:c=>{const lx=clamp(f.px,-1,1)*er*.42,ly=clamp(f.py,-1,1)*er*.45,j=f.ps<.5?noise(t*30,s+7)*2.5:0,pr=er*.62*f.ps,X=s*ex+lx-s*er*.1+j,Y=ey+ly+j;
   c.fillStyle=a.iris||'#6b3b1d';c.beginPath();c.arc(X,Y,pr*1.16,0,TAU);c.fill();c.fillStyle='#150d1c';c.beginPath();c.arc(X,Y,pr*.92,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(X-pr*.34,Y-pr*.42,pr*.36,0,TAU);c.arc(X+pr*.36,Y+pr*.36,pr*.16,0,TAU);c.fill();
   if(open<1){const cut=lerp(ry*1.02,-ry*1.05,open),an=-s*clamp(f.brow,-.6,.6)*.55;at(c,s*ex,ey+cut,an,1,c=>{c.fillStyle=a.lid||darker(sp.fur,.12);c.fillRect(-er*2,-er*4,er*4,er*4);line(c,p=>{p.moveTo(-er*2,0);p.lineTo(er*2,0)},INK,8)})}}});}
 // brows
 for(const s of[-1,1])at(ctx,s*(ex+2),ey-er*1.42+f.by+(f.eye>1?-er*.2:0),-s*f.brow,1,c=>line(c,p=>{p.moveTo(-er*.72,4);p.quadraticCurveTo(0,-9,er*.72,4)},a.brow||INK,f.brow>.4?15:12));
 at(ctx,0,a.my,0,1,c=>mouth(c,f.mouth,f.mo??1,a.mw,sp,t));
 sp.nose(ctx,t,f);
 if(f.sweat)for(let i=0;i<4;i++){const k=(t*1.5+i*.27)%1,s=i%2?1:-1;at(ctx,s*(128+k*46),-62+k*k*88-i*12,s*-.6,(.5+.5*Math.sin(k*3.1))*.9,c=>ink(c,p=>{p.moveTo(0,-20);p.quadraticCurveTo(17,6,0,16);p.quadraticCurveTo(-17,6,0,-20);p.closePath()},{fill:'#7fdcff',lw:5,sh:[-3,-4]}))}
 if(f.tears)for(const s of[-1,1]){const w=11+noise(t*9,s)*2;ctx.fillStyle='#7fdcff';ctx.strokeStyle='#2c8fd0';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(s*ex-w,ey+er*.7);ctx.quadraticCurveTo(s*(ex+22)-w,ey+70,s*(ex+26)-w,ey+128);ctx.lineTo(s*(ex+26)+w,ey+128);ctx.quadraticCurveTo(s*(ex+24)+w,ey+60,s*ex+w,ey+er*.7);ctx.fill();ctx.stroke()}
 o.hat?.(ctx,t,f);ctx.restore()}
/** outfit:{type:'tee'|'overalls'|'vest'|'hoodie'|'tank'|'suit'|'none',c,c2,pants,shoes,hat(ctx),logo(ctx)} */
function torso(ctx,sp,o){const p=P(q=>blob(q,[[0,-172],[46,-160],[66,-100],[84,-34],[62,12],[0,20],[-62,12],[-84,-34],[-66,-100],[-46,-160]]));const ty=o.type||'none';
 ink(ctx,p,{fill:ty=='none'?sp.fur:o.c,sh:[-14,-12],inside:c=>{const belly=()=>{c.fillStyle=sp.belly||lighter(sp.fur,.35);c.beginPath();c.ellipse(0,-50,50,74,0,0,TAU);c.fill()};
  if(ty=='none')belly();
  if(ty=='vest'){c.fillStyle=sp.fur;c.fillRect(-26,-200,52,240);c.fillStyle=sp.belly||lighter(sp.fur,.35);c.beginPath();c.ellipse(0,-60,27,90,0,0,TAU);c.fill();line(c,p=>{p.moveTo(-28,-200);p.lineTo(-30,40);p.moveTo(28,-200);p.lineTo(30,40)},INK,7);c.fillStyle=o.c2||'#fff';c.fillRect(-100,-84,70,15);c.fillRect(31,-84,70,15);c.fillRect(-100,-54,70,15);c.fillRect(31,-54,70,15)}
  if(ty=='overalls'){c.fillStyle=o.c2||'#2f5fc4';c.fillRect(-100,-58,200,100);c.fillRect(-42,-118,84,70);c.fillRect(-46,-200,17,90);c.fillRect(29,-200,17,90);line(c,p=>{p.moveTo(-100,-58);p.lineTo(-42,-58);p.lineTo(-42,-118);p.lineTo(42,-118);p.lineTo(42,-58);p.lineTo(100,-58);p.moveTo(-46,-118);p.lineTo(-46,-200);p.moveTo(46,-118);p.lineTo(46,-200);p.moveTo(-29,-118);p.lineTo(-29,-200);p.moveTo(29,-118);p.lineTo(29,-200)},INK,6);c.fillStyle='#ffd23e';c.beginPath();c.arc(-36,-110,8,0,TAU);c.arc(36,-110,8,0,TAU);c.fill();line(c,p=>rr(p,-22,-92,44,34,8),INK,5)}
  if(ty=='hoodie'){line(c,p=>{p.moveTo(-14,-160);p.lineTo(-16,-112);p.moveTo(14,-160);p.lineTo(16,-116)},o.c2||'#fff',6);line(c,p=>{p.moveTo(-44,-4);p.lineTo(-34,-48);p.lineTo(34,-48);p.lineTo(44,-4)},INK,6)}
  if(ty=='suit'){c.fillStyle='#fff';c.beginPath();c.moveTo(-30,-180);c.lineTo(30,-180);c.lineTo(0,-60);c.fill();c.fillStyle=o.c2||'#e0332e';c.beginPath();c.moveTo(-9,-170);c.lineTo(9,-170);c.lineTo(13,-90);c.lineTo(0,-72);c.lineTo(-13,-90);c.fill();line(c,p=>{p.moveTo(-34,-180);p.lineTo(0,-58);p.lineTo(34,-180);p.moveTo(0,-58);p.lineTo(0,30)},INK,6)}
  if(ty=='tank'){c.fillStyle=sp.fur;c.beginPath();c.ellipse(-60,-150,26,50,0,0,TAU);c.ellipse(60,-150,26,50,0,0,TAU);c.fill()}
  o.logo?.(c);
  if(ty!='none'&&ty!='overalls'&&o.pants){c.fillStyle=o.pants;c.fillRect(-120,-14,240,60);line(c,p=>{p.moveTo(-120,-14);p.lineTo(120,-14)},INK,7)}}})}
/** draw full character. c:{species,outfit}, pose: merged pose, face, opt:{x,y,s,flip,holdL(ctx),holdR(ctx),armsBehind,front(ctx)} hold fns are drawn at the hand, rotated with holdRotL/R (absolute char-space angle) */
export function drawChar(ctx,ch,pose,face,t,opt={}){const sp=SPECIES[ch.species],o=ch.outfit||{},p={...REST,...pose},s=opt.s??1;const br=Math.sin(t*4+(opt.ph||0))*2.2;
 ctx.save();ctx.translate((opt.x||0)+p.x*s*(opt.flip?-1:1),(opt.y||0)+p.y*s);ctx.rotate((opt.flip?-1:1)*p.rot);ctx.scale(s*(opt.flip?-1:1)/Math.sqrt(p.sq),s*p.sq);
 const hip=[p.hip[0],p.hip[1]+br*.5],R=(x,y)=>{const q=rot(x,y,p.lean);return[hip[0]+q[0],hip[1]+q[1]]};
 sp.tail&&at(ctx,...R(-20,0),p.lean,1,c=>sp.tail(c,t));
 const legC=o.type&&o.type!='none'?(o.type=='overalls'?(o.c2||'#2f5fc4'):o.pants):null;
 const leg=(hx,f,k,dir)=>{const a=R(hx,2),b=[f[0],f[1]-24];const l=limb(ctx,a,b,k,34,sp.leg||sp.fur);if(legC){const m=l.pt(.42);limb(ctx,a,m,k*.18,46,legC)}foot(ctx,f[0],f[1],dir,o,sp)};
 leg(-36,p.fl,p.kl,p.footL);leg(36,p.fr,p.kr,p.footR);
 const arm=(side,hnd,b,shape,hold,hr)=>{const a=R(side*50,-134);const L=Math.hypot(hnd[0]-a[0],hnd[1]-a[1]);const l=limb(ctx,a,hnd,b,30,sp.arm||sp.fur);if(o.type&&!['none','vest','tank'].includes(o.type)){const long=o.type=='hoodie'||o.type=='suit';const m=l.pt(long?.8:Math.min(.45,52/Math.max(L,1)));limb(ctx,a,m,b*(long?.62:.16),42,o.c)}
  if(hold)at(ctx,hnd[0],hnd[1],hr??0,1,c=>hold(c,t));hand(ctx,hnd[0],hnd[1],l.ang,shape,sp,side)};
 const back=()=>{arm(-1,p.hl,p.el,p.sl,opt.holdL,p.holdRotL)},front=()=>{arm(1,p.hr,p.er,p.sr,opt.holdR,p.holdRotR)};
 if(opt.armsBehind){back();front()}else if(opt.backArm)back();
 at(ctx,hip[0],hip[1],p.lean,1,c=>torso(c,sp,o));
 const hd=R(p.head[0],-282+p.head[1]+br);
 at(ctx,hd[0],hd[1],p.lean*.45+p.head[2],1,c=>drawHead(c,sp,face,t,{hat:o.hat}));
 if(!opt.armsBehind){if(!opt.backArm)back();front()}
 opt.front?.(ctx);ctx.restore()}
/** pose helper: P('sit',{overrides}) */
export const pose=(n,o={})=>({...REST,...POSES[n],...o});
export const face=(n,o={})=>({red:0,pale:0,sweat:0,tears:0,joy:0,...FACES[n],...o});
/** natural blink applied to face */
export const blink=(f,t,ph=0)=>{const k=(t+ph)%2.7;return f.eye>.3&&f.eye<=1.1&&k<.13?{...f,eye:0}:f};
