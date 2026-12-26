// Example data, made fresh around today's date. Shown only when GitHub is not connected.
import { dayKey, addDays, zonedToISO, title } from './util.js';
export const DEFAULTS = {
  pages: [], queue: [], history: [], learn: { arms: {}, notes: [] }, monitor: {}, previews: [], posts: [], status: {},
  settings: { paused: false, planDaysAhead: 2, musicMoods: ['phonk', 'drift phonk', 'epic intense', 'dark trap', 'hard techno'], songMode: 'auto', aiKeySecret: 'GEMINI_API_KEY', exploreRate: 0.25, minHoursBeforeScoring: 20 },
};
export const SLOTS = ['06:30', '09:00', '11:30', '13:30', '16:00', '18:30', '20:30', '22:15'];
export function makeDemo(stories) {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, of = a => a[rnd() * a.length | 0];
  const tz = 'Asia/Kathmandu', today = dayKey(Date.now(), tz), now = Date.now();
  const pages = [
    { id: 'main-ig', name: 'RivalToons', type: 'instagram', mode: 'engine', metaId: '', tokenSecret: 'TOKEN_PAGE_1', enabled: true, reelsPerDay: 8, timezone: tz, slots: SLOTS, themes: null, accent: '#FFBC2E' },
    { id: 'main-fb', name: 'RivalToons on Facebook', type: 'facebook', mode: 'engine', metaId: '', tokenSecret: 'TOKEN_PAGE_2', enabled: true, reelsPerDay: 7, timezone: tz, slots: SLOTS.slice(0, 7).map(x => x.replace(/:(\d\d)/, (_, m) => ':' + String((+m + 10) % 60).padStart(2, '0'))), themes: null, accent: '#4FA3C7' },
    { id: 'other-fb', name: 'My other Facebook page', type: 'facebook', mode: 'monitor', metaId: '', tokenSecret: 'TOKEN_PAGE_3', enabled: true, reelsPerDay: 0, timezone: tz, slots: [], themes: null, accent: '#5DB58E' },
  ];
  const songs = [['Night Drive', 'Example Artist'], ['Last Round', 'Example Artist'], ['Iron Heart', 'Example Artist'], ['Red Corner', 'Example Artist']];
  const whys = ['Money stories kept people watching longer this week.', 'New idea test: this pair has not been tried yet.', 'Evening posts got more shares, so a strong story goes here.', 'Same story type as your best reel, with new characters.'];
  const queue = [], history = []; let n = 0;
  for (const page of pages.slice(0, 2)) for (let d = -13; d <= 2; d++) page.slots.forEach((slot, i) => {
    const st = stories[(n * 5 + i + d + 40) % stories.length], at = zonedToISO(`${addDays(today, d)}T${slot}`, tz), past = Date.parse(at) < now; n++;
    const it = { id: 'demo-' + n, pageId: page.id, storyId: st.id, theme: st.theme, seed: 1 + n % 97, cast: { left: of(st.cast.left), right: of(st.cast.right) }, labels: st.labels, hook: st.hooks?.[0] || '', caption: st.captions?.[0] || '', hashtags: (st.tags || []).slice(0, 5), coverText: st.coverText, style: st.musicMood, musicMood: st.musicMood, song: page.type === 'instagram' ? (([t, a]) => ({ id: 'demo', title: t, artist: a }))(of(songs)) : null, scheduledAt: at, status: 'planned', attempts: 0, error: null, permalink: null, mediaId: null, coverUrl: null, publishedAt: null, why: of(whys) };
    if (past) {
      const boost = { mindset: 1.2, money: 1.6 }[st.theme] || .6 + ([...st.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 10) / 8, h = +slot.slice(0, 2), v = Math.round((900 + rnd() * 5200) * boost * (h > 17 ? 1.7 : 1) * (1 + (d + 13) / 14));
      Object.assign(it, { status: 'published', publishedAt: at, attempts: 1 });
      history.push({ ...it, metrics: { views: v, reach: Math.round(v * .82), likes: Math.round(v * (.03 + rnd() * .05)), comments: Math.round(v * .004 * rnd() * 2), shares: Math.round(v * (.004 + rnd() * .02) * boost), saves: Math.round(v * (.003 + rnd() * .012)), avgWatch: +(5 + rnd() * 5 + boost).toFixed(1), score: 0, at: new Date(now).toISOString() } });
    }
    if (d >= 0) queue.push(it);
  });
  const failed = queue.filter(q => q.pageId === 'main-fb' && q.status === 'published').at(-1);
  if (failed) { Object.assign(failed, { status: 'failed', attempts: 2, publishedAt: null, error: 'Facebook took too long to answer.' }); history.splice(history.findIndex(x => x.id === failed.id), 1); }
  const ext = [1, 5, 26, 30, 50].map((h, i) => ({ id: 'x' + i, message: ['Good morning post', 'Story reel, part 2', 'Weekend quote', 'Story reel, part 3', 'Question of the day'][i], at: new Date(now + h * 36e5).toISOString() }));
  return structuredClone({
    pages, queue, history, previews: [], status: { 'main-ig': { combosLeft: 640, warnings: [] }, 'main-fb': { combosLeft: 655, warnings: [] } }, settings: { ...DEFAULTS.settings },
    learn: { arms: {}, notes: [
      { at: new Date(now - 3 * 36e5).toISOString(), text: `${title(stories[1 % stories.length].theme)} stories kept people watching about 2 seconds longer. I will make 2 more of them each day.` },
      { at: new Date(now - 27 * 36e5).toISOString(), text: 'Reels after 6 pm got more shares than morning reels. The strongest stories now go in the evening.' },
      { at: new Date(now - 51 * 36e5).toISOString(), text: 'Slow openings lost people in the first 2 seconds. New reels start in the middle of the trouble.' } ] },
    monitor: { 'main-ig': { followers: 1284, scheduled: [], recent: [], syncedAt: new Date(now - 9e5).toISOString(), error: null }, 'main-fb': { followers: 312, scheduled: [], recent: [], syncedAt: new Date(now - 9e5).toISOString() }, 'other-fb': { followers: 2150, scheduled: ext, recent: [{ id: 'r1', message: 'Story reel, part 1', at: new Date(now - 6 * 36e5).toISOString(), views: 3120, likes: 144, comments: 9, shares: 31 }], syncedAt: new Date(now - 9e5).toISOString() } },
  });
}
