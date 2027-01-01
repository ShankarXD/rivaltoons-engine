// Posting to Instagram and Facebook Pages.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { graph, rupload, ruploadBase, GRAPH_VERSION, isIgLogin, sampleArm, sleep, log, redact } from './lib.mjs';

export const fullCaption = i => `${i.caption}\n\n${(i.hashtags || []).slice(0, 5).map(t => `#${String(t).replace(/^#/, '')}`).join(' ')}`.trim().slice(0, 2200);

/** How hard a song hits in its first seconds, 0..1. Instagram always plays a song from its start, so a slow intro is a bad pick. */
export async function openingPower(url, seconds = 12) {
  try {
    const u = new URL(url); if (u.protocol !== 'https:' || !/(^|\.)(fbcdn\.net|cdninstagram\.com)$/.test(u.hostname)) return null;
    const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) return null;
    const buf = Buffer.from(await r.arrayBuffer()); if (buf.length > 25e6) return null;
    const f = `${process.env.RUNNER_TEMP || '/tmp'}/song-${process.pid}-${Math.random().toString(36).slice(2)}`; fs.writeFileSync(f, buf);
    const o = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-t', String(seconds), '-ac', '1', '-ar', '11025', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 }); fs.rmSync(f, { force: true });
    if (o.status !== 0 || o.stdout.length < 4e4) return null;
    const x = new Float32Array(o.stdout.buffer.slice(o.stdout.byteOffset, o.stdout.byteOffset + (o.stdout.length & ~3)));
    const W = 512, e = []; for (let i = 0; i + W <= x.length; i += W) { let v = 0; for (let j = 0; j < W; j++) v += x[i + j] ** 2; e.push(Math.sqrt(v / W)); }
    const mean = a => a.reduce((p, c) => p + c, 0) / Math.max(1, a.length), n15 = Math.round(1.5 * 11025 / W), clamp = v => Math.max(0, Math.min(1, v));
    let hits = 0; for (let i = 3; i < e.length; i++) if (e[i] > 1.35 * mean(e.slice(i - 3, i)) && e[i] > 0.08) hits++;
    return clamp(mean(e) / 0.28) * 0.45 + clamp(mean(e.slice(0, n15)) / 0.22) * 0.35 + clamp(hits / (e.length * W / 11025) / 2.5) * 0.2;
  } catch { return null; }
}

/** Pick a licensed track. Returns null when search is not available (for example with an Instagram-Login token). */
export async function pickSong({ token, igId, item, settings, history, learn, random = Math.random }) {
  if (settings.songMode !== 'auto' || isIgLogin(token)) return null;
  const all = [...new Set([item.musicMood, ...(settings.musicMoods || [])].filter(Boolean))], moods = [all.shift(), ...all.sort(() => random() - 0.5).slice(0, 3)].filter(Boolean);
  const found = new Map();
  for (const q of [...moods, null]) {
    try {
      const r = await graph(token, 'GET', 'ig_audio', { audio_type: 'music', user_id: igId, search_query: q ?? undefined }, { retries: 1 });
      for (const a of r.audio || r.data || []) if (a?.audio_id) {
        const e = found.get(String(a.audio_id)) || { id: String(a.audio_id), title: a.title || 'Unknown title', artist: a.display_artist || '', ms: a.duration_in_ms || 0, url: a.download_url, mood: false, trend: false };
        e[q ? 'mood' : 'trend'] = true; found.set(e.id, e);
      }
    } catch (e) { log('Song search:', e); if ([10, 100, 190, 200, 3].includes(e.code) && !found.size) break; }
  }
  const used = history.filter(h => h.pageId === item.pageId && h.song?.id).sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt))).map(h => h.song.id);
  const last = new Set(used.slice(0, 10)), lately = new Set(used.slice(0, 60)), need = (item.dur || 12) * 1000;
  // A trending track counts only slightly on its own, since the chart also holds slow songs that do not fit.
  const CALM = /santa|noel|snow|meow|happy|sunny|funny|country|folk|reggae|dub |medit|chill|lo-?fi|lullab|relax|sleep|ambient|acoustic|piano|christmas|xmas|holiday|jingle|love|romantic|wedding|baby|birthday|soft|slow|sad|calm|peace|dream|jazz|bossa|worship|hymn|kids|ballad/i;
  const pool = [...found.values()].filter(s => !CALM.test(s.title));
  const ranked = (pool.length ? pool : [...found.values()]).filter(s => !last.has(s.id))
    .map(s => ({ s, v: sampleArm(learn?.arms, `song:${s.id}`, random) + (s.ms >= need ? 0.6 : 0) + (s.mood ? 0.7 : 0) + (s.trend ? 0.15 : 0) - (lately.has(s.id) ? 0.5 : 0) })).sort((a, b) => b.v - a.v);
  const top = ranked.slice(0, 14);
  for (const c of top) if (c.s.url) { c.power = await openingPower(c.s.url, item.dur || 12); if (c.power !== null) c.v += 1.8 * c.power - 0.6; }
  const best = top.sort((a, b) => b.v - a.v)[0];
  if (!best) return null;
  log('Top songs:', top.slice(0, 5).map(c => `${c.s.title} (${c.power?.toFixed(2)})`).join(' | '));
  log(`Song: ${best.s.title} by ${best.s.artist}, opening power ${best.power?.toFixed(2) ?? 'unknown'} (best of ${top.length})`);
  return { id: best.s.id, title: best.s.title, artist: best.s.artist };
}

