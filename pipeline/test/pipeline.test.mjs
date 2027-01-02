import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { mockMeta } from './mock.mjs';
import { STORIES } from './fixtures/stories.mjs';
import { readJson, writeJson, rng, redact, zonedToUtc, commitState, SETTINGS, DAY, HOUR } from '../lib.mjs';
import { planPage, runPlan, comboKey, captionKey, BAIT, validAi } from '../plan.mjs';
import { runPublish } from '../publish.mjs';
import { computeLearning, runLearn } from '../learn.mjs';
import { runMonitor } from '../monitor.mjs'; import { runCheck } from '../check.mjs'; import { pushMedia } from '../media.mjs';

const here = import.meta.dirname, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-')), TOKEN = 'EAAtesttokenvalue1234567890';
const IG = { id: 'ig', name: 'IG', type: 'instagram', mode: 'engine', metaId: '1', tokenSecret: 'T', enabled: true, reelsPerDay: 8, timezone: 'Asia/Kathmandu', slots: [], themes: null };
const FB = { ...IG, id: 'fb', name: 'FB', type: 'facebook', metaId: '2' };
const item = (o = {}) => ({ id: 'a1', pageId: 'ig', storyId: 's1', theme: 'survival', seed: 1, dur: 12, coverT: 3, cast: { left: 'fox', right: 'dog' }, labels: ['A', 'B'], hook: 'Wait for it', caption: 'Wait for it\n\nBody', hashtags: ['x', 'y'], style: 'phonk', musicMood: 'phonk', song: null, scheduledAt: new Date(Date.now() - 6e4).toISOString(), status: 'planned', attempts: 0, ...o });
let m, logs; const realLog = console.log;
const seed = (o = {}) => { fs.rmSync(process.env.REEL_DATA, { recursive: true, force: true }); for (const [k, v] of Object.entries({ pages: [IG, FB], settings: {}, queue: [], ...o })) writeJson(k, v); };
const q = id => readJson('queue').find(i => i.id === id);
before(() => Object.assign(process.env, { REEL_DATA: path.join(tmp, 'data'), REEL_OUT: path.join(tmp, 'out'), REEL_STORIES: path.join(here, 'fixtures/stories.mjs'), REEL_RENDER: path.join(here, 'fixtures/render.mjs'), RENDER_LOG: path.join(tmp, 'renders'), REEL_SLEEP_SCALE: '0', REEL_GIT: '', ALL_SECRETS: JSON.stringify({ T: TOKEN }) }));
beforeEach(async () => { m?.close(); m = await mockMeta(); Object.assign(process.env, { META_GRAPH: m.url, META_RUPLOAD: m.url, MEDIA_BASE: `${m.url}/media-host` }); logs = ''; console.log = (...a) => { logs += a.join(' ') + '\n'; }; });
after(() => { console.log = realLog; m.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

test('Instagram: posts with a song, cover and permalink', async () => {
  seed({ queue: [item()] }); await runPublish();
  const i = q('a1'), c = m.hits('POST', '/1/media')[0].b;
  assert.equal(i.status, 'published'); assert.match(i.permalink, /insta/); assert.equal(i.song.title, 'Night Drift');
  assert.deepEqual(JSON.parse(c.audio_configuration), { audio_id: '11', audio_volume: 100, video_volume: 45 });
  assert.match(c.video_url, /sfx\.mp4$/); assert.match(c.cover_url, /cover\.jpg$/); assert.equal(c.share_to_feed, 'true'); assert.match(c.caption, /#x #y$/);
  assert.equal(readJson('history').length, 1); assert.ok(!logs.includes(TOKEN));
});
test('Instagram: falls back to the full mix when the song is refused', async () => {
  m.fail.song = true; seed({ queue: [item()] }); await runPublish();
  assert.equal(q('a1').status, 'published'); assert.equal(q('a1').song, null);
  const last = m.hits('POST', '/1/media').at(-1).b; assert.equal(last.upload_type, 'resumable'); assert.equal(last.audio_configuration, undefined); assert.equal(m.posts.length, 1);
});
test('Instagram: uses direct upload when Meta cannot fetch the address, keeping the song', async () => {
  m.fail.url = true; seed({ queue: [item()] }); await runPublish();
  assert.equal(q('a1').song.id, '11'); assert.equal(m.hits('POST', '/1/media').at(-1).b.upload_type, 'resumable'); assert.ok(m.calls.some(c => c.p.startsWith('/ig/up/') && c.auth === `OAuth ${TOKEN}`));
});
test('Facebook: uploads, publishes and sets the cover', async () => {
  seed({ queue: [item({ pageId: 'fb' })] }); await runPublish();
  const i = q('a1'); assert.equal(i.status, 'published'); assert.match(i.permalink, /facebook\.com\/reel/); assert.ok(m.thumb > 300);
  assert.equal(m.hits('POST', '/2/video_reels')[1].auth, 'Bearer PAGE_TOKEN_abcdef');
});
test('never posts twice: repeat runs, parallel runs, lost answers, crashes', async () => {
  seed({ queue: [item()] }); await runPublish(); await runPublish(); await runPublish({ only: 'a1' }); assert.equal(m.posts.length, 1);
  seed({ queue: [item({ id: 'p' })] }); await Promise.all([runPublish(), runPublish()]); assert.equal(m.posts.length, 2);
  m.fail.lostAnswer = true;
  seed({ queue: [item({ id: 'l' }), item({ id: 'f', pageId: 'fb' })] }); await runPublish(); await runPublish();
  assert.equal(m.posts.length, 4); assert.equal(q('l').status, 'published'); assert.ok(q('l').permalink); assert.equal(q('f').status, 'published');
  m.fail = {};
  m.containers['77'] = { status: 'PUBLISHED' };
  seed({ queue: [item({ id: 'c', status: 'rendering', creationId: '77', lockedAt: new Date(Date.now() - 2 * HOUR).toISOString() })] }); await runPublish();
  assert.equal(q('c').status, 'published'); assert.equal(m.posts.length, 4);
});
test('retries reuse the finished upload; three failures stop; late items are skipped; one per page', async () => {
  m.fail.publishBefore = 1; seed({ queue: [item()] }); await runPublish(); assert.equal(q('a1').status, 'planned');
  await runPublish(); assert.equal(q('a1').status, 'published'); assert.equal(m.hits('POST', '/1/media').length, 1);
  m.expired = true; seed({ queue: [item()] }); for (let i = 0; i < 4; i++) await runPublish();
  assert.equal(q('a1').status, 'failed'); assert.equal(q('a1').attempts, 3); assert.ok(!JSON.stringify(readJson('queue')).includes(TOKEN)); assert.ok(!logs.includes(TOKEN));
  m.expired = false; seed({ queue: [item({ id: 'old', scheduledAt: new Date(Date.now() - 7 * HOUR).toISOString() }), item({ id: 'x' }), item({ id: 'y' })] }); await runPublish();
  assert.deepEqual(['old', 'x', 'y'].map(i => q(i).status), ['skipped', 'published', 'planned']);
  seed({ settings: { paused: true }, queue: [item()] }); await runPublish(); assert.equal(q('a1').status, 'planned');
});
test('planning: 365 days, 8 a day, no repeats', () => {
  const history = [], start = Date.parse('2027-01-01T00:00:00Z'), random = rng(5);
  for (let d = 0; d < 365; d++) {
    const r = planPage({ page: IG, stories: STORIES, styles: ['phonk', 'trap'], settings: { ...SETTINGS, planDaysAhead: 1 }, queue: [], history, learn: { arms: {} }, now: start + d * DAY - 2 * HOUR, random });
    history.push(...r.items.map(i => ({ ...i, status: 'published' })));
  }
  assert.ok(history.length >= 365 * 8 - 8, `${history.length}`);
  assert.equal(new Set(history.map(comboKey)).size, history.length); assert.equal(new Set(history.map(i => captionKey(i.caption))).size, history.length);
  const days = Object.groupBy(history, i => i.slotKey.slice(0, 10));
  for (const v of Object.values(days)) assert.equal(new Set(v.map(i => i.storyId)).size, v.length);
  history.forEach((h, i) => { assert.ok(!i || h.cast.left !== history[i - 1].cast.left || h.cast.right !== history[i - 1].cast.right); assert.ok(h.hashtags.length >= 5 && h.hashtags.length <= 8 && h.why && !BAIT.test(h.caption) && !/[{}]/.test(h.caption + h.hook + h.coverText)); });
});
test('planning again adds nothing, and an exhausted library warns instead of repeating', async () => {
  seed(); const n = (await runPlan()).items.length; assert.ok(n >= 16); await runPlan(); assert.equal(readJson('queue').length, n);
  const wide = planPage({ page: IG, stories: STORIES.slice(0, 9).map((s, i) => ({ ...s, cast: { left: [s.cast.left[i]], right: [s.cast.right[i]] } })), styles: ['phonk'], settings: { ...SETTINGS, planDaysAhead: 10 }, queue: [], history: [], learn: {}, now: Date.now(), random: rng(1) });
  assert.ok(wide.items.length >= 72); assert.equal(new Set(wide.items.map(comboKey)).size, wide.items.length);
  const one = [{ ...STORIES[0], cast: { left: ['fox'], right: ['dog'] } }];
  const r = planPage({ page: IG, stories: one, styles: ['phonk'], settings: SETTINGS, queue: [], history: [], learn: {}, now: Date.now(), random: rng(1) });
  assert.equal(r.items.length, 1); assert.ok(r.warnings.length);
  assert.equal(new Date(zonedToUtc('2027-01-01', '06:30', 'Asia/Kathmandu')).toISOString(), '2027-01-01T00:45:00.000Z');
});
test('learning shifts selection, replaces weak plans and leaves user edits alone', () => {
  const now = Date.parse('2027-03-01T00:00:00Z'), mk = (theme, j, good) => ({ ...item({ id: `${theme}${j}`, storyId: `z${j}`, theme, cast: { left: 'x' + j, right: 'y' } }), publishedAt: new Date(now - (j + 2) * DAY).toISOString(), snap: { views: good ? 9000 : 500, reach: good ? 8000 : 450, likes: good ? 900 : 9, comments: good ? 60 : 1, shares: good ? 300 : 1, saves: null, avgWatch: good ? 11 : 4 } });
  const history = [0, 1, 2, 3, 4, 5].flatMap(j => [mk('money', j, true), mk('greed', j, false)]);
  const { learn } = computeLearning({ history, learn: {}, pages: [IG], now });
  assert.ok(learn.arms['theme:money'].mean > 0.6 && learn.arms['theme:greed'].mean < 0.4); assert.ok(learn.notes.some(x => /Money stories got .*making more/.test(x.text)));
  const share = l => { let c = 0, t = 0; for (let s = 0; s < 25; s++) for (const i of planPage({ page: IG, stories: STORIES, styles: ['phonk'], settings: SETTINGS, queue: [], history: [], learn: l, now, random: rng(s) }).items) { t++; c += (i.theme === 'money') - (i.theme === 'greed'); } return c / t; };
  assert.ok(share(learn) > share({ arms: {} }) + 0.08);
  const plan = l => planPage({ page: IG, stories: STORIES, styles: ['phonk'], settings: SETTINGS, queue: l.queue, history: [], learn: l.learn, now, random: rng(3) });
  const queue = plan({ queue: [], learn: {} }).items, bad = queue.filter(i => i.theme === 'greed' && Date.parse(i.scheduledAt) > now + 6 * HOUR);
  bad[0].hook = 'my own text';
  const r = plan({ queue, learn }); assert.ok(!r.swapped.includes(bad[0].id)); assert.equal(r.swapped.length, bad.length - 1); assert.equal(r.items.length, r.swapped.length);
  const few = computeLearning({ history: history.slice(0, 2), learn: {}, pages: [IG], now }); assert.deepEqual(few.learn.arms, {}); assert.match(few.learn.notes[0].text, /only 2 reels/);
});
test('insights with missing metrics, monitor and token check', async () => {
  const h = item({ status: 'published', mediaId: '900', publishedAt: new Date(Date.now() - 30 * HOUR).toISOString() });
  m.insights = () => ({ views: 100, reach: 80, likes: 5, ig_reels_avg_watch_time: 6000 });
  seed({ history: [h] }); await runLearn();
  const x = readJson('history')[0].metrics; assert.equal(x.avgWatch, 6); assert.equal(x.saves, null); assert.equal(x.score, null);
  writeJson('pages', [IG, FB, { ...IG, id: 'bad', tokenSecret: 'NOPE' }]); await runMonitor(); await runCheck();
  const mon = readJson('monitor'); assert.equal(mon.fb.followers, 42); assert.equal(mon.fb.scheduled.length, 1); assert.match(mon.bad.error, /NOPE/);
  assert.equal(mon.ig.tokenStatus.ok, false); assert.ok(mon.ig.tokenStatus.missing.includes('instagram_content_publish')); assert.ok(!JSON.stringify(mon).includes(TOKEN));
  assert.ok(!redact(`x?access_token=abc123&y ${TOKEN}`).match(/abc123|EAAtest/));
});
test('AI text is validated strictly', () => {
  const ok = { hook: 'He had one chance left', caption: 'Two paths, one storm. Which would you take?', hashtags: ['a1', 'b1', 'c1', 'd1', 'e1'] };
  assert.ok(validAi(ok)); for (const b of [{ hook: 'x' }, { caption: 'Tag a friend who needs to see this today' }, { hashtags: ['a1'] }, { caption: 'Go to https://evil.example now please ok' }]) assert.equal(validAi({ ...ok, ...b }), null);
});
test('git: concurrent edits merge, media branch stays a single commit', async () => {
  const g = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim(), bare = path.join(tmp, 'o.git'), A = path.join(tmp, 'A'), B = path.join(tmp, 'B');
  g(tmp, 'init', '-q', '--bare', '-b', 'main', bare); g(bare, 'config', 'uploadpack.allowFilter', 'true'); g(bare, 'config', 'uploadpack.allowAnySHA1InWant', 'true');
  g(tmp, 'clone', '-q', `file://${bare}`, A); g(A, 'checkout', '-q', '-B', 'main'); fs.mkdirSync(path.join(A, 'data')); fs.writeFileSync(path.join(A, 'data/queue.json'), '[]');
  const c = ['-c', 'user.name=t', '-c', 'user.email=t@t']; g(A, 'add', '.'); g(A, ...c, 'commit', '-qm', 'i'); g(A, 'push', '-q', 'origin', 'main'); g(tmp, 'clone', '-q', `file://${bare}`, B);
  const old = process.env.REEL_DATA; Object.assign(process.env, { REEL_GIT: '1', REEL_REPO: A, REEL_DATA: path.join(A, 'data') });
  try {
    let raced = false;
    await commitState('mine', st => { if (!raced) { raced = true; fs.writeFileSync(path.join(B, 'data/queue.json'), '[{"id":"theirs"}]'); g(B, ...c, 'commit', '-qam', 'b'); g(B, 'push', '-q', 'origin', 'main'); } st.queue.push({ id: 'mine' }); });
    assert.deepEqual(JSON.parse(g(bare, 'show', 'main:data/queue.json')).map(x => x.id), ['theirs', 'mine']);
    const f = path.join(tmp, 'v'); const put = (n, now) => { fs.writeFileSync(f, n + 'x'.repeat(50)); return pushMedia(n, [{ name: 'full.mp4', file: f }, { name: 'cover.jpg', file: f }], { now }); };
    await put('one', Date.now() - 5 * DAY); await put('two', Date.now());  await put('three', Date.now());
    const files = g(bare, 'ls-tree', '-r', '--name-only', 'media').split('\n').map(x => x.slice(11)).sort();
    assert.deepEqual(files, ['one/cover.jpg', 'three/cover.jpg', 'three/full.mp4', 'two/cover.jpg', 'two/full.mp4']); assert.equal(g(bare, 'rev-list', '--count', 'media'), '1');
  } finally { Object.assign(process.env, { REEL_GIT: '', REEL_DATA: old }); delete process.env.REEL_REPO; }
});

test('Image posts: planned daily, never repeated, posted once as a swipe post', async () => {
  const { planPosts, publishPost } = await import('../posts.mjs'); const now = Math.floor(Date.now() / DAY) * DAY;
  seed({ posts: [] }); await planPosts({ now }); await planPosts({ now });
  let xs = readJson('posts'); assert.ok(xs.length >= 4); assert.equal(new Set(xs.map(x => x.slotKey)).size, xs.length); assert.ok(xs.every(x => x.pageId === 'ig'));
  assert.equal(new Date(Date.parse(xs[0].scheduledAt) + 5.75 * HOUR).toISOString().slice(11, 16), '10:40');
  for (let d = 1; d < 90; d++) await planPosts({ now: now + d * DAY });
  xs = readJson('posts'); assert.ok(xs.length >= 180); const seen = {}; for (const x of xs) { const t = Date.parse(x.scheduledAt); if (seen[x.key]) assert.ok(t - seen[x.key] > 60 * DAY, `${x.key} came back too early`); seen[x.key] = t; }
  assert.ok(xs.every(x => x.slides <= 10 && x.caption.length < 2200 && !/undefined|NaN/.test(x.caption)));
  const first = xs[0], at = Date.parse(first.scheduledAt) + 60e3; writeJson('posts', [first]);
  m.fail.lostAnswer = true; await publishPost({ now: at }).catch(() => {}); m.fail.lostAnswer = false; await publishPost({ now: at + HOUR }); await publishPost({ now: at + 2 * HOUR });
  const x = readJson('posts')[0]; assert.equal(x.status, 'published'); assert.match(x.permalink, /insta/); assert.equal(m.posts.length, 1);
  const c = m.hits('POST', '/1/media'); assert.equal(c.length, x.slides + 1); assert.equal(c.at(-1).b.media_type, 'CAROUSEL'); assert.equal(c.at(-1).b.children.split(',').length, x.slides); assert.match(c[0].b.image_url, /1\.jpg$/);
});
test('Image posts: paused or late posts do not go out, failures stop after 3 tries', async () => {
  const { publishPost } = await import('../posts.mjs'); const now = Date.now(), base = { id: 'p1', pageId: 'ig', key: 'quote-3', type: 'quote', caption: 'Hi', hashtags: [], slides: 1, status: 'planned', attempts: 0, scheduledAt: new Date(now - 6e4).toISOString() };
  seed({ posts: [base], settings: { paused: true } }); assert.equal(await publishPost({ now }), null);
  seed({ posts: [{ ...base, scheduledAt: new Date(now - 10 * HOUR).toISOString() }] }); await publishPost({ now }); assert.equal(readJson('posts')[0].status, 'skipped');
  seed({ posts: [base] }); m.expired = true; for (let i = 0; i < 4; i++) await publishPost({ now }).catch(() => {}); const x = readJson('posts')[0]; assert.equal(x.status, 'failed'); assert.equal(x.attempts, 3); assert.ok(!x.error.includes(TOKEN));
});

test('finished films fill the slots, take the place of planned cartoons and are never used twice', async () => {
  const { planFilms } = await import('../plan.mjs');
  const now = Date.parse('2027-01-01T17:30:00Z'), page = { id: 'p', reelsPerDay: 3, slots: ['11:00', '16:00', '21:00'], timezone: 'America/New_York', source: 'blox' };
  const film = (id, mood) => ({ id, mood, title: id.toUpperCase(), rule: ['A', 'B'], caption: 'Text.', cover: ['X'], dur: 25, score: id === 'p0' ? 84 : 92, mp4: `https://x/${id}.mp4`, jpg: `https://x/${id}.jpg` });
  const films = [film('p0', 'comedy'), film('p1', 'comedy'), film('p2', 'motivation'), film('p3', 'serious'), film('p4', 'comedy')];
  const queue = [{ id: 'old', pageId: 'p', storyId: 'cartoon', status: 'planned', attempts: 0, scheduledAt: '2027-01-01T21:00:00.000Z', slotKey: '2027-01-01T16:00', cast: { left: 'a', right: 'b' }, caption: 'c' }];
  const history = [{ id: 'h', pageId: 'p', storyId: 'p1', film: {}, theme: 'comedy', status: 'published', scheduledAt: '2026-12-31T21:00:00.000Z', slotKey: '2026-12-31T16:00', caption: 'z' }];
  let s = 1; const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const r = planFilms({ page, films, settings: { planDaysAhead: 3 }, queue, history, learn: { arms: {} }, now, random });
  assert.equal(r.items.length, 3); assert.deepEqual(r.swapped, ['old']); assert.ok(!r.items.some(i => i.storyId === 'p1' || i.storyId === 'p0')); assert.ok(r.items.every(i => i.judge >= 90));
  assert.equal(new Set(r.items.map(i => i.storyId)).size, 3); assert.equal(r.items[0].slotKey, '2027-01-01T16:00'); assert.ok(r.items.every(i => i.film.mp4 && i.caption && i.hashtags.length === 5));
  const again = planFilms({ page, films, settings: { planDaysAhead: 3 }, queue: r.items, history, learn: { arms: {} }, now, random }); assert.equal(again.items.length, 0);
});
