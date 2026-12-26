// Makes the story easy to follow: a hook on screen, one simple line per step, a picture of the plan, "how ready" bars, a countdown, and a clear lesson.
import {INK,TAU,clamp,lerp,inv,tw,pop,kick,hash,ink,at,lin,rr,poly,line,rng} from '../rt.js';
import {circ,hstr} from './kit.js';
const sp=s=>s.split('|'),cap=s=>s[0].toUpperCase()+s.slice(1);
// name, "is coming" word, plural-free pronoun "it"
const DANGER={meteor:'meteor',snowball:'giant snowball',boulder:'giant rock',clock:'giant clock',donut:'giant donut',trash:'giant trash ball',sandstorm:'sandstorm',lava:'lava',goo:'goo wave',milk:'milk wave',tsunami:'giant wave',slime:'slime monster',chicken:'giant chicken',robot:'giant robot',ufo:'UFO',tornado:'tornado',piano:'piano',safe:'giant safe'};
const SHORT={snowball:'snowball',boulder:'rock',clock:'clock',donut:'donut',trash:'trash ball',tsunami:'wave',slime:'monster',chicken:'chicken',robot:'robot',safe:'safe'};
// n: thing, do/redo: verbs, why: what it is for, win: what happens when it works
export const PLAN={
 dome:{n:'glass dome',v:'builds',why:'to stay safe inside',win:'The dome is strong. {W} is safe!'},
 bunker:{n:'brick house',v:'builds',why:'to stay safe inside',win:'The bricks are strong. {W} is safe!'},
 rocket:{n:'rocket',v:'builds',why:'to fly away in time',win:'The rocket flies. {W} is safe!'},
 drill:{n:'drill',v:'builds',why:'to hide deep underground',win:'{W} went underground. He is safe!'},
 umbrella:{n:'giant umbrella',v:'builds',why:'to block it',win:'The umbrella blocks it. {W} is safe!'},
 catapult:{n:'catapult',v:'builds',why:'to shoot it back',win:'The catapult stops it. {W} is safe!'},
 kite:{n:'giant kite',v:'makes',why:'to fly above it',win:'The kite lifts him up. {W} is safe!'},
 robotsuit:{n:'robot suit',v:'builds',why:'to be strong enough',win:'The robot suit is strong. {W} is safe!'},
 beanstalk:{n:'magic plant',v:'grows',why:'to climb above it',win:'The plant lifts him up. {W} is safe!'},
 bakery:{n:'big cake',v:'bakes',why:'to make it a friend',win:'It loves the cake. {W} is safe!'},
 trampoline:{n:'trampoline',v:'builds',why:'to bounce it away',win:'The trampoline works. {W} is safe!'},
 fan:{n:'giant fan',v:'builds',why:'to blow it away',win:'The fan blows it away. {W} is safe!'},
 pillowfort:{n:'pillow house',v:'builds',why:'to stay safe inside',win:'The pillows protect him. {W} is safe!'},
 tower:{n:'tall tower',v:'builds',why:'to get above it',win:'He is high up. {W} is safe!'},
 bridge:{n:'bridge',v:'builds',why:'to get above it',win:'He is on the bridge. {W} is safe!'}};
