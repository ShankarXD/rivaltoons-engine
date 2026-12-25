// Species = look of head + tail. face:{x,y,r eye centre/size, my mouth y, mw mouth width, muzzle:{w,h,y,c}, lid,brow,iris,dark}
import {INK,TAU,blob,ell,rr,P,ink,line,at,darker,lighter,noise} from './rt.js';
export const head=(w=140,h=128,ck=1)=>[[0,-h],[w*.7,-h*.82],[w*.99,-h*.2],[w*ck,h*.42],[w*.62,h*.92],[0,h*1.04],[-w*.62,h*.92],[-w*ck,h*.42],[-w*.99,-h*.2],[-w*.7,-h*.82]];
export const both=(c,f)=>{for(const s of[-1,1]){c.save();c.scale(s,1);f(c,s);c.restore()}};
export const ears={
 round:(x,y,r,c,c2)=>ctx=>both(ctx,k=>{ink(k,p=>ell(p,x,y,r,r),{fill:c,lw:9});ink(k,p=>ell(p,x-3,y+4,r*.55,r*.55),{fill:c2,lw:0,sh:0})}),
 pointy:(x,y,w,h,c,c2,tip)=>(ctx,t)=>both(ctx,(k,s)=>{const w0=noise(t*1.7,s)*3;ink(k,p=>{p.moveTo(x-w*.6,y+20);p.quadraticCurveTo(x-w*.15,y-h*.8,x+w*.35+w0,y-h);p.quadraticCurveTo(x+w*.7,y-h*.3,x+w*.55,y+46);p.closePath()},{fill:c,lw:9,inside:q=>{if(tip){q.fillStyle=tip;q.fillRect(x-w,y-h-20,w*3,h*.5)}}});ink(k,p=>{p.moveTo(x-w*.25,y+20);p.quadraticCurveTo(x,y-h*.45,x+w*.28+w0,y-h*.62);p.quadraticCurveTo(x+w*.45,y-h*.1,x+w*.36,y+30);p.closePath()},{fill:c2,lw:0,sh:0})})
};
export const noses={btn:(y,w,h,c='#2a1a22')=>ctx=>{ink(ctx,p=>blob(p,[[0,y-h*.5],[w*.75,y-h*.5],[w,y],[0,y+h*.75],[-w,y],[-w*.75,y-h*.5]]),{fill:c,lw:5,sh:0});ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.ellipse(-w*.35,y-h*.2,w*.28,h*.16,-.2,0,TAU);ctx.fill()}};
