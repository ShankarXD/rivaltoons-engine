// Measure published reels against the page's own typical result and turn that into choices for the planner.
import { commitState, readJson, getSettings, tokenFor, log, redact, isMain, castKey, hookKind, nice, cap, localParts, HOUR, DAY } from './lib.mjs';
import { igMetrics, fbMetrics } from './insights.mjs';

const WEIGHTS = { watch: 0.25, shareRate: 0.22, saveRate: 0.2, reach: 0.15, likeRate: 0.1, commentRate: 0.08 };
const HALF_LIFE = 21 * DAY, MIN_REELS = 5;
const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : Math.sqrt(s[m - 1] * s[m]); }; // positive values compared as ratios

export function features(m, dur) {
  const base = m.reach || m.views, rate = v => v === null || v === undefined || !base ? null : (v + 0.5) / (base + 50);
  return { watch: m.avgWatch != null && dur ? m.avgWatch / dur : null, shareRate: rate(m.shares), saveRate: rate(m.saves), reach: base == null ? null : base + 10, likeRate: rate(m.likes), commentRate: rate(m.comments) };
}
/** Multiple of the page median (1 = typical), or null when nothing can be compared. */
export function scoreReel(f, all) {
  let sum = 0, w = 0;
  for (const [k, weight] of Object.entries(WEIGHTS)) {
    const vals = all.map(x => x[k]).filter(v => v !== null && v > 0);
    if (f[k] === null || vals.length < 3) continue;
    sum += weight * Math.max(-3, Math.min(3, Math.log2(Math.max(f[k], 1e-6) / median(vals)))); w += weight;
  }
  return w ? 2 ** (sum / w) : null;
}
export function armsOf(i, tz) {
  return [`theme:${i.theme}`, `story:${i.storyId}`, castKey(i.cast), `style:${i.style}`, `mood:${i.musicMood}`, `hook:${hookKind(i.hook)}`,
    `slot:${(i.slotKey?.slice(11) || localParts(Date.parse(i.publishedAt), tz).time).slice(0, 2)}`, i.song?.id && `song:${i.song.id}`].filter(Boolean);
}
const label = (k, h) => {
  const [t, ...r] = k.split(':'), v = r.join(':');
  if (t === 'song') { const s = h.find(x => x.song?.id === v)?.song; return `The song "${s?.title || v}"`; }
  if (t === 'cast') { const c = h.find(x => castKey(x.cast) === k)?.cast; return `${cap(nice(c.left))} vs ${nice(c.right)} reels`; }
  return { theme: `${cap(nice(v))} stories`, story: `The story "${nice(v)}"`, style: `${cap(nice(v))} background music`, mood: `Songs in the "${v}" mood`, hook: `Hooks of the "${nice(v)}" kind`, slot: `Reels posted around ${v}:00` }[t];
};

/** Rebuild everything from history. Pure, so repeated runs never count a reel twice. */
export function computeLearning({ history, learn, pages, now }) {
  const acc = {}, scores = {}, counts = [];
  for (const pid of new Set(history.map(h => h.pageId))) {
    const tz = pages.find(p => p.id === pid)?.timezone || 'Asia/Kathmandu';
    const list = history.filter(h => h.pageId === pid && h.snap).sort((a, b) => a.publishedAt.localeCompare(b.publishedAt)).slice(-200);
    const feats = list.map(h => features(h.snap, h.dur)); counts.push([pid, list.length]);
    list.forEach((h, j) => {
      const mult = scoreReel(feats[j], feats); if (mult === null) return;
      scores[h.id] = mult;
      if (list.length < MIN_REELS) return;
      const win = mult ** 1.6 / (1 + mult ** 1.6), decay = 0.5 ** ((now - Date.parse(h.publishedAt)) / HALF_LIFE);
      for (const k of armsOf(h, tz)) { const x = acc[k] ??= { a: 1, b: 1, n: 0, w: 0, l: 0 }; x.a += 2 * decay * win; x.b += 2 * decay * (1 - win); x.n++; x.w += decay; x.l += decay * Math.log2(mult); }
    });
  }
  const arms = {}, notes = [...(learn.notes || [])], at = new Date(now).toISOString();
  const say = (key, text) => { if (!notes.some(x => x.key === key && now - Date.parse(x.at) < 4 * DAY)) notes.push({ at, text, key }); };
  for (const [k, x] of Object.entries(acc)) arms[k] = { a: +x.a.toFixed(3), b: +x.b.toFixed(3), n: x.n, mean: +(x.a / (x.a + x.b)).toFixed(3), mult: +(2 ** (x.l / x.w)).toFixed(2) };
  Object.entries(arms).filter(([k, x]) => x.n >= 3 && (x.mult >= 1.25 || x.mult <= 0.8)).sort((p, q) => Math.abs(Math.log2(q[1].mult)) * Math.sqrt(q[1].n) - Math.abs(Math.log2(p[1].mult)) * Math.sqrt(p[1].n)).slice(0, 5).forEach(([k, x]) => {
    const up = x.mult > 1;
    say(`${k}:${up}`, `${label(k, history)} got ${x.mult}x the page's typical result over ${x.n} reels, ${up ? 'making more of them' : 'making fewer of them'}.${x.n < 6 ? ' Still a small sample.' : ''}`);
  });
  for (const [pid, n] of counts) if (n < MIN_REELS) say(`few:${pid}:${n}`, `${pages.find(p => p.id === pid)?.name || pid}: only ${n} reel${n === 1 ? '' : 's'} measured so far. Choices stay random until ${MIN_REELS} are measured.`);
  return { learn: { arms, notes: notes.slice(-60) }, scores };
}

export async function runLearn({ now = Date.now() } = {}) {
  const { minHoursBeforeScoring: minH } = getSettings(), pages = readJson('pages'), got = {}, errors = [];
  for (const page of pages.filter(p => p.enabled && p.mode === 'engine' && p.metaId)) {
    const due = readJson('history').filter(h => h.pageId === page.id && h.mediaId && now - Date.parse(h.publishedAt) >= minH * HOUR && (!h.snap || now - Date.parse(h.publishedAt) < 8 * DAY));
    if (!due.length) continue;
    try {
      const token = await tokenFor(page);
      for (const h of due) try {
        const m = await (page.type === 'facebook' ? fbMetrics : igMetrics)(token, h.mediaId);
        if (Object.values(m).some(v => v !== null)) got[h.id] = m;
      } catch (e) { if (e.code === 190) throw e; errors.push(`${h.id}: ${redact(e)}`); }
    } catch (e) { errors.push(`${page.id}: ${redact(e)}`); }
  }
  await commitState('learn from results', st => {
    for (const h of st.history) if (got[h.id]) { h.snap ??= { ...got[h.id], ageHours: Math.round((now - Date.parse(h.publishedAt)) / HOUR) }; h.metrics = { ...h.metrics, ...got[h.id], at: new Date(now).toISOString() }; }
    const r = computeLearning({ history: st.history, learn: st.learn, pages: st.pages, now });
    for (const h of st.history) if (h.metrics) h.metrics.score = r.scores[h.id] === undefined ? null : +r.scores[h.id].toFixed(2);
    st.learn = r.learn;
  });
  log(`Measured ${Object.keys(got).length} reels.`, errors.length ? errors.slice(0, 10) : '');
}
if (isMain(import.meta.url)) runLearn().catch(e => { log(e); process.exitCode = 1; });
