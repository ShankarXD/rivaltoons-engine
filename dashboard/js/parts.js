// Pieces shared by several views: status marks, covers, the live player, the reel editor.
import { h, add, icon, title, time, when, num, plural, localInput, zonedToISO, busy, dialog, field, select, ask, safeUrl, safeHex } from './util.js';
import { engine, story, storyName, cover, drawPlaceholder, postSlides } from './engine.js';
import { S, page, tzOf, editItem, editPost, run, draft, isRepeat, REPEAT } from './store.js';

const ST = { planned: ['clock', 'Planned'], rendering: ['refresh', 'Being made'], published: ['check', 'Posted'], failed: ['x', 'Failed'], skipped: ['skip', 'Skipped'] };
export const status = s => { const [i, t] = ST[s] || ST.planned; return h('span', { class: 'st st-' + (ST[s] ? s : 'planned') }, icon(i), t); };
export const pip = s => h('span', { class: 'pip st-' + s, title: (ST[s] || ST.planned)[1] }, icon((ST[s] || ST.planned)[0]));
export const demoTag = () => S.mode === 'demo' && h('span', { class: 'demo' }, 'Demo data');
export const dot = p => h('i', { class: 'dot', style: { background: safeHex(p?.accent) } });
const KIND = { comic: 'Comic story', tips: 'Tips', quote: 'Quote', which: 'Quiz' };
export const nameOf = it => it.post || it.film ? it.title : it.ext ? (it.message || 'Post without text') : storyName(it.storyId);
export const casts = it => `${title(it.cast?.left)} against ${(it.cast?.right || '').replace(/[_-]/g, ' ')}`;
export const pageStatus = p => p.mode === 'monitor' ? 'Watch only' : p.enabled ? `${plural(p.reelsPerDay || 0, 'reel')} a day` : 'Turned off';

// A cover picture. Real cover if the engine posted one, else drawn here.
export function thumb(it, cls = '') {
  const box = h('span', { class: 'cover ' + cls });
  if (it.ext) { const u = it.thumb && safeUrl(it.thumb); box.classList.add('ext'); box.append(u ? h('img', { src: u, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', onerror: e => e.target.replaceWith(icon('pages')) }) : icon('pages')); return box; }
  const u = it.coverUrl && safeUrl(it.coverUrl);
  const draw = it.post ? () => postSlides(it.key, 1).then(([k]) => k && box.replaceChildren(k)).catch(() => box.replaceChildren(icon('pages'))) : () => cover(it).then(c => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); box.replaceChildren(k); });
  if (u) box.append(h('img', { src: u, alt: '', loading: 'lazy', onerror: draw })); else new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); draw(); } }, { rootMargin: '200px' }).observe(box);
  return box;
}

// Live animated preview. update() swaps characters or labels while it runs.
export function playerBox(first) {
  let p = null, gen = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, spec = first, raf, dead;
  const note = h('p', { class: 'hint' }), range = h('input', { type: 'range', min: 0, max: 1, step: .001, value: '0', 'aria-label': 'Move through the video' });
  const btn = h('button', { class: 'iconbtn', type: 'button', onclick: () => { playing = !playing; sync(); } });
  const stage = h('div', { class: 'phone' }), bar = h('div', { class: 'pbar' }, btn, range);
  const el = h('div', { class: 'player' }, stage, bar, note);
  let t0 = 0, held = 0;
  const now = () => typeof p?.time === 'number' ? p.time : (performance.now() - t0) / 1000 % (p?.duration || 1);
  const sync = () => { btn.replaceChildren(icon(playing ? 'pause' : 'play')); btn.setAttribute('aria-label', playing ? 'Pause' : 'Play'); if (!p) return; if (playing) { t0 = performance.now() - held * 1000; p.play(); loop(); } else { held = now(); p.pause(); cancelAnimationFrame(raf); } };
  const loop = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (dead || !playing || !p) return; range.value = now() / p.duration; loop(); }); };
  range.addEventListener('input', () => { if (!p) return; playing = false; sync(); held = range.value * p.duration * .9999; p.seek(held); });
  async function update(sp) {
    spec = sp; const my = ++gen; cancelAnimationFrame(raf); p?.destroy?.(); p = null; held = 0;
    const cv = h('canvas', { width: 1080, height: 1920, role: 'img', 'aria-label': `Preview of ${storyName(sp.storyId)}` }); stage.replaceChildren(cv);
    if (!engine.createPlayer || !story(sp.storyId)) { bar.hidden = true; drawPlaceholder(cv, sp); note.textContent = engine.ready ? 'This story is not in the engine any more, so there is no preview.' : 'Sample picture. The live animation shows here when the drawing engine is in the repo.'; return; }
    try {
      const x = await engine.createPlayer(cv, { storyId: sp.storyId, cast: sp.cast, labels: sp.labels, seed: sp.seed });
      if (dead || my !== gen) return x.destroy?.();
      p = x; bar.hidden = false; note.textContent = ''; sync(); if (!playing) p.seek(held = story(sp.storyId).coverT ?? 0);
    } catch (e) { console.warn(e); bar.hidden = true; drawPlaceholder(cv, sp); note.textContent = 'The animation could not start. This is a sample picture.'; }
  }
  update(spec);
  return { el, update, destroy() { dead = true; cancelAnimationFrame(raf); p?.destroy?.(); } };
}

