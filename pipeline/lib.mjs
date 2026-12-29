// Shared helpers: JSON state, git-backed commits, secrets, Meta Graph client, small utilities.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const GRAPH_VERSION = 'v25.0';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const dataDir = () => process.env.REEL_DATA || path.join(ROOT, 'data');
export const sleep = ms => new Promise(r => setTimeout(r, Math.round(ms * Number(process.env.REEL_SLEEP_SCALE ?? 1))));
export const isMain = url => !!process.argv[1] && url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

export const SETTINGS = {
  paused: false, planDaysAhead: 2, songMode: 'auto', aiKeySecret: 'GEMINI_API_KEY', aiModel: 'gemini-flash-latest',
  exploreRate: 0.25, minHoursBeforeScoring: 20, musicMoods: ['phonk', 'drift phonk', 'epic intense', 'dark trap', 'hard techno'],
};

// ---------- secrets and redaction ----------
const known = new Set();
export function noteSecret(v) { if (typeof v === 'string' && v.length >= 8) known.add(v); return v; }
export function secret(name) {
  if (!name) return '';
  let all = {};
  try { all = JSON.parse(process.env.ALL_SECRETS || '{}') || {}; } catch { /* malformed: treat as none, never echo it */ }
  for (const [k, v] of Object.entries(process.env)) if (v && /^(TOKEN_PAGE_\d+|GEMINI_API_KEY)$/.test(k)) all[k] ||= v;
  for (const v of Object.values(all)) noteSecret(v);
  return typeof all[name] === 'string' ? all[name].trim() && noteSecret(all[name].trim()) : '';
}
export function redact(x) {
  let s = String(x?.message ?? x);
  for (const v of [...known].sort((a, b) => b.length - a.length)) s = s.split(v).join('[token]').split(encodeURIComponent(v)).join('[token]');
  return s.replace(/((?:access|input)_token["']?\s*[=:]\s*["']?)[^&\s"',}]+/gi, '$1[token]')
    .replace(/\b(OAuth|Bearer)\s+[\w|.-]{12,}/g, '$1 [token]')
    .replace(/\b(EAA|IGA|IGQ)[A-Za-z0-9_-]{16,}/g, '[token]').slice(0, 600);
}
export const log = (...a) => console.log(a.map(x => redact(typeof x === 'object' && !(x instanceof Error) ? JSON.stringify(x) : x)).join(' '));

// ---------- state ----------
const DEFAULTS = { pages: [], settings: {}, queue: [], history: [], learn: { arms: {}, notes: [] }, monitor: {}, status: {}, previews: [], posts: [] };
export function readJson(name) {
  const f = path.join(dataDir(), `${name}.json`);
  if (!fs.existsSync(f)) return structuredClone(DEFAULTS[name] ?? {});
  const raw = fs.readFileSync(f, 'utf8');
  // A corrupt file must stop the run: carrying on with empty state could re-post or wipe history.
  try { return raw.trim() ? JSON.parse(raw) : structuredClone(DEFAULTS[name] ?? {}); } catch { throw new Error(`data/${name}.json is not valid JSON`); }
}
export function writeJson(name, v) {
  const f = path.join(dataDir(), `${name}.json`), tmp = `${f}.tmp`;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(v, null, 1) + '\n'); fs.renameSync(tmp, f);
}
export const getSettings = () => ({ ...SETTINGS, ...readJson('settings') });

export const git = (args, opt = {}) => execFileSync('git', args, {
  cwd: process.env.REEL_REPO || ROOT, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 1 << 26, ...opt,
  env: { ...cleanEnv(), ...opt.env },
}).trim();

/**
 * Change state atomically. `mutate(state)` gets lazily loaded JSON files (state.queue, state.history, ...).
 * With REEL_GIT=1 it always runs on the newest remote commit and is re-run if the push loses a race,
 * so concurrent workflows and dashboard edits are merged instead of overwritten.
 */
