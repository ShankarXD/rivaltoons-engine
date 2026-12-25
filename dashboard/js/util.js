// DOM helper: text always goes in as text nodes, so data can never become HTML.
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') for (const [p, x] of Object.entries(v)) p.startsWith('--') ? el.style.setProperty(p, x) : (el.style[p] = x);
    else if (k === 'data') Object.assign(el.dataset, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== 'list' && k !== 'form' && typeof v !== 'string') el[k] = v;
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}
export function add(el, ...kids) {
  for (const k of [kids].flat(Infinity)) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k)));
  return el;
}
// Only http(s) links from data are allowed.
export const safeUrl = u => { try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
// Colours from data must be plain hex.
export const safeHex = (c, d = '#FFBC2E') => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;

const ICONS = {
  home: '<path d="M4 11.5 12 4l8 7.5V20h-5.5v-5h-5v5H4z"/>',
  schedule: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10.5h16M8.5 3v4M15.5 3v4"/>',
  studio: '<rect x="3.5" y="9" width="17" height="11" rx="2.5"/><path d="m3.8 9 15.6-4.6M8 9l2.4-3.6M13.4 9l2.4-5"/>',
  results: '<path d="M4 20h16M7 20v-6M12 20V5M17 20v-9"/>',
  pages: '<rect x="3.5" y="7.5" width="12" height="12.5" rx="2.5"/><path d="M8 7.5V6A2.5 2.5 0 0 1 10.500 3.500H18A2.500 2.500 0 0 1 20.500 6v8A2.500 2.500 0 0 1 18 16.500h-2.500"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
  play: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>', pause: '<path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500" stroke-width="2.800"/>', x: '<path d="m6.500 6.500 11 11M17.500 6.500l-11 11" stroke-width="2.600"/>',
  skip: '<path d="M6 12h12" stroke-width="2.800"/>', clock: '<circle cx="12" cy="12" r="8.200"/><path d="M12 7.500V12l3 2"/>',
  left: '<path d="m14.500 6-6 6 6 6"/>', right: '<path d="m9.500 6 6 6-6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M9 9h.01M15 15h.01M12 12h.01" stroke-width="3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
  moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>', open: '<path d="M13 5h6v6M19 5l-9 9M10 6H6.500A1.500 1.500 0 0 0 5 7.500v10A1.500 1.500 0 0 0 6.500 19h10a1.500 1.500 0 0 0 1.500-1.500V14"/>',
  song: '<path d="M9 17.500V6l10-2v11.500"/><circle cx="6.800" cy="17.500" r="2.300"/><circle cx="16.800" cy="15.500" r="2.300"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5l2 2M19 4.500V9h-4.500"/>', lock: '<rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
};
export function icon(name, cls = '') {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'icon ' + cls })) s.setAttribute(k, v);
  s.innerHTML = ICONS[name] || ''; // fixed strings from this file only
  return s;
}

