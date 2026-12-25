// node engine/sheet.mjs STORY t1,t2,... out.jpg [cols] [scale] — contact sheet for checking frames
import{createCanvas}from'./node.mjs';import fs from'fs';
const[,,id,ts,out,cols='5',sc='.36']=process.argv;const{byId,makeEnv,STORIES}=await import('./stories/index.js');let st=byId(id);if(!st)st=(await import(process.cwd()+'/'+id)).default;
const T=ts.split(',').map(Number),s=+sc,n=+cols,w=Math.round(1080*s),h=Math.round(1920*s);const cv=createCanvas(w*n,h*Math.ceil(T.length/n)),x=cv.getContext('2d');const env=makeEnv(st,{seed:+(process.env.SEED||1),left:process.env.LEFT,right:process.env.RIGHT});
const f=createCanvas(1080,1920),c=f.getContext('2d');T.forEach((t,i)=>{c.save();st.draw(c,t,env);c.restore();x.drawImage(f,i%n*w,Math.floor(i/n)*h,w,h)});fs.writeFileSync(out,cv.toBuffer('image/jpeg',86));
