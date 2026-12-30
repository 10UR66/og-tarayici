const { contextBridge, ipcRenderer } = require('electron');
const { injectBrowserAction } = require('electron-chrome-extensions/browser-action');
if (location.protocol === 'file:' && /\/ui\/(index|ust)\.html$/.test(location.pathname)) {
  injectBrowserAction();
  contextBridge.exposeInMainWorld('og', {
    yap: (ad, ...a) => ipcRenderer.send('og:yap', ad, a),
    al: (ad, ...a) => ipcRenderer.invoke('og:al', ad, a),
    dinle: f => ipcRenderer.on('og:olay', (_e, ad, v) => f(ad, v)),
    win: process.platform === 'win32'
  });
}
