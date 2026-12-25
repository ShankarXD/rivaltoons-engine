import { h, icon, busy, field, toggle, seg, ago, toast, select } from './util.js';
import { S, save, load, run, tokenInfo, loadRuns, emit } from './store.js';
import { gh, saveCred, remembered, checkRepo, setSecret } from './github.js';
import { runList } from './view-home.js';
import { tokenLine } from './view-pages.js';
import { demoTag } from './parts.js';
const ext = (href, t) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, t);
const guess = () => { const m = location.hostname.match(/^(.+)\.github\.io$/); return m ? { owner: m[1], repo: location.pathname.split('/')[1] || '' } : { owner: '', repo: '' }; };
const patch = (k, v, msg) => save('settings', s => ({ ...s, [k]: v }), 'Change settings', msg).catch(e => { toast(e.message, true); emit(); });

const HELP = () => h('ol', { class: 'steps' },
      h('li', {}, 'In the Instagram app, change your account to a Professional account and link it to a Facebook Page.'),
      h('li', {}, 'Open ', ext('https://developers.facebook.com/apps/', 'Meta for Developers'), ' and create an app of type Business.'),
      h('li', {}, 'Open the ', ext('https://developers.facebook.com/tools/explorer/', 'Graph API Explorer'), '. Choose your app, then "Get User Access Token".'),
      h('li', {}, 'Add the permissions below, press "Generate Access Token" and choose your pages.', h('p', { class: 'perms' }, h('b', {}, 'Instagram: '), 'instagram_basic, instagram_content_publish, instagram_manage_insights, pages_show_list, pages_read_engagement'), h('p', { class: 'perms' }, h('b', {}, 'Facebook Page: '), 'pages_show_list, pages_read_engagement, pages_manage_posts, read_insights')),
      h('li', {}, 'Open the ', ext('https://developers.facebook.com/tools/debug/accesstoken/', 'Access Token Debugger'), ', paste the token and press "Extend Access Token". This one lasts about 60 days.'),
      h('li', {}, 'Back in the Explorer, paste the long token and run ', h('code', {}, 'me/accounts?fields=name,id,access_token,instagram_business_account'), '.'),
      h('li', {}, 'Copy ', h('b', {}, 'access_token'), ' of your page. This is the Meta token to save here. ', h('b', {}, 'id'), ' is the Facebook Page ID. The number in ', h('b', {}, 'instagram_business_account'), ' is the Instagram account ID.'));
