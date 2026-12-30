/* Bilgisayarlar arası eşitleme: veriler parola ile şifrelenip (scrypt + AES-256-GCM) seçilen klasöre yazılır.
   Klasör OneDrive ya da Google Drive içindeyse diğer bilgisayara kendiliğinden gider. */
const c = require('crypto'), fs = require('fs'), path = require('path');
const anahtar = (p, tuz) => c.scryptSync(p.normalize('NFKC'), tuz, 32, { N: 32768, r: 8, p: 1, maxmem: 96 << 20 });
function sifrele(o, parola) { const tuz = c.randomBytes(16), iv = c.randomBytes(12), s = c.createCipheriv('aes-256-gcm', anahtar(parola, tuz), iv), b = Buffer.concat([s.update(JSON.stringify(o), 'utf8'), s.final()]); return JSON.stringify({ tur: 'og-esitleme', surum: 1, tuz: tuz.toString('base64'), iv: iv.toString('base64'), im: s.getAuthTag().toString('base64'), v: b.toString('base64') }); }
function coz(m, parola) { const o = JSON.parse(m); if (o.tur !== 'og-esitleme' || o.surum !== 1) throw Error('bicim'); const B = k => Buffer.from(o[k], 'base64'), d = c.createDecipheriv('aes-256-gcm', anahtar(parola, B('tuz')), B('iv'), { authTagLength: 16 }); d.setAuthTag(B('im')); return JSON.parse(Buffer.concat([d.update(B('v')), d.final()]).toString('utf8')); }
/* Her öğe z (değişme zamanı) taşır; silinenler de zamanıyla tutulur. Yeni olan kazanır. */
function birlestir(a, b) {
  const s = { ...a.silinen }; for (const [k, z] of Object.entries(b.silinen || {})) s[k] = Math.max(s[k] || 0, z);
  const o = { silinen: s, cihazlar: { ...b.cihazlar, ...a.cihazlar } }; for (const [k, v] of Object.entries(b.cihazlar || {})) if (!(o.cihazlar[k]?.z >= v.z)) o.cihazlar[k] = v;
  for (const [t, an] of [['yerimleri', x => 'y|' + x.u], ['programlar', x => 'g|' + x.url], ['parolalar', x => 'p|' + x.k + '|' + x.ad]]) {
    const m = new Map(); for (const x of [...(a[t] || []), ...(b[t] || [])]) { const k = an(x), e = m.get(k); if (!e || (x.z || 0) > (e.z || 0)) m.set(k, x); }
    o[t] = [...m.entries()].filter(([k, x]) => !(s[k] >= (x.z || 0) && s[k])).map(([, x]) => x); }
  const es = Date.now() - 180 * 864e5; for (const k in s) if (s[k] < es) delete s[k]; return o;
}
const yaz = (y, m) => { const g = y + '.' + process.pid + '.gecici'; fs.writeFileSync(g, m); fs.renameSync(g, y); };
const DOSYA = 'og-tarayici-esitleme.ogs';
module.exports = { sifrele, coz, birlestir, yaz, yol: k => path.join(k, DOSYA) };
