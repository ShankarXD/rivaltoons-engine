// Diagnose Instagram song access. Prints plain results only; tokens are redacted.
import { graph, readJson, secret, redact, log } from './lib.mjs';
const p = readJson('pages').find(x => x.type === 'instagram' && x.enabled), t = secret(p.tokenSecret), me = p.metaId;
const tries = [
  ['music phonk', 'ig_audio', { audio_type: 'music', user_id: me, search_query: 'phonk' }],
  ['music trending', 'ig_audio', { audio_type: 'music', user_id: me }],
  ['music epic', 'ig_audio', { audio_type: 'music', user_id: me, search_query: 'epic' }],
  ['original trending', 'ig_audio', { audio_type: 'original_sound', user_id: me }],
  ['original phonk', 'ig_audio', { audio_type: 'original_sound', user_id: me, search_query: 'phonk' }],
];
for (const [n, path, q] of tries) {
  try { const r = await graph(t, 'GET', path, q, { retries: 0 }); const d = r.data || r.audio || []; log(`${n}: ${d.length} results; keys=${Object.keys(r)}; ${d.slice(0, 8).map(a => `${a.title} - ${a.display_artist || a.ig_username || ''} (${Math.round((a.duration_in_ms || 0) / 1000)}s)`).join(' | ')}`); } catch (e) { log(`${n}: ERROR`, redact(e)); }
}