export const metaHelp = () => h('details', {}, h('summary', {}, 'How to get a Meta token'), HELP());
export function settings() {
  const st = S.data.settings, live = S.mode === 'live', g = gh.cred || guess();
  const owner = h('input', { type: 'text', value: g.owner, autocapitalize: 'off', spellcheck: false, placeholder: 'your-name' }), repo = h('input', { type: 'text', value: g.repo, autocapitalize: 'off', spellcheck: false, placeholder: 'rivaltoons' }), tok = h('input', { type: 'password', autocomplete: 'off', placeholder: 'github_pat_...' }), rem = h('input', { type: 'checkbox' });
  const connect = async () => {
    const c = { owner: owner.value.trim(), repo: repo.value.trim(), token: tok.value.trim() };
    if (!c.owner || !c.repo || !c.token) throw new Error('Fill in the owner, the repo and the token.');
    const before = gh.cred; gh.cred = c;
    try { const r = await checkRepo(); if (r.permissions && !r.permissions.push) throw new Error('This token can read the repo but cannot change it. Set Contents to "Read and write".'); } catch (e) { gh.cred = before; throw e; }
    saveCred(c, rem.checked); tok.value = ''; await load(); if (!S.error) { toast('Connected. You now see your real data.'); location.hash = 'home'; }
  };
  const github = h('section', { class: 'panel', id: 'github' }, h('h2', {}, 'GitHub'),
    live ? [h('p', {}, 'Connected to ', h('b', {}, `${gh.cred.owner}/${gh.cred.repo}`), '. ', remembered() ? 'The token is remembered on this device.' : 'The token is forgotten when you close this tab.'), h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: e => busy(e.currentTarget, load) }, icon('refresh'), 'Load again'), h('button', { class: 'btn ghost', onclick: () => { saveCred(null); load(); } }, 'Disconnect'))]
      : [h('p', {}, 'Connect the repo that runs your engine. Until then you see demo data.'), h('div', { class: 'grid2' }, field('Owner', owner), field('Repo', repo)), field('GitHub token', tok),
        h('label', { class: 'check' }, rem, h('span', {}, 'Remember on this device', h('small', {}, 'Use this only on your own phone or computer. If it is off, the token is forgotten when you close the tab.'))),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: e => busy(e.currentTarget, connect) }, 'Connect')),
        h('details', {}, h('summary', {}, 'How to make a GitHub token'), h('ol', { class: 'steps' }, h('li', {}, 'Open ', ext('https://github.com/settings/personal-access-tokens/new', 'GitHub fine-grained tokens'), '.'), h('li', {}, 'Repository access: choose "Only select repositories" and pick your engine repo.'), h('li', {}, 'Repository permissions: set ', h('b', {}, 'Contents, Actions and Secrets'), ' to "Read and write".'), h('li', {}, 'Create the token, copy it and paste it here.')))]);

  const keyRow = (label, name, line, stClass, hint) => { const i = h('input', { type: 'password', autocomplete: 'off', placeholder: 'Paste a new token', disabled: !live }); i.setAttribute('aria-label', `Token for ${label}`);
    return h('li', {}, h('div', { class: 'stack sm' }, h('strong', {}, label), h('span', { class: `hint tokline st-${stClass}` }, icon(stClass === 'published' ? 'check' : stClass === 'failed' ? 'x' : 'clock'), h('span', {}, line)), hint), h('div', { class: 'row' }, i, h('button', { class: 'btn', disabled: !live, onclick: e => busy(e.currentTarget, async () => { const v = i.value.trim(); if (v.length < 10) throw new Error('Paste the full token first.'); await setSecret(name, v); i.value = ''; toast('Token saved in GitHub secrets.'); await loadRuns(); emit(); }) }, 'Save'))); };
  const metaTokens = h('section', { class: 'panel' }, h('div', { class: 'sechead' }, h('h2', {}, 'Meta tokens'), h('span', { class: 'grow' }), live && h('button', { class: 'btn small', onclick: e => busy(e.currentTarget, () => run('plan.yml', {}, 'Started. The new token status shows here in a few minutes.')) }, 'Check tokens')),
    h('p', {}, 'Each page needs a Meta token to post and to read results. It is locked in your browser and sent to GitHub secrets. Nobody can read it again, not even you.'),
    !live && h('p', { class: 'alert' }, icon('lock'), h('span', {}, 'Connect GitHub first. Then you can save tokens here.')),
    S.data.pages.length ? h('ul', { class: 'tokens' }, S.data.pages.map(p => { const [s, l] = tokenLine(p), t = tokenInfo(p).t; return keyRow(p.name, p.tokenSecret, l, s, t?.songs === false && p.mode === 'engine' && p.type === 'instagram' && h('span', { class: 'hint' }, 'This token cannot add Instagram songs. The engine uses its own beat.')); })) : h('p', { class: 'hint' }, 'Add a page first.'),
    metaHelp());

  const explore = h('output', { class: 'bignum' }, Math.round(st.exploreRate * 100) + '%');
  const engineBox = h('section', { class: 'panel' }, h('div', { class: 'sechead' }, h('h2', {}, 'Engine'), demoTag()),
    toggle('Pause everything', st.paused, v => patch('paused', v, v ? 'Paused. No reel will be posted.' : 'The engine is on again.'), 'Stops all posting on all pages until you turn this off.'),
    h('div', { class: 'field' }, h('span', { class: 'lab' }, 'Music'), seg([['auto', 'Popular Instagram song'], ['synth', 'Engine beat only']], st.songMode, v => patch('songMode', v, 'Music choice saved.'), 'Music'), h('p', { class: 'hint' }, st.songMode === 'auto' ? 'The engine looks for an intense song on Instagram for every reel. If none is allowed, it uses its own beat. Facebook always gets the engine beat.' : 'Every reel uses a beat made by the engine. It has no copyright problem.')),
    field('New ideas', h('div', { class: 'row' }, h('input', { type: 'range', class: 'grow', id: 'explore', min: 5, max: 60, step: 5, value: String(Math.round(st.exploreRate * 100)), oninput: e => explore.textContent = e.target.value + '%', onchange: e => patch('exploreRate', e.target.value / 100, 'Saved.') }), explore), 'How many reels test something new. The others repeat what already works. 25% is a good start.'),
    h('div', { class: 'grid2' }, field('Plan ahead', select([['1', '1 day'], ['2', '2 days'], ['3', '3 days'], ['5', '5 days'], ['7', '7 days']], String(st.planDaysAhead), { onchange: e => patch('planDaysAhead', +e.target.value, 'Saved.') })), field('Read results after', select([['12', '12 hours'], ['20', '20 hours'], ['24', '24 hours'], ['48', '48 hours']], String(st.minHoursBeforeScoring), { onchange: e => patch('minHoursBeforeScoring', +e.target.value, 'Saved.') }))));
  const ai = S.secrets.find(s => s.name === st.aiKeySecret);
  const aiBox = h('section', { class: 'panel' }, h('h2', {}, 'Gemini key (optional)'), h('p', {}, 'With a free Gemini key, hooks and captions are written new for every reel. Without it, the engine uses its own texts. ', ext('https://aistudio.google.com/apikey', 'Get a free key')),
    h('ul', { class: 'tokens' }, keyRow('Gemini key', st.aiKeySecret, ai ? `Saved ${ago(ai.updated_at)}` : 'Not set. Everything still works.', ai ? 'published' : 'skipped')));
  const jobs = live && h('section', { class: 'panel' }, h('div', { class: 'sechead' }, h('h2', {}, 'Last jobs'), h('span', { class: 'grow' }), h('button', { class: 'btn small', onclick: e => busy(e.currentTarget, async () => { await loadRuns(); emit(); }) }, icon('refresh'), 'Refresh')), S.runs.length ? runList(S.runs) : h('p', { class: 'hint' }, 'No jobs have run yet.'));
  return [h('div', { class: 'sechead' }, h('h1', {}, 'Tokens and settings')), h('div', { class: 'settings' }, h('div', { class: 'stack lg' }, github, metaTokens), h('div', { class: 'stack lg' }, engineBox, aiBox, jobs))];
}
