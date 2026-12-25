// Shared helpers for composed stories
import {W,H,TAU,INK,E,clamp,lerp,inv,tw,kick,noise,hash,mix,blob,poly,ell,rr,P,ink,line,at,lin,rad} from '../rt.js';
export * from '../rt.js';
export const GY=1370, HY=1060; // feet line, horizon
export const wood='#c98645',wood2='#e6ae69',steel='#93a1b5',steel2='#c9d4e2';
export const hstr=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
/** grow: scale-pop part at x,y with progress k */
export const grow=(c,x,y,k,f,r=0)=>{if(k<=0)return;const s=k>=1?1:E.back(k);at(c,x,y-(1-k)*60,(1-k)*r,[lerp(.4,1,s),s],f)};
export const box=(c,x,y,w,h,r,o)=>ink(c,p=>rr(p,x,y,w,h,r),o);
export const circ=(c,x,y,r,o)=>ink(c,p=>ell(p,x,y,r,r),o);
export const fillc=(c,x,y,rx,ry,col,rot=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,TAU);c.fill()};
export const star=(p,x,y,r,r2,n=5,o=-Math.PI/2)=>{for(let i=0;i<n*2;i++){const a=o+i*Math.PI/n,q=i%2?r2:r;i?p.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):p.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}p.closePath()};
/** impact star burst with outline */
export const burst=(c,x,y,k,r=130,col='#ffd23e')=>{if(k<=0||k>=1)return;const s=E.out(Math.min(1,k*2.4));at(c,x,y,.3,s,c=>{c.globalAlpha=k<.6?1:1-(k-.6)/.4;ink(c,p=>star(p,0,0,r,r*.55,9),{fill:col,lw:10,sh:0});ink(c,p=>star(p,0,0,r*.62,r*.34,9,0),{fill:'#fff',lw:0,sh:0});c.globalAlpha=1})};
export const rays=(c,x,y,k,r=60,col='#fff6a8')=>{if(k<=0||k>=1)return;at(c,x,y,0,1+k*1.1,c=>{c.globalAlpha=1-k;line(c,p=>{for(let i=0;i<8;i++){const a=i*TAU/8+.2;p.moveTo(Math.cos(a)*r*.6,Math.sin(a)*r*.6);p.lineTo(Math.cos(a)*r,Math.sin(a)*r)}},col,11);c.globalAlpha=1})};
/** puffs of dust: n balls thrown outward from x,y; k 0..1 */
export const puff=(c,x,y,k,o={})=>{if(k<=0||k>=1)return;const n=o.n||9,R=o.r||150,col=o.c||'#f3e2c0',sd=o.seed||1,e=E.out(k);for(let pass=0;pass<2;pass++){if(pass&&k<.75){const q=R*(.35+.45*e)*(1-k*.6);c.fillStyle=col;c.beginPath();c.ellipse(x,y-(o.up?q*.3:0),q,q*(o.flat??.7),0,0,TAU);c.fill()}for(let i=0;i<n;i++){const a=o.up?-Math.PI*(.04+.92*(i+.5)/n):i*TAU/n,v=R*(.6+.6*hash(i*7+sd)),r=(o.s||46)*(.6+.7*hash(i*3+sd))*(1-k)**.6;c.fillStyle=pass?col:INK;c.beginPath();c.arc(x+Math.cos(a)*v*e,y+Math.sin(a)*v*e*(o.flat??.7),Math.max(.1,r+(pass?0:7*Math.min(1,(1-k)*2.2))),0,TAU);c.fill()}}};
/** ballistic chunks; f(c,i) draws a piece */
export const chunks=(c,x,y,q,o,f)=>{const d=o.d||1.1;if(q<=0||q>=d)return;const n=o.n||10;for(let i=0;i<n;i++){const a=-Math.PI*(.08+.84*hash(i*5+(o.seed||0))),v=(o.v||700)*(.5+.7*hash(i*3+1+(o.seed||0)));at(c,x+Math.cos(a)*v*q,y+Math.sin(a)*v*1.25*q+(o.g||1500)*q*q,q*(hash(i)*16-8),(.6+.7*hash(i*9))*(q>d-.25?(d-q)/.25:1),k=>f(k,i))}};
export const sparkle=(c,x,y,s,col='#fff3a0')=>s>.02&&at(c,x,y,0,s,c=>ink(c,p=>poly(p,[[0,-34],[8,-8],[34,0],[8,8],[0,34],[-8,8],[-34,0],[-8,-8]]),{fill:col,lw:5,sh:0}));
export const flame=(c,x,y,h,w,t,o=0)=>at(c,x,y,0,1,c=>{const f=(s,col,lw)=>{const j=noise(t*13,o+s)*w*.25;ink(c,p=>{p.moveTo(-w*s,0);p.bezierCurveTo(-w*1.1*s,-h*.45*s,-w*.2*s+j,-h*.5*s,j*1.6,-h*s);p.bezierCurveTo(w*.25*s+j,-h*.6*s,w*1.15*s,-h*.42*s,w*s,0);p.quadraticCurveTo(0,w*.7*s,-w*s,0);p.closePath()},{fill:col,lw,sh:0})};f(1,'#ff5a1f',7);f(.68,'#ff9d1f',0);f(.38,'#ffe45c',0)});
export const eyes=(c,x,y,r,gap,ang,lx=0,ly=0,iris='#c22')=>{for(const s of[-1,1])ink(c,p=>ell(p,x+s*gap,y,r,r*1.1),{fill:'#fff',lw:Math.max(5,r*.22),sh:0,inside:c=>{fillc(c,x+s*gap+lx*r*.4,y+ly*r*.4,r*.44,r*.44,iris);fillc(c,x+s*gap+lx*r*.4,y+ly*r*.4,r*.26,r*.26,INK);if(ang)at(c,x+s*gap,y-r*.42,s*-ang,1,c=>{c.fillStyle=INK;c.fillRect(-r*2,-r*2,r*4,r*2)})}})};
/** chick helper */
export const chick=(c,x,y,t,s=1,col='#ffd84a',up=0,flip=1)=>at(c,x,y-Math.abs(Math.sin(t*8))*14*s,0,[s*flip,s],c=>{line(c,p=>{p.moveTo(-10,-8);p.lineTo(-10,8);p.lineTo(0,8);p.moveTo(12,-8);p.lineTo(12,8);p.lineTo(22,8)},'#e0761a',7);ink(c,p=>blob(p,[[0,-92],[34,-74],[42,-34],[22,-4],[-22,-4],[-44,-34],[-34,-74]]),{fill:col,lw:7,sh:[-7,-8]});at(c,-26,-36,up?-1.2+Math.sin(t*18)*.4:.2,1,c=>ink(c,p=>ell(p,-12,4,18,11),{fill:col,lw:6,sh:0}));fillc(c,2,-62,6,7,INK);fillc(c,26,-62,6,7,INK);ink(c,p=>poly(p,[[8,-54],[34,-50],[10,-40]]),{fill:'#ff8a1f',lw:5,sh:0})});
export const wood1=(c,x,y,w,h,o={})=>box(c,x,y,w,h,o.r??6,{fill:o.c||wood,lw:o.lw||8,sh:[-6,-7],inside:c=>line(c,p=>{p.moveTo(x+w*.12,y+h*.4);p.lineTo(x+w*.6,y+h*.4);p.moveTo(x+w*.45,y+h*.7);p.lineTo(x+w*.88,y+h*.7)},'rgba(100,50,15,.4)',4)});
export const stripes=(c,x,y,w,h,n,c1)=>{c.fillStyle=c1;for(let i=0;i<n;i+=2)c.fillRect(x+w*i/n,y,w/n,h)};
