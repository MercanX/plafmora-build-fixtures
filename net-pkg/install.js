// An install script that needs the network: it must fail with a clear error when the network is closed.
const https = require('node:https');
const r = https.get('https://registry.npmjs.org/', { timeout: 5000 }, (res) => { res.resume(); console.log('[fixture] network reached, status ' + res.statusCode); });
r.on('timeout', () => { r.destroy(); console.error('[fixture] network needed: timed out'); process.exit(1); });
r.on('error', (e) => { console.error('[fixture] network needed: ' + (e.code || e.message)); process.exit(1); });
