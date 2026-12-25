// Story -> x.mp4 (full mix), x_sfx.mp4 (SFX only, for a licensed song), x.jpg (cover)
import{createCanvas}from'./node.mjs';import{spawn,execFileSync}from'child_process';import fs from'fs';import path from'path';import os from'os';
import{byId,makeEnv}from'./stories/index.js';import{renderAudio,writeWav}from'./audio.mjs';import{label,fitSize}from'./rt.js';
const a={};process.argv.slice(2).forEach((v,i,z)=>{if(v.startsWith('--'))a[v.slice(2)]=z[i+1]});
const st=byId(a.story);if(!st){console.error('unknown story '+a.story);process.exit(2)}
const env=makeEnv(st,{seed:+(a.seed||1),left:a.left,right:a.right,labels:a.labels?.split('|')});const out=a.out||'out/'+st.id;fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});
const cv=createCanvas(1080,1920),c=cv.getContext('2d');const draw=t=>{c.save();c.clearRect(0,0,1080,1920);st.draw(c,t,env);c.restore()};
const FPS=30,N=Math.round(st.dur*FPS),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'reel-'));
const ff=spawn('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','18','-maxrate','9M','-bufsize','18M','-profile:v','high','-g','60','-bf','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',tmp+'/v.mp4'],{stdio:['pipe','inherit','inherit']});
const done=new Promise((r,j)=>ff.on('close',x=>x?j(new Error('ffmpeg '+x)):r()));
for(let i=0;i<N;i++){draw(i/FPS);if(!ff.stdin.write(Buffer.from(cv.data())))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await done;
const styles=['phonk','drift','epic','trap','chase'];const au=renderAudio({dur:st.dur,seed:env.seed,style:a.style||styles[env.seed%5],sfx:st.sfx||[],drops:st.drops||[0]});
for(const k of['full','sfx']){writeWav(`${tmp}/${k}.wav`,au[k]);const o=out+(k=='sfx'?'_sfx':'')+'.mp4';execFileSync('ffmpeg',['-y','-v','error','-i',tmp+'/v.mp4','-i',`${tmp}/${k}.wav`,'-af','volume=-1dB,alimiter=limit=0.84:level=disabled','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-t',st.dur,'-movflags','+faststart',o])}
// cover: dramatic frame + short punchy words
draw(st.coverT??st.dur*.7);const ct=(a.cover||st.coverText||'').toUpperCase();if(ct){const s=fitSize(c,ct,900,190);label(c,ct,540,1560,s,{rot:-.04,fill:'#ffe23a'})}
fs.writeFileSync(out+'.jpg',cv.toBuffer('image/jpeg',92));fs.rmSync(tmp,{recursive:true});console.log(JSON.stringify({ok:true,out,frames:N,dur:st.dur}));
