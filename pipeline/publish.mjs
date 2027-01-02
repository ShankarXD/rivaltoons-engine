// Post what is due. Usage: node pipeline/publish.mjs [--due]   (REEL_ITEM=<queue id> posts that item now)
import fs from 'node:fs';
import path from 'node:path';
import { sleep, commitState, readJson, getSettings, tokenFor, log, redact, isMain, ROOT, HOUR, GAP, lastOut, hold } from './lib.mjs';
import { render, pushMedia } from './media.mjs';
import { servedQuality, pickSong, igContainer, igPublish, igDetails, igState, fbUpload, fbFinish, fbState, fbDetails } from './meta.mjs';

const LEAD = 25 * 60e3, WINDOW = 6 * HOUR, STALE = 100 * 60e3, MAX_ATTEMPTS = 3;
const stale = (i, now) => i.status === 'rendering' && now - Date.parse(i.lockedAt || 0) > STALE;

/** Pure choice of work: { take:[ids], expire:[ids] }. */
export function choose({ queue, pages, settings, now, only, last = () => 0 }) {
  if (only) {
    const i = queue.find(q => q.id === only), p = pages.find(x => x.id === i?.pageId);
    return { take: i && p?.mode === 'engine' && (['planned', 'failed', 'skipped'].includes(i.status) || stale(i, now)) ? [i.id] : [], expire: [] };
  }
  const take = [], expire = [], busy = new Set(queue.filter(i => i.status === 'rendering' && !stale(i, now)).map(i => i.pageId));
  for (const i of [...queue].sort((a, b) => String(a.scheduledAt).localeCompare(String(b.scheduledAt)))) {
    const at = Date.parse(i.scheduledAt), started = i.creationId || i.fbVideoId;
    if (!(i.status === 'planned' ? at <= now + LEAD : stale(i, now))) continue;
    if (now - at > WINDOW && !started) { expire.push(i.id); continue; }
    if (i.film && !(i.judge >= 80)) continue; // the judge has the last word: 90, or the best spare film of at least 80 when a place would stay empty
    const p = pages.find(x => x.id === i.pageId);
    if (settings.paused || !p?.enabled || p.mode !== 'engine' || !p.metaId || busy.has(p.id)) continue;
    if (!started && last(p.id) + GAP > now + LEAD) continue; // too close to the last post, a later check takes it
    busy.add(p.id); take.push(i.id);
  }
  return { take, expire };
}

const patch = (id, change, msg) => commitState(msg || `reel ${id}`, st => {
  const i = st.queue.find(q => q.id === id); if (!i) throw new Error(`item ${id} is no longer in the queue`);
  Object.assign(i, typeof change === 'function' ? change(i) : change); return structuredClone(i);
});
/** Look at the file Instagram serves after processing and keep the numbers next to the reel. */
async function recordQuality(token, itemId) {
  if (process.env.NODE_ENV === 'test' || !process.env.MEDIA_TOKEN) return;
  await sleep(120000);
  const mediaId = readJson('history').find(h => h.id === itemId)?.mediaId; if (!mediaId) return;
  const served = await servedQuality(token, mediaId); log('Instagram serves:', JSON.stringify(served));
  await commitState(`quality ${itemId}`, st => { const h = st.history.find(x => x.id === itemId); if (h) h.served = served; });
}
const finish = (item, extra) => commitState(`published ${item.id}`, st => {
  const done = { status: 'published', error: null, publishedAt: new Date().toISOString(), ...extra };
  const i = st.queue.find(q => q.id === item.id) || item;
  Object.assign(i, done); delete i.lockedAt;
  if (!st.history.some(h => h.id === item.id)) st.history.push({ ...structuredClone(i), metrics: null });
});

