// Check each page's token and store a plain status. Token values are never printed or saved.
import { graph, commitState, readJson, secret, tokenFor, isIgLogin, log, redact, isMain } from './lib.mjs';

export const NEEDED = {
  facebook: { engine: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'pages_manage_engagement', 'read_insights'], monitor: ['pages_show_list', 'pages_read_engagement', 'pages_manage_engagement', 'read_insights'] },
  instagram: { engine: ['instagram_basic', 'instagram_content_publish', 'instagram_manage_insights', 'pages_show_list', 'pages_read_engagement'], monitor: ['instagram_basic', 'instagram_manage_insights', 'pages_show_list', 'pages_read_engagement'] },
};
async function checkPage(page) {
  const s = { ok: false, account: null, kind: null, expiresAt: null, permissions: [], missing: [], songs: null, error: null, checkedAt: new Date().toISOString() };
  try {
    const raw = secret(page.tokenSecret), token = await tokenFor(page), igl = isIgLogin(raw);
    const me = await graph(token, 'GET', page.metaId, { fields: page.type === 'facebook' ? 'name' : 'username' }, { retries: 2 });
    s.account = me.name || me.username || null;
    if (igl) { s.kind = 'Instagram Login'; s.songs = false; s.ok = true; return s; }
    try {
      const d = (await graph(raw, 'GET', 'debug_token', { input_token: raw }, { retries: 1 })).data || {};
      s.kind = d.type || null; s.permissions = d.scopes || [];
      s.expiresAt = d.expires_at ? new Date(d.expires_at * 1000).toISOString() : null;
      s.dataAccessExpiresAt = d.data_access_expires_at ? new Date(d.data_access_expires_at * 1000).toISOString() : null;
      if (d.is_valid === false) throw new Error(`Token is not valid: ${d.error?.message || 'expired or revoked'}`);
      s.missing = (NEEDED[page.type]?.[page.mode] || []).filter(x => !s.permissions.includes(x));
    } catch (e) { if (/not valid/.test(e.message)) throw e; s.error = `Permissions could not be read: ${redact(e)}`; }
    if (page.type !== 'facebook' && page.mode === 'engine') s.songs = await graph(token, 'GET', 'ig_audio', { audio_type: 'music', user_id: page.metaId, search_query: 'phonk' }, { retries: 1 }).then(r => (r.data || []).length > 0, () => false);
    s.ok = !s.missing.length;
    if (s.missing.length) s.error = `Missing permissions: ${s.missing.join(', ')}`;
  } catch (e) { s.ok = false; s.error = redact(e); }
  return s;
}
export async function runCheck() {
  const out = {};
  for (const p of readJson('pages')) if (p.enabled || (p.metaId && secret(p.tokenSecret))) out[p.id] = await checkPage(p);
  await commitState('check tokens', st => { for (const [k, v] of Object.entries(out)) st.monitor[k] = { followers: null, scheduled: [], recent: [], syncedAt: null, error: null, ...st.monitor[k], tokenStatus: v }; });
  for (const [k, v] of Object.entries(out)) log(`${k}: ${v.ok ? 'token works' : 'token problem'} ${v.error || ''}`);
}
if (isMain(import.meta.url)) runCheck().catch(e => { log(e); process.exitCode = 1; });
