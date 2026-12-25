import { h, icon, toast } from './util.js';
import { loadEngine } from './engine.js';
import { S, load, onChange } from './store.js';
import { connected } from './github.js';
import { dot, demoTag } from './parts.js';
import { home } from './view-home.js';
import { schedule } from './view-schedule.js';
import { studio } from './view-studio.js';
import { results } from './view-results.js';
import { pages } from './view-pages.js';
import { settings } from './view-settings.js';

const VIEWS = { home: ['Home', home], schedule: ['Schedule', schedule], studio: ['Studio', studio], results: ['Results', results], pages: ['Pages', pages], settings: ['Settings', settings] };
const main = h('main', { id: 'main', tabIndex: -1 }), switcher = h('div', { class: 'switcher scrollx', role: 'group', 'aria-label': 'Choose a page' }), banner = h('div', { class: 'banner' });
const nav = h('nav', { 'aria-label': 'Main' }, Object.entries(VIEWS).map(([k, [t]]) => h('a', { href: '#' + k, data: { k } }, icon(k), h('span', {}, t))));
const isDark = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
const themeBtn = h('button', { class: 'iconbtn', onclick: () => { const t = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('rt-theme', t); } catch {} paintTheme(); } });
const paintTheme = () => { themeBtn.replaceChildren(icon(isDark() ? 'sun' : 'moon')); themeBtn.setAttribute('aria-label', isDark() ? 'Use light colours' : 'Use dark colours'); };
let clean = [], view = null;
const current = () => VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'home';

function render() {
  if (!S.data) return;
  const k = current(), moved = k !== view, y = scrollY; view = k;
  clean.forEach(f => f()); clean = [];
  document.title = `${VIEWS[k][0]} | RivalToons`;
  nav.querySelectorAll('a').forEach(a => a.dataset.k === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  switcher.hidden = !['home', 'schedule', 'results'].includes(k) || S.data.pages.length < 2;
  switcher.replaceChildren(...[null, ...S.data.pages].map(p => h('button', { 'aria-pressed': String(S.page === (p?.id || 'all')), onclick: () => { S.page = p?.id || 'all'; render(); } }, p && dot(p), p?.name || 'All pages')));
  banner.replaceChildren(...(S.error ? [h('p', { class: 'alert bad' }, icon('x'), h('span', {}, S.error))] : S.mode === 'demo' ? [h('p', { class: 'demobar' }, demoTag(), h('span', {}, 'These numbers are examples.'), h('a', { href: '#settings' }, 'Connect GitHub to see yours'))] : S.mode === 'view' ? [h('p', { class: 'demobar' }, h('span', {}, 'You are viewing the live schedule.'), h('a', { href: '#settings' }, 'Connect GitHub to make changes'))] : []));
  main.className = 'v-' + k;
  main.replaceChildren(...VIEWS[k][1](f => clean.push(f), render).flat(9).filter(Boolean));
  scrollTo(0, moved ? 0 : y);
}
document.getElementById('app').replaceChildren(h('header', { class: 'top' }, h('a', { class: 'brand', href: '#home', 'aria-label': 'RivalToons home' }, h('span', {}, 'Rival'), h('span', {}, 'Toons')), switcher, themeBtn), nav, h('div', { class: 'content' }, banner, main));
paintTheme(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintTheme);
// A save re-draws the view, except while the person is typing in a form on the page.
const typing = () => { const a = document.activeElement; return a && main.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox' && a.type !== 'range'; };
onChange(render); addEventListener('hashchange', () => { render(); main.focus({ preventScroll: true }); });
await Promise.all([loadEngine(), document.fonts.load('20px "Luckiest Guy"').catch(() => {})]);
await load();
setInterval(() => { if (connected() && !document.hidden && !document.querySelector('dialog[open]') && !typing() && !document.querySelector('.busy') && ['home', 'schedule', 'results'].includes(current())) load().catch(e => toast(e.message, true)); }, 120000);
