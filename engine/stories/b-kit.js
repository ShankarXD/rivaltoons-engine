// shared bits for pack-b stories
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,pop,kick,keys,noise,hash,mix,blob,poly,ell,rr,P,ink,line,at,lin,rad,label,fitSize} from '../rt.js';
export const star=(ctx,x,y,s,r=0,col='#fff3a0')=>{if(s>.02)at(ctx,x,y,r,s,c=>ink(c,p=>poly(p,[[0,-34],[8,-8],[34,0],[8,8],[0,34],[-8,8],[-34,0],[-8,-8]]),{fill:col,lw:5,sh:0}))};
export const sparkles=(ctx,t,x,y,w,h,k=1,n=9,col)=>{for(let i=0;i<n;i++){const q=(t*.8+hash(i))%1;star(ctx,x+hash(i*5+3)*w,y+hash(i*9+1)*h,Math.sin(q*3.14)*k*(.6+hash(i)*.7),q*2,col)}};
/** radial hit lines */
export const hit=(ctx,t,a,x,y,r=60,col='#fff6a8',n=9,d=.26)=>{const k=inv(t,a,a+d);if(t<a||k>=1)return;ctx.save();ctx.globalAlpha=1-k*k;line(ctx,p=>{for(let i=0;i<n;i++){const g=i*TAU/n+hash(i+a)*.4,q=r*(1+k*1.3),l=r*(.7+hash(i*3+a)*.6)*(1-k);p.moveTo(x+Math.cos(g)*q,y+Math.sin(g)*q);p.lineTo(x+Math.cos(g)*(q+l),y+Math.sin(g)*(q+l))}},INK,20);line(ctx,p=>{for(let i=0;i<n;i++){const g=i*TAU/n+hash(i+a)*.4,q=r*(1+k*1.3),l=r*(.7+hash(i*3+a)*.6)*(1-k);p.moveTo(x+Math.cos(g)*q,y+Math.sin(g)*q);p.lineTo(x+Math.cos(g)*(q+l),y+Math.sin(g)*(q+l))}},col,11);ctx.restore()};
/** puffs of dust/smoke from a point */
export const puffs=(ctx,t,a,x,y,o={})=>{const{n=8,r=34,v=130,d=.6,col='#fff',up=.5,lw=6,seed=0}=o;const k=inv(t,a,a+d);if(t<a||k>=1)return;for(let i=0;i<n;i++){const g=hash(i+a*3+seed)*TAU,e=E.out(k);at(ctx,x+Math.cos(g)*v*e*(.4+hash(i*7+a)),y+Math.sin(g)*v*e*up*(.4+hash(i*5+a))-v*.3*e,0,(1-k*k)*(.5+hash(i*3+a)),c=>ink(c,p=>ell(p,0,0,r,r*.94),{fill:col,lw,sh:[-7,-9]}))}};
/** ballistic chunks. draw(c,i) */
export const chunks=(ctx,t,a,x,y,o,draw)=>{const{n=10,vx=340,vy=700,g=1500,d=1,seed=0,spin=7}=o;const q=t-a;if(q<0||q>d)return;for(let i=0;i<n;i++){const h=hash(i*3+a+seed)*2-1;at(ctx,x+h*vx*q,y-vy*(.45+.7*hash(i*7+a+seed))*q+g*q*q*.5*2,h*spin*q+i,(1-E.in(q/d))*(.6+.7*hash(i+a+seed)),c=>draw(c,i))}};
export const rock=(col='#7a5570')=>(c,i)=>ink(c,p=>poly(p,[[-26,6],[-14,-24],[16,-22],[28,4],[8,24],[-16,22]]),{fill:col,lw:6,sh:[-7,-8]});
export const speedLines=(ctx,t,k,col='rgba(255,255,255,.7)',n=26)=>{if(k<=0)return;ctx.save();ctx.globalAlpha=k;line(ctx,p=>{for(let i=0;i<n;i++){const x=hash(i*3.1)*W,l=160+hash(i)*260,y=((hash(i*7)+t*(2.2+hash(i*5)))%1.3)*H-l;p.moveTo(x,y);p.lineTo(x,y+l)}},col,8);ctx.restore()};
export const titles=(ctx,t,env,hl=[],hr=[],wob=[9,9])=>{const z0=env.labels.map(l=>fitSize(ctx,l,400,150)),mn=Math.min(...z0);const f=(l,x,hs,rot,g,w)=>label(ctx,l,x,372,Math.min(fitSize(ctx,l,400,150),mn*1.25),{s:1+.08*kick(t,0,.3)+hs.reduce((a,h)=>a+.13*kick(t,h,.45),0),rot:rot+(w?noise(t*18)*.035:0),fill:lin(ctx,0,-120,0,0,'#fff',g)});f(env.labels[0],278,hl,-.035,'#ffd0d0',t>wob[0]&&t<wob[1]);f(env.labels[1],806,hr,.03,'#fff0a0')};
export const flash=(ctx,k,c='255,255,255')=>{if(k>0){ctx.fillStyle=`rgba(${c},${Math.min(1,k)})`;ctx.fillRect(0,0,W,H)}};
export const phone=(t,o={})=>c=>at(c,8,-18,-.1,1.12,c=>{ink(c,p=>rr(p,-27,-50,54,96,12),{fill:'#262a3a',lw:7,sh:0});c.save();c.beginPath();c.roundRect(-19,-41,38,76,5);c.clip();c.fillStyle=o.dead?'#15131f':o.low?'#3a0c18':'#8df0ff';c.fillRect(-30,-60,60,120);
 if(o.low){if(Math.sin(t*20)>-.3){c.fillStyle='#ff3b4e';c.fillRect(-12,-12,6,18);line(c,p=>rr(p,-14,-14,26,22,3),'#ff3b4e',4)}}else if(!o.dead){const q=(t*150)%46;for(let i=-1;i<3;i++){c.fillStyle=['#ff5a7a','#ffd23e','#7b52d6'][((i+Math.floor(t*150/46)*2)%3+3)%3];c.fillRect(-15,-36+i*46-q+20,30,36)}}c.restore()});
