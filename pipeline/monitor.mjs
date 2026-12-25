// Followers, scheduled posts and recent posts for every enabled page.
import { graph, commitState, readJson, tokenFor, log, redact, isMain } from './lib.mjs';
import { igMetrics, fbMetrics } from './insights.mjs';

const iso = t => t ? new Date(typeof t === 'number' ? t * 1000 : t).toISOString() : null;
const total = x => x?.summary?.total_count ?? null;

async function igPage(token, id) {
  const me = await graph(token, 'GET', id, { fields: 'username,followers_count,media_count' });
  const r = await graph(token, 'GET', `${id}/media`, { fields: 'id,caption,media_type,timestamp,permalink,thumbnail_url,media_url,like_count,comments_count', limit: 15 });
  const recent = [];
  for (const m of r.data || []) {
    let x = {}; try { x = await igMetrics(token, m.id); } catch { /* insights are optional here */ }
    recent.push({ id: m.id, message: m.caption || '', at: iso(m.timestamp), permalink: m.permalink, views: x.views ?? null, likes: m.like_count ?? x.likes ?? null, comments: m.comments_count ?? x.comments ?? null, shares: x.shares ?? null, thumb: m.thumbnail_url || (m.media_type === 'IMAGE' ? m.media_url : null) });
  }
  return { username: me.username, followers: me.followers_count ?? null, scheduled: [], recent, note: 'Instagram does not let apps read posts scheduled inside Instagram.' };
}
async function fbPage(token, id) {
  const me = await graph(token, 'GET', id, { fields: 'name,followers_count,fan_count' }), notes = [];
  const list = async (edge, params) => { try { return (await graph(token, 'GET', `${id}/${edge}`, params, { retries: 2 })).data || []; } catch (e) { if (e.code === 190) throw e; notes.push(`${edge}: ${redact(e)}`); return []; } };
  const sched = await list('scheduled_posts', { fields: 'id,message,scheduled_publish_time,full_picture', limit: 50 });
  const counts = 'likes.summary(true).limit(0),comments.summary(true).limit(0)';
  const posts = await list('published_posts', { fields: `id,message,created_time,permalink_url,full_picture,shares,${counts}`, limit: 15 });
  const reels = await list('video_reels', { fields: `id,description,created_time,permalink_url,picture,${counts}`, limit: 15 });
  const link = l => l?.startsWith('/') ? `https://www.facebook.com${l}` : l || null, recent = [];
  for (const v of reels) {
    let x = {}; try { x = await fbMetrics(token, v.id); } catch { /* optional */ }
    recent.push({ id: v.id, message: v.description || '', at: iso(v.created_time), permalink: link(v.permalink_url), views: x.views ?? null, likes: total(v.likes) ?? x.likes ?? null, comments: total(v.comments) ?? x.comments ?? null, shares: x.shares ?? null, thumb: v.picture || null });
  }
  for (const p of posts) if (!recent.some(r => p.permalink_url?.includes(r.id))) recent.push({ id: p.id, message: p.message || '', at: iso(p.created_time), permalink: link(p.permalink_url), views: null, likes: total(p.likes), comments: total(p.comments), shares: p.shares?.count ?? 0, thumb: p.full_picture || null });
  recent.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return { username: me.name, followers: me.followers_count ?? me.fan_count ?? null, scheduled: sched.map(s => ({ id: s.id, message: s.message || '', at: iso(Number(s.scheduled_publish_time) || s.scheduled_publish_time), thumb: s.full_picture || null })), recent: recent.slice(0, 20), note: notes.join(' ') || null };
}
export async function runMonitor() {
  const out = {};
  for (const page of readJson('pages').filter(p => p.enabled)) {
    try { out[page.id] = { ...await (page.type === 'facebook' ? fbPage : igPage)(await tokenFor(page), String(page.metaId)), error: null }; } catch (e) { out[page.id] = { error: redact(e) }; }
    out[page.id].syncedAt = new Date().toISOString();
  }
  await commitState('sync pages', st => {
    const ids = new Set(st.pages.map(p => p.id));
    for (const k of Object.keys(st.monitor)) if (!ids.has(k)) delete st.monitor[k];
    // On an error the last good numbers stay visible next to the error text.
    for (const [k, v] of Object.entries(out)) st.monitor[k] = { followers: null, scheduled: [], recent: [], ...st.monitor[k], ...v };
  });
  log(`Synced ${Object.keys(out).length} pages, ${Object.values(out).filter(x => x.error).length} with errors.`);
}
if (isMain(import.meta.url)) runMonitor().catch(e => { log(e); process.exitCode = 1; });
