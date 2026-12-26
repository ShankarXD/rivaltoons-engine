import * as C from '@napi-rs/canvas';import{fileURLToPath}from'url';import path from'path';
globalThis.Path2D=C.Path2D;globalThis.DOMMatrix=C.DOMMatrix;const d=path.dirname(fileURLToPath(import.meta.url));
C.GlobalFonts.registerFromPath(d+'/fonts/LuckiestGuy-Regular.ttf','Luckiest Guy');C.GlobalFonts.registerFromPath(d+'/fonts/LilitaOne-Regular.ttf','Lilita One');C.GlobalFonts.registerFromPath(d+'/fonts/Bangers-Regular.ttf','Bangers');
export const createCanvas=C.createCanvas;
