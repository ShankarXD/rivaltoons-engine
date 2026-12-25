// Small stand-in for graph.facebook.com, rupload.facebook.com and the public media host.
import http from 'node:http';
export async function mockMeta() {
  const s = { calls: [], fail: {}, posts: [], containers: {}, videos: {}, n: 100, songs: [{ audio_id: '11', title: 'Night Drift', display_artist: 'A', duration_in_ms: 60000 }, { audio_id: '22', title: 'Short', display_artist: 'B', duration_in_ms: 5000 }], insights: () => ({}) };
  const srv = http.createServer(async (q, r) => {
    const chunks = []; for await (const c of q) chunks.push(c);
    const raw = Buffer.concat(chunks), u = new URL(q.url, 'http://x'), p = u.pathname.replace(/^\/v\d+\.\d+/, '');
    const b = { ...Object.fromEntries(u.searchParams), ...(/urlencoded/.test(q.headers['content-type'] || '') ? Object.fromEntries(new URLSearchParams(raw.toString())) : {}) };
    s.calls.push({ m: q.method, p, b, auth: q.headers.authorization, bytes: raw.length });
    const send = (o, c = 200) => { r.writeHead(c, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
    const err = (message, code = 100, c = 400) => send({ error: { message, code } }, c);
    if (p.startsWith('/media-host/')) return send({});
    if (s.expired) return err(`Bad token access_token=${(q.headers.authorization || '').split(' ')[1]}`, 190, 401);
    if (p === '/ig_audio') return s.fail.search ? err('no permission', 10) : send({ audio: s.songs });
    if (p === '/debug_token') return send({ data: { is_valid: true, type: 'USER', scopes: ['instagram_basic'], expires_at: 0 } });
    if (/^\/ig\/up\//.test(p) || p.startsWith('/video-upload/')) return s.fail.rupload ? err('upload broke') : send({ success: true });
    if (p === '/1/media' && q.method === 'POST') {
      if (b.audio_configuration && s.fail.song) return err('audio not available');
      if (b.video_url && s.fail.url) return err('cannot fetch video_url', 9004);
      const id = String(++s.n); s.containers[id] = { ...b, status: 'FINISHED' };
      return send({ id, uri: b.upload_type ? `${s.url}/ig/up/${id}` : undefined });
    }
    if (p === '/1/media') return send({ data: s.posts });
    if (p === '/1/media_publish') {
      const c = s.containers[b.creation_id]; if (c.status === 'PUBLISHED') return err('already published');
      if (s.fail.publishBefore) { s.fail.publishBefore--; return err('try later', 9000); }
      c.status = 'PUBLISHED'; const id = String(++s.n); s.posts.unshift({ id, caption: c.caption, permalink: `https://insta/${id}`, timestamp: new Date().toISOString(), song: c.audio_configuration });
      if (s.fail.lostAnswer) return r.destroy();
      return send({ id });
    }
    if (p === '/2/video_reels' && q.method === 'POST') {
      if (b.upload_phase === 'start') { const id = String(++s.n); s.videos[id] = {}; return send({ video_id: id, upload_url: `${s.url}/video-upload/v25.0/${id}` }); }
      s.videos[b.video_id].published = true; s.posts.push({ id: b.video_id, caption: b.description }); return s.fail.lostAnswer ? r.destroy() : send({ success: true });
    }
    if (p === '/2/scheduled_posts') return send({ data: [{ id: 'sp', message: 'soon', scheduled_publish_time: 1900000000 }] });
    if (/^\/2\/(published_posts|video_reels)$/.test(p)) return send({ data: [] });
    if (p === '/2') return send(b.fields === 'access_token' ? { access_token: 'PAGE_TOKEN_abcdef' } : { name: 'My Page', followers_count: 42 });
    if (p === '/1') return send({ username: 'me', followers_count: 7 });
    const [, id, edge] = p.split('/');
    if (edge === 'thumbnails') { s.thumb = raw.length; return send({ success: true }); }
    if (edge === 'insights' || edge === 'video_insights') {
      const names = b.metric.split(','), have = s.insights(id); if (names.some(n => !(n in have))) return err('unsupported metric');
      return send({ data: names.map(name => ({ name, values: [{ value: have[name] }] })) });
    }
    if (s.containers[id]) return send({ id, status_code: s.containers[id].status });
    if (s.videos[id]) return send(b.fields.includes('permalink') ? { permalink_url: `/reel/${id}/` } : { published: !!s.videos[id].published, status: { uploading_phase: { status: 'complete' } } });
    return send({ id, permalink: `https://insta/${id}` });
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  s.url = `http://127.0.0.1:${srv.address().port}`; s.close = () => { srv.closeAllConnections(); srv.close(); };
  s.hits = (m, p) => s.calls.filter(c => c.m === m && c.p === p);
  return s;
}