// Character and label inputs, used in the editor and the Studio.
export function castFields(st, val, onchange) {
  const opt = (list, v, side) => [...new Set([v, ...(list || []), ...engine.stories.flatMap(s => s.cast?.[side] || [])])].filter(Boolean).map(x => [x, title(x)]);
  const mk = (i, side) => [
    field(i ? 'Right character' : 'Left character', select(opt(st?.cast?.[side], val.cast[side], side), val.cast[side], { onchange: e => { val.cast = { ...val.cast, [side]: e.target.value }; onchange(); } })),
    field(i ? 'Right word' : 'Left word', h('input', { type: 'text', maxLength: 14, value: val.labels[i], oninput: e => { val.labels = val.labels.map((x, j) => j === i ? e.target.value.toUpperCase() : x); clearTimeout(mk.t); mk.t = setTimeout(onchange, 500); } }))];
  return h('div', { class: 'grid2 castf' }, h('div', { class: 'corner left' }, mk(0, 'left')), h('div', { class: 'corner right' }, mk(1, 'right')));
}
export const parseTags = s => [...new Set(String(s).split(/[\s,#]+/).map(x => x.replace(/[^\p{L}\p{N}_]/gu, '').toLowerCase()).filter(Boolean))];

function openPost(it) {
  const tz = tzOf(it.pageId), m = it.metrics, link = it.permalink && safeUrl(it.permalink), strip = h('div', { class: 'slides', tabIndex: 0, 'aria-label': 'Pictures' }, h('p', { class: 'hint' }, 'Drawing the pictures...')); let d;
  postSlides(it.key).then(k => strip.replaceChildren(...k)).catch(() => strip.replaceChildren(h('p', { class: 'hint' }, 'The pictures could not be drawn here.')));
  const waiting = ['planned', 'failed', 'skipped'].includes(it.status);
  d = dialog(it.title, h('div', { class: 'stack' }, h('div', { class: 'row wrap' }, status(it.status), h('span', { class: 'row tight' }, dot(page(it.pageId)), page(it.pageId)?.name)), it.error && h('p', { class: 'alert bad' }, icon('x'), h('span', {}, it.error)), strip,
    h('p', { class: 'pre' }, it.caption), h('p', { class: 'hint' }, (it.hashtags || []).map(t => '#' + t).join(' ')),
    h('dl', { class: 'facts' }, [['Time', when(it.at, tz)], ['Type', `${KIND[it.type]}, ${plural(it.slides, 'picture')}`], m && ['Views', num(m.views)], m && ['Likes', num(m.likes)], m && ['Shares', num(m.shares)], m && ['Saves', num(m.saves)]].filter(Boolean).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))),
    link && h('a', { class: 'btn', href: link, target: '_blank', rel: 'noopener noreferrer' }, icon('open'), 'Open the post'),
    waiting && h('div', { class: 'row wrap' }, h('button', { class: 'btn primary', onclick: e => busy(e.currentTarget, () => run('posts.yml', { item: it.id }, 'Started. The post is live in about 3 minutes.')) }, 'Post now'),
      h('button', { class: 'btn', onclick: e => busy(e.currentTarget, async () => { await editPost(it.id, it.status === 'skipped' ? { status: 'planned' } : { status: 'skipped' }, 'Change image post', it.status === 'skipped' ? 'Back in the schedule.' : 'Skipped.'); d?.close?.(); }) }, it.status === 'skipped' ? 'Use again' : 'Skip'))));
  return d;
}
export function openItem(it) {
  if (it.post) return openPost(it);
  if (it.ext) return dialog('Post from another tool', h('div', { class: 'stack' }, h('div', { class: 'row top' }, thumb(it, 'md'), h('div', { class: 'stack sm grow' }, status(it.status), h('p', { class: 'pre' }, it.message || 'No text'), h('p', { class: 'hint' }, `${page(it.pageId)?.name}, ${when(it.at, tzOf(it.pageId))}`))), h('p', { class: 'hint' }, 'This page is watch only. To change this post, open the tool that made it, or Meta Business Suite.')));
  const tz = tzOf(it.pageId), st = story(it.storyId), done = it.status === 'published' || it.status === 'rendering';
  let val = { cast: { ...it.cast }, labels: [...(it.labels || ['', ''])], seed: it.seed, hook: it.hook, coverText: it.coverText, storyId: it.storyId }, d;
  const box = playerBox({ ...val }), body = h('div', { class: 'editor' }), form = h('div', { class: 'stack' });
  body.append(box.el, form);
  const link = safeUrl(it.permalink || ''), m = it.metrics;
  const head = [h('div', { class: 'row wrap' }, status(it.status), h('span', { class: 'row tight' }, dot(page(it.pageId)), page(it.pageId)?.name), demoTag()),
    it.error && h('p', { class: 'alert bad' }, icon('x'), h('span', {}, it.error))];
  if (done) {
    add(form, head, h('p', {}, h('strong', {}, it.hook)), h('p', { class: 'pre' }, it.caption), h('p', { class: 'hint' }, (it.hashtags || []).map(t => '#' + String(t).replace(/^#/, '')).join(' ')),
      h('dl', { class: 'facts' }, [['Time', when(it.at || it.scheduledAt, tz)], ['Characters', casts(it)], ['Song', it.song ? `${it.song.title}, ${it.song.artist}` : 'Beat made by the engine'], m && ['Views', num(m.views)], m && ['Shares', num(m.shares)], m && ['Saves', num(m.saves)], m?.avgWatch != null && ['Average watch', secs(m.avgWatch)], it.why && ['Why this reel', it.why]].filter(Boolean).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))),
      link ? h('a', { class: 'btn', href: link, target: '_blank', rel: 'noopener noreferrer' }, icon('open'), 'Open the post') : '');
  } else {
    const cap = h('textarea', { rows: 6, maxLength: 2200, value: it.caption || '' }), tags = h('input', { type: 'text', value: (it.hashtags || []).map(t => '#' + String(t).replace(/^#/, '')).join(' '), autocapitalize: 'off' }), at = h('input', { type: 'datetime-local', value: localInput(it.scheduledAt, tz) });
    const castSlot = h('div'), hook = h('p', { class: 'hookline' }, val.hook), refresh = () => box.update({ ...val });
    const cast = () => castSlot.replaceChildren(castFields(st, val, refresh)); cast();
    const patch = () => {
      if (!at.value) throw new Error('Choose a date and time.');
      const iso = zonedToISO(at.value, tz); if (iso !== new Date(it.scheduledAt).toISOString() && Date.parse(iso) < Date.now()) throw new Error('This time is in the past. Choose a later time, or use "Post now".');
      if (val.labels.some(l => !l.trim())) throw new Error('Write a word for both sides.');
      if (val.cast.left === val.cast.right) throw new Error('Choose two different characters.');
      const changed = JSON.stringify([val.cast.left, val.cast.right, val.labels]) !== JSON.stringify([it.cast?.left, it.cast?.right, it.labels]);
      if (S.mode === 'live' && changed && isRepeat({ ...it, cast: val.cast, labels: val.labels })) throw new Error(REPEAT);
      return { caption: cap.value.trim(), hashtags: parseTags(tags.value).slice(0, 5), scheduledAt: iso, cast: val.cast, labels: val.labels.map(l => l.trim()), seed: val.seed, hook: val.hook, coverText: val.coverText, ...(it.status === 'failed' && { status: 'planned', attempts: 0, error: null }) };
    };
    const reshuffle = () => { if (!st) return; let L = draft(st, page(it.pageId)); for (let i = 0; i < 25 && isRepeat({ ...it, cast: L.cast, labels: L.labels }); i++) L = draft(st, page(it.pageId)); val = { ...val, cast: L.cast, seed: L.seed, hook: L.hook, coverText: L.coverText, labels: L.labels }; cap.value = L.caption; hook.textContent = L.hook; cast(); refresh(); };
    add(form, head, hook, castSlot,
      field('Caption', cap), field('Hashtags', tags, 'Instagram works best with up to 5. Only the first 5 are used.'),
      field('Post time', at, `Time in ${tz.split('/').pop().replace(/_/g, ' ')}.`),
      h('p', { class: 'songline' }, icon('song'), it.song ? `${it.song.title}, ${it.song.artist}` : 'The song is chosen when the reel is made.'),
      it.why && h('p', { class: 'hint' }, 'Why this reel: ' + it.why),
      h('div', { class: 'actions' },
        it.status === 'skipped' ? h('button', { class: 'btn primary', onclick: e => busy(e.currentTarget, async () => { await editItem(it.id, { status: 'planned' }, 'Put reel back', 'The reel is back in the schedule.'); d.close(); }) }, 'Put back in schedule')
          : h('button', { class: 'btn primary', onclick: e => busy(e.currentTarget, async () => { await editItem(it.id, patch(), 'Edit reel', 'Changes saved.'); d.close(); }) }, 'Save changes'),
        h('button', { class: 'btn', disabled: !st, onclick: reshuffle, title: 'New characters, hook and look for the same story' }, icon('dice'), 'Reshuffle'),
        it.status !== 'skipped' && h('button', { class: 'btn', onclick: async e => { const b = e.currentTarget; if (await ask('Post this reel now?', `It goes to ${page(it.pageId)?.name} in a few minutes. A posted reel is public.`, 'Post now', false)) busy(b, async () => { await editItem(it.id, patch(), 'Save before posting'); await run('publish.yml', { item: it.id }, 'Started. The reel will be posted in a few minutes.'); d.close(); }); } }, icon('play'), 'Post now'),
        it.status !== 'skipped' && h('button', { class: 'btn ghost', onclick: e => busy(e.currentTarget, async () => { await editItem(it.id, { status: 'skipped' }, 'Skip reel', 'Skipped. This reel will not be posted.'); d.close(); }) }, icon('skip'), 'Skip')));
  }
  d = dialog(storyName(it.storyId), body, { wide: true, onclose: () => box.destroy() });
}
export const secs = v => v == null ? 'None yet' : (+v).toFixed(1) + ' s';
export const itemRow = (it, showDay) => h('li', {}, h('button', { class: 'reel', onclick: () => openItem(it) },
  h('span', { class: 'rt' }, h('b', {}, time(it.at, tzOf(it.pageId))), showDay && h('small', {}, showDay)), thumb(it),
  h('span', { class: 'rb' }, h('strong', {}, nameOf(it)), h('span', { class: 'rh' }, it.ext ? (it.status === 'published' ? 'Posted' : 'Scheduled') + ' by another tool' : it.post ? `${KIND[it.type]}, ${plural(it.slides, 'picture')}` : it.hook), h('span', { class: 'rm' }, status(it.status), h('span', { class: 'row tight' }, dot(page(it.pageId)), page(it.pageId)?.name)))));
