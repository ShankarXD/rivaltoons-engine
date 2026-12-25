// Render one story without posting it. All inputs come from the environment.
import path from 'node:path';
import { loadStories, commitState, log, isMain, ROOT } from './lib.mjs';
import { render, pushMedia } from './media.mjs';

export async function runPreview(env = process.env) {
  const story = (await loadStories()).find(s => s.id === env.P_STORY);
  if (!story) throw new Error('Unknown story id');
  const word = (v, d) => { if (v && !/^[\w -]{1,40}$/.test(v)) throw new Error('Invalid character or style name'); return v || d; };
  const seed = Number.parseInt(env.P_SEED || '1', 10) || 1, labels = env.P_LABELS ? env.P_LABELS.split('|').map(x => x.trim().slice(0, 40)) : story.labels;
  if (labels.length !== 2 || !labels.every(Boolean)) throw new Error('Labels must look like: LEFT|RIGHT');
  const item = { storyId: story.id, seed, labels, cast: { left: word(env.P_LEFT, story.cast.left[0]), right: word(env.P_RIGHT, story.cast.right[0]) }, style: word(env.P_STYLE, '') };
  const id = `preview-${story.id.replace(/[^\w-]/g, '_')}-${Date.now().toString(36)}`;
  const f = await render(item, path.join(process.env.REEL_OUT || path.join(ROOT, 'out'), id, 'reel'));
  const u = await pushMedia(id, [{ name: 'cover.jpg', file: f.cover }, { name: 'full.mp4', file: f.full }]);
  await commitState('preview ready', st => { st.previews = [{ id, at: new Date().toISOString(), ...item, videoUrl: u['full.mp4'], coverUrl: u['cover.jpg'] }, ...st.previews].slice(0, 12); });
  log(`Preview: ${u['full.mp4']}`);
}
if (isMain(import.meta.url)) runPreview().catch(e => { log(e); process.exitCode = 1; });
