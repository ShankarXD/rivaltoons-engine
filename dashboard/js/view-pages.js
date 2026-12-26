import { h, icon, title, busy, field, select, toggle, seg, dialog, ask, plural, ago, num, safeHex, toast } from './util.js';
import { S, save, page, tokenInfo } from './store.js';
import { themes } from './engine.js';
import { SLOTS } from './demo.js';
import { setSecret, deleteSecret } from './github.js';
import { demoTag } from './parts.js';
const COLORS = ['#FFBC2E', '#FF6259', '#4FA3C7', '#5DB58E', '#F59BB0', '#8E7CC3'];
export const typeName = p => p.type === 'instagram' ? 'Instagram' : 'Facebook Page';
export function tokenLine(p) {
  if (S.mode === 'demo') return ['skipped', 'Token not checked in demo'];
  const { t, sec, err } = tokenInfo(p);
  if (S.mode === 'view') return !t ? ['skipped', p.enabled ? 'Token not checked yet' : 'Not connected yet'] : t.ok ? ['published', 'Token works'] : ['failed', t.error || 'This token does not work.'];
  if (!sec) return ['failed', 'No Meta token yet'];
  if (!t || Date.parse(sec.updated_at) > Date.parse(t.checkedAt)) return ['planned', `Token saved ${ago(sec.updated_at)}. It is checked at the next planning job.`];
  if (!t.ok) return ['failed', t.error || err || 'This token does not work.'];
  const d = t.expiresAt ? Math.floor((Date.parse(t.expiresAt) - Date.now()) / 864e5) : null;
  return d == null ? ['published', `Token works. ${t.kind === 'Instagram Login' ? 'Renew it every 60 days.' : 'No end date.'}`] : d < 0 ? ['failed', 'This token has expired. Paste a new one.'] : [d < 10 ? 'failed' : 'published', `Token works. It ends in ${plural(d, 'day')}.`];
}
export function pages() {
  const ps = S.data.pages;
  const setOn = (p, on, inp) => save('pages', a => { const x = a.find(q => q.id === p.id); if (x) x.enabled = on; return a; }, on ? 'Turn page on' : 'Turn page off', `${p.name} is ${on ? 'on' : 'off'}.`).catch(e => { inp.checked = !on; toast(e.message, true); });
  return [h('div', { class: 'sechead' }, h('h1', {}, 'Pages'), demoTag(), h('span', { class: 'grow' }), h('button', { class: 'btn primary', onclick: () => editPage() }, icon('plus'), 'Add a page')),
    h('p', { class: 'lead' }, 'Add as many Instagram accounts and Facebook Pages as you like. The engine can make reels for a page, or only watch it.'),
    ps.length ? h('ul', { class: 'pagelist' }, ps.map(p => { const [st, line] = tokenLine(p), m = S.data.monitor[p.id]; return h('li', { style: { '--accent': safeHex(p.accent) } },
      h('div', { class: 'grow stack sm' }, h('h2', {}, p.name), h('p', {}, [typeName(p), p.mode === 'monitor' ? 'watch only' : `${plural(p.reelsPerDay || 0, 'reel')} a day at ${(p.slots || []).slice(0, p.reelsPerDay).join(', ') || 'automatic times'}`].join(', ')), h('p', { class: 'hint st-' + st + ' tokline' }, icon(st === 'published' ? 'check' : st === 'failed' ? 'x' : 'clock'), h('span', {}, line)), m?.followers != null && h('p', { class: 'hint' }, `${num(m.followers)} followers${m.syncedAt ? ', checked ' + ago(m.syncedAt) : ''}`), m?.error && h('p', { class: 'hint' }, m.error)),
      h('div', { class: 'row' }, toggle(p.enabled ? 'On' : 'Off', p.enabled, (on, i) => setOn(p, on, i)), h('button', { class: 'btn', onclick: () => editPage(p) }, 'Edit'))); }))
      : h('div', { class: 'empty big' }, h('h2', {}, 'No pages yet'), h('p', {}, 'Add your first Instagram account or Facebook Page. It takes about 2 minutes.'), h('button', { class: 'btn primary', onclick: () => editPage() }, icon('plus'), 'Add a page'))];
}
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'page';
export function editPage(old) {
  const zones = (Intl.supportedValuesOf?.('timeZone') || []).concat(['Asia/Kathmandu', 'UTC']).filter((z, i, a) => a.indexOf(z) === i).sort();
  const v = old ? structuredClone(old) : { id: null, name: '', type: 'instagram', mode: 'engine', metaId: '', tokenSecret: '', enabled: true, reelsPerDay: 8, timezone: S.data.pages[0]?.timezone || 'Asia/Kathmandu', slots: [...SLOTS], themes: null, accent: COLORS[S.data.pages.length % COLORS.length] };
  if (old && !old.metaId) v.enabled = true; // first setup of a prepared page turns it on
  v.slots = v.slots?.length ? v.slots : [...SLOTS]; v.reelsPerDay ||= 8;
  const form = h('div', { class: 'stack' }); let d;
  const name = h('input', { type: 'text', maxLength: 60, value: v.name, placeholder: 'My reels page', oninput: e => v.name = e.target.value }), id = h('input', { type: 'text', inputMode: 'numeric', value: v.metaId, placeholder: '17841400000000000', oninput: e => v.metaId = e.target.value.trim() });
  const tok = h('input', { type: 'password', autocomplete: 'off', placeholder: old ? 'Leave empty to keep the saved token' : 'You can add it later' });
  const draw = () => {
    const engineOnly = v.mode === 'engine' && [
      field('Reels per day', h('div', { class: 'row' }, h('input', { type: 'range', class: 'grow', min: 1, max: 8, value: String(v.reelsPerDay), id: 'rpd', oninput: e => { v.reelsPerDay = +e.target.value; e.target.nextSibling.textContent = v.reelsPerDay; }, onchange: () => { v.slots = v.slots.length < v.reelsPerDay ? [...v.slots, ...SLOTS.filter(s => !v.slots.includes(s))].slice(0, v.reelsPerDay).sort() : v.reelsPerDay < v.slots.length && v.slots.every(s => SLOTS.includes(s)) ? spread(v.reelsPerDay) : v.slots; draw(); } }), h('output', { class: 'bignum' }, v.reelsPerDay))),
      h('div', { class: 'field' }, h('span', { class: 'lab' }, 'Post times'), h('div', { class: 'slots' }, v.slots.map((s, i) => h('span', { class: 'slot' }, h('input', { type: 'time', value: s, 'aria-label': `Time ${i + 1}`, onchange: e => { if (e.target.value) v.slots[i] = e.target.value; } }), h('button', { type: 'button', 'aria-label': `Remove ${s}`, onclick: () => { v.slots.splice(i, 1); draw(); } }, icon('x')))), h('button', { type: 'button', class: 'btn small', onclick: () => { v.slots.push('12:00'); draw(); } }, icon('plus'), 'Add time')), h('p', { class: 'hint' }, v.slots.length > v.reelsPerDay ? 'There are more times than reels, so the engine tests which times work best.' : 'Reels go out within about 15 minutes of these times.')),
      v.type === 'instagram' && field('Picture posts per day', select([0, 1, 2, 3, 4].map(n => [String(n), n ? String(n) : 'None']), String(v.postsPerDay ?? 2), { onchange: e => { v.postsPerDay = +e.target.value; v.postSlots = ['10:40', '19:10', '14:00', '21:40'].slice(0, v.postsPerDay); } })),
      field('Time zone', select(zones, v.timezone, { onchange: e => v.timezone = e.target.value })),
      h('div', { class: 'field' }, h('span', { class: 'lab' }, 'Story themes'), h('div', { class: 'tags' }, h('button', { type: 'button', 'aria-pressed': String(!v.themes), onclick: () => { v.themes = null; draw(); } }, 'All themes'), themes().map(t => h('button', { type: 'button', 'aria-pressed': String(!!v.themes?.includes(t)), onclick: () => { const s = new Set(v.themes || []); s.has(t) ? s.delete(t) : s.add(t); v.themes = s.size ? [...s] : null; draw(); } }, title(t)))))];
    form.replaceChildren(...[
      field('Page name', name), h('div', { class: 'field' }, h('span', { class: 'lab' }, 'Where is it?'), seg([['instagram', 'Instagram'], ['facebook', 'Facebook Page']], v.type, x => { v.type = x; draw(); }, 'Where')),
      h('div', { class: 'field' }, h('span', { class: 'lab' }, 'What should the engine do?'), seg([['engine', 'Make and post reels'], ['monitor', 'Only watch it']], v.mode, x => { v.mode = x; draw(); }, 'Mode'), h('p', { class: 'hint' }, v.mode === 'engine' ? 'The engine makes reels and posts them on this page.' : 'You see scheduled posts and results here. The engine never posts on this page.')),
      ...(engineOnly || []),
      field(v.type === 'instagram' ? 'Instagram account ID' : 'Facebook Page ID', id, h('span', {}, 'A long number. ', h('a', { href: '#settings', onclick: () => d.close() }, 'See how to find it'))),
      field('Meta token', tok, S.mode !== 'live' ? 'Connect GitHub in Settings before you add a token.' : 'It goes straight to GitHub secrets, locked. It is never shown again.'),
      h('div', { class: 'field' }, h('span', { class: 'lab' }, 'Colour'), h('div', { class: 'swatches' }, COLORS.map(c => h('button', { type: 'button', 'aria-label': c, 'aria-pressed': String(c === v.accent), style: { background: c }, onclick: () => { v.accent = c; draw(); } })))),
      h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: e => busy(e.currentTarget, commit) }, old ? 'Save changes' : 'Add page'), old && h('button', { class: 'btn ghost', onclick: remove }, 'Remove page'))].filter(Boolean));
    tok.disabled = S.mode !== 'live';
  };
  const commit = async () => {
    v.name = v.name.trim(); if (!v.name) throw new Error('Write a name for this page.');
    if (v.metaId && !/^\d{5,25}$/.test(v.metaId)) throw new Error('The ID must be a long number with no letters.');
    if (v.mode === 'engine' && !v.slots.length) throw new Error('Add at least one post time.');
    if (!v.id) { const b = slug(v.name); let n = b, i = 2; while (page(n)) n = `${b}-${i++}`; v.id = n; }
    if (!v.tokenSecret) { const n = Array.from({ length: 12 }, (_, i) => `TOKEN_PAGE_${i + 1}`).find(k => !S.data.pages.some(p => p.tokenSecret === k)); if (!n) throw new Error('12 separate tokens is the limit.'); v.tokenSecret = n; } v.slots = [...new Set(v.slots)].sort();
    const t = tok.value.trim(); if (t) { await setSecret(v.tokenSecret, t); tok.value = ''; S.secrets = [...S.secrets.filter(s => s.name !== v.tokenSecret), { name: v.tokenSecret, updated_at: new Date().toISOString() }]; }
    await save('pages', a => { const i = a.findIndex(x => x.id === v.id); i < 0 ? a.push(v) : a[i] = { ...a[i], ...v }; return a; }, old ? 'Edit page' : 'Add page', old ? 'Page saved.' : `${v.name} added.`);
    d.close();
  };
  const remove = async e => {
    const b = e.currentTarget; if (!await ask(`Remove ${old.name}?`, 'The engine stops posting there, and its planned reels are deleted. Posts that are already online stay online. This cannot be undone.', 'Remove page')) return;
    busy(b, async () => {
      await save('queue', q => q.filter(x => x.pageId !== old.id || x.status === 'published'), 'Remove planned reels'); await save('pages', a => a.filter(x => x.id !== old.id), 'Remove page', `${old.name} removed.`);
      if (S.mode === 'live' && tokenInfo(old).sec && !S.data.pages.some(p => p.tokenSecret === old.tokenSecret)) await deleteSecret(old.tokenSecret).then(() => S.secrets = S.secrets.filter(s => s.name !== old.tokenSecret));
      d.close();
    });
  };
  draw(); d = dialog(old ? `Edit ${old.name}` : 'Add a page', form);
}
const spread = n => n >= 8 ? [...SLOTS] : n === 1 ? ['18:30'] : [...Array(n)].map((_, i) => SLOTS[Math.round(i * 7 / (n - 1))]);
