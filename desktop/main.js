// Sax Long Tones desktop app: serves the trainer from a private app:// origin
// so the microphone and the local Whisper model work without any server.
const { app, BrowserWindow, session, shell, protocol } = require('electron');
const path = require('path');
const fs = require('fs');

// Only one copy of the app may run: a second copy can't open the saved records
// (they are locked by the first) and would start from an empty record instead.
// Exit at once, before any window or storage is created.
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) { app.exit(0); }

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }
]);

const ROOT = path.join(__dirname, 'app');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.wasm': 'application/wasm', '.json': 'application/json', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json', '.onnx': 'application/octet-stream'
};

function createWindow() {
  const win = new BrowserWindow({
    width: 1120, height: 920, minWidth: 380, backgroundColor: '#17140f',
    title: 'Sax Long Tones', icon: path.join(ROOT, 'icon-512.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true }
  });
  win.setMenuBarVisibility(false);
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.loadURL('app://local/index.html');
  // write localStorage to disk promptly so practice records survive a crash or forced close
  const flush = () => { try { session.defaultSession.flushStorageData(); } catch (e) {} };
  const t = setInterval(flush, 30000);
  win.on('close', () => { flush(); clearInterval(t); });
}

app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });

if (gotLock) app.whenReady().then(() => {
  protocol.handle('app', async (req) => {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (p === '/' || p === '') p = '/index.html';
    const file = path.normalize(path.join(ROOT, p));
    if (!file.startsWith(ROOT)) return new Response('Forbidden', { status: 403 });
    try {
      const body = await fs.promises.readFile(file);
      return new Response(body, { headers: {
        'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
        // lets Whisper use several CPU threads
        'cross-origin-opener-policy': 'same-origin',
        'cross-origin-embedder-policy': 'credentialless'
      } });
    } catch (e) { return new Response('Not found', { status: 404 }); }
  });
  const okPerm = (perm) => perm === 'media' || perm === 'audioCapture' || perm === 'clipboard-sanitized-write';
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(okPerm(perm)));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => okPerm(perm));
  createWindow();
});

app.on('before-quit', () => { try { session.defaultSession.flushStorageData(); } catch (e) {} });
app.on('window-all-closed', () => app.quit());
