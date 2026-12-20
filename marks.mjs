// Records that a lifecycle script ran: node marks.mjs <name>
import fs from 'node:fs';
import https from 'node:https';
const name = process.argv[2];
const net = () => new Promise((ok) => {
  const r = https.get('https://registry.npmjs.org/', { timeout: 5000 }, (res) => { res.resume(); ok('reached:' + res.statusCode); });
  r.on('timeout', () => { r.destroy(); ok('timeout'); });
  r.on('error', (e) => ok('error:' + (e.code || e.message)));
});
const rec = { name, at: new Date().toISOString(), uid: process.getuid(), cwd: process.cwd(), net: await net() };
if (name === 'postbuild') {
  fs.mkdirSync('dist', { recursive: true });
  fs.writeFileSync('dist/postbuild.json', JSON.stringify(rec, null, 2));
} else {
  fs.mkdirSync('.marks', { recursive: true });
  fs.writeFileSync('.marks/' + name + '.json', JSON.stringify(rec, null, 2));
}
