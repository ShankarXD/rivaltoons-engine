// Bridge to the drawing engine (../engine). If it is missing, simple drawn covers are used instead.
import { title } from './util.js';
const FALLBACK = [
  ['wish-vs-work', 'mindset', ['WISH', 'WORK'], ['cat', 'fox', 'panda'], ['dog', 'ox', 'ant'], 'One of them is still waiting.'],
  ['spend-vs-save', 'money', ['SPEND', 'SAVE'], ['fox', 'monkey'], ['bear', 'squirrel'], 'Payday hits both. Watch day 30.'],
  ['shortcut-vs-stairs', 'effort', ['SHORTCUT', 'STAIRS'], ['rabbit', 'fox'], ['turtle', 'dog'], 'The fast way has a trap door.'],
  ['scroll-vs-build', 'focus', ['SCROLL', 'BUILD'], ['panda', 'cat'], ['beaver', 'dog'], 'Same 2 hours. Two different lives.'],
  ['quit-vs-dig', 'grit', ['QUIT', 'DIG'], ['monkey', 'cat'], ['mole', 'bear'], 'He stopped one hit before the gold.'],
  ['lie-vs-truth', 'trust', ['LIE', 'TRUTH'], ['fox', 'crow'], ['owl', 'dog'], 'The bridge knows who lied.'],
  ['party-vs-prepare', 'discipline', ['PARTY', 'PREPARE'], ['pig', 'monkey'], ['ant', 'wolf'], 'The storm does not send an invite.'],
  ['ego-vs-help', 'team', ['EGO', 'HELP'], ['lion', 'wolf'], ['mouse', 'dog'], 'The big one needed the small one.'],
].map(([id, theme, labels, l, r, hook]) => ({ id, theme, dur: 12, labels, cast: { left: l, right: r }, hooks: [hook], captions: [hook + ' Which side are you on today?'], tags: ['cartoon', 'motivation', theme], musicMood: 'phonk', coverT: 3, coverText: labels.join(' VS '), sfx: [] }));

export const engine = { ready: false, stories: FALLBACK, createPlayer: null, drawCover: null, error: null };
export async function loadEngine() {
  const [s, p] = await Promise.allSettled([import('../../engine/stories/index.js'), import('../../engine/player.js')]);
  if (s.status === 'fulfilled' && s.value.STORIES?.length) { engine.stories = s.value.STORIES; engine.byId = s.value.byId; }
  if (p.status === 'fulfilled' && p.value.createPlayer && engine.stories !== FALLBACK) { engine.createPlayer = p.value.createPlayer; engine.ready = true; }
  engine.error = s.reason || p.reason || null;
}
export const story = id => engine.stories.find(s => s.id === id) || engine.byId?.(id);
export const storyName = id => { const l = story(id)?.labels; return l ? l.map(x => title(x.toLowerCase())).join(' vs ') : title(id); };
export const themes = () => [...new Set(engine.stories.map(s => s.theme).filter(Boolean))];

/* ---- image posts: every slide is drawn here with the same code that makes the real pictures ---- */
let cardsMod;
export async function postSlides(key, only) {
  cardsMod ||= import('../../engine/cards.js'); const { post, W, H } = await cardsMod, p = post(key); if (!p) return [];
  await Promise.all(['60px "Lilita One"', '60px "Luckiest Guy"'].map(f => document.fonts.load(f))).catch(() => {});
  const out = [];
  for (const f of p.slides.slice(0, only || 99)) { const big = Object.assign(document.createElement('canvas'), { width: W, height: H }); f(big.getContext('2d')); const k = Object.assign(document.createElement('canvas'), { width: 540, height: 675 }), c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(big, 0, 0, 540, 675); out.push(k); await new Promise(r => setTimeout(r)); }
  return out;
}

/* ---- covers ---- */
const cache = new Map(); let chain = Promise.resolve();
const spec = it => { const s = story(it.storyId || it.id); return { storyId: it.storyId || it.id, cast: it.cast && !Array.isArray(it.cast.left) ? it.cast : { left: s?.cast?.left?.[0], right: s?.cast?.right?.[0] }, labels: it.labels || s?.labels || ['LEFT', 'RIGHT'], seed: it.seed || 1 }; };
export const coverKey = it => { const s = spec(it); return [s.storyId, s.cast.left, s.cast.right, s.labels, s.seed].join('|'); };
// Returns a 360x640 canvas. One at a time, so phones stay smooth.
export function cover(it) {
  const k = coverKey(it);
  if (!cache.has(k)) {
    if (cache.size > 150) cache.delete(cache.keys().next().value);
    cache.set(k, chain = chain.then(async () => {
      await new Promise(r => setTimeout(r));
      const out = Object.assign(document.createElement('canvas'), { width: 360, height: 640 }), sp = spec(it);
      if (engine.createPlayer && story(sp.storyId)) try {
        const big = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
        const p = await engine.createPlayer(big, sp);
        if (p.ready) await p.ready;
        await p.seek(story(sp.storyId).coverT ?? 2);
        const c = out.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(big, 0, 0, 360, 640);
        p.destroy?.(); return out;
      } catch (e) { console.warn('Cover preview failed for', sp.storyId, e); }
      drawPlaceholder(out, sp); return out;
    }));
  }
  return cache.get(k);
}

