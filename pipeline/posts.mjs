// Image posts (swipe comics, tips, quizzes, quotes) next to the reels. Own state file and own runs, so nothing here can hold up a reel.
import fs from 'node:fs';
import path from 'node:path';
import { commitState, readJson, getSettings, tokenFor, graph, log, redact, sleep, isMain, ROOT, HOUR, DAY, GAP, lastOut, hold } from './lib.mjs';
import { pushMedia } from './media.mjs';
import { fullCaption, igState, igPublish, igDetails } from './meta.mjs';

const LEAD = 15 * 60e3, WINDOW = 1.5 * HOUR, STALE = 40 * 60e3, MAX = 3, CYCLE = ['tips', 'quote', 'which', 'quote'];
const isPostPage = p => p.type === 'instagram' && p.mode === 'engine' && p.enabled && p.metaId && (p.postsPerDay ?? 2) > 0;
const slotsOf = p => (p.postSlots?.length ? p.postSlots : ['10:40', '19:10']).slice(0, p.postsPerDay ?? 2);
const local = (t, tz) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(t).map(x => [x.type, x.value]));
export function slotTime(day, hm, tz) { // local wall time -> UTC ms
  const want = Date.parse(`${day}T${hm}:00Z`); let t = want;
  for (let i = 0; i < 3; i++) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(t).map(x => [x.type, x.value])); t += want - Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`); }
  return t;
}

export async function planPosts({ now = Date.now() } = {}) {
  const { KEYS, post } = await import('../engine/cards.mjs'), settings = getSettings(), keys = Object.fromEntries(Object.entries(KEYS).map(([k, f]) => [k, f()]));
  return commitState('plan image posts', st => {
    let made = 0;
    for (const p of st.pages.filter(isPostPage)) {
      const mine = st.posts.filter(x => x.pageId === p.id);
      const used = new Map(); for (const x of mine) used.set(x.key, Math.max(used.get(x.key) || 0, Date.parse(x.publishedAt || x.scheduledAt)));
      const next = type => { const free = keys[type].find(k => !used.has(k)); return free || [...keys[type]].sort((a, b) => used.get(a) - used.get(b))[0]; }; // all used: the oldest comes back
      for (let d = 0; d <= settings.planDaysAhead - 1; d++) {
        const { year, month, day } = local(now + d * DAY, p.timezone), date = `${year}-${month}-${day}`, n = Math.floor(Date.parse(date) / DAY);
        slotsOf(p).forEach((hm, i) => {
          const at = slotTime(date, hm, p.timezone), slotKey = `${date}T${hm}`;
          if (at < now + 10 * 60e3 || mine.some(x => x.slotKey === slotKey)) return;
          const type = (i + (slotsOf(p).length < 2 ? n : 0)) % 2 === 0 ? 'comic' : CYCLE[n % CYCLE.length], key = next(type), c = post(key); if (!c) return;
          used.set(key, at);
          const x = { id: `${p.id}-post-${slotKey.replace(/\D/g, '')}`, pageId: p.id, key, type, title: c.title, slides: c.slides.length, caption: c.caption, hashtags: c.hashtags, slotKey, scheduledAt: new Date(at).toISOString(), status: 'planned', attempts: 0, error: null, permalink: null, mediaId: null, creationId: null, coverUrl: null, publishedAt: null };
          st.posts.push(x); mine.push(x); made++;
        });
      }
    }
    return made;
  });
}

const stale = (x, now) => x.status === 'rendering' && now - Date.parse(x.lockedAt || 0) > STALE;
export const duePost = (posts, pages, settings, now, only) => [...posts].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)).find(x => {
  const p = pages.find(q => q.id === x.pageId); if (!p) return false;
  if (only) return x.id === only && (['planned', 'failed', 'skipped'].includes(x.status) || stale(x, now));
  if (settings.paused || !isPostPage(p)) return false;
  if (!x.creationId && lastOut(x.pageId) + GAP > now + LEAD) return false; // never on top of the last reel
  return (x.status === 'planned' && Date.parse(x.scheduledAt) <= now + LEAD && now - Date.parse(x.scheduledAt) <= WINDOW) || stale(x, now);
});
const patch = (id, change, msg) => commitState(msg, st => { const x = st.posts.find(q => q.id === id); if (x) Object.assign(x, typeof change === 'function' ? change(x) : change); return x && structuredClone(x); });
async function ready(token, id) {
  for (let i = 0; i < 40; i++) { const s = await igState(token, id); if (s === 'ready' || s === 'published') return; if (s === 'gone') throw new Error('Instagram could not process a picture'); await sleep(3000); }
  throw new Error('Instagram took too long to process a picture');
}
/** Pictures -> finished container (not published yet) */
export async function buildContainer(token, igId, item, urls) {
  if (urls.length === 1) { const c = await graph(token, 'POST', `${igId}/media`, { image_url: urls[0], caption: fullCaption(item) }, { retries: 2 }); await ready(token, c.id); return c.id; }
  const kids = []; for (const u of urls) kids.push((await graph(token, 'POST', `${igId}/media`, { image_url: u, is_carousel_item: true }, { retries: 2 })).id);
  for (const k of kids) await ready(token, k);
  const c = await graph(token, 'POST', `${igId}/media`, { media_type: 'CAROUSEL', children: kids.join(','), caption: fullCaption(item) }, { retries: 2 }); await ready(token, c.id); return c.id;
}
export async function draw(item) {
  const { renderPost } = await import('../engine/cards.mjs'), dir = path.join(process.env.REEL_OUT || path.join(ROOT, 'out'), item.id); fs.mkdirSync(dir, { recursive: true });
  return renderPost(item.key).map(s => { const file = path.join(dir, s.name); fs.writeFileSync(file, s.buffer); return { name: s.name, file }; });
}

export async function publishPost({ now = Date.now(), only = process.env.POST_ITEM || '' } = {}) {
  const pick = await commitState('post: start', st => {
    for (const x of st.posts) if (x.status === 'planned' && now - Date.parse(x.scheduledAt) > WINDOW) Object.assign(x, { status: 'skipped', error: 'The time passed before it could be posted.' });
    const x = duePost(st.posts, st.pages, { ...getSettings(), ...st.settings }, now, only); if (!x) return null;
    if (x.status === 'rendering' && x.attempts >= MAX && !x.creationId) { x.status = 'failed'; return null; }
    Object.assign(x, { status: 'rendering', lockedAt: new Date(now).toISOString(), attempts: (x.attempts || 0) + 1 }); return structuredClone(x);
  });
  if (!pick) return null;
  let item = pick; const page = readJson('pages').find(p => p.id === item.pageId);
  try {
    const token = await tokenFor(page), igId = String(page.metaId), done = async x => { const r = await patch(item.id, { status: 'published', error: null, lockedAt: null, publishedAt: new Date().toISOString(), ...x }, `posted ${item.id}`); log('Posted', item.id, r.permalink); return r; };
    if (item.creationId) { // an earlier run stopped half-way: ask Instagram before doing anything again
      const s = await igState(token, item.creationId);
      if (s === 'published') return done(await igDetails({ token, igId, item }));
      if (s === 'ready') return await hold(item, only), done(await igPublish({ token, igId, item, creationId: item.creationId }));
    }
    const files = await draw(item), urls = await pushMedia(item.id, files, { now });
    const creationId = await buildContainer(token, igId, item, files.map(f => urls[f.name]));
    item = await patch(item.id, { creationId, coverUrl: urls['1.jpg'] }, `post ready ${item.id}`);
    await hold(item, only); return await done(await igPublish({ token, igId, item, creationId }));
  } catch (e) {
    log('Image post failed:', e);
    await patch(item.id, x => x.status === 'published' ? {} : { status: x.attempts >= MAX ? 'failed' : 'planned', error: redact(e), lockedAt: null }, `post retry ${item.id}`).catch(x => log(x));
    throw e;
  }
}

/** Likes, comments, saves, shares and reach for posts from the last weeks. */
export async function postStats({ now = Date.now() } = {}) {
  const pages = readJson('pages'), out = {};
  for (const x of readJson('posts').filter(x => x.mediaId && now - Date.parse(x.publishedAt) < 21 * DAY)) {
    const page = pages.find(p => p.id === x.pageId); if (!page) continue;
    try {
      const token = await tokenFor(page), r = await graph(token, 'GET', `${x.mediaId}/insights`, { metric: 'views,reach,likes,comments,shares,saved' }, { retries: 1 });
      const m = Object.fromEntries((r.data || []).map(d => [d.name, d.values?.[0]?.value ?? d.total_value?.value ?? null])); out[x.id] = { views: m.views, reach: m.reach, likes: m.likes, comments: m.comments, shares: m.shares, saves: m.saved, at: new Date(now).toISOString() };
    } catch (e) { log(`Results for ${x.id}:`, e); }
  }
  if (Object.keys(out).length) await commitState('image post results', st => { for (const x of st.posts) if (out[x.id]) x.metrics = out[x.id]; });
}

if (isMain(import.meta.url)) {
  const a = process.argv[2], end = e => { log(e); process.exitCode = 1; };
  if (a === '--plan') planPosts().then(n => log(`Planned ${n} image posts.`)).then(() => postStats()).catch(end);
  else if (a === '--due') { const x = duePost(readJson('posts'), readJson('pages'), getSettings(), Date.now(), process.env.POST_ITEM || ''); log(x ? `Due: ${x.id}` : 'No image post is due.'); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `due=${!!x}\n`); }
  else if (a === '--rehearse') (async () => { // everything except the final publish
    const x = readJson('posts').find(q => q.status === 'planned'); if (!x) return log('Nothing planned.'); const page = readJson('pages').find(p => p.id === x.pageId), token = await tokenFor(page);
    const f = await draw(x), u = await pushMedia('rehearsal-post', f); log(`${x.key}: ${f.length} pictures uploaded`); const c = await buildContainer(token, String(page.metaId), x, f.map(q => u[q.name])); log('Instagram accepted the post:', await igState(token, c), '(not published)');
  })().catch(end);
  else publishPost().catch(end);
}