// is: what he does all day, again: what he goes back to, say: his excuse, les: the lesson, end: a line people recognise a friend in
export const HABIT={
 hammock:{is:'just sleeps',again:'sleeping',say:'5 more minutes...',les:'REST AFTER THE WORK, NOT BEFORE|GET UP BEFORE IT IS TOO LATE|EASY NOW IS HARD LATER',end:'Everyone knows someone who sleeps like this {l}.'},
 phone:{is:'only looks at his phone',again:'on his phone',say:'One more video!',les:'PUT THE PHONE DOWN AND START|YOUR PHONE WILL NOT SAVE YOU|LOOK UP BEFORE IT IS TOO LATE',end:'We all have a friend who is always on the phone.'},
 snacks:{is:'only eats snacks',again:'eating',say:'One more bite!',les:'GOALS FIRST, SNACKS LATER|ONE MORE BITE CAN COST A LOT|CONTROL THE CRAVING',end:'Every group has one friend who is always eating.'},
 selfie:{is:'only takes selfies',again:'taking selfies',say:'Do I look good?',les:'LOOKING READY IS NOT BEING READY|DO THE WORK, THEN POST IT|LIKES WILL NOT SAVE YOU',end:'Everyone has a friend who takes 100 selfies.'},
 megaphone:{is:'only shouts and complains',again:'complaining',say:'This is not fair!',les:'COMPLAIN LESS, DO MORE|SHOUTING FIXES NOTHING|LET YOUR WORK SPEAK',end:'We all know someone who only complains.'},
 gold:{is:'only counts his gold',again:'counting gold',say:'More gold! More!',les:'MONEY CAN NOT SAVE YOU FROM EVERYTHING|BEING SAFE IS WORTH MORE THAN GOLD|DO NOT LET MONEY MAKE YOU BLIND',end:'Everyone knows someone who only thinks about money.'},
 game:{is:'only plays games',again:'playing',say:'One more level!',les:'REAL LIFE HAS NO RESTART|WORK FIRST, PLAY LATER|LEVEL UP IN REAL LIFE',end:'We all have a friend who says "one more game".'},
 blame:{is:'only blames others',again:'blaming others',say:'Not my fault!',les:'STOP BLAMING, START FIXING|EXCUSES DO NOT PROTECT YOU|FIX IT FIRST, TALK LATER',end:'Everyone knows someone who is never wrong.'},
 cardboard:{is:'uses a cheap paper box',again:'using a paper box',say:'Good enough!',les:'DO IT RIGHT OR DO IT TWICE|A SHORTCUT CAN COST EVERYTHING|CHEAP AND FAST BREAKS FAST',end:'We all know someone who loves shortcuts.'},
 binoculars:{is:'only watches others',again:'watching others',say:'Why is he so lucky?',les:'STOP WATCHING, START DOING|DO NOT COMPARE. BUILD.|LOOK AT YOUR OWN WORK',end:'Everyone knows someone who compares all the time.'},
 coffee:{is:'only drinks coffee',again:'drinking coffee',say:'One more cup!',les:'BUSY IS NOT THE SAME AS READY|COFFEE IS NOT A PLAN|SLEEP WELL, THEN WORK WELL',end:'We all have a friend who lives on coffee.'},
 juggle:{is:'does five things at once',again:'doing five things',say:'I can do it all!',les:'DO ONE THING UNTIL IT IS DONE|FINISH ONE THING FIRST|FOCUS ON ONE THING',end:'Everyone knows someone who never finishes anything.'},
 smash:{is:'gets angry and breaks things',again:'angry',say:'I am so angry!',les:'ANGER DOES NOT FIX ANYTHING|STAY CALM, THEN ACT|CALM PEOPLE SOLVE PROBLEMS',end:'We all know someone who gets angry this fast.'},
 shopping:{is:'only goes shopping',again:'shopping',say:'It was on sale!',les:'SAVE BEFORE YOU SPEND|BUY WHAT YOU NEED FIRST|FULL BAGS, EMPTY FUTURE',end:'Everyone has a friend who is broke after payday.'},
 hide:{is:'only hides',again:'hiding',say:'I can not look!',les:'HIDING DOES NOT STOP THE PROBLEM|BE SCARED, BUT START|FACE IT BEFORE IT GROWS',end:'We all know someone who hides from problems.'},
 party:{is:'only dances',again:'dancing',say:'Turn it up!',les:'PREPARE FIRST, PARTY LATER|WORK FIRST, FUN AFTER|LISTEN TO THE WARNING',end:'Everyone has a friend who is always at a party.'}};
