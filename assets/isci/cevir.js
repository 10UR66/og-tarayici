/* Bergamot (Mozilla / browsermt, MPL-2.0) çeviri motorunu ayrı iş parçacığında çalıştırır. Yazı bilgisayardan çıkmaz. */
const { workerData: d, parentPort } = require('worker_threads'), fs = require('fs'), path = require('path'), vm = require('vm');
const oku = f => vm.runInThisContext(fs.readFileSync(path.join(d.klasor, f), 'utf8'), { filename: f });
Object.defineProperty(globalThis, 'self', { configurable: true, writable: true, value: {
  addEventListener: (_a, f) => parentPort.on('message', data => f({ data })), postMessage: m => parentPort.postMessage(m),
  importScripts: (...l) => l.forEach(oku), fetch: async () => fs.readFileSync(path.join(d.klasor, 'bergamot-translator-worker.wasm')), location: 'file:///x/' } });
WebAssembly.instantiateStreaming = async (b, i) => WebAssembly.instantiate(await b, i);
oku('translator-worker.js');
