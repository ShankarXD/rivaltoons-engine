// Single-colour bars: one measure at a time, value printed at the end of each bar.
import { h } from './util.js';
let tip;
function hint(el, value, label, extra) {
  const show = () => { tip ||= h('div', { class: 'tip', role: 'presentation' }); document.body.append(tip); tip.replaceChildren(h('strong', {}, value), h('span', {}, label), extra && h('small', {}, extra) || '');
    const b = el.getBoundingClientRect(), t = tip.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(innerWidth - t.width - 8, b.left + b.width / 2 - t.width / 2)) + 'px'; tip.style.top = Math.max(8, b.top - t.height - 8) + 'px'; tip.classList.add('on'); };
  const hide = () => tip?.classList.remove('on');
  el.tabIndex = 0; el.addEventListener('pointerenter', show); el.addEventListener('focus', show); el.addEventListener('pointerleave', hide); el.addEventListener('blur', hide);
  el.setAttribute('aria-label', [label, value, extra].filter(Boolean).join(', ')); return el;
}
addEventListener('hashchange', () => tip?.remove()); addEventListener('scroll', () => tip?.classList.remove('on'), true);
export function bars(rows, fmt) {
  const max = Math.max(...rows.map(r => r.value), 1e-9);
  return h('ul', { class: 'bars' }, rows.map(r => hint(h('li', {}, h('span', { class: 'bl' }, r.label), h('span', { class: 'bt' }, h('i', { style: { width: r.value / max * 100 + '%' } }), h('b', {}, fmt(r.value)))), fmt(r.value), r.label, r.note)));
}
export function columns(rows, fmt) {
  const max = Math.max(...rows.map(r => r.value), 1e-9), top = rows.reduce((a, r) => r.value > a.value ? r : a, rows[0]);
  return h('div', { class: 'cols' }, rows.map(r => hint(h('div', { class: 'col' }, h('span', { class: 'cv' }, r === top || rows.length <= 8 ? fmt(r.value) : ''), h('i', { style: { height: r.value / max * 130 + 'px' } }), h('span', { class: 'cx' }, r.label)), fmt(r.value), r.label, r.note)));
}
