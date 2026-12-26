import { h, num, hourOf, title, when, seg, select, plural } from './util.js';
import { storyName } from './engine.js';
import { S, items, tzOf } from './store.js';
import { bars, columns } from './charts.js';
import { demoTag, openItem, thumb, nameOf, secs } from './parts.js';
let days = 7, metric = 'views';
const M = [['views', 'Views'], ['avgWatch', 'Average watch'], ['shares', 'Shares'], ['saves', 'Saves']];
export function results(cleanup, redraw) {
  const since = Date.now() - days * 864e5, all = items().filter(x => x.metrics && x.status === 'published' && Date.parse(x.at) > since), own = all.filter(x => !x.ext && !x.post);
  const fmt = metric === 'avgWatch' ? secs : num, name = M.find(m => m[0] === metric)[1].toLowerCase(), v = x => x.metrics[metric];
  const sum = k => { const a = all.map(x => x.metrics[k]).filter(n => n != null); return a.length ? a.reduce((p, n) => p + n, 0) : null; };
  const wv = all.filter(x => x.metrics.avgWatch != null), avg = wv.length ? wv.reduce((p, x) => p + x.metrics.avgWatch, 0) / wv.length : null;
  const group = keyf => { const m = new Map(); for (const x of own) { if (v(x) == null) continue; for (const k of [keyf(x)].flat()) if (k != null && k !== '') { const g = m.get(k) || { label: k, s: 0, n: 0 }; g.s += v(x); g.n++; m.set(k, g); } } return [...m.values()].map(g => ({ label: g.label, value: g.s / g.n, n: g.n, note: g.n < 3 ? `Only ${plural(g.n, 'reel')}, too early to be sure` : `Average of ${g.n} reels` })); };
  const top = f => group(f).sort((a, b) => b.value - a.value).slice(0, 6);
  const card = (t, body) => h('section', { class: 'panel' }, h('div', { class: 'sechead' }, h('h2', {}, t), demoTag()), h('p', { class: 'hint' }, `${M.find(m => m[0] === metric)[1]} per reel, on average`), body);
  const blank = t => h('p', { class: 'hint pad' }, t);
  const hours = group(x => hourOf(x.at, tzOf(x.pageId))).sort((a, b) => a.label - b.label).map(r => ({ ...r, label: r.label === 0 ? '12a' : r.label < 12 ? r.label + 'a' : r.label === 12 ? '12p' : r.label - 12 + 'p' }));
  const songs = top(x => x.song?.title), rows = [...all].filter(x => v(x) != null).sort((a, b) => v(b) - v(a));
  const head = [h('div', { class: 'sechead' }, h('h1', {}, 'Results'), demoTag()), h('div', { class: 'filters scrollx' }, seg([[7, '7 days'], [30, '30 days'], [90, '90 days']], days, d => { days = d; redraw(); }, 'Time'), seg(M, metric, m => { metric = m; redraw(); }, 'What to measure'))];
  if (!all.length) return [...head, h('div', { class: 'empty big' }, h('h2', {}, 'No results yet'), h('p', {}, `Numbers come from Instagram and Facebook about ${S.data.settings.minHoursBeforeScoring} hours after a reel is posted. Nothing is guessed here.`), h('a', { class: 'btn', href: '#schedule' }, 'See the schedule'))];
  return [...head,
    h('dl', { class: 'stats' }, [['Views', num(sum('views'))], ['Average watch', secs(avg)], ['Shares', num(sum('shares'))], ['Saves', num(sum('saves'))], ['Reels counted', all.length]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))),
    h('div', { class: 'charts' }, card('Top stories', bars(top(x => storyName(x.storyId)), fmt)), card('Top characters', bars(top(x => [title(x.cast?.left), title(x.cast?.right)]), fmt)),
      card('Best hours', hours.length ? columns(hours, fmt) : blank('Not enough posts yet.')), card('Top songs', songs.length ? bars(songs, fmt) : blank('No Instagram song was used in these reels.'))),
    h('section', {}, h('div', { class: 'sechead' }, h('h2', {}, `Reels by ${name}`), demoTag()), h('div', { class: 'tablewrap' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Reel'), M.map(m => h('th', { scope: 'col', class: m[0] === metric ? 'on' : '' }, m[1])))),
      h('tbody', {}, rows.slice(0, 40).map(x => h('tr', {}, h('th', { scope: 'row' }, h('button', { class: 'tcell', onclick: () => openItem(x) }, thumb(x, 'xs'), h('span', {}, h('strong', {}, nameOf(x)), h('small', {}, when(x.at, tzOf(x.pageId)))))), M.map(m => h('td', {}, m[0] === 'avgWatch' ? secs(x.metrics.avgWatch) : num(x.metrics[m[0]]))))))), rows.length > 40 && h('p', { class: 'hint pad' }, `The best 40 of ${rows.length} reels.`)))];
}
