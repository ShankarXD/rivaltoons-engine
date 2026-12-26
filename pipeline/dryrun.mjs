// Full rehearsal: render, pick a song, upload and let Instagram process the reel. Stops before publishing, so nothing appears on the account.
import path from 'node:path';
import { readJson, getSettings, tokenFor, log, ROOT } from './lib.mjs';
import { render, pushMedia } from './media.mjs';
import { servedQuality, pickSong, igContainer, igState } from './meta.mjs';
const page = readJson('pages').find(p => p.type === 'instagram' && p.enabled), item = readJson('queue').find(q => q.pageId === page.id && q.status === 'planned');
const token = await tokenFor(page), id = String(page.metaId), out = path.join(ROOT, 'out', 'rehearsal', 'reel');
for (const h of readJson('history').filter(h => h.mediaId).slice(-3)) log('0 Instagram serves', h.labels.join(' vs '), JSON.stringify(await servedQuality(token, h.mediaId).catch(e => String(e.message))));
const files = await render(item, out); log('1 rendered', item.storyId);
const song = await pickSong({ token, igId: id, item, settings: getSettings(), history: readJson('history'), learn: readJson('learn') }); log('2 song', JSON.stringify(song));
const urls = await pushMedia('rehearsal', [{ name: 'cover.jpg', file: files.cover }, song ? { name: 'sfx.mp4', file: files.sfx } : { name: 'full.mp4', file: files.full }]); log('3 uploaded', urls['cover.jpg']);
const c = await igContainer({ token, igId: id, item, files, urls, song }); log('4 Instagram accepted it. With song:', !!c.song, 'Problems on the way:', JSON.stringify(c.notes));
log('5 state:', await igState(token, c.id), '(not published)');