/* ---- simple stand-in cover: split paint field and two rival heads ---- */
const FUR = { cat: '#F39A3D', fox: '#E8622C', panda: '#F6F4EE', dog: '#C98B55', ox: '#8B5A3C', ant: '#5B3A4B', monkey: '#9A6240', bear: '#8A5B3A', squirrel: '#C4702F', rabbit: '#EDE6E2', turtle: '#6FAE5A', beaver: '#7C5138', mole: '#5C5A6B', crow: '#3B4257', owl: '#A98458', pig: '#F5A0AE', wolf: '#8797A6', lion: '#F0B23A', mouse: '#B7BCC6' };
export function drawPlaceholder(cv, { labels = ['', ''], cast = {}, seed = 1 }) {
  const c = cv.getContext('2d'), k = cv.width / 360; c.save(); c.scale(k, k);
  const pal = [['#FFBC2E', '#FF6259'], ['#7ED0C4', '#F2795C'], ['#FFD36B', '#4FA3C7'], ['#F59BB0', '#5DB58E'], ['#A9D65C', '#F0824F']][Math.abs(seed | 0) % 5];
  c.fillStyle = pal[0]; c.fillRect(0, 0, 360, 640);
  const zig = () => { c.moveTo(262, -8); c.lineTo(176, 300); c.lineTo(214, 316); c.lineTo(104, 648); };
  c.beginPath(); zig(); c.lineTo(368, 648); c.lineTo(368, -8); c.fillStyle = pal[1]; c.fill();
  c.beginPath(); zig(); c.lineWidth = 11; c.lineJoin = 'round'; c.strokeStyle = '#0A1E23'; c.stroke();
  head(c, 104, 232, 74, cast.left, false); head(c, 254, 440, 74, cast.right, true);
  const word = (t, x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); let s = 58; c.textAlign = 'center'; do c.font = `${s -= 2}px "Luckiest Guy", Impact, sans-serif`; while (c.measureText(t).width > 196 && s > 16); c.lineWidth = 12; c.lineJoin = 'round'; c.strokeStyle = '#0A1E23'; c.strokeText(t, 0, 0); c.fillStyle = '#fff'; c.fillText(t, 0, 0); c.restore(); };
  word(String(labels[0] || ''), 118, 118, -.06); word(String(labels[1] || ''), 246, 578, -.06);
  c.restore();
}
function head(c, x, y, r, sp = 'cat', win) {
  const col = FUR[sp] || Object.values(FUR)[[...String(sp)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 19], dark = ['ant', 'mole', 'crow'].includes(sp);
  c.save(); c.translate(x, y); if (!win) c.rotate(-.08); c.lineWidth = 8; c.lineJoin = 'round'; c.strokeStyle = '#0A1E23'; c.fillStyle = col;
  const s = f => { c.beginPath(); f(); c.fill(); c.stroke(); };
  for (const d of [-1, 1]) {
    if (['cat', 'fox', 'wolf', 'owl', 'squirrel'].includes(sp)) s(() => { c.moveTo(d * r * .9, -r * .3); c.lineTo(d * r * .86, -r * 1.35); c.lineTo(d * r * .2, -r * .9); c.closePath(); });
    else if (sp === 'rabbit') s(() => c.ellipse(d * r * .4, -r * 1.35, r * .24, r * .72, d * .15, 0, 7));
    else if (sp === 'dog') s(() => c.ellipse(d * r * 1.02, -r * .1, r * .28, r * .66, d * -.3, 0, 7));
    else if (!['ant', 'turtle', 'crow'].includes(sp)) { c.fillStyle = sp === 'panda' ? '#2A3138' : col; s(() => c.arc(d * r * .8, -r * .72, r * (sp === 'mouse' ? .52 : .34), 0, 7)); c.fillStyle = col; }
  }
  if (sp === 'lion') { c.fillStyle = '#B4602A'; s(() => c.arc(0, 0, r * 1.26, 0, 7)); c.fillStyle = col; }
  s(() => c.ellipse(0, 0, r * 1.06, r, 0, 0, 7));
  c.fillStyle = dark ? '#C9B8C4' : '#FFF3E0'; c.beginPath(); c.ellipse(0, r * .42, r * .5, r * .36, 0, 0, 7); c.fill();
  for (const d of [-1, 1]) { c.fillStyle = '#fff'; c.lineWidth = 5; s(() => c.ellipse(d * r * .38, -r * .16, r * .23, r * (win ? .29 : .33), 0, 0, 7)); c.fillStyle = '#0A1E23'; c.beginPath(); c.arc(d * r * .38 + (win ? -4 : 3), -r * .1, r * .11, 0, 7); c.fill(); c.lineWidth = 8; c.beginPath(); c.moveTo(d * r * .16, -r * (win ? .44 : .66)); c.lineTo(d * r * .62, -r * (win ? .66 : .5)); c.stroke(); }
  c.fillStyle = '#0A1E23'; c.beginPath(); c.ellipse(0, r * .2, r * .13, r * .09, 0, 0, 7); c.fill();
  c.lineWidth = 6; c.beginPath(); win ? c.arc(0, r * .32, r * .27, .15, Math.PI - .15) : c.arc(0, r * .72, r * .22, Math.PI + .3, -.3); c.stroke();
  c.restore();
}