async function waitContainer(token, id) {
  let st;
  for (let i = 0; i < 40; i++) {
    st = await graph(token, 'GET', id, { fields: 'status_code,status' });
    if (st.status_code === 'FINISHED' || st.status_code === 'PUBLISHED') return;
    if (st.status_code === 'ERROR' || st.status_code === 'EXPIRED') throw new Error(`Instagram could not process the video: ${st.status || st.status_code}`);
    await sleep(i < 6 ? 5000 : 15000);
  }
  throw new Error('Instagram took too long to process the video');
}

async function findRecent(token, igId, item) {
  const r = await graph(token, 'GET', `${igId}/media`, { fields: 'id,caption,permalink,timestamp', limit: 15 });
  return (r.data || []).find(m => (m.caption || '').startsWith(item.caption.slice(0, 80)) && Date.parse(m.timestamp) > Date.parse(item.lockedAt || item.scheduledAt) - 864e5);
}

/** Build a ready container, trying the richest option first. */
export async function igContainer({ token, igId, item, files, urls, song }) {
  const audio = song && { audio_id: song.id, audio_volume: 100, video_volume: 45 };
  const cover = urls['cover.jpg'], errors = [];
  const tries = [
    song && urls['sfx.mp4'] && { song, video_url: urls['sfx.mp4'] }, song && { song, file: files.sfx },
    urls['full.mp4'] && { video_url: urls['full.mp4'] }, { file: files.full }, { file: files.full, noCover: true },
  ].filter(Boolean);
  for (const t of tries) {
    try {
      const c = await graph(token, 'POST', `${igId}/media`, {
        media_type: 'REELS', caption: fullCaption(item), share_to_feed: true, is_ai_generated: item.film ? true : undefined, audio_configuration: t.song ? audio : undefined,
        ...(t.noCover ? { thumb_offset: Math.round((item.coverT || 0) * 1000) } : { cover_url: cover }),
        ...(t.file ? { upload_type: 'resumable' } : { video_url: t.video_url }),
      }, { retries: 2 });
      if (t.file) await rupload(token, c.uri || `${ruploadBase()}/ig-api-upload/${GRAPH_VERSION}/${c.id}`, t.file);
      await waitContainer(token, c.id);
      return { id: c.id, song: t.song || null, notes: errors };
    } catch (e) {
      errors.push(redact(e)); log('Upload option failed, trying the next one:', e);
      if (e.code === 190) throw e; // token no longer valid: other options cannot work
    }
  }
  throw new Error(errors.at(-1));
}

