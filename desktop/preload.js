// Tells the page it is running in the desktop app and where the local Whisper files are.
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('saxDesktop', {
  vendor: 'app://local/vendor/',
  models: 'app://local/models/',
  model: 'whisper-base.en'
});