export async function commitState(msg, mutate) {
  const useGit = process.env.REEL_GIT === '1', branch = process.env.REEL_BRANCH || 'main';
  for (let i = 0; ; i++) {
    if (useGit) { git(['fetch', '-q', '--depth=1', 'origin', branch]); git(['reset', '-q', '--hard', 'FETCH_HEAD']); }
    const loaded = {}, before = {};
    const state = new Proxy({}, {
      get(_, k) { if (typeof k !== 'string') return undefined; if (!(k in loaded)) { loaded[k] = readJson(k); before[k] = JSON.stringify(loaded[k]); } return loaded[k]; },
      set(_, k, v) { if (!(k in loaded)) before[k] = JSON.stringify(readJson(k)); loaded[k] = v; return true; },
    });
    const result = mutate(state);
    const changed = Object.keys(loaded).filter(k => JSON.stringify(loaded[k]) !== before[k]);
    if (!changed.length) return result;
    changed.forEach(k => writeJson(k, loaded[k]));
    if (!useGit) return result;
    try {
      git(['add', '--', ...changed.map(k => path.join(dataDir(), `${k}.json`))]);
      git(['-c', 'user.name=reel-bot', '-c', 'user.email=reel-bot@users.noreply.github.com', 'commit', '-q', '-m', msg]);
      git(['push', '-q', 'origin', `HEAD:refs/heads/${branch}`]);
      if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'changed=true\n');
      return result;
    } catch (e) {
      if (i >= 7) throw new Error(`could not save state after ${i + 1} tries: ${redact(e.stderr || e)}`);
      await sleep(800 * 2 ** Math.min(i, 5) * (0.5 + Math.random()));
    }
  }
}

export async function loadStories() {
  const m = await import(pathToFileURL(process.env.REEL_STORIES || path.join(ROOT, 'engine/stories/index.js')).href);
  let list = Array.isArray(m.STORIES) ? m.STORIES : Object.values(m.STORIES || {});
  if (m.autoStories) list = [...list, ...m.autoStories(4000).filter(Boolean)];
  if (!list.length) throw new Error('No stories found in engine/stories/index.js');
  return list;
}
export async function loadStyles() {
  try {
    const { STYLES } = await import(pathToFileURL(process.env.REEL_AUDIO || path.join(ROOT, 'engine/audio.mjs')).href);
    const s = Array.isArray(STYLES) ? STYLES.map(x => x.id ?? x) : Object.keys(STYLES);
    if (s.length) return s;
  } catch { /* engine audio unavailable: default style */ }
  return ['phonk'];
}

// ---------- Meta Graph ----------
export class MetaError extends Error {
  constructor(msg, x = {}) { super(redact(msg)); Object.assign(this, { name: 'MetaError', code: x.code, subcode: x.subcode, status: x.status, network: !!x.network }); }
}
const TRANSIENT = new Set([1, 2, 4, 17, 32, 341, 613, 80002, 80006]);
export const isIgLogin = t => /^IG/.test(t || '');
export const ruploadBase = () => process.env.META_RUPLOAD || 'https://rupload.facebook.com';

async function send(url, init, { retries = 4, timeout = 60000, what }) {
  for (let i = 0; ; i++) {
    let err;
    try {
      const r = await fetch(url, { ...init, signal: AbortSignal.timeout(timeout), redirect: 'error' });
      const text = await r.text();
      let j; try { j = text ? JSON.parse(text) : {}; } catch { j = null; }
      if (r.ok && j && !j.error) return j;
      const e = j?.error || (j?.debug_info ? { message: j.debug_info.message } : {});
      const detail = [e.message, e.error_user_msg].filter(Boolean).join(' - ') || `HTTP ${r.status}`;
      err = new MetaError(`${what}: ${detail}${e.code ? ` (code ${e.code}${e.error_subcode ? `/${e.error_subcode}` : ''})` : ''}`, { code: e.code, subcode: e.error_subcode, status: r.status });
      err.retry = r.status >= 500 || r.status === 429 || TRANSIENT.has(e.code) || e.is_transient || (r.ok && !j);
    } catch (e) {
      err = new MetaError(`${what}: network problem (${e.cause?.code || e.name})`, { network: true }); err.retry = true;
    }
    if (!err.retry || i >= retries) throw err;
    await sleep(1500 * 2 ** i * (0.7 + Math.random() * 0.6));
  }
}

