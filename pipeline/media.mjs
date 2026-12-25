// Render through the engine CLI, and host files on the orphan `media` branch (one commit, short history).
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT, git, sleep, redact, DAY } from './lib.mjs';

const KEEP_VIDEO_DAYS = 3, KEEP_COVER_DAYS = 30;

export function render(item, outBase) {
  fs.mkdirSync(path.dirname(outBase), { recursive: true });
  const args = [process.env.REEL_RENDER || path.join(ROOT, 'engine/render.mjs'), '--story', item.storyId, '--seed', String(item.seed ?? 1)];
  if (item.cast) args.push('--left', item.cast.left, '--right', item.cast.right);
  if (item.labels) args.push('--labels', item.labels.join('|'));
  if (item.style) args.push('--style', item.style);
  if (item.coverText) args.push('--cover', item.coverText);
  args.push('--out', outBase);
  const env = { ...process.env }; for (const k of ['ALL_SECRETS', 'GITHUB_TOKEN', 'GH_TOKEN']) delete env[k];
  return new Promise((ok, bad) => {
    const p = spawn(process.execPath, args, { cwd: ROOT, env, stdio: ['ignore', 'inherit', 'pipe'], timeout: 25 * 60e3, killSignal: 'SIGKILL' });
    let err = ''; p.stderr.on('data', d => { err = (err + d).slice(-1500); });
    p.on('error', bad);
    p.on('close', code => {
      const files = { full: `${outBase}.mp4`, sfx: `${outBase}_sfx.mp4`, cover: `${outBase}.jpg` };
      const missing = Object.values(files).filter(f => !fs.existsSync(f) || fs.statSync(f).size < 100);
      if (code || missing.length) bad(new Error(`render failed: ${redact(err.trim().split('\n').slice(-4).join(' ') || `missing ${missing.map(f => path.basename(f)).join(', ')}`)}`));
      else ok(files);
    });
  });
}

export const mediaBase = () => process.env.MEDIA_BASE || `https://raw.githubusercontent.com/${process.env.GITHUB_REPOSITORY}/media`;

/** files: [{ name, file }]. Returns { name: publicUrl }. */
export async function pushMedia(folder, files, { now = Date.now() } = {}) {
  const day = new Date(now).toISOString().slice(0, 10), dir = `${day}/${folder}`;
  const urls = Object.fromEntries(files.map(f => [f.name, `${mediaBase()}/${dir}/${f.name}`]));
  if (process.env.REEL_GIT === '1') {
    const index = path.resolve(git(['rev-parse', '--absolute-git-dir']), `media-index-${process.pid}`), env = { GIT_INDEX_FILE: index };
    for (let i = 0; ; i++) {
      try {
        fs.rmSync(index, { force: true });
        const old = git(['ls-remote', 'origin', 'refs/heads/media']).split(/\s/)[0] || '';
        if (old) {
          git(['fetch', '-q', '--depth=1', '--filter=blob:none', 'origin', 'refs/heads/media']);
          git(['read-tree', old], { env });
          const stale = git(['ls-files'], { env }).split('\n').filter(f => {
            const age = now - Date.parse(f.slice(0, 10)); return f && !(age < (/\.jpg$/.test(f) ? KEEP_COVER_DAYS : KEEP_VIDEO_DAYS) * DAY);
          });
          if (stale.length) git(['update-index', '--force-remove', '--stdin'], { env, input: stale.join('\n') + '\n' });
        } else git(['read-tree', '--empty'], { env });
        for (const f of files) git(['update-index', '--add', '--cacheinfo', `100644,${git(['hash-object', '-w', '--', path.resolve(f.file)])},${dir}/${f.name}`], { env });
        const tree = git(['write-tree', '--missing-ok'], { env });
        const commit = git(['-c', 'user.name=reel-bot', '-c', 'user.email=reel-bot@users.noreply.github.com', 'commit-tree', tree, '-m', 'media']);
        git(['push', '-q', `--force-with-lease=refs/heads/media:${old}`, 'origin', `${commit}:refs/heads/media`]);
        break;
      } catch (e) {
        if (i >= 5) throw new Error(`could not upload media: ${redact(e.stderr || e)}`);
        await sleep(1500 * 2 ** i * (0.5 + Math.random()));
      } finally { fs.rmSync(index, { force: true }); }
    }
  }
  // Wait until the public address answers, otherwise Meta may cache a miss.
  for (const u of Object.values(urls)) for (let i = 0; i < 12; i++) {
    const ok = await fetch(u, { method: 'HEAD', signal: AbortSignal.timeout(15000) }).then(r => r.ok, () => false);
    if (ok) break; await sleep(5000);
  }
  return urls;
}
