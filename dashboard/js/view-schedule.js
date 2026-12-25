import { h, icon, dayKey, addDays, fmtKey, dayName, time, plural, busy } from './util.js';
import { S, items, tzOf, page, run } from './store.js';
import { itemRow, openItem, thumb, demoTag, pip, nameOf } from './parts.js';
let first = null, sel = null;
export function schedule(cleanup, redraw) {
  const tz = tzOf(S.page), today = dayKey(Date.now(), tz); first ??= today; sel ??= today;
  const all = items(), of = k => all.filter(x => dayKey(x.at, tzOf(x.pageId)) === k), days = [...Array(7)].map((_, i) => addDays(first, i)), list = of(sel);
  const go = n => { first = addDays(first, n); sel = first; redraw(); };
  return [h('div', { class: 'sechead' }, h('h1', {}, 'Schedule'), demoTag(), h('span', { class: 'grow' }),
      h('button', { class: 'btn', onclick: e => busy(e.currentTarget, () => run('plan.yml', {}, 'Started. New reels will show here in a few minutes.')) }, icon('dice'), 'Plan more reels')),
    h('div', { class: 'weekbar' }, h('button', { class: 'iconbtn', 'aria-label': 'Week before', onclick: () => go(-7) }, icon('left')), h('p', {}, `${fmtKey(days[0], { day: 'numeric', month: 'short' })} to ${fmtKey(days[6], { day: 'numeric', month: 'short', year: 'numeric' })}`), h('button', { class: 'iconbtn', 'aria-label': 'Week after', onclick: () => go(7) }, icon('right')), first !== today && h('button', { class: 'btn small ghost', onclick: () => { first = sel = today; redraw(); } }, 'Back to today')),
    h('div', { class: 'week' }, days.map(k => { const xs = of(k); return h('div', { class: 'day' + (k === sel ? ' on' : '') + (k === today ? ' today' : '') },
      h('button', { class: 'dayhead', 'aria-pressed': String(k === sel), 'aria-label': `${dayName(k, tz)}, ${plural(xs.length, 'post')}`, onclick: () => { sel = k; redraw(); } }, h('span', {}, fmtKey(k, { weekday: 'short' })), h('b', {}, fmtKey(k, { day: 'numeric' })), h('small', {}, xs.length || '')),
      h('div', { class: 'daylist' }, xs.slice(0, 9).map(x => h('button', { class: 'chip', title: nameOf(x), onclick: () => openItem(x) }, thumb(x, 'xs'), h('span', {}, h('b', {}, time(x.at, tzOf(x.pageId))), h('small', {}, nameOf(x))), pip(x.status))), xs.length > 9 && h('button', { class: 'more', onclick: () => { sel = k; redraw(); document.getElementById('daylist')?.scrollIntoView({ block: 'start' }); } }, `${xs.length - 9} more`))); })),
    h('section', { id: 'daylist' }, h('div', { class: 'sechead' }, h('h2', {}, dayName(sel, tz)), h('p', { class: 'hint' }, plural(list.length, 'post')), demoTag()),
      list.length ? h('ol', { class: 'timeline wide' }, list.map(x => itemRow(x))) : h('div', { class: 'empty' }, h('p', {}, sel < today ? 'Nothing was posted on this day.' : S.page !== 'all' && page(S.page)?.mode === 'monitor' ? 'No scheduled posts found on this page. The engine checks for new ones often.' : `Nothing here yet. The engine plans ${plural(S.data.settings.planDaysAhead, 'day')} ahead, so later days fill up by themselves.`), sel >= today && h('a', { class: 'btn', href: '#studio' }, 'Add a reel')))];
}