async function process1(item, page, settings, now, only) {
  const token = await tokenFor(page), ig = page.type !== 'facebook', id = String(page.metaId);
  if (ig && item.creationId) {
    const s = await igState(token, item.creationId);
    if (s === 'published') return finish(item, await igDetails({ token, igId: id, item }));
    if (s === 'wait') throw new Error('Instagram is still processing the earlier upload');
    if (s === 'ready') return await hold(item, only), finish(item, await igPublish({ token, igId: id, item, creationId: item.creationId }));
    item = await patch(item.id, { creationId: null });
  }
  if (!ig && item.fbVideoId) {
    const s = await fbState(token, item.fbVideoId);
    if (s === 'published') return finish(item, await fbDetails(token, item.fbVideoId));
    if (s === 'ready') return finish(item, await fbFinish({ token, pageId: id, item, videoId: item.fbVideoId }));
    item = await patch(item.id, { fbVideoId: null });
  }
  const out = path.join(process.env.REEL_OUT || path.join(ROOT, 'out'), item.id.replace(/[^\w.-]/g, '_'), 'reel');
  const files = await render(item, out);
  const song = ig && !item.film ? await pickSong({ token, igId: id, item, settings, history: readJson('history'), learn: readJson('learn') }) : null;
  const urls = await pushMedia(path.basename(path.dirname(out)), [{ name: 'cover.jpg', file: files.cover }, song ? { name: 'sfx.mp4', file: files.sfx } : { name: 'full.mp4', file: files.full }], { now });
  const coverUrl = urls['cover.jpg'];
  // The upload id is saved before publishing, so a crash after this point can be checked instead of posted twice.
  if (ig) {
    const c = await igContainer({ token, igId: id, item, files, urls, song });
    item = await patch(item.id, { creationId: c.id, song: c.song, coverUrl });
    await hold(item, only); await finish(item, await igPublish({ token, igId: id, item, creationId: c.id }));
  } else {
    const videoId = await fbUpload({ token, pageId: id, file: files.full });
    item = await patch(item.id, { fbVideoId: videoId, coverUrl });
    await hold(item, only); await finish(item, await fbFinish({ token, pageId: id, item, videoId, cover: files.cover }));
  }
  fs.rmSync(path.dirname(out), { recursive: true, force: true });
  if (ig) await recordQuality(token, item.id).catch(e => log('Quality check:', e));
}

export async function runPublish({ only = process.env.REEL_ITEM || '', now = Date.now() } = {}) {
  const claimed = await commitState('publish: start', st => {
    const { take, expire } = choose({ queue: st.queue, pages: st.pages, settings: getSettings(), now, only, last: lastOut });
    for (const i of st.queue) {
      if (expire.includes(i.id)) Object.assign(i, { status: 'skipped', error: 'Missed its time by more than 6 hours, so it was not posted.' });
      if (take.includes(i.id)) Object.assign(i, { status: 'rendering', attempts: (only ? 0 : i.attempts || 0) + 1, lockedAt: new Date().toISOString(), error: null });
    }
    return structuredClone(st.queue.filter(i => take.includes(i.id)));
  });
  if (!claimed.length) log(only ? 'That item cannot be posted now (unknown, already posted or in progress).' : 'Nothing is due.');
  let failed = 0;
  for (const item of claimed) {
    try {
      const page = readJson('pages').find(p => p.id === item.pageId);
      await process1(item, page, getSettings(), now, only); log(`Published ${item.id}`);
    } catch (e) {
      failed++; log(`Failed ${item.id}:`, e);
      await patch(item.id, i => i.status === 'published' ? {} : { status: i.attempts >= MAX_ATTEMPTS ? 'failed' : 'planned', error: redact(e), lockedAt: null }, `retry ${item.id}`).catch(x => log(x));
    }
  }
  return { claimed: claimed.length, failed };
}

if (isMain(import.meta.url)) {
  if (process.argv.includes('--due')) {
    const only = process.env.REEL_ITEM || '', w = choose({ queue: readJson('queue'), pages: readJson('pages'), settings: getSettings(), now: Date.now(), only, last: lastOut });
    const due = w.take.length + w.expire.length > 0; log(`due=${due}`);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `due=${due}\n`);
  } else runPublish().then(r => { if (r.failed) process.exitCode = 1; }, e => { log(e); process.exitCode = 1; });
}
