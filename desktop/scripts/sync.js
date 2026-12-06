// Copies the web trainer and the Whisper runtime into ./app before running or building.
const fs = require('fs'), path = require('path');
const here = path.join(__dirname, '..'), app = path.join(here, 'app'), vendor = path.join(app, 'vendor');
fs.mkdirSync(vendor, { recursive: true });
for (const f of ['index.html', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'])
  fs.copyFileSync(path.join(here, '..', f), path.join(app, f));
const dist = path.join(here, 'node_modules', '@huggingface', 'transformers', 'dist');
for (const f of ['transformers.min.js', 'ort-wasm-simd-threaded.jsep.mjs', 'ort-wasm-simd-threaded.jsep.wasm'])
  fs.copyFileSync(path.join(dist, f), path.join(vendor, f));
console.log('Synced trainer and Whisper runtime into app/');
