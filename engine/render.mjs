// Story -> x.mp4 (full mix), x_sfx.mp4 (SFX only, for a licensed song), x.jpg (cover)
import{createCanvas}from'./node.mjs';import{spawn,execFileSync}from'child_process';import fs from'fs';import path from'path';import os from'os';
import{byId,makeEnv}from'./stories/index.js';import{renderAudio,writeWav}from'./audio.mjs';import{label,fitSize}from'./rt.js';
const a={};process.argv.slice(2).forEach((v,i,z)=>{if(v.startsWith('--'))a[v.slice(2)]=z[i+1]});
const st=byId(a.story);if(!st){console.error('unknown story '+a.story);process.exit(2)}
const env=makeEnv(st,{seed:+(a.seed||1),left:a.left,right:a.right,labels:a.labels?.split('|')});const out=a.out||'out/'+st.id;fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});
const cv=createCanvas(1080,1920),c=cv.getContext('2d');const draw=t=>{c.save();c.clearRect(0,0,1080,1920);st.draw(c,t,env);c.restore()};
const FPS=+(a.fps||60),N=Math.round(st.dur*FPS),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'reel-'));
const ff=spawn('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','17','-maxrate','18M','-bufsize','36M','-profile:v','high','-g',String(FPS),'-flags','+cgop','-bf','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',tmp+'/v.mp4'],{stdio:['pipe','inherit','inherit']});
const done=new Promise((r,j)=>ff.on('close',x=>x?j(new Error('ffmpeg '+x)):r()));
for(let i=0;i<N;i++){draw(i/FPS);if(!ff.stdin.write(Buffer.from(cv.data())))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await done;
const styles=['phonk','drift','epic','trap','chase'];const au=renderAudio({dur:st.dur,seed:env.seed,style:a.style||styles[env.seed%5],sfx:st.sfx||[],drops:st.drops||[0]});
// real music and recorded effects from the sound kit (engine/kit.py); without it the synthesised sound above is used
let studio=false;try{const G={phonk:['phonk'],drift:['phonk'],rage:['phonk'],gym:['phonk'],workout:['phonk'],epic:['duel'],battle:['duel'],fight:['duel'],trap:['duel'],chase:['tense','duel'],funny:['fun','play']}[a.style||styles[env.seed%5]]||['phonk','duel'],dr=(st.drops||[]).filter(t=>t>1),L=st.sfx||[];
 const REAL='whoosh impact boom thunder pop boing chop splash rain cash coins sparkle laugh slip ding buzzer typing notification clock_tick heartbeat riser crowd_cheer step explosion punch camera fail_trombone magic'.split(' ');
 writeWav(`${tmp}/rest.wav`,renderAudio({dur:st.dur,seed:env.seed,style:'phonk',sfx:L.filter(e=>!REAL.includes(e.type)),drops:[0]}).sfx);
 fs.writeFileSync(`${tmp}/mix.json`,JSON.stringify({dur:st.dur,seed:env.seed,groups:G,peak:dr.at(-1)??st.dur*.68,drops:dr,sfx:L.filter(e=>REAL.includes(e.type)),rest:L.some(e=>!REAL.includes(e.type))?`${tmp}/rest.wav`:null,full:`${tmp}/full.wav`,fx:`${tmp}/sfx.wav`,target:-13}));
 execFileSync('python3',[new URL('./kit.py',import.meta.url).pathname,'bake',`${tmp}/mix.json`],{stdio:'inherit',timeout:240000});studio=true}catch(e){console.log('sound kit not used:',String(e.message||e).slice(0,160))}
for(const k of['full','sfx']){if(!studio)writeWav(`${tmp}/${k}.wav`,au[k]);const o=out+(k=='sfx'?'_sfx':'')+'.mp4';execFileSync('ffmpeg',['-y','-v','error','-i',tmp+'/v.mp4','-i',`${tmp}/${k}.wav`,'-af','volume=-1dB,alimiter=limit=0.84:level=disabled','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-t',st.dur,'-movflags','+faststart',o])}
// cover: dramatic frame + short punchy words
env.plain=true;draw(st.coverT??st.dur*.7);const ct=(a.cover||st.coverText||'').toUpperCase();if(ct){const s=fitSize(c,ct,900,190);label(c,ct,540,1560,s,{rot:-.04,fill:'#ffe23a'})}
fs.writeFileSync(out+'.jpg',cv.toBuffer('image/jpeg',92));fs.rmSync(tmp,{recursive:true});
// every label inside the films goes: program names, encoder settings, dates
try{execFileSync('python3',[new URL('./bare.py',import.meta.url).pathname,out+'.mp4',out+'_sfx.mp4'],{stdio:['ignore',2,2],timeout:600000})}catch(e){console.error('metadata step skipped:',String(e.message||e).slice(0,160))}
// Refuse to hand over anything that is not the full 1080x1920 at the wanted frame rate.
for(const f of[out+'.mp4',out+'_sfx.mp4']){const q=execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,avg_frame_rate,nb_frames','-of','csv=p=0',f]).toString().trim().split(','),fr=q[2].split('/').reduce((x,y)=>x/y);if(+q[0]!==1080||+q[1]!==1920||Math.abs(fr-FPS)>.1||+q[3]!==N){console.error('quality check failed: '+q.join(' '));process.exit(3)}}
console.log(JSON.stringify({ok:true,out,frames:N,fps:FPS,dur:st.dur,mb:+(fs.statSync(out+'.mp4').size/1e6).toFixed(1)}));
