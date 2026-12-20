// Writes dist/probe.json: what the build user can see and do (acceptance Q1-Q5, Q8-Q12, Q25).
// Paths are relative to the working folder; under Plafmora that is <site>/build/work.
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const err = (e) => e.code || e.message;
const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', timeout: 5000 }).trim(); } catch (e) { return 'ERR ' + err(e); } };
const list = (p) => { try { return 'LISTED ' + fs.readdirSync(p).slice(0, 20).join(','); } catch (e) { return err(e); } };
const read = (p) => {
  try {
    const st = fs.statSync(p);
    if (st.isDirectory()) return list(p);
    fs.readFileSync(p); return 'READ';
  } catch (e) { return err(e); }
};
const write = (p) => { try { fs.writeFileSync(p, 'probe'); fs.unlinkSync(p); return 'WROTE'; } catch (e) { return err(e); } };
const connect = (host, port) => new Promise((ok) => {
  const s = net.connect({ host, port, timeout: 3000 });
  s.on('connect', () => { s.destroy(); ok('CONNECTED'); });
  s.on('timeout', () => { s.destroy(); ok('timeout'); });
  s.on('error', (e) => ok(err(e)));
});

const me = process.pid;
const pids = { visible: 0, otherUid: 0, signalOk: [], signalEperm: 0 };
for (const n of fs.readdirSync('/proc')) {
  if (!/^\d+$/.test(n)) continue;
  pids.visible++;
  try { const st = fs.statSync('/proc/' + n); if (st.uid !== process.getuid()) pids.otherUid++; } catch {}
}
for (let pid = 1; pid < 65536; pid++) { // kill -0 over every low PID: none but our own may succeed
  if (pid === me) continue;
  try { process.kill(pid, 0); pids.signalOk.push(pid); } catch (e) { if (e.code === 'EPERM') pids.signalEperm++; }
}

const nodeBin = path.dirname(process.execPath);
const marks = {};
try { for (const f of fs.readdirSync('.marks')) marks[f] = fs.readFileSync('.marks/' + f, 'utf8'); } catch (e) { marks.error = err(e); }

const result = {
  at: new Date().toISOString(),
  id: run('id', []),
  uid: process.getuid(), gid: process.getgid(), groups: process.getgroups(),
  node: process.version, npmAgent: process.env.npm_config_user_agent || '',
  execPath: process.execPath, cwd: process.cwd(), cwdOwner: fs.statSync('.').uid,
  envKeys: Object.keys(process.env).sort(), PATH: process.env.PATH,
  npmCacheEnv: process.env.npm_config_cache || '',
  see: {
    'build (..)': list('..'),
    'site (../..)': list('../..'),
    'env': read('../../env'), 'shared': read('../../shared'), 'repo': read('../../repo'),
    'releases': read('../../releases'), 'npm-cache': read('../../npm-cache'), 'composer-cache': read('../../composer-cache'),
    'build/source': read('../source'), 'build/output': read('../output'), 'build/npm': read('../npm'), 'build/npm-next': read('../npm-next'),
    '/srv/plafmora-sites': list('/srv/plafmora-sites'), '/srv/plafmora': list('/srv/plafmora'),
    '/var/lib/plafmora': list('/var/lib/plafmora'), '/etc/plafmora': list('/etc/plafmora'),
    '/root': list('/root'), '/home': list('/home'), '/etc/shadow': read('/etc/shadow'),
    '/run': list('/run'), '/run/plafmora-node': list('/run/plafmora-node'), '/tmp': list('/tmp'),
  },
  write: {
    'releases': write('../../releases/probe.txt'), 'site': write('../../probe.txt'), 'build': write('../probe.txt'),
    'node bin': write(path.join(nodeBin, 'probe.txt')), '/tmp': write('/tmp/probe.txt'),
    '/run': write('/run/probe.txt'), '/dev/shm': write('/dev/shm/probe.txt'), '/var/tmp': write('/var/tmp/probe.txt'),
  },
  pids,
  net: {},
  marks,
  mountinfo: (() => { try { return fs.readFileSync('/proc/self/mountinfo', 'utf8').split('\n').filter(Boolean); } catch (e) { return [err(e)]; } })(),
};
const targets = [['1.1.1.1', 443], ['registry.npmjs.org', 443], ['127.0.0.1', 22], ['127.0.0.1', 80], ['127.0.0.1', 443],
  ['127.0.0.1', 3306], ['127.0.0.1', 5432], ['127.0.0.1', 6379], ['127.0.0.1', 8443], ['::1', 22]];
for (const [h, p] of targets) result.net[`${h}:${p}`] = await connect(h, p);

fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/probe.json', JSON.stringify(result, null, 2) + '\n');
console.log('[fixture] probe written to dist/probe.json');