/** little round bird. o:{flap,open,col,look,eye:'joy'|'effort'|'' ,fat} */
export const birdie=(ctx,x,y,s,t,o={})=>at(ctx,x,y,o.r||0,[s*(o.d||1),s],c=>{const col=o.col||'#ffd23e',f=o.flap?Math.sin(t*(o.v||26)+(o.ph||0)):-.5,ft=o.fat||1;
 line(c,p=>{p.moveTo(-10,32);p.lineTo(-12,50);p.moveTo(12,32);p.lineTo(12,50)},INK,9);
 ink(c,p=>poly(p,[[-34,6],[-70,-8],[-64,8],[-74,20],[-34,22]]),{fill:mix(col,'#7a2a00',.25),lw:6,sh:0});
 ink(c,p=>ell(p,0,0,42*ft,40),{fill:col,lw:7.5,sh:[-8,-9],inside:c=>{c.fillStyle='#fff6df';c.beginPath();c.ellipse(12,22,28*ft,24,0,0,TAU);c.fill()}});
 line(c,p=>{p.moveTo(-4,-38);p.quadraticCurveTo(-14,-58,-26,-56);p.moveTo(4,-40);p.quadraticCurveTo(6,-60,-6,-68)},INK,7);
 if(o.eye==='joy')line(c,p=>{p.moveTo(-4,-6);p.quadraticCurveTo(4,-20,12,-6);p.moveTo(20,-6);p.quadraticCurveTo(27,-20,34,-6)},INK,6);else if(o.eye==='effort')line(c,p=>{p.moveTo(-4,-16);p.lineTo(10,-8);p.lineTo(-4,-2);p.moveTo(34,-16);p.lineTo(22,-8);p.lineTo(34,-2)},INK,6);
 else for(const ex of[4,27]){ink(c,p=>ell(p,ex,-10,11,13),{fill:'#fff',lw:5,sh:0});c.fillStyle=INK;c.beginPath();c.arc(ex+2+(o.look||0)*4,-8,5.5,0,TAU);c.fill()}
 const op=o.open||0;if(op)ink(c,p=>poly(p,[[8,8],[42,10],[14,14+op*24]]),{fill:'#ff8a1f',lw:5,sh:0});ink(c,p=>{p.moveTo(8,10);p.quadraticCurveTo(24,-6,48,8-op*10);p.lineTo(12,16);p.closePath()},{fill:'#ffa53a',lw:5,sh:0});
 at(c,-14,4,f*1.05,1,c=>ink(c,p=>{p.moveTo(8,-10);p.quadraticCurveTo(-34,-34,-62,-18);p.lineTo(-48,-6);p.lineTo(-54,6);p.quadraticCurveTo(-20,24,8,12);p.closePath()},{fill:mix(col,'#7a2a00',.18),lw:6,sh:[0,-7]}));
 if(o.sweat)for(let i=0;i<2;i++){const k=(t*2+i*.5)%1;at(c,50+k*30,-30-k*16,.7,1-k,c=>ink(c,p=>ell(p,0,0,7,11),{fill:'#7fdcff',lw:4,sh:0}))}});