/** Publish a finished container exactly once, even when Meta's answer is lost. */
export async function igPublish({ token, igId, item, creationId }) {
  let id;
  for (let i = 0; !id; i++) {
    try { id = (await graph(token, 'POST', `${igId}/media_publish`, { creation_id: creationId }, { retries: 0, timeout: 120000 })).id; } catch (e) {
      await sleep(8000);
      const st = await graph(token, 'GET', creationId, { fields: 'status_code' });
      if (st.status_code === 'PUBLISHED') break;
      // 9007 = not ready yet and safe to repeat. Anything else waits for the next run, which checks again first.
      if (e.code !== 9007 || i >= 3) throw e;
    }
  }
  return igDetails({ token, igId, item, id });
}
export async function igDetails({ token, igId, item, id }) {
  try {
    if (!id) { const m = await findRecent(token, igId, item); return { mediaId: m?.id || null, permalink: m?.permalink || null }; }
    return { mediaId: id, permalink: (await graph(token, 'GET', id, { fields: 'permalink' })).permalink || null };
  } catch { return { mediaId: id || null, permalink: null }; }
}
/** After an interrupted run: 'published' | 'ready' | 'wait' | 'gone'. Throws when unknown, so nothing is posted blindly. */
export async function igState(token, creationId) {
  const s = (await graph(token, 'GET', creationId, { fields: 'status_code' })).status_code;
  return { PUBLISHED: 'published', FINISHED: 'ready', IN_PROGRESS: 'wait', ERROR: 'gone', EXPIRED: 'gone' }[s] || 'wait';
}

export async function fbUpload({ token, pageId, file }) {
  const s = await graph(token, 'POST', `${pageId}/video_reels`, { upload_phase: 'start' });
  await rupload(token, s.upload_url || `${ruploadBase()}/video-upload/${GRAPH_VERSION}/${s.video_id}`, file);
  return String(s.video_id);
}
export async function fbState(token, videoId) {
  const v = await graph(token, 'GET', videoId, { fields: 'status,published' });
  const p = v.status?.publishing_phase?.status, publishedAlready = v.published === true || ['complete', 'in_progress', 'published'].includes(p) || !!v.status?.publishing_phase?.publish_time;
  if (publishedAlready) return 'published';
  return v.status?.uploading_phase?.status === 'complete' && v.status?.processing_phase?.status !== 'error' ? 'ready' : 'gone';
}
export async function fbFinish({ token, pageId, item, videoId, cover }) {
  try {
    await graph(token, 'POST', `${pageId}/video_reels`, { upload_phase: 'finish', video_id: videoId, video_state: 'PUBLISHED', description: fullCaption(item) }, { retries: 0, timeout: 120000 });
  } catch (e) { await sleep(8000); if (await fbState(token, videoId) !== 'published') throw e; }
  if (cover && fs.existsSync(cover)) {
    try {
      const form = new FormData(); form.append('source', new Blob([fs.readFileSync(cover)], { type: 'image/jpeg' }), 'cover.jpg');
      await graph(token, 'POST', `${videoId}/thumbnails`, { is_preferred: true }, { form, retries: 2 });
    } catch (e) { log('Cover was not accepted by Facebook, the reel stays up without it:', e); }
  }
  return fbDetails(token, videoId);
}
export async function fbDetails(token, videoId) {
  let l = null; try { l = (await graph(token, 'GET', videoId, { fields: 'permalink_url' })).permalink_url || null; } catch { /* optional */ }
  return { mediaId: videoId, permalink: l?.startsWith('/') ? `https://www.facebook.com${l}` : l || `https://www.facebook.com/reel/${videoId}` };
}

/** Size, frame rate and bitrate of the video Instagram delivers for a published reel. */
export async function servedQuality(token, mediaId) {
  const m = await graph(token, 'GET', mediaId, { fields: 'media_url' }); if (!m.media_url) return null;
  const o = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,avg_frame_rate,bit_rate,codec_name', '-of', 'json', m.media_url], { timeout: 60000 });
  const s = JSON.parse(o.stdout || '{}').streams?.[0]; if (!s) return null;
  const [a, b] = s.avg_frame_rate.split('/').map(Number);
  return { width: s.width, height: s.height, fps: +(a / b).toFixed(1), kbps: Math.round((s.bit_rate || 0) / 1000), codec: s.codec_name };
}
