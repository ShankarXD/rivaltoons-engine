// Live browser preview of any story
import{byId,makeEnv}from'./stories/index.js';
let fonts;const loadFonts=()=>fonts||=Promise.all([['Luckiest Guy','LuckiestGuy-Regular'],['Bangers','Bangers-Regular'],['Lilita One','LilitaOne-Regular']].map(([n,f])=>new FontFace(n,`url(${new URL(`./fonts/${f}.ttf`,import.meta.url)})`).load().then(x=>document.fonts.add(x)).catch(()=>{})));
export function createPlayer(canvas,{storyId,cast={},labels,seed=1,width=540}={}){const st=byId(storyId);if(!st)throw new Error('unknown story '+storyId);const env=makeEnv(st,{seed,left:cast.left,right:cast.right,labels});
 const ctx=canvas.getContext('2d');canvas.width=width;canvas.height=Math.round(width*16/9);let t=0,on=false,last=0,raf=0;const k=width/1080;
 const draw=()=>{ctx.save();ctx.setTransform(k,0,0,k,0,0);st.draw(ctx,t,env);ctx.restore()};
 const loop=n=>{if(!on)return;t=(t+Math.min(.1,(n-last)/1000))%st.dur;last=n;draw();raf=requestAnimationFrame(loop)};
 loadFonts().then(()=>{if(!on)draw()});
 return{duration:st.dur,get time(){return t},play(){if(!on){on=true;last=performance.now();raf=requestAnimationFrame(loop)}},pause(){on=false;cancelAnimationFrame(raf)},seek(x){t=((x%st.dur)+st.dur)%st.dur;draw()},destroy(){on=false;cancelAnimationFrame(raf)}}}
