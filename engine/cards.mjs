// Node side of the image posts: draw to JPEG
import {createCanvas} from './node.mjs';
import {post,W,H} from './cards.js';
export * from './cards.js';
/** [{name,buffer}] */
export const renderPost=key=>post(key).slides.map((f,i)=>{const cv=createCanvas(W,H);f(cv.getContext('2d'));return{name:`${i+1}.jpg`,buffer:cv.toBuffer('image/jpeg',93)}});
