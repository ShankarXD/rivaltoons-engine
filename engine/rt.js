// Runtime helpers: maths, easing, ink drawing. Works in browser and node (render.mjs sets globalThis.Path2D/DOMMatrix).
export const W=1080,H=1920,TAU=Math.PI*2,INK='#1c1320';
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,k)=>a+(b-a)*k, inv=(t,a,b)=>clamp((t-a)/(b-a));
export const E={lin:x=>x,in:x=>x*x*x,out:x=>1-(1-x)**3,io:x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,
 back:x=>1+2.4*(x-1)**3+1.4*(x-1)**2,elastic:x=>x<=0?0:x>=1?1:2**(-9*x)*Math.sin((x*9-.75)*TAU/3)+1,
 bounce:x=>{const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375}};
/** eased 0..1 between a and b */ export const tw=(t,a,b,e='io')=>E[e](inv(t,a,b));
/** pop-in: 0 before a, elastic overshoot to 1 over d */ export const pop=(t,a,d=.45)=>t<a?0:E.back(inv(t,a,a+d*.6));
/** 1 at time a, decays to 0 over d */ export const kick=(t,a,d=.3)=>t<a||t>a+d?0:(1-(t-a)/d)**2;
export function rng(seed){let s=(seed>>>0)||1;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const hash=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
export const noise=(t,s=0)=>{const i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return lerp(hash(i+s*57),hash(i+1+s*57),u)*2-1};
export function mix(c1,c2,k){const p=c=>{c=c.slice(1);if(c.length==3)c=[...c].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.slice(i,i+2),16))};const a=p(c1),b=p(c2);return'#'+a.map((v,i)=>Math.round(lerp(v,b[i],clamp(k))).toString(16).padStart(2,'0')).join('')}
export const darker=(c,k=.25)=>mix(c,'#1a0f35',k), lighter=(c,k=.3)=>mix(c,'#ffffff',k);
/** interpolate values/arrays/objects; strings switch halfway */
export function lerpAny(a,b,k){if(a===undefined)return b;if(b===undefined)return a;if(typeof b==='number')return lerp(a,b,k);if(Array.isArray(b))return b.map((v,i)=>lerpAny(a[i],v,k));if(b&&typeof b==='object'){const o={...a};for(const q in b)o[q]=lerpAny(a[q],b[q],k);return o}return k<.5?a:b}
/** keyframes [{t,v,d=.3,e='back'}]: holds each value, moves to it over d starting at t. */
export function keys(t,ks){let v=ks[0].v;for(let i=1;i<ks.length;i++){const k=ks[i];if(t<k.t)break;v=lerpAny(v,k.v,E[k.e||'back'](inv(t,k.t,k.t+(k.d??.3))))}return v}
export function blob(p,pts,closed=true,tn=1){const n=pts.length,g=i=>closed?pts[(i+n)%n]:pts[clamp(i,0,n-1)];p.moveTo(...g(0));for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);p.bezierCurveTo(b[0]+(c[0]-a[0])/6*tn,b[1]+(c[1]-a[1])/6*tn,c[0]-(d[0]-b[0])/6*tn,c[1]-(d[1]-b[1])/6*tn,c[0],c[1])}if(closed)p.closePath()}
export const poly=(p,pts)=>{pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath()};
export const ell=(p,x,y,rx,ry=rx,r=0)=>{p.moveTo(x+rx*Math.cos(r),y+rx*Math.sin(r));p.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),r,0,TAU);p.closePath()};
export const rr=(p,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath()};
export const P=f=>{const p=new Path2D();f(p);return p};
/** Core drawing: fill + cel shadow crescent + rim light + ink outline.
 * o:{fill, lw=8, ink=INK, sh=[dx,dy]|0 shadow offset, sa=.22 shadow alpha, hi=[dx,dy]|0 rim light, ha=.35, inside(ctx) drawn clipped} */
export function ink(ctx,f,o={}){const p=f instanceof Path2D?f:P(f);if(o.fill){ctx.fillStyle=o.fill;ctx.fill(p)}
 const sh=o.sh===undefined?[-12,-14]:o.sh;if(sh||o.hi||o.inside){ctx.save();ctx.clip(p);if(o.inside)o.inside(ctx);
 const cres=(d,c)=>{const q=new Path2D();q.rect(-4000,-4000,8000,8000);q.addPath(p,new DOMMatrix([1,0,0,1,d[0],d[1]]));ctx.fillStyle=c;ctx.fill(q,'evenodd')};
 if(sh)cres(sh,`rgba(30,10,60,${o.sa??.22})`);if(o.hi)cres(o.hi,`rgba(255,255,255,${o.ha??.35})`);ctx.restore()}
 if(o.lw!==0){ctx.strokeStyle=o.ink||INK;ctx.lineWidth=o.lw||8;ctx.lineJoin=ctx.lineCap='round';ctx.stroke(p)}return p}
export function line(ctx,f,c=INK,w=8){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin=ctx.lineCap='round';ctx.stroke(f instanceof Path2D?f:P(f))}
export function at(ctx,x,y,r,s,f){ctx.save();ctx.translate(x,y);if(r)ctx.rotate(r);if(Array.isArray(s))ctx.scale(s[0]||.001,s[1]||.001);else if(s!==1&&s!==undefined)ctx.scale(s||.001,s||.001);f(ctx);ctx.restore()}
export const lin=(ctx,x0,y0,x1,y1,...st)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>Array.isArray(c)?g.addColorStop(c[0],c[1]):g.addColorStop(i/(st.length-1),c));return g};
export const rad=(ctx,x,y,r0,r1,...st)=>{const g=ctx.createRadialGradient(x,y,r0,x,y,r1);st.forEach((c,i)=>Array.isArray(c)?g.addColorStop(c[0],c[1]):g.addColorStop(i/(st.length-1),c));return g};
/** Big reel label with thick ink edge */
export function label(ctx,txt,x,y,size,o={}){at(ctx,x,y,o.rot||0,o.s??1,c=>{c.font=`${size}px "${o.font||'Luckiest Guy'}"`;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';
 c.strokeStyle='rgba(20,8,40,.35)';c.lineWidth=size*.3;c.strokeText(txt,0,size*.09);c.strokeStyle=INK;c.lineWidth=size*.27;c.strokeText(txt,0,0);
 c.fillStyle=o.fill||'#fff';c.fillText(txt,0,0)})}
export const fitSize=(ctx,txt,max,size)=>{ctx.font=`${size}px "Luckiest Guy"`;const w=ctx.measureText(txt).width;return w>max?size*max/w:size};
export function shake(ctx,t,amp){if(amp>.2)ctx.translate(noise(t*22,1)*amp,noise(t*22,2)*amp)}
/** soft cast shadow on ground */ export function ground(ctx,x,y,rx,a=.28){ctx.fillStyle=`rgba(25,10,50,${a})`;ctx.beginPath();ctx.ellipse(x,y,rx,rx*.2,0,0,TAU);ctx.fill()}
export const cloud=(ctx,x,y,s,c1='#fff',c2='#cfe6ff')=>at(ctx,x,y,0,s,c=>{const p=P(q=>{ell(q,-90,10,60,46);ell(q,-30,-26,72,66);ell(q,50,-12,64,56);ell(q,110,16,48,36);rr(q,-140,8,300,46,23)});c.fillStyle=c2;c.fill(p);c.save();c.clip(p);c.translate(-6,-14);c.fillStyle=c1;c.fill(p);c.restore()});
