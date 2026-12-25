import fs from 'node:fs';
if (process.env.ALL_SECRETS) { console.error('secrets leaked to renderer'); process.exit(3); }
const out = process.argv[process.argv.indexOf('--out') + 1];
fs.appendFileSync(process.env.RENDER_LOG, out + '\n');
for (const s of ['.mp4', '_sfx.mp4', '.jpg']) fs.writeFileSync(out + s, `${s}`.padEnd(400, 'x'));
