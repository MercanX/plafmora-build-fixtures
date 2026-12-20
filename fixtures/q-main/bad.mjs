// Misbehaving build scripts for the acceptance checks: node bad.mjs <case>
import fs from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const say = (m) => console.log(`[fixture] ${m}`);
const out = (d = 'dist') => { fs.mkdirSync(d, { recursive: true }); return d; };
const page = (d) => fs.writeFileSync(`${d}/index.html`, '<!doctype html><p>fixture</p>\n');
const what = process.argv[2];

switch (what) {
  case 'slow': { // a long build, to act on it while it runs (cancel, kill -9, checks)
    for (let i = 300; i > 0; i -= 10) { say(`slow build, ${i}s left`); await sleep(10_000); }
    break;
  }
  case 'fail': { const d = out(); page(d); say('exiting with code 3'); process.exit(3); }
  case 'empty': { say('writing nothing'); break; }
  case 'link': {
    const d = out(); page(d);
    fs.symlinkSync('/etc/passwd', `${d}/passwd`);
    fs.symlinkSync('index.html', `${d}/inside`);
    say('left links in the output');
    break;
  }
  case 'fifo': { const d = out(); page(d); execFileSync('mkfifo', [`${d}/pipe`]); say('left a FIFO in the output'); break; }
  case 'hardlink': { const d = out(); page(d); fs.linkSync(`${d}/index.html`, `${d}/again.html`); say('left a hard link in the output'); break; }
  case 'many': {
    const d = out(); page(d);
    for (let i = 0; i < 20_001; i++) fs.writeFileSync(`${d}/f${i}.txt`, 'x');
    say('wrote 20001 files');
    break;
  }
  case 'huge': {
    const d = out(); page(d);
    const fd = fs.openSync(`${d}/huge.bin`, 'w');
    const mb = Buffer.alloc(1 << 20, 7);
    for (let i = 0; i < 513; i++) fs.writeSync(fd, mb);
    fs.closeSync(fd);
    say('wrote 513 MB');
    break;
  }
  case 'bg': { // leaves a detached process behind and reports success
    const d = out(); page(d);
    spawn('/bin/sh', ['-c', 'exec sleep 100000'], { detached: true, stdio: 'ignore' }).unref();
    say('left a background sleep and exited 0');
    break;
  }
  case 'timeout': { // never ends; a background child too
    spawn('/bin/sh', ['-c', 'exec sleep 100000'], { detached: true, stdio: 'ignore' }).unref();
    for (;;) { say('still running'); await sleep(60_000); }
  }
  case 'mem': {
    const keep = [];
    for (let i = 1; ; i++) { keep.push(Buffer.alloc(64 << 20, i & 255)); if (i % 8 === 0) say(`holding ${i * 64} MB`); }
  }
  case 'fork': {
    let n = 0;
    for (; n < 1000; n++) {
      try { spawn('/bin/sleep', ['600'], { stdio: 'ignore' }).on('error', () => {}); } catch (e) { say(`spawn failed after ${n}: ${e.code || e.message}`); break; }
      await sleep(5);
    }
    say(`started ${n} processes`);
    await sleep(20_000);
    process.exit(1);
  }
  case 'disk': {
    const d = out('fill'); const mb = Buffer.alloc(64 << 20, 1);
    for (let i = 0; ; i++) { fs.writeFileSync(`${d}/fill${i}.bin`, mb); if (i % 8 === 0) say(`wrote ${(i + 1) * 64} MB`); }
  }
  default: say(`unknown case ${what}`); process.exit(2);
}
