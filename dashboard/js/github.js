// GitHub REST client. The token lives in this browser only.
const KEY = 'rt-github', API = 'https://api.github.com';
const read = s => { try { return JSON.parse(s.getItem(KEY)); } catch { return null; } };
export const gh = { cred: read(sessionStorage) || read(localStorage), branch: 'main' };
export const connected = () => !!gh.cred?.token;
export function saveCred(c, remember) {
  sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); gh.cred = c;
  if (c) (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(c));
}
export const remembered = () => !!read(localStorage);

const HELP = {
  401: 'GitHub did not accept this token. It may be expired. Make a new one and connect again.',
  403: 'GitHub refused this action. Check that the token has Contents, Actions and Secrets set to "Read and write".',
  404: 'GitHub could not find this. Check the owner and repo name, and that the token can use this repo.',
};
class GhError extends Error { constructor(status, msg) { super(HELP[status] || `GitHub error ${status}: ${msg}`); this.status = status; } }
export async function api(path, { method = 'GET', body, raw } = {}) {
  let r;
  try {
    r = await fetch(API + path, { method, cache: 'no-store', body: body && JSON.stringify(body), headers: { Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: 'Bearer ' + gh.cred.token } });
  } catch { throw new Error('No connection to GitHub. Check your internet and try again.'); }
  if (!r.ok) { let m = ''; try { m = (await r.json()).message; } catch {} throw new GhError(r.status, m); }
  if (raw) return r.text();
  return r.status === 204 || r.status === 201 && method === 'PUT' && path.includes('/secrets/') ? null : r.json();
}
const repo = () => `/repos/${encodeURIComponent(gh.cred.owner)}/${encodeURIComponent(gh.cred.repo)}`;
export async function checkRepo() {
  const r = await api(repo()); gh.branch = r.default_branch || 'main'; return r;
}
const dec = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
const enc = s => { let o = ''; for (const b of new TextEncoder().encode(s)) o += String.fromCharCode(b); return btoa(o); };
export async function getFile(name) {
  const p = `${repo()}/contents/data/${name}.json?ref=${encodeURIComponent(gh.branch)}`;
  try {
    const f = await api(p);
    const text = f.encoding === 'base64' && f.content ? dec(f.content) : await api(p, { raw: true }); // big files come without content
    return { sha: f.sha, data: text.trim() ? JSON.parse(text) : null };
  } catch (e) {
    if (e.status === 404) return { sha: null, data: null };
    if (e instanceof SyntaxError) throw new Error(`data/${name}.json is broken and cannot be read. Fix it on GitHub.`);
    throw e;
  }
}
// Always re-reads the newest file, applies the change, then saves. Retries if a workflow saved at the same time.
export async function updateFile(name, change, message, empty) {
  for (let i = 0; ; i++) {
    const { sha, data } = await getFile(name);
    const next = change(data ?? structuredClone(empty));
    try {
      await api(`${repo()}/contents/data/${name}.json`, { method: 'PUT', body: { message, branch: gh.branch, content: enc(JSON.stringify(next, null, 2) + '\n'), ...(sha && { sha }) } });
      return next;
    } catch (e) {
      if ((e.status === 409 || e.status === 422) && i < 4) { await new Promise(r => setTimeout(r, 400 * 2 ** i)); continue; }
      throw e.status === 409 || e.status === 422 ? new Error('Another save happened at the same time. Try again in a minute.') : e;
    }
  }
}
export const dispatch = (file, inputs = {}) => api(`${repo()}/actions/workflows/${file}/dispatches`, { method: 'POST', body: { ref: gh.branch, inputs } });
export const runs = async () => (await api(`${repo()}/actions/runs?per_page=10`)).workflow_runs || [];
export const secrets = async () => (await api(`${repo()}/actions/secrets?per_page=100`)).secrets || [];
export const deleteSecret = name => api(`${repo()}/actions/secrets/${name}`, { method: 'DELETE' });

/* ---- secrets: sealed in the browser with GitHub's public key ---- */
const CDN = 'https://cdn.jsdelivr.net/npm/';
const LIBS = [
  ['libsodium@0.7.15/dist/modules/libsodium.js', 'sha384-ed/t8oyh8ueUd20kj71mN50JoqVOXOMat3pwINOWdDFPvG+rqqFC+/Z3enFJ02Pc'],
  ['libsodium-wrappers@0.7.15/dist/modules/libsodium-wrappers.js', 'sha384-Ke/M093F2nkCtYtfjMexgZEIU3S3EqPl8ZLZC52CSafBgRHrvz5ToAuVGFrWCoGy'],
];
let sodiumP;
const sodium = () => sodiumP ||= (async () => {
  for (const [src, integrity] of LIBS) await new Promise((ok, no) => {
    const s = Object.assign(document.createElement('script'), { src: CDN + src, integrity, crossOrigin: 'anonymous', onload: ok, onerror: () => no(new Error('The lock tool could not load, so nothing was sent. Check your internet and try again.')) });
    document.head.append(s);
  });
  await window.sodium.ready; return window.sodium;
})().catch(e => { sodiumP = null; throw e; });
export async function setSecret(name, value) {
  if (!/^[A-Z_][A-Z0-9_]*$/.test(name) || name.startsWith('GITHUB_')) throw new Error('The secret name can use only capital letters, numbers and _.');
  const [s, key] = [await sodium(), await api(`${repo()}/actions/secrets/public-key`)];
  const sealed = s.crypto_box_seal(s.from_string(value), s.from_base64(key.key, s.base64_variants.ORIGINAL));
  await api(`${repo()}/actions/secrets/${name}`, { method: 'PUT', body: { encrypted_value: s.to_base64(sealed, s.base64_variants.ORIGINAL), key_id: key.key_id } });
}
