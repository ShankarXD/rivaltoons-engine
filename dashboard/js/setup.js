// First run: connect GitHub, add the page, save the Meta token. Shown until all three are done.
import { h, icon, busy, toast } from './util.js';
import { S, tokenInfo, run, loadRuns, emit } from './store.js';
import { setSecret } from './github.js';
import { editPage } from './view-pages.js';
import { metaHelp } from './view-settings.js';

export function setup() {
  const live = S.mode === 'live' && !S.error, ps = S.data.pages, ready = p => p.enabled && /^\d{5,}$/.test(p.metaId || '');
  const p = live && (ps.find(x => ready(x) && !tokenInfo(x).sec) || ps.find(ready)), tok = p && tokenInfo(p).sec, checked = tok && tokenInfo(p).t;
  if (S.mode === 'view') return null;
  if (S.error || (live && ps.some(x => ready(x) && tokenInfo(x).sec && tokenInfo(x).t))) return null;
  const now = !live ? 1 : !p ? 2 : !tok ? 3 : 4, half = live && ps.find(x => !ready(x));
  const step = (n, title, text, act) => h('li', { class: n < now ? 'done' : n === now ? 'now' : '', 'aria-current': n === now ? 'step' : null }, h('span', { class: 'sn' }, n < now ? icon('check') : n), h('div', { class: 'stack sm' }, h('h3', {}, title), n === now && [h('p', {}, text), act]));
  const box = h('input', { type: 'password', autocomplete: 'off', placeholder: 'Paste the Meta token', 'aria-label': 'Meta token' });
  return h('section', { class: 'panel setup' }, h('h2', {}, now === 4 ? 'Last check' : 'Start here: 3 steps to automatic posting'), h('ol', {},
    step(1, 'Connect GitHub', 'GitHub runs your engine online, even when your computer is off. You need one GitHub token.', h('div', { class: 'actions' }, h('a', { class: 'btn primary', href: '#settings', onclick: () => setTimeout(() => document.getElementById('github')?.scrollIntoView(), 50) }, 'Connect GitHub'))),
    step(2, 'Add your Instagram account', 'Write the account name, its ID number and how many reels you want each day.', h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => editPage(half || undefined) }, half ? `Finish ${half.name}` : 'Add a page'))),
    step(3, 'Paste the Meta token', p && `This lets the engine post on ${p.name}. It is locked in your browser before it is sent.`, h('div', { class: 'stack' }, h('div', { class: 'row' }, box, h('button', { class: 'btn primary', onclick: e => busy(e.currentTarget, async () => {
      const v = box.value.trim(); if (v.length < 10) throw new Error('Paste the full token first.');
      await setSecret(p.tokenSecret, v); box.value = ''; toast('Token saved in GitHub secrets.'); await loadRuns(); emit();
    }) }, 'Save')), metaHelp()))),
    now === 4 && h('div', { class: 'stack' }, h('p', {}, `All 3 steps are done. Now check the token and plan the first reels for ${p.name}. After this the engine posts by itself at your post times.`), h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: e => busy(e.currentTarget, () => run('plan.yml', {}, 'Started. In a few minutes your first reels show in Schedule.')) }, 'Check token and plan reels'))));
}
