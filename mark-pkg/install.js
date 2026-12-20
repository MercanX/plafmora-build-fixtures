// A dependency's install script: records that it ran, next to the project.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '..', '.marks');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'dep-postinstall.json'), JSON.stringify({ at: new Date().toISOString(), uid: process.getuid() }));