/** Graph call. The token goes in the Authorization header, so it never appears in a URL. */
export function graph(token, method, p, params = {}, opt = {}) {
  noteSecret(token);
  const base = process.env.META_GRAPH || (isIgLogin(token) ? 'https://graph.instagram.com' : 'https://graph.facebook.com');
  const url = new URL(`${base}/${GRAPH_VERSION}/${String(p).replace(/^\//, '')}`);
  const init = { method, headers: { Authorization: `Bearer ${token}` } };
  const enc = Object.entries(params).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)]);
  if (opt.form) { init.body = opt.form; enc.forEach(([k, v]) => opt.form.append(k, v)); }
  else if (method === 'GET') enc.forEach(([k, v]) => url.searchParams.set(k, v));
  else init.body = new URLSearchParams(enc);
  return send(url, init, { ...opt, what: `${method} ${String(p).split('?')[0]}` });
}
export function rupload(token, url, file) {
  const u = new URL(url);
  if (u.origin !== new URL(ruploadBase()).origin) throw new MetaError('upload address is not a Meta upload host');
  const body = fs.readFileSync(file);
  return send(u, { method: 'POST', body, headers: { Authorization: `OAuth ${noteSecret(token)}`, offset: '0', file_size: String(body.length), 'Content-Type': 'application/octet-stream' } }, { what: 'video upload', timeout: 300000, retries: 2 });
}
/** A Page needs its Page token. A user or system-user token is exchanged for it, so one token can serve many Pages. */
export async function tokenFor(page) {
  const t = secret(page.tokenSecret);
  if (!t) throw new Error(`GitHub secret ${page.tokenSecret || '(no name set)'} is missing`);
  if (!/^\d+$/.test(String(page.metaId || ''))) throw new Error('Account ID (metaId) is missing or not a number');
  if (page.type !== 'facebook') return t;
  try { return noteSecret((await graph(t, 'GET', page.metaId, { fields: 'access_token' }, { retries: 1 })).access_token) || t; } catch { return t; }
}

// ---------- time, randomness ----------
export const HOUR = 36e5, DAY = 864e5;
/** Breathing room: nothing new on a page until its last post has had about four hours to itself. */
export const GAP = 235 * 60e3;
export const lastOut = pageId => Math.max(0, ...[...readJson('history'), ...readJson('queue'), ...readJson('posts')].filter(x => x.pageId === pageId && x.publishedAt).map(x => Date.parse(x.publishedAt)));
/** Made early, published at its exact time. The wait is capped, so a job can never hang. */
export async function hold(item, only) {
  if (only) return; const w = Math.max(Date.parse(item.scheduledAt), lastOut(item.pageId) + GAP) - Date.now();
  if (w > 0) { log(`Ready, waiting ${Math.round(w / 60e3)} min.`); await sleep(Math.min(w, 45 * 60e3)); }
}
export function localParts(ms, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
export function zonedToUtc(date, time, tz) {
  const want = Date.parse(`${date}T${time}:00Z`); let t = want;
  for (let i = 0; i < 2; i++) { const l = localParts(t, tz); t += want - Date.parse(`${l.date}T${l.time}:00Z`); }
  return t;
}
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function gamma(k, r) {
  if (k < 1) return gamma(k + 1, r) * Math.pow(r() || 1e-12, 1 / k);
  const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) {
    const x = Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r()), v = (1 + c * x) ** 3;
    if (v > 0 && Math.log(r() || 1e-12) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v;
  }
}
export function sampleArm(arms, key, r) { const { a = 1, b = 1 } = arms?.[key] || {}; const x = gamma(a, r), y = gamma(b, r); return x / (x + y); }
export const castKey = c => `cast:${c.left}-${c.right}`;
export const nice = s => String(s).replace(/[_-]+/g, ' ');
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
/** Group hooks by the way they open, so a lesson learned on one story carries over to others. */
export function hookKind(h) {
  const s = String(h).toLowerCase();
  if (/^pov\b/.test(s)) return 'pov';
  if (/\?/.test(s)) return 'question';
  if (/\b(wait|watch|until|end|last second|don't blink)\b/.test(s)) return 'wait-for-it';
  if (/\b(never|don't|stop|warning|careful|mistake|regret)\b/.test(s)) return 'warning';
  if (/\d/.test(s)) return 'number';
  if (/\b(you|your)\b/.test(s)) return 'you';
  return 'statement';
}

/** Child processes never receive the page tokens. */
export function cleanEnv() { const e = { ...process.env }; for (const k of Object.keys(e)) if (/^(ALL_SECRETS|TOKEN_PAGE_\d+|GEMINI_API_KEY|GITHUB_TOKEN|GH_TOKEN|MEDIA_TOKEN)$/.test(k)) delete e[k]; return e; }
