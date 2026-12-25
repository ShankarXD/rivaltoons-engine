import { h, icon, title, busy, field, select, seg, localInput, zonedToISO, when, ago, safeUrl } from './util.js';
import { engine, themes, storyName, story } from './engine.js';
import { S, enginePages, draft, nextFree, save, run, page, isRepeat, REPEAT } from './store.js';
import { playerBox, castFields, thumb, demoTag } from './parts.js';
let theme = 'all', cur = null, target = null;
export function studio(cleanup) {
  if (!cur || !story(cur.storyId)) cur = draft(engine.stories[0], null);
  const ps = enginePages(); if (!ps.some(p => p.id === target)) target = (ps.find(p => p.id === S.page) || ps[0])?.id;
  const box = playerBox(cur); cleanup(() => box.destroy());
  const name = h('h2'), hook = h('p', { class: 'hookline' }), castSlot = h('div'), grid = h('div', { class: 'stories' }), filt = h('div', { class: 'scrollx' }), at = h('input', { type: 'datetime-local' });
  const pg = ps.length ? select(ps.map(p => [p.id, p.name]), target, { onchange: e => { target = e.target.value; setTime(); } }) : null;
  const setTime = () => { const p = page(target); if (p) at.value = localInput(nextFree(p), p.timezone); };
  const drawCast = () => castSlot.replaceChildren(castFields(story(cur.storyId), cur, () => box.update(cur)));
  const show = () => { name.textContent = storyName(cur.storyId); hook.textContent = cur.hook; drawCast(); box.update(cur); grid.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === cur.storyId))); };
  const choose = (st, jump) => { cur = draft(st, null); show(); if (jump && innerWidth < 1000) stage.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const gallery = () => {
    filt.replaceChildren(seg([['all', 'All'], ...themes().map(t => [t, title(t)])], theme, v => { theme = v; gallery(); }, 'Story theme'));
    grid.replaceChildren(...engine.stories.filter(s => theme === 'all' || s.theme === theme).map(s => h('button', { class: 'storycard', data: { id: s.id }, 'aria-pressed': String(s.id === cur.storyId), onclick: () => choose(s, true) }, thumb({ storyId: s.id, labels: s.labels, seed: 1 }), h('span', {}, h('strong', {}, storyName(s.id)), h('small', {}, title(s.theme))))));
  };
  const addIt = async () => {
    const p = page(target); if (!at.value) throw new Error('Choose a date and time.');
    if (cur.labels.some(l => !l.trim())) throw new Error('Write a word for both sides.');
    if (cur.cast.left === cur.cast.right) throw new Error('Choose two different characters.');
    const iso = zonedToISO(at.value, p.timezone); if (Date.parse(iso) < Date.now()) throw new Error('This time is in the past. Choose a later time.');
    const it = { ...cur, id: draft(story(cur.storyId), p).id, pageId: p.id, scheduledAt: iso };
    if (S.mode === 'live' && isRepeat(it)) throw new Error(REPEAT);
    await save('queue', q => [...q, it], 'Add reel', `Added for ${when(iso, p.timezone)}.`); // emit() redraws and picks the next free time
  };
  const stage = h('section', { class: 'studio-stage' }, box.el, h('div', { class: 'stack' }, h('div', { class: 'row wrap' }, name, demoTag()), hook, castSlot,
    h('button', { class: 'btn', onclick: () => choose(story(cur.storyId)) }, icon('dice'), 'Surprise me'),
    ps.length ? h('div', { class: 'stack' }, field('Page', pg), field('Post time', at), h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: e => busy(e.currentTarget, addIt) }, icon('plus'), 'Add to schedule'),
      h('button', { class: 'btn', onclick: e => busy(e.currentTarget, () => run('render-preview.yml', { storyId: cur.storyId, left: cur.cast.left, right: cur.cast.right, labels: cur.labels.join('|'), seed: String(cur.seed) }, 'Started. The test video will be ready in about 5 minutes. Nothing is posted.')) }, 'Render test video')))
      : h('div', { class: 'empty' }, h('p', {}, 'Add a page first. Then you can schedule reels to it.'), h('a', { class: 'btn primary', href: '#pages' }, 'Add a page'))));
  const tests = S.data.previews.filter(p => safeUrl(p.videoUrl || '')).slice(0, 6);
  gallery(); show(); setTime();
  return [h('div', { class: 'sechead' }, h('h1', {}, 'Studio')), h('div', { class: 'studio' }, stage, h('div', { class: 'stack lg' },
    h('section', {}, h('div', { class: 'sechead' }, h('h2', {}, 'Stories')), filt, grid),
    tests.length > 0 && h('section', {}, h('div', { class: 'sechead' }, h('h2', {}, 'Test videos')), h('div', { class: 'tests' }, tests.map(t => h('figure', {}, h('video', { src: safeUrl(t.videoUrl), poster: safeUrl(t.coverUrl || '') || '', controls: true, playsInline: true, preload: 'none' }), h('figcaption', {}, `${storyName(t.storyId || 'test')}, ${ago(t.at)}`)))))))];
}
