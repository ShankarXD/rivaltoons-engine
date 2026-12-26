import { gh, connected, getFile, updateFile, checkRepo, runs, secrets, dispatch } from './github.js';
import { makeDemo, DEFAULTS } from './demo.js';
import { engine } from './engine.js';
import { dayKey, addDays, zonedToISO, toast, uid, pick, title } from './util.js';
export const S = { mode: 'demo', data: null, runs: [], secrets: [], page: 'all', error: null, loadedAt: null };
const subs = new Set(); export const onChange = f => subs.add(f); export const emit = () => subs.forEach(f => f());
const FILES = Object.keys(DEFAULTS);
const asList = x => Array.isArray(x) ? x : [];
const clean = (n, d) => Array.isArray(DEFAULTS[n]) ? asList(d) : { ...structuredClone(DEFAULTS[n]), ...(d && typeof d === 'object' ? d : {}) };
export async function load() {
  if (!connected()) {
    // Not signed in: show the real published data, read only. Demo data appears only when there is none.
    try {
      const got = await Promise.all(FILES.map(n => fetch(`../data/${n}.json?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null)));
      if (asList(got[FILES.indexOf('pages')]).length) { S.data = Object.fromEntries(FILES.map((n, i) => [n, clean(n, got[i])])); S.mode = 'view'; S.error = null; S.runs = []; S.secrets = []; S.loadedAt = Date.now(); if (S.page !== 'all' && !page(S.page)) S.page = 'all'; emit(); return; }
    } catch { /* fall through to demo */ }
    S.mode = 'demo'; S.error = null; S.data = makeDemo(engine.stories); S.runs = []; S.secrets = []; emit(); return; }
  try {
    await checkRepo();
    const got = await Promise.all(FILES.map(getFile));
    S.data = Object.fromEntries(FILES.map((n, i) => [n, clean(n, got[i].data)]));
    S.mode = 'live'; S.error = null; S.loadedAt = Date.now();
    await loadRuns();
  } catch (e) {
    S.error = e.message;
    if (S.mode !== 'live') { S.data = Object.fromEntries(FILES.map(n => [n, structuredClone(DEFAULTS[n])])); S.mode = 'live'; }
  }
  if (S.page !== 'all' && !page(S.page)) S.page = 'all';
  emit();
}
export async function loadRuns() {
  const [r, s] = await Promise.allSettled([runs(), secrets()]);
  if (r.status === 'fulfilled') S.runs = r.value; if (s.status === 'fulfilled') S.secrets = s.value;
}
// Change one data file. In demo mode the change stays on this screen only.
export async function save(name, change, message, done) {
  if (S.mode === 'live') S.data[name] = clean(name, await updateFile(name, change, message + ' (dashboard)', DEFAULTS[name]));
  else if (S.mode === 'view') throw new Error('You are only viewing. Connect GitHub in Settings to make changes.');
  else S.data[name] = change(structuredClone(S.data[name]));
  if (done) toast(S.mode === 'live' ? done : done + ' Demo only: nothing was sent.');
  emit();
}
export const editItem = (id, patch, msg, done) => save('queue', q => { const i = q.find(x => x.id === id); if (!i) throw new Error('This reel is no longer in the schedule. Refresh the page.'); Object.assign(i, typeof patch === 'function' ? patch(i) : patch); return q; }, msg, done);
export const editPost = (id, patch, msg, done) => save('posts', q => { const i = q.find(x => x.id === id); if (!i) throw new Error('This post is no longer in the schedule. Refresh the page.'); Object.assign(i, patch); return q; }, msg, done);
export async function run(file, inputs, done) {
  if (S.mode !== 'live') return toast('Nothing was started. Connect GitHub in Settings first.');
  await dispatch(file, inputs); toast(done); setTimeout(() => loadRuns().then(emit), 4000);
}
export const page = id => S.data.pages.find(p => p.id === id);
export const tzOf = id => page(id)?.timezone || S.data.pages[0]?.timezone || 'Asia/Kathmandu';
export const enginePages = () => S.data.pages.filter(p => p.mode === 'engine');
// Everything with a time: planned + posted reels, plus posts other tools scheduled on watched pages.
export function items(pid = S.page) {
  const m = new Map();
  for (const x of S.data.history) m.set(x.id, { ...x, status: x.status || 'published' });
  for (const x of S.data.queue) m.set(x.id, { ...m.get(x.id), ...x, metrics: m.get(x.id)?.metrics });
  const out = [...m.values()].map(x => ({ ...x, at: x.publishedAt || x.scheduledAt }));
  for (const x of S.data.posts) out.push({ ...x, post: true, at: x.publishedAt || x.scheduledAt });
  for (const [k, v] of Object.entries(S.data.monitor)) if (page(k)) {
    const mine = new Set(out.map(x => x.mediaId).filter(Boolean));
    for (const e of asList(v?.scheduled)) if (!mine.has(e.id)) out.push({ id: k + ':' + e.id, pageId: k, ext: true, status: 'planned', at: e.at, message: e.message, thumb: e.thumb });
    if (page(k).mode === 'monitor') for (const e of asList(v?.recent)) out.push({ id: k + ':' + e.id, pageId: k, ext: true, status: 'published', at: e.at, message: e.message, thumb: e.thumb, permalink: e.permalink, metrics: { views: e.views, likes: e.likes, comments: e.comments, shares: e.shares } });
  }
  return out.filter(x => x.at && (pid === 'all' ? page(x.pageId) : x.pageId === pid)).sort((a, b) => new Date(a.at) - new Date(b.at));
}
export function nextFree(p) {
  const taken = new Set(S.data.queue.filter(q => q.pageId === p.id && q.status !== 'skipped').map(q => Date.parse(q.scheduledAt))), t0 = dayKey(Date.now(), p.timezone);
  for (let d = 0; d < 21; d++) for (const s of [...(p.slots?.length ? p.slots : ['18:30'])].sort()) { const iso = zonedToISO(`${addDays(t0, d)}T${s}`, p.timezone); if (Date.parse(iso) > Date.now() + 9e5 && !taken.has(Date.parse(iso))) return iso; }
  return new Date(Date.now() + 36e5).toISOString();
}
// Same placeholders as pipeline/plan.mjs: {L} {R} are the choices, {left} {right} are the animals.
export const fill = (t, L, c) => { const n = x => String(x || '').replace(/[_-]+/g, ' '); return String(t || '').replace(/\{(left|right|Left|Right|L|R)\}/g, (_, k) => ({ left: n(c.left), right: n(c.right), Left: title(c.left), Right: title(c.right), L: L[0], R: L[1] })[k]); };
export function draft(st, p, over = {}) {
  const labels = [...(over.labels || pick([st.labels, ...(st.altLabels || [])]))], left = pick(st.cast.left), cast = over.cast || { left, right: pick(st.cast.right.filter(x => x !== left)) || pick(st.cast.right) }, f = t => fill(t, labels, cast), hook = over.hook || f(pick(st.hooks?.length ? st.hooks : ['']));
  const text = f(pick(st.captions?.length ? st.captions : ['']));
  return { id: uid(), pageId: p?.id, storyId: st.id, theme: st.theme, seed: 1 + Math.random() * 99999 | 0, cast, labels, hook, caption: [...new Set([hook, text])].filter(Boolean).join('\n\n'), hashtags: [...(st.tags || [])].slice(0, 8), coverText: f(st.coverText || hook), coverT: st.coverT ?? 0, dur: st.dur, style: st.musicMood, musicMood: st.musicMood, song: null, scheduledAt: null, status: 'planned', attempts: 0, error: null, permalink: null, mediaId: null, coverUrl: null, publishedAt: null, why: 'You added this reel by hand.', ...over };
}
// The planner never repeats a story + characters pair within a year. Hand-made reels follow the same rule.
const combo = x => [x.storyId, x.cast?.left, x.cast?.right, ...(x.labels || [])].join('|');
export const isRepeat = x => [...S.data.queue, ...S.data.history].some(y => y.id !== x.id && y.pageId === x.pageId && y.status !== 'skipped' && combo(y) === combo(x) && Date.now() - Date.parse(y.publishedAt || y.scheduledAt) < 365 * 864e5);
export const REPEAT = 'This story with these two characters was already used on this page. Change a character or a word so the reel is new.';
export const tokenInfo = p => {
  const m = S.data.monitor, t = m[p.id]?.tokenStatus || m.tokenStatus?.[p.id] || m.tokenStatus?.[p.tokenSecret], sec = S.secrets.find(s => s.name === p.tokenSecret);
  return { t, sec, err: m[p.id]?.error };
};
export { gh };
