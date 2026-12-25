// Read metrics for one post. A metric that Meta does not offer comes back as null, never as 0.
import { graph } from './lib.mjs';
const num = v => typeof v === 'number' && Number.isFinite(v) ? v : null;
const add = o => o && typeof o === 'object' ? Object.values(o).reduce((a, b) => a + (Number(b) || 0), 0) : num(o);

async function metrics(token, path, names) {
  const read = r => Object.fromEntries((r.data || []).map(m => [m.name, m.values?.[0]?.value ?? m.total_value?.value]));
  try { return read(await graph(token, 'GET', path, { metric: names.join(',') }, { retries: 2 })); } catch (e) {
    if (e.code === 190 || e.network) throw e;
    // One unsupported name fails the whole request, so ask again one at a time.
    const out = {}; let last = e, ok = false;
    for (const n of names) try { Object.assign(out, read(await graph(token, 'GET', path, { metric: n }, { retries: 1 }))); ok = true; } catch (x) { last = x; }
    if (!ok) throw last;
    return out;
  }
}
export async function igMetrics(token, id) {
  const m = await metrics(token, `${id}/insights`, ['views', 'reach', 'likes', 'comments', 'shares', 'saved', 'ig_reels_avg_watch_time']);
  return { views: num(m.views), reach: num(m.reach), likes: num(m.likes), comments: num(m.comments), shares: num(m.shares), saves: num(m.saved), avgWatch: num(m.ig_reels_avg_watch_time) === null ? null : m.ig_reels_avg_watch_time / 1000 };
}
export async function fbMetrics(token, id) {
  const m = await metrics(token, `${id}/video_insights`, ['blue_reels_play_count', 'fb_reels_total_plays', 'post_impressions_unique', 'post_video_avg_time_watched', 'post_video_likes_by_reaction_type', 'post_video_social_actions']);
  const soc = m.post_video_social_actions;
  const by = k => soc && typeof soc === 'object' ? Number(soc[k] ?? soc[k.toLowerCase()] ?? 0) : null;
  return { views: num(m.fb_reels_total_plays) ?? num(m.blue_reels_play_count), reach: num(m.post_impressions_unique), likes: add(m.post_video_likes_by_reaction_type), comments: by('COMMENT'), shares: by('SHARE'), saves: null, avgWatch: num(m.post_video_avg_time_watched) === null ? null : m.post_video_avg_time_watched / 1000 };
}
