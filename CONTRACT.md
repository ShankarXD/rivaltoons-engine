# RivalToons — shared contract (all agents obey; only edit files you own)
Automated cartoon Reels: one screen, two rival animals, two choices, one wins, one regrets. ~10-14s seamless loop, 1080x1920 30fps, no borders/frames, no narration. Runs fully on GitHub Actions (public repo) + GitHub Pages dashboard. Zero cost. Node 22 ESM, only dep `@napi-rs/canvas`, ffmpeg on runner. No other npm deps unless vital.

## Layout
engine/ (isomorphic drawing code, browser + node) · engine/audio.mjs (node synth) · engine/render.mjs (story -> mp4+cover) · engine/player.js (browser: `createPlayer(canvas,{storyId,cast,labels,seed}) -> {play(),pause(),seek(t),duration,destroy()}`) · engine/stories/index.js exports `STORIES` (array of story objects: id,theme,dur,labels:[L,R],cast:{left:[species...],right:[species...]},hooks:[],captions:[],tags:[],musicMood,sfx:[{t,type,gain?,pan?}],coverT,coverText)
pipeline/*.mjs · dashboard/ (static, no build step) · data/*.json (state, committed by workflows) · .github/workflows/

## render CLI
`node engine/render.mjs --story ID [--seed N --left sp --right sp --labels "A|B" --style phonk --out out/x]` writes x.mp4 (full mix), x_sfx.mp4 (same video stream, SFX only, for licensed song on IG), x.jpg (cover 1080x1920 JPEG).

## audio API (engine/audio.mjs)
`renderAudio({dur, seed, style, sfx:[{t,type,gain,pan}], drops:[t...]}) -> {full:Float32 stereo, sfx:Float32 stereo, sampleRate:44100}`, `writeWav(path, buf)`; `STYLES`, `SFX_TYPES` exported.

## data/pages.json
[{id:"main-ig",name,type:"instagram"|"facebook",mode:"engine"|"monitor",metaId,tokenSecret:"TOKEN_MAIN",enabled,reelsPerDay:8,timezone:"Asia/Kathmandu",slots:["06:30",...],themes:[]|null,accent:"#hex"}]
mode engine = this system makes+posts reels there. monitor = only track another FB page/IG account (its scheduled posts, recent posts, insights).
Tokens live ONLY in GitHub Actions secrets named tokenSecret; workflows pass named secrets TOKEN_PAGE_1..12 and GEMINI_API_KEY only.
## data/settings.json
{paused:false, planDaysAhead:2, musicMoods:[...], songMode:"auto"|"synth", aiKeySecret:"GEMINI_API_KEY", exploreRate:0.25, minHoursBeforeScoring:20}
## data/queue.json
[{id,pageId,storyId,theme,seed,cast:{left,right},labels:[L,R],hook,caption,hashtags:[],coverText,style,musicMood,song:{id,title,artist}|null,scheduledAt:ISO,status:"planned"|"rendering"|"published"|"failed"|"skipped",attempts,error,permalink,mediaId,coverUrl,publishedAt,why:"short plain reason the engine chose this"}]
## data/history.json  published items + metrics:{views,reach,likes,comments,shares,saves,avgWatch,score,at}
## data/learn.json  {arms:{"theme:x":{a,b,n,mean},"style:..","cast:..","hook:..","slot:..","song:.."}, notes:[{at,text}]}  (plain-language notes of what it changed and why)
## data/monitor.json {pageId:{followers,scheduled:[{id,message,at,thumb}],recent:[{id,message,at,permalink,views,likes,comments,shares,thumb}],syncedAt,error}}
