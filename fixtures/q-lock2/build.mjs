// Small build: writes dist/index.html and records the lock file it saw.
import fs from 'node:fs';
import isNumber from 'is-number';
const lock = ['package-lock.json', 'npm-shrinkwrap.json'].find((f) => fs.existsSync(f)) || 'none';
const v = lock === 'none' ? '-' : JSON.parse(fs.readFileSync(lock, 'utf8')).lockfileVersion;
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', `<!doctype html><p>lock ${lock} v${v}, is-number(5)=${isNumber(5)}</p>\n`);
console.log('[fixture] built');
