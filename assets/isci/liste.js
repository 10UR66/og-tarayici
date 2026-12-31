/* Zararlı adres listesini arka planda küçültür: her adres 8 baytlık bir özet olur, sıralı yazılır. */
const { workerData: d, parentPort } = require('worker_threads'), fs = require('fs'), { createHash } = require('crypto');
const s = new Set(d.ortak), l = []; let v = '';
for (const y of d.metinler) for (v of y.split('\n')) { v = v.trim().toLowerCase().replace(/^www\./, ''); if (!v || v[0] === '#' || /[\s/]/.test(v) || !v.includes('.') || s.has(v)) continue; l.push(createHash('sha1').update(v).digest().readBigUInt64LE(0)); }
const a = BigUint64Array.from(l).sort(); let n = 0; for (let i = 0; i < a.length; i++) if (!i || a[i] !== a[i - 1]) a[n++] = a[i];
fs.writeFileSync(d.cikti + '.gecici', Buffer.from(a.buffer, 0, n * 8)); parentPort.postMessage(n);