/* ---- time, always shown in the page's own time zone ---- */
const okTz = tz => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return tz; } catch { return 'UTC'; } };
const parts = (d, tz) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: okTz(tz), hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(d)).map(p => [p.type, p.value]));
export const dayKey = (d, tz) => { const p = parts(d, tz); return `${p.year}-${p.month}-${p.day}`; };
export const localInput = (d, tz) => { const p = parts(d, tz); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; };
export const hourOf = (d, tz) => +parts(d, tz).hour;
export function zonedToISO(local, tz) { // "2026-12-25T18:30" in tz -> ISO
  const want = Date.parse(local + ':00Z'); let t = want;
  for (let i = 0; i < 3; i++) t += want - Date.parse(localInput(t, tz) + ':00Z');
  return new Date(t).toISOString();
}
export const addDays = (key, n) => new Date(Date.parse(key + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const time = (d, tz) => new Intl.DateTimeFormat('en-GB', { timeZone: okTz(tz), hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(d)).replace(/^0:/, '12:');
export const fmtKey = (key, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(new Date(key + 'T12:00:00Z'));
export function dayName(key, tz) {
  const t = dayKey(Date.now(), tz);
  return key === t ? 'Today' : key === addDays(t, 1) ? 'Tomorrow' : key === addDays(t, -1) ? 'Yesterday' : fmtKey(key, { weekday: 'long', day: 'numeric', month: 'short' });
}
export const when = (d, tz) => `${dayName(dayKey(d, tz), tz)}, ${time(d, tz)}`;
export const ago = d => { const m = Math.max(0, (Date.now() - new Date(d)) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m | 0} min ago` : m < 1440 ? `${m / 60 | 0} h ago` : `${plural(m / 1440 | 0, 'day')} ago`; };
export const num = n => n == null || isNaN(n) ? 'None yet' : n < 1e4 ? Math.round(n).toLocaleString('en') : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
export const title = s => String(s || '').replace(/[-_]+/g, ' ').replace(/^\w/, c => c.toUpperCase());
export const pick = a => a[Math.random() * a.length | 0];
export const uid = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

let box;
export function toast(text, bad) {
  if (!box) document.body.append(box = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' }));
  (document.querySelector('dialog[open]') || document.body).append(box); // stay above open dialogs
  const t = h('div', { class: 'toast' + (bad ? ' bad' : '') }, icon(bad ? 'x' : 'check'), h('span', {}, text));
  box.append(t); setTimeout(() => t.remove(), bad ? 9000 : 4500);
}
// Runs an async action with a busy button and a readable error.
export async function busy(btn, fn) {
  if (btn.disabled) return; btn.disabled = true; btn.classList.add('busy');
  try { return await fn(); } catch (e) { console.warn(e); toast(e.message || 'Something went wrong. Try again.', true); }
  finally { btn.disabled = false; btn.classList.remove('busy'); }
}
export function dialog(titleText, content, { wide, onclose } = {}) {
  const d = h('dialog', { class: wide ? 'wide' : '', 'aria-label': titleText },
    h('header', { class: 'dlg-head' }, h('h2', {}, titleText), h('button', { class: 'iconbtn', 'aria-label': 'Close', onclick: () => d.close() }, icon('x'))),
    h('div', { class: 'dlg-body' }, content));
  d.addEventListener('close', () => { if (box && d.contains(box)) document.body.append(box); onclose?.(); d.remove(); });
  d.addEventListener('pointerdown', e => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal(); return d;
}
export const ask = (q, detail, yes, danger = true) => new Promise(res => {
  let ok = false;
  const d = dialog(q, h('div', { class: 'stack' }, h('p', {}, detail), h('div', { class: 'row end' },
    h('button', { class: 'btn ghost', onclick: () => d.close() }, 'Cancel'),
    h('button', { class: 'btn ' + (danger ? 'danger' : 'primary'), onclick: () => { ok = true; d.close(); } }, yes))), { onclose: () => res(ok) });
});
export function field(label, input, hint) {
  const id = input.id || (input.id = 'f' + Math.random().toString(36).slice(2, 8));
  return h('div', { class: 'field' }, h('label', { for: id }, label), input, hint && h('p', { class: 'hint' }, hint));
}
export const select = (opts, value, props = {}) => { const s = h('select', props, opts.map(o => { const [v, t] = Array.isArray(o) ? o : [o, title(o)]; return h('option', { value: v }, t); })); s.value = value; return s; };
export const toggle = (label, on, onchange, hint) => h('label', { class: 'toggle' }, h('input', { type: 'checkbox', role: 'switch', checked: !!on, onchange: e => onchange(e.target.checked, e.target) }), h('span', { class: 'track', 'aria-hidden': 'true' }), h('span', { class: 'tl' }, label, hint && h('small', {}, hint)));
export const seg = (opts, value, onpick, label) => h('div', { class: 'seg', role: 'group', 'aria-label': label }, opts.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: () => onpick(v) }, t)));
