// Fill each engine page's posting slots, choosing content from what has worked so far.
import { createHash } from 'node:crypto';
import {
  commitState, readJson, getSettings, loadStories, loadStyles, secret, log, redact, isMain, sleep, localParts, zonedToUtc,
  rng, sampleArm, castKey, hookKind, nice, cap, DAY, HOUR,
} from './lib.mjs';

const YEAR = 365 * DAY;
const DEFAULT_SLOTS = ['06:30', '09:00', '11:30', '13:30', '16:00', '18:30', '20:30', '22:15'];
const LIVE = new Set(['planned', 'rendering', 'published', 'failed']);
export const BAIT = /\b(tag (a|your|someone|\d)|like (if|this|and)|(share|send) (if|this|it|with \d)|comment ["'“]?(yes|below|\d|["'“])|follow (for|me|us|if)|double tap|vote (by|with)|link in bio|giveaway)\b/i;
export const comboKey = i => [i.storyId, i.cast.left, i.cast.right, ...(i.labels || [])].join('|');
const norm = s => String(s).toLowerCase().replace(/#\w+/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export const captionKey = c => createHash('sha1').update(norm(c)).digest('hex').slice(0, 16);
// Lets the planner notice a manual edit from the dashboard and leave that item alone.
export const signature = i => createHash('sha1').update(JSON.stringify([i.storyId, i.cast, i.labels, i.hook, i.caption, i.style, i.scheduledAt, i.coverText])).digest('hex').slice(0, 12);

const CTAS = [
  'Which side would you pick, {L} or {R}?', 'Be honest: {L} or {R}?', 'What would you have done in the {left}’s place?',
  'Who played this smarter, the {left} or the {right}?', 'Save this for the day you have to choose.', 'Did you see that ending coming?',
  'Would you risk it like the {right} did?', 'Save it and look at it before your next big decision.', 'Which one are you on a normal Monday?',
  'What was the exact moment it went wrong?',
];
const LINES = ['{Left} went for {L}. {Right} went for {R}.', 'Same start. Two choices. Only one good ending.', '{L} on one side, {R} on the other. The gap grows fast.',
  'One small choice, and everything after it changes.', 'The {left} and the {right} got the same chance. Look what they did with it.'];
const TAGS = ['reels', 'animation', 'cartoon', 'shortstory', 'plottwist', 'mindset', 'lifelessons', 'funnyanimals', 'animatedstory', 'storytime', 'choices', 'motivation'];

const fill = (t, s, c, l) => String(t).replace(/\{(left|right|Left|Right|L|R)\}/g, (_, k) => ({ left: nice(c.left), right: nice(c.right), Left: cap(nice(c.left)), Right: cap(nice(c.right)), L: l[0], R: l[1] })[k]);
// Meta limits posts that beg for shares or tags, so such lines are left out.
const unbait = t => t.split('\n').filter(l => !BAIT.test(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
const pick = (a, r) => a[Math.floor(r() * a.length)];
const shuffle = (a, r) => a.map(x => [r(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
export function cleanTags(tags, r = Math.random) {
  const ok = [...new Set((tags || []).map(t => String(t).replace(/^#+/, '').toLowerCase()).filter(t => /^[\p{L}\p{N}_]{2,30}$/u.test(t)))].slice(0, 5);
  for (const t of shuffle(TAGS, r)) { if (ok.length >= 5) break; if (!ok.includes(t)) ok.push(t); }
  return ok;
}

export function slotsFor(page) {
  const n = Math.max(1, Math.min(8, Number(page.reelsPerDay) || 8));
  const slots = [...new Set([...(page.slots || []), ...((page.slots || []).length >= n ? [] : DEFAULT_SLOTS)].filter(s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s)))];
  const own = slots.filter(s => (page.slots || []).includes(s));
  return own.length >= n ? { n, slots: own } : { n, slots: [...own, ...slots.filter(s => !own.includes(s)).slice(0, n - own.length)] };
}

function buildCaption(story, cast, labels, hook, used, r) {
  const bodies = [...(story.captions || []), ...LINES];
  let text;
  for (let i = 0; i < 80; i++) {
    text = [hook, unbait(fill(pick(i < 25 && story.captions?.length ? story.captions : bodies, r), story, cast, labels)), fill(pick(CTAS, r), story, cast, labels)].filter((x, j, a) => x && a.indexOf(x) === j).join('\n\n');
    if (!BAIT.test(text) && !used.has(captionKey(text))) return text;
  }
  const base = [hook, fill(LINES[0], story, cast, labels), fill(CTAS[0], story, cast, labels)].join('\n\n');
  for (let n = 1; ; n++) { text = `${base}\n\nEpisode ${used.size + n}: ${cap(nice(cast.left))} vs ${nice(cast.right)}.`; if (!used.has(captionKey(text))) return text; }
}

function explain(story, cast, arms, explored) {
  if (explored) return `Trying something less tested: "${story.theme}" with ${nice(cast.left)} vs ${nice(cast.right)}.`;
  const known = [[`"${story.theme}" stories`, arms[`theme:${story.theme}`]], [`${nice(cast.left)} vs ${nice(cast.right)}`, arms[castKey(cast)]], ['this story', arms[`story:${story.id}`]]].filter(x => x[1]?.n >= 2).sort((a, b) => b[1].mean - a[1].mean)[0];
  if (!known) return `Not enough results yet, so this is a fair test of "${story.theme}".`;
  return known[1].mean >= 0.55 ? `Chosen because ${known[0]} did better than the page's usual reel (${known[1].n} measured).`
    : `Kept in the mix for variety; ${known[0]} did about average or below so far (${known[1].n} measured).`;
}

/** Pure planner. Returns { items, swapped:[ids], warnings, combosLeft }. */
export function planPage({ page, stories, styles, settings, queue, history, learn, now, random }) {
  const r = random, arms = learn?.arms || {}, tz = page.timezone || 'Asia/Kathmandu', warnings = [];
  const pool = stories.filter(s => !page.themes?.length || page.themes.includes(s.theme));
  if (!pool.length) return { items: [], swapped: [], warnings: ['No stories match the themes selected for this page.'], combosLeft: 0 };
  const mine = queue.filter(q => q.pageId === page.id);
  const weak = i => [`theme:${i.theme}`, castKey(i.cast), `story:${i.storyId}`].some(k => arms[k]?.n >= 3 && arms[k].mean < 0.35);
  // Results came in after these were planned: replace weak picks that are still far enough away and untouched by the user.
  const swapped = mine.filter(i => i.status === 'planned' && !i.attempts && Date.parse(i.scheduledAt) > now + 6 * HOUR && i.sig === signature(i) && weak(i)).map(i => i.id);
  const kept = mine.filter(i => !swapped.includes(i.id));
  const past = [...new Map([...history.filter(h => h.pageId === page.id), ...kept.filter(i => LIVE.has(i.status))].map(i => [i.id, i])).values()];
  const time = i => Date.parse(i.scheduledAt || i.publishedAt);
  const usedCombo = new Map(); past.forEach(i => usedCombo.set(comboKey(i), Math.max(usedCombo.get(comboKey(i)) || 0, time(i))));
  const usedCaption = new Set([...queue, ...history].filter(i => !swapped.includes(i.id)).map(i => captionKey(i.caption || '')));
  const elsewhere = new Set([...queue, ...history].filter(i => i.pageId !== page.id && Math.abs(time(i) - now) < 7 * DAY).map(comboKey));
  // Casts written for a story come first. When they are used up, borrow characters from the other stories.
  const side = k => [...new Set(pool.flatMap(s => s.cast?.[k] || []))], wideL = side('left'), wideR = side('right');
  // Generated stories are huge in number: offer a rotating window of unused ones plus every hand-made story.
  const told0 = new Set(past.map(i => i.storyId)), auto = pool.filter(s => s.auto), autoFree = auto.filter(s => !told0.has(s.id));
  const window = [...pool.filter(s => !s.auto), ...autoFree.slice(0, 60)];
  const all = (window.length ? window : pool).flatMap(s => (s.auto ? s.cast.left : wideL).flatMap(left => (s.auto ? s.cast.right : wideR).filter(x => x !== left).map(right => ({ story: s, own: !!(s.cast.left.includes(left) && s.cast.right.includes(right)), cast: { left, right }, key: comboKey({ storyId: s.id, cast: { left, right }, labels: s.labels }) }))));
  const { n, slots } = slotsFor(page), items = [];
  // Two hooks with the same shape (same first or last words) should not sit close together.
  const shapes = h => { const w = norm(h).split(' '); return [w.slice(0, 2).join(' '), w.slice(-2).join(' ')]; };
  const dayOf = i => (i.slotKey || '').slice(0, 10) || localParts(time(i), tz).date;

  const today = Date.parse(`${localParts(now, tz).date}T12:00:00Z`);
  for (let d = 0; d < Math.max(1, Math.min(14, settings.planDaysAhead)); d++) {
    const date = new Date(today + d * DAY).toISOString().slice(0, 10);
    const taken = new Set(kept.map(i => i.slotKey)), already = kept.filter(i => dayOf(i) === date).length;
    const open = slots.filter(s => !taken.has(`${date}T${s}`) && !kept.some(i => time(i) === zonedToUtc(date, s, tz)));
    const chosen = open.map(s => [sampleArm(arms, `slot:${s.slice(0, 2)}`, r), s]).sort((a, b) => b[0] - a[0]).slice(0, Math.max(0, n - already)).map(x => x[1]).sort();
    for (const slot of chosen) {
      const at = zonedToUtc(date, slot, tz);
      if (at <= now + 10 * 60e3) continue;
      const line = [...past, ...items].sort((a, b) => time(a) - time(b));
      const sameDay = line.filter(i => dayOf(i) === date);
      const prev = line.filter(i => time(i) < at).at(-1), next = line.find(i => time(i) > at);
      const samePair = (a, b) => a && ((a.cast.left === b.left && a.cast.right === b.right) || (a.cast.left === b.right && a.cast.right === b.left));
      let free = all.filter(c => !(usedCombo.has(c.key) && Math.abs(at - usedCombo.get(c.key)) < YEAR) && !sameDay.some(i => i.storyId === c.story.id) && !samePair(prev, c.cast) && !samePair(next, c.cast));
      if (!free.length) { warnings.push(`No unused story and character combination left for ${date} ${slot}. Add stories or characters.`); continue; }
      if (free.some(c => c.own)) free = free.filter(c => c.own);
      const told = new Map(); for (const i of line) if (Math.abs(at - time(i)) < YEAR) told.set(i.storyId, Math.max(told.get(i.storyId) || 0, time(i)));
      if (free.some(c => !told.has(c.story.id))) free = free.filter(c => !told.has(c.story.id));
      else { const oldest = Math.min(...free.map(c => told.get(c.story.id))); free = free.filter(c => told.get(c.story.id) === oldest); warnings.push('Every story has been told once this year. Stories now return with new characters. Add stories.'); }
      const lastUse = new Map(); for (const i of line) if (Math.abs(at - time(i)) < 20 * DAY) lastUse.set(i.storyId, Math.min(lastUse.get(i.storyId) ?? Infinity, Math.abs(at - time(i))));
      const memo = new Map(), s = k => memo.get(k) ?? (memo.set(k, sampleArm(arms, k, r)), memo.get(k));
      const explored = r() < settings.exploreRate;
      const tries = k => arms[k]?.n || 0;
      const score = c => {
        let v = explored ? 1.5 / (1 + tries(`theme:${c.story.theme}`)) + 1 / (1 + tries(castKey(c.cast))) + r()
          : 1.2 * s(`theme:${c.story.theme}`) + s(castKey(c.cast)) + 0.8 * s(`story:${c.story.id}`);
        v -= 0.35 * sameDay.filter(i => i.theme === c.story.theme).length;
        if (prev && [prev.cast.left, prev.cast.right].some(x => x === c.cast.left || x === c.cast.right)) v -= 0.3;
        if (lastUse.has(c.story.id)) v -= 0.8 * Math.exp(-lastUse.get(c.story.id) / (4 * DAY)); // let a story rest
        if (elsewhere.has(c.key)) v -= 0.5;
        return v;
      };
      let best, top = -Infinity; for (const c of free) { const v = score(c); if (v > top) { top = v; best = c; } }
      const { story, cast } = best, labels = [...story.labels];
      const top1 = (list, key) => list.map(x => [sampleArm(arms, key(x), r), x]).sort((a, b) => b[0] - a[0])[0][1];
      const hooks = (story.hooks?.length ? story.hooks : ['Same start. Very different ending.']).map(h => fill(h, story, cast, labels)).filter(h => !BAIT.test(h));
      const near = new Set(line.slice(-14).flatMap(i => shapes(i.hook || ''))), fresh = hooks.filter(h => !shapes(h).some(x => near.has(x)));
      const hook = top1(fresh.length ? fresh : hooks.length ? hooks : ['Same start. Very different ending.'], h => `hook:${hookKind(h)}`);
      const caption = buildCaption(story, cast, labels, hook, usedCaption, r);
      const item = {
        id: `${page.id}-${date.replaceAll('-', '')}-${slot.replace(':', '')}-${Math.floor(r() * 46656).toString(36).padStart(3, '0')}`,
        pageId: page.id, storyId: story.id, theme: story.theme, seed: 1 + Math.floor(r() * 2 ** 31 - 1), cast, labels, hook, caption, hashtags: cleanTags(story.tags, r),
        coverText: fill(story.coverText || hook, story, cast, labels), coverT: story.coverT ?? 0, dur: story.dur, style: top1(styles, x => `style:${x}`),
        musicMood: top1([...new Set([story.musicMood, ...settings.musicMoods].filter(Boolean))], x => `mood:${x}`), song: null,
        scheduledAt: new Date(at).toISOString(), slotKey: `${date}T${slot}`, status: 'planned', attempts: 0, error: null, permalink: null, mediaId: null, coverUrl: null, publishedAt: null,
        why: explain(story, cast, arms, explored),
      };
      item.sig = signature(item);
      items.push(item); usedCombo.set(best.key, at); usedCaption.add(captionKey(caption));
    }
  }
  const combosLeft = all.filter(c => !(usedCombo.has(c.key) && now - usedCombo.get(c.key) < YEAR)).length;
  const storiesLeft = pool.filter(s => !told0.has(s.id)).length;
  if (combosLeft < n * 14) warnings.push(`Only ${combosLeft} unused story and character combinations left (about ${Math.floor(combosLeft / n)} days). Add stories or characters.`);
  return { items, swapped, warnings: [...new Set(warnings)], combosLeft: auto.length ? storiesLeft : combosLeft };
}

export function validAi(x) {
  if (!x || typeof x !== 'object') return null;
  const s = (v, lo, hi) => typeof v === 'string' && v.trim().length >= lo && v.trim().length <= hi && !BAIT.test(v) && !/https?:|www\.|@\w|[<>{}]/i.test(v) ? v.trim() : null;
  const hook = s(x.hook, 8, 90), caption = s(x.caption, 20, 500);
  if (!hook || !caption || /#\w/.test(hook + caption) || /\n/.test(hook) || !Array.isArray(x.hashtags)) return null;
  const tags = [...new Set(x.hashtags.map(t => String(t).replace(/^#/, '').toLowerCase()))];
  return tags.length >= 3 && tags.length <= 5 && tags.every(t => /^[a-z0-9_]{2,30}$/.test(t)) ? { hook, caption, hashtags: tags } : null;
}
/** Optional fresher wording. Any problem leaves the built-in text in place. */
export async function aiPolish(items, settings, used = new Set()) {
  const key = secret(settings.aiKeySecret);
  if (!key || !/^[\w.-]+$/.test(settings.aiModel)) return 0;
  let n = 0;
  for (let i = 0; i < items.length; i += 8) {
    const batch = items.slice(i, i + 8);
    try {
      const ask = `Write Instagram Reel text for short cartoon stories where two animals make opposite choices. Return a JSON array with exactly ${batch.length} objects in the same order: {"hook","caption","hashtags"}.
hook: one line, 8-90 characters, tense and specific, true to the story. caption: 20-400 characters, 1-3 short plain sentences after the hook, ending in one real question or a reason to save it. hashtags: 4-5 relevant lowercase words without #.
Do not ask for likes, shares, tags or follows, do not use links, @names, or hashtags inside the text. Do not reveal the ending.
Stories: ${JSON.stringify(batch.map(b => ({ theme: b.theme, animals: [nice(b.cast.left), nice(b.cast.right)], choices: b.labels, currentHook: b.hook })))}`;
      const res = await fetch(`${process.env.GEMINI_BASE || 'https://generativelanguage.googleapis.com'}/v1beta/models/${settings.aiModel}:generateContent`, {
        method: 'POST', signal: AbortSignal.timeout(60000), headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ parts: [{ text: ask }] }], generationConfig: { responseMimeType: 'application/json', temperature: 1 } }),
      });
      if (!res.ok) return n;
      const out = JSON.parse((await res.json()).candidates[0].content.parts.map(p => p.text || '').join(''));
      if (!Array.isArray(out) || out.length !== batch.length) continue;
      out.forEach((o, j) => {
        const v = validAi(o); if (!v) return;
        const caption = `${v.hook}\n\n${v.caption}`, k = captionKey(caption);
        if (used.has(k)) return;
        used.add(k); Object.assign(batch[j], { hook: v.hook, caption, hashtags: v.hashtags }); batch[j].sig = signature(batch[j]); n++;
      });
    } catch { /* keep built-in text */ }
    await sleep(4000);
  }
  return n;
}

// ---- finished films from Block Town (repo two-coffees, folder blox). A page with "source": "blox" posts these instead of the cartoon stories.
export const FILMS = process.env.FILMS_URL || 'https://raw.githubusercontent.com/ShankarXD/two-coffees/main/blox/films.json';
const ASK = {
  comedy: ['How long would you last in this town?', 'What would your first day here look like?', 'Would you move here?', 'Which rule would you add?', 'Could you live with this rule for one week?'],
  motivation: ['What are you practicing when nobody is watching?', 'What number would be over your head?', 'What would you start today if nobody laughed?', 'How close were you the last time you stopped?', 'What is your plus one today?'],
  serious: ['Who came to your mind first?', 'What would you have done?', 'When did you last call them?', 'Would you still want to live in this town?', 'Did you see the ending coming?'],
};
const FILM_TAGS = { comedy: ['funnyanimation', 'comedy'], motivation: ['motivation', 'nevergiveup'], serious: ['emotionalstory', 'family'] };
export const JUDGE = 90; // films with this score from the judge are planned
export const SPARE = 80; // the best of the others, without a real fault, only for a place of the next three hours that would stay empty
// the question stands before the last paragraph, which holds the search words
const withAsk = (t, q) => { const p = t.split('\n\n'); return p.length > 2 ? [...p.slice(0, -1), q, p.at(-1)].join('\n\n') : `${t}\n\n${q}`; };
/** Put ready films into the open slots and into slots that still hold an old cartoon. Pure. Returns { items, swapped:[ids], warnings, combosLeft }. */
export function planFilms({ page, films, settings, queue, history, learn, now, random }) {
  const r = random, arms = learn?.arms || {}, tz = page.timezone || 'Asia/Kathmandu', time = i => Date.parse(i.scheduledAt || i.publishedAt);
  const mine = queue.filter(q => q.pageId === page.id), past = [...new Map([...history.filter(h => h.pageId === page.id), ...mine.filter(i => LIVE.has(i.status))].map(i => [i.id, i])).values()];
  const good = new Map(films.filter(f => f.mp4 && f.jpg && (f.score ?? 0) >= JUDGE && !f.spare).map(f => [f.id, f]));
  const second = new Map(films.filter(f => f.mp4 && f.jpg && f.spare && (f.score ?? 0) >= SPARE).map(f => [f.id, f]));
  const keep = i => i.film && (i.status !== 'planned' || (good.has(i.storyId) && i.judge >= JUDGE) || (second.has(i.storyId) && i.judge >= SPARE));
  const used = new Set(past.filter(keep).map(i => i.storyId)), ready = [...good.values()].filter(f => !used.has(f.id)), spares = [...second.values()].filter(f => !used.has(f.id)).sort((a, b) => b.score - a.score), items = [], swapped = [], warnings = [];
  const { n, slots } = slotsFor(page), captions = new Set([...queue, ...history].map(i => captionKey(i.caption || ''))), today = Date.parse(`${localParts(now, tz).date}T12:00:00Z`);
  for (let d = 0; d < Math.max(1, Math.min(14, settings.planDaysAhead)) && (ready.length || (spares.length && d < 2)); d++) {
    const date = new Date(today + d * DAY).toISOString().slice(0, 10);
    for (const slot of slots.slice(0, n).sort()) {
      const at = zonedToUtc(date, slot, tz), key = `${date}T${slot}`, there = mine.find(i => i.slotKey === key || time(i) === at);
      const from = ready.length ? ready : at <= now + 3 * 3600e3 ? spares : [];
      if (!from.length || at <= now + 30 * 60e3 || (there && (keep(there) || there.status !== 'planned' || there.attempts || there.creationId))) continue;
      const line = [...past.filter(keep), ...items].sort((a, b) => time(a) - time(b)), prev = line.filter(i => time(i) < at).at(-1), next = line.find(i => time(i) > at);
      // what works comes more often, but the mood still changes from reel to reel and older films go first
      const best = from === spares ? spares[0] : ready.map((f, k) => [sampleArm(arms, `theme:${f.mood}`, r) - (prev?.theme === f.mood || next?.theme === f.mood ? 2 : 0) - 0.08 * k, f]).sort((a, b) => b[0] - a[0])[0][1];
      from.splice(from.indexOf(best), 1);
      const asks = ASK[best.mood] || ASK.comedy, hook = `In this town: ${String((best.rule || [best.title]).join(' ')).toLowerCase()}`, text = unbait(best.caption || '') || cap(String(best.title).toLowerCase());
      let caption = '', k = Math.floor(r() * asks.length); for (let j = 0; j < asks.length; j++) { caption = withAsk(text, asks[(k + j) % asks.length]); if (!captions.has(captionKey(caption))) break; }
      const item = {
        id: `${page.id}-${date.replaceAll('-', '')}-${slot.replace(':', '')}-${best.id}`, pageId: page.id, storyId: best.id, title: best.title, film: { mp4: best.mp4, jpg: best.jpg }, theme: best.mood, seed: 1,
        cast: { left: 'block_town', right: best.mood }, labels: ['', ''], hook, caption, hashtags: best.tags?.length ? best.tags.map(t => t.replace('#', '')) : ['animation', '3danimation', 'animatedstory', ...(FILM_TAGS[best.mood] || ['storytime', 'shortstory'])], judge: best.score,
        coverText: (best.cover || []).join(' '), coverT: 0, dur: best.dur, style: 'block_town', musicMood: best.mood, song: null, scheduledAt: new Date(at).toISOString(), slotKey: key, status: 'planned', attempts: 0,
        error: null, permalink: null, mediaId: null, coverUrl: best.jpg, publishedAt: null, why: `Judge: ${best.score} of 100. Block Town, ${best.mood}. The moods take turns; what people watch longest comes more often.`,
      };
      item.sig = signature(item); items.push(item); captions.add(captionKey(caption)); if (there) swapped.push(there.id);
    }
  }
  if (films.length - used.size - items.length < 2) warnings.push('Few Block Town films are waiting. The film robot makes new ones on its own.');
  return { items, swapped, warnings, combosLeft: ready.length };
}
async function loadFilms() {
  for (let i = 0; i < 3; i++) try { const x = await fetch(`${FILMS}?${Date.now()}`, { signal: AbortSignal.timeout(30000) }); if (x.ok) { const f = await x.json(); if (Array.isArray(f)) return f; } } catch { await sleep(3000); }
  return [];
}

export async function runPlan({ now = Date.now(), random = rng((now ^ (Math.random() * 2 ** 31)) >>> 0) } = {}) {
  const settings = getSettings(), stories = await loadStories(), styles = await loadStyles();
  const queue = readJson('queue'), history = readJson('history'), learn = readJson('learn'), out = [], status = {};
  if (!settings.paused) for (const page of readJson('pages').filter(p => p.enabled && p.mode === 'engine')) {
    try {
      const more = [...queue, ...out.flatMap(o => o.items)];
      const res = page.source === 'blox' ? planFilms({ page, films: await loadFilms(), settings, queue: more, history, learn, now, random }) : planPage({ page, stories, styles, settings, queue: more, history, learn, now, random });
      out.push(res); status[page.id] = { planned: res.items.length, replaced: res.swapped.length, combosLeft: res.combosLeft, warnings: res.warnings };
    } catch (e) { status[page.id] = { planned: 0, warnings: [`Planning failed: ${redact(e)}`] }; }
  }
  const items = out.flatMap(o => o.items), swapped = new Set(out.flatMap(o => o.swapped));
  await aiPolish(items.filter(i => !i.film), settings, new Set([...queue, ...history].map(i => captionKey(i.caption || ''))));
  await commitState(`plan: ${items.length} reels`, st => {
    const drop = i => swapped.has(i.id) && i.status === 'planned' && i.sig === signature(i);
    const old = i => ['published', 'failed', 'skipped'].includes(i.status) && Date.parse(i.scheduledAt) < now - 14 * DAY;
    const keep = st.queue.filter(i => !drop(i) && !old(i)), have = new Set(keep.map(i => `${i.pageId}|${i.slotKey}`));
    st.queue = [...keep, ...items.filter(i => !have.has(`${i.pageId}|${i.slotKey}`))].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
    st.status = { ...st.status, lastPlanAt: new Date(now).toISOString(), pages: status };
  });
  log(`Planned ${items.length} reels, replaced ${swapped.size} weak picks.`, status);
  return { items, status };
}
if (isMain(import.meta.url)) runPlan().catch(e => { log(e); process.exitCode = 1; });