const OUT={launched:'got kicked into the sky',flattened:'got squashed',buried:'got buried',frozen:'got frozen',carried:'got carried away',afloat:'had to swim',upside:'got flipped over',gooed:'got covered in goo',rolled:'got rolled away'};
const an=s=>/^(lava)$/.test(s)?s:'a '+s;
/** hook ideas: danger + who gets ready. {S} = real seconds until it lands */
const HOOK=[(d,s,L,W)=>`${an(d)} is coming!|Only one gets ready.`,(d,s,L,W)=>`${s} seconds until the ${d} hits!|Who will survive?`,(d,s,L,W)=>`${an(d)} is coming!|One works. One laughs.`,(d,s,L,W)=>`The ${d} is coming!|The ${L} does not care.`,(d,s,L,W)=>`This is only a small piece!|The big one lands in ${s} seconds.`];
export function tell({spec,T,twist,end,swap,LX,WX,D,wipe0,b1,b2,wk,own}){
 const r=rng(hstr('tell'+spec.id));r();r();const p=PLAN[spec.work],h=HABIT[spec.lazy],d=DANGER[spec.threat],ds=SHORT[spec.threat]||d,{tr1,Tc,look,brace,hit,calm,turn,done}=T,hk=HOOK[Math.floor(r()*(['roll','drop'].includes(spec.kind)?5:4))],les=sp(h.les)[Math.floor(r()*3)],secs=Math.round(hit),again=twist=='night'?'':'again',The=spec.threat=='lava'?'Lava':'The '+ds;
 const H1=2.35,L1=wipe0-3.25,nm=e=>{const l=(swap?e.cast.right:e.cast.left).species,w=(swap?e.cast.left:e.cast.right).species;return{l,w}};
 // [from, to, text, who] - who colours the box edge: w works, l lazy, d danger
 const S=[[H1+.05,4.55,`The {w} ${p.v} a ${p.n} ${p.why}.`,'w'],[4.6,tr1-.02,`The {l} ${h.is}.`,'l'],[tr1,tr1+2.05,`${The} is getting closer!`,'d'],[tr1+2.1,Tc-.05,`{l+}: "${h.say}"`,'l'],
  ...(twist=='night'?[[Tc,Tc+1.9,'It is night. The {l} sleeps.','l'],[Tc+1.95,Tc+4.6,`The {w} keeps working on his ${p.n}.`,'w'],[Tc+4.65,done,'He is tired, but he does not stop.','w']]
   :[[Tc,Tc+1.35,twist=='sabotage'?`The {l} breaks the ${p.n}!`:`Oh no! The ${p.n} breaks!`,twist=='sabotage'?'l':'d'],[Tc+1.4,Tc+3.15,'The {w} is sad. All his work is gone.','w'],[Tc+3.2,done,`But he does not give up. He starts again!`,'w']]),
  [done+.02,look-.05,look-done<1.35?'It is ready!':'It is ready! The {l} has nothing.','w'],[look,look+1.6,`${The} is here!`,'d'],[look+1.65,brace,'Too late for the {l} now!','l'],[brace+.05,hit-.05,'3... 2... 1...','d'],
  [hit+.45,hit+2.35,p.win.replace('{W}','The {w}'),'w'],[hit+2.4,calm-.02,`The {l} ${OUT[spec.losePay]}!`,'l'],
  ...(end=='redeem'?[[calm,turn-.05,'The {w} does not laugh. He helps.','w'],[turn,L1-.03,'Now the {l} works too!','l']]:[[calm,calm+1.75,'Will the {l} learn now?','l'],[calm+1.8,L1-.03,`No! He is ${h.again} again.`,'l']]),
  [L1,wipe0-.62,h.end,'e'],[wipe0-.57,D,`Oh no... here comes another one!`,'d']].filter(x=>x[1]-x[0]>.4);
 const COL={w:'#ffcf3a',l:'#ff6b6b',d:'#8d5bff',e:'#29b6a6'},font=(c,s,b)=>c.font=`${s}px "${b?'Luckiest Guy':'Lilita One'}"`;
 const wrap=(c,t,m)=>{const o=[];let l='';for(const w of t.split(' ')){const n=l?l+' '+w:w;if(l&&c.measureText(n).width>m){o.push(l);l=w}else l=n}o.push(l);return o};
 const lay=(c,t,m,rows,hi,lo,big)=>{let s=hi,L;for(;s>lo;s-=2){font(c,s,big);L=wrap(c,t,m);if(L.length<=rows)break}for(let k=m*.95;k>m*.5;k-=m*.05){const q=wrap(c,t,k);if(q.length!==L.length||q.some(x=>c.measureText(x).width>k))break;L=q}return{s,L}};
 const say=(ctx,t,env)=>{const x=S.find(q=>t>=q[0]&&t<q[1]);if(!x)return;const{l,w}=nm(env),txt=x[2].replace(/\{l\+\}/g,cap(l)).replace(/\{l\}/g,l).replace(/\{w\}/g,w),k=pop(t,x[0],.3)*(1-tw(t,x[1]-.09,x[1]));if(k<=0)return;
  at(ctx,500,1492,0,.86+.14*k,c=>{c.globalAlpha=clamp(k*1.5);const f=lay(c,txt,800,2,64,44),lh=f.s*1.1,h=f.L.length*lh+46,wd=Math.max(...f.L.map(q=>c.measureText(q).width))+76;
   ink(c,q=>rr(q,-wd/2,-h/2,wd,h,30),{fill:'#fffdf5',lw:10,sh:0});c.fillStyle=COL[x[3]];c.beginPath();c.roundRect(-wd/2+5,-h/2+5,wd-10,15,[25,25,0,0]);c.fill();
   c.textAlign='center';c.textBaseline='alphabetic';f.L.forEach((q,i)=>{let X=-c.measureText(q).width/2;const y=-(f.L.length-1)*lh/2+i*lh+f.s*.35+5;c.textAlign='left';for(const word of q.split(/( )/)){const z=word.toLowerCase().replace(/[^a-z]/g,'');c.fillStyle=z===w?'#c77700':z===l?'#d92626':INK;c.fillText(word,X,y);X+=c.measureText(word).width}});c.globalAlpha=1})};
 const big=(ctx,t,a,b,lines,cols,y0,rot=0)=>{const k=a<0?1:pop(t,a,.35),o=1-tw(t,b-.18,b,'in');if(k<=0||o<=0)return;at(ctx,540,y0,rot,(a<0?1+.05*kick(t,0,.3):k)*(1+.15*(1-o)),c=>{c.globalAlpha=o;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';let y=0;const F=lines.map(l=>lay(c,l.toUpperCase(),900,2,116,60,1)),s=Math.min(...F.map(f=>f.s));F.map((f,i)=>lay(c,lines[i].toUpperCase(),900,2,s,s-2,1)).forEach((f,i)=>f.L.forEach(q=>{font(c,s,1);y+=s*1.08;c.strokeStyle='rgba(20,8,40,.35)';c.lineWidth=s*.3;c.strokeText(q,0,y+s*.09);c.strokeStyle=INK;c.lineWidth=s*.27;c.strokeText(q,0,y);c.fillStyle=lin(c,0,y-s*.8,0,y,'#fff',cols[i]);c.fillText(q,0,y)}));c.globalAlpha=1})};
 const ready=t=>{const b=t<Tc||twist=='night'?b1:b2,n=b.filter(x=>x<90&&t>=x);if(!n.length)return 0;const i=n.length-1;return(i+tw(t,n[i],n[i]+.3))/5};
 const bar=(ctx,x,v,k,ok,sh)=>k>0&&at(ctx,x+sh,428,0,k,c=>{ink(c,p=>rr(p,-160,-25,320,50,25),{fill:'#3a3358',lw:9,sh:0});if(v>.02){c.save();c.beginPath();c.roundRect(-155,-20,310,40,20);c.clip();c.fillStyle=ok?'#43c95a':v<.35?'#ff8a3a':'#ffcf3a';c.fillRect(-155,-20,310*v,40);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-155,-20,310*v,12);c.restore()}font(c,36);c.textAlign='center';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=9;const s=ok?'READY!':`${Math.round(v*100)}% ready`;c.strokeText(s,0,13);c.fillStyle='#fff';c.fillText(s,0,13)});
 const hud=(ctx,t,env)=>{if(t>H1-.1&&t<L1){const k=pop(t,H1,.35)*(1-tw(t,L1-.2,L1)),v=ready(t),bx=x=>x<540?282:798;bar(ctx,bx(WX),v,k,v>.99,0);const lv=end=='redeem'&&t>turn+1?own.reduce((a,x)=>a+tw(t,x,x+.25)/3,0):0;bar(ctx,bx(LX),lv,k,lv>.99,t>look&&t<hit?Math.sin(t*50)*5:0)}
  if(t>H1-.1&&t<hit){const n=Math.max(1,Math.ceil(hit-t)),fr=(((hit-t)%1)+1)%1,hot=n<=5;at(ctx,540,206,hot?Math.sin(t*22)*.02:0,pop(t,H1,.35)*(1+(hot?.2:.05)*Math.max(0,1-(1-fr)*4)),c=>{font(c,50);const s=`${cap(ds)} in ${n}`,w=c.measureText(s).width+124;ink(c,p=>rr(p,-w/2,-39,w,78,39),{fill:hot?'#ff3b3b':'#2c2450',lw:9,sh:0});circ(c,-w/2+48,0,25,{fill:'#fff',lw:7,sh:0});line(c,p=>{p.moveTo(-w/2+48,0);p.lineTo(-w/2+48+Math.sin(TAU*(1-fr))*15,-Math.cos(TAU*(1-fr))*15)},INK,6);c.textAlign='left';c.fillStyle='#fff';c.fillText(s,-w/2+88,18)})}};
 /** thought bubble with a picture of the finished build */
 const plan=(ctx,t,K)=>{const a=H1+.15,k=pop(t,a,.4)*(1-tw(t,4.5,4.75));if(k<=0)return;const x=WX<540?250:830,s=WX<540?1:-1;[[70,846,13],[54,812,20]].forEach(([dx,y,R],i)=>pop(t,a-.1+i*.06,.2)>0&&circ(ctx,x-s*dx*.4,y,R*Math.min(1,k),{fill:'#fff',lw:8,sh:0}));at(ctx,x,690,Math.sin(t*3)*.02,k,c=>{ink(c,p=>rr(p,-165,-105,330,212,70),{fill:'#fff',lw:10,sh:0});c.save();c.beginPath();c.roundRect(-158,-98,316,198,64);c.clip();c.fillStyle='#dff3ff';c.fillRect(-170,-110,340,230);const z=PLANZ[spec.work]||.3;c.translate(PLANX[spec.work]||0,88);c.scale(z,z);const Q={...K,t:1,q:-9,b:['umbrella','beanstalk','kite'].includes(spec.work)?1:0,p:.1,hit:99};c.save();wk.back(c,[1,1,1,1,1],Q);c.restore();c.save();wk.front(c,[1,1,1,1,1],Q);c.restore();c.restore()})};
 const hookOf=env=>{const{l,w}=nm(env);return hk(d,secs,l,w).split('|').map(cap)};
 return{H1,L1,plan,hookOf,lines:S,over:(ctx,t,env)=>{big(ctx,t,-1,H1,hookOf(env),['#ffd23e','#ffffff'],262);hud(ctx,t,env);big(ctx,t,L1,wipe0-.6,[les],['#9dffb0'],262,-.015);say(ctx,t,env)}}}
const PLANZ={dome:.24,umbrella:.2,trampoline:.42,beanstalk:.42,kite:.24,tower:.26,fan:.28,bakery:.4,bridge:.36},PLANX={kite:0};
