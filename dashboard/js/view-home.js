import { h, icon, dayKey, time, when, num, ago, plural } from './util.js';
import { cover } from './engine.js';
import { S, items, tzOf, page, tokenInfo } from './store.js';
import { setup } from './setup.js';
import { itemRow, openItem, pip, demoTag, nameOf, thumb } from './parts.js';

export function home(cleanup) {
  const all = items(), now = Date.now(), isToday = x => dayKey(x.at, tzOf(x.pageId)) === dayKey(now, tzOf(x.pageId));
  const today = all.filter(isToday), live = all.filter(x => (x.status === 'planned' || x.status === 'rendering') && Date.parse(x.at) > now - 9e5);
  const next = live.find(x => !x.ext && !x.post) || live.find(x => !x.post), fan = [...all.filter(x => !x.ext && !x.post && x.status === 'published').slice(-2), ...live.filter(x => !x.ext && !x.post).slice(0, 7)];
  const count = s => today.filter(x => x.status === s).length, paused = S.data.settings.paused;

  // hero
  const clock = h('p', { class: 'clock' }), fanBox = h('div', { class: 'fan' }), label = h('p', { class: 'fanlabel' });
  const tick = () => { if (!next) return; const s = Math.max(0, (Date.parse(next.at) - Date.now()) / 1000 | 0), p = n => String(n).padStart(2, '0'); clock.textContent = s ? `${p(s / 3600 | 0)}:${p((s / 60 | 0) % 60)}:${p(s % 60)}` : 'Now'; };
  if (next) { tick(); const t = setInterval(tick, 1000); cleanup(() => clearInterval(t)); }
  const start = Math.max(0, fan.indexOf(next)); let at = start, gl = null;
  const focus = i => { at = i; const x = fan[i]; if (!x) return; label.replaceChildren(h('strong', {}, nameOf(x)), h('span', {}, `${x.status === 'published' ? 'Posted' : 'Goes out'} ${when(x.at, tzOf(x.pageId))}`)); layout(); };
  const cards = fan.map((x, i) => h('button', { class: 'fcard', 'aria-label': `Open ${nameOf(x)}`, onclick: () => i === at ? openItem(x) : (gl ? gl.go(i) : focus(i)) }, thumb(x)));
  const layout = () => cards.forEach((c, i) => { const d = i - at; c.style.setProperty('--d', d); c.style.setProperty('--a', Math.abs(d)); c.style.zIndex = 20 - Math.abs(d); c.classList.toggle('far', Math.abs(d) > 3); });
  const step = d => gl ? gl.go(at + d) : focus(Math.max(0, Math.min(fan.length - 1, at + d)));
  const hero = h('section', { class: 'hero' + (fan.length ? '' : ' plain'), 'aria-label': 'Next reel' }, h('div', { class: 'split', 'aria-hidden': 'true' }),
    h('div', { class: 'herotext' },
      paused ? [h('h1', {}, 'Everything is paused'), h('p', {}, 'No reel will be posted until you turn it on again.'), h('a', { class: 'btn ink', href: '#settings' }, 'Open settings')]
        : next ? [h('h1', {}, 'Next reel in'), clock, h('p', { class: 'nexthook' }, next.ext ? next.message : next.hook), h('button', { class: 'btn ink', onclick: () => openItem(next) }, 'See this reel')]
          : [h('h1', {}, 'No reel is waiting'), h('p', {}, S.data.pages.length ? 'The engine plans new reels every day. You can also add one yourself.' : 'Add your Instagram or Facebook page to begin.'), h('a', { class: 'btn ink', href: S.data.pages.length ? '#studio' : '#pages' }, S.data.pages.length ? 'Make a reel' : 'Add a page')], demoTag()),
    fan.length > 0 && h('div', { class: 'fanwrap' }, fanBox, h('div', { class: 'fanbar' }, h('button', { class: 'iconbtn ink', 'aria-label': 'Earlier reel', onclick: () => step(-1) }, icon('left')), label, h('button', { class: 'iconbtn ink', 'aria-label': 'Later reel', onclick: () => step(1) }, icon('right')))));
  if (fan.length) {
    fanBox.append(...cards); focus(start);
    let dead = false; cleanup(() => { dead = true; gl?.destroy(); });
    const conn = navigator.connection; if (!conn?.saveData) Promise.all(fan.map(cover)).then(async cs => {
      if (dead) return; const { mountHero } = await import('./hero3d.js'); if (dead) return;
      const host = h('div', { class: 'gl' }); fanBox.append(host);
      try { gl = await mountHero(host, cs, { start: at, onpick: i => openItem(fan[i]), onfocus: focus }); if (dead) return gl.destroy(); fanBox.classList.add('is3d'); cards.forEach(c => c.tabIndex = -1);
        host.addEventListener('herolost', () => { fanBox.classList.remove('is3d'); cards.forEach(c => c.tabIndex = 0); gl = null; host.remove(); });
      } catch (e) { console.info('3D is not available, using the flat fan.', e?.message); host.remove(); gl = null; }
    });
  }

  // alerts
  const failed = all.filter(x => x.status === 'failed' && Date.parse(x.at) > now - 2 * 864e5), badTok = S.mode === 'live' ? S.data.pages.filter(p => p.enabled && (tokenInfo(p).t?.ok === false || !tokenInfo(p).sec)) : [];
  const alerts = [badTok.length > 0 && h('a', { class: 'alert bad', href: '#settings' }, icon('lock'), h('span', {}, `${badTok.map(p => p.name).join(', ')}: the Meta token is missing or not working. Open settings to fix it.`)),
    failed.length > 0 && h('button', { class: 'alert bad', onclick: () => openItem(failed.at(-1)) }, icon('x'), h('span', {}, `${plural(failed.length, 'reel')} failed. ${failed.at(-1).error || ''} Open it to try again.`))];

  const notes = [...(S.data.learn.notes || [])].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 5);
  const followers = S.data.pages.filter(p => S.page === 'all' || p.id === S.page).map(p => [p, S.data.monitor[p.id]?.followers]).filter(x => x[1] != null);
  const st = S.data.status || {}, warn = S.data.pages.filter(p => S.page === 'all' || p.id === S.page).flatMap(p => (st[p.id]?.warnings || []).map(w => [p, w]));
  alerts.push(warn.length > 0 && warn.slice(0, 3).map(([p, w]) => h('p', { class: 'alert' }, icon('clock'), h('span', {}, `${p.name}: ${w}`))));
  const left = S.data.pages.filter(p => st[p.id]?.combosLeft != null && (S.page === 'all' || p.id === S.page)).map(p => [p, st[p.id].combosLeft]);
  const first = setup(); if (first && S.mode === 'live') alerts[0] = null; // step 3 already says the token is missing
  return [first, (fan.length || !first) && hero, alerts,
    h('div', { class: 'cols2' },
      h('section', {}, h('div', { class: 'sechead' }, h('h2', {}, 'Today'), demoTag()),
        today.length ? [h('div', { class: 'score' }, h('div', { class: 'pips', 'aria-hidden': 'true' }, today.map(x => pip(x.status))), h('p', {}, h('b', {}, count('published')), ' posted, ', h('b', {}, count('planned') + count('rendering')), ' planned, ', h('b', {}, count('failed')), ' failed', count('skipped') > 0 && `, ${count('skipped')} skipped`)), h('ol', { class: 'timeline' }, today.map(x => itemRow(x)))]
          : h('div', { class: 'empty' }, h('p', {}, 'No reels today for this page.'), h('a', { class: 'btn', href: '#studio' }, 'Add one'))),
      h('div', { class: 'stack lg' },
        h('section', {}, h('div', { class: 'sechead' }, h('h2', {}, 'What the engine learned'), demoTag()),
          notes.length ? h('ul', { class: 'notes' }, notes.map(n => h('li', {}, h('p', {}, n.text), h('small', {}, ago(n.at))))) : h('div', { class: 'empty' }, h('p', {}, `Nothing yet. The engine reads results about ${S.data.settings.minHoursBeforeScoring} hours after each post, then changes the next reels and writes here what it changed.`))),
        followers.length > 0 && h('section', {}, h('div', { class: 'sechead' }, h('h2', {}, 'Followers'), demoTag()), h('ul', { class: 'plain' }, followers.map(([p, n]) => h('li', {}, h('span', {}, p.name), h('b', {}, num(n)))))),
        left.length > 0 && h('section', {}, h('div', { class: 'sechead' }, h('h2', {}, 'New reels still possible'), demoTag()), h('ul', { class: 'plain' }, left.map(([p, n]) => h('li', {}, h('span', {}, p.name), h('b', {}, num(n))))), h('p', { class: 'hint pad' }, 'Each story and character pair is used only once a year, so reels do not repeat.')),
        S.runs.length > 0 && h('section', {}, h('div', { class: 'sechead' }, h('h2', {}, 'Last jobs')), runList(S.runs.slice(0, 5)))))];
}
export const runList = rs => h('ul', { class: 'plain runs' }, rs.map(r => { const s = r.status !== 'completed' ? 'rendering' : r.conclusion === 'success' ? 'published' : r.conclusion === 'failure' ? 'failed' : 'skipped'; return h('li', {}, pip(s), h('a', { href: r.html_url, target: '_blank', rel: 'noopener noreferrer' }, r.name || r.path), h('small', {}, `${{ rendering: 'working', published: 'done', failed: 'failed', skipped: 'stopped' }[s]}, ${ago(r.created_at)}`)); }));
