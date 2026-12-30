/* Electron window.prompt desteklemez; eski kurum programları kullandığı için ekliyoruz. */
const { contextBridge, ipcRenderer } = require('electron');
if (/^(https?|file):$/.test(location.protocol)) try {
  contextBridge.executeInMainWorld({ func: sor => { window.prompt = (m, d) => sor(String(m ?? ''), String(d ?? '')); },
    args: [(m, d) => ipcRenderer.sendSync('og:prompt', m.slice(0, 1000), d.slice(0, 5000))] });
} catch {}
