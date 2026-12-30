// Diskte duran küçük JSON kayıtları. Önce geçici dosyaya yazılır, sonra adı değiştirilir: yarım dosya kalmaz.
const fs = require('fs'), path = require('path');
class Kayit {
  constructor(dosya, bos) { this.dosya = dosya; this.veri = bos; this.t = null;
    for (const d of [dosya, dosya + '.yedek']) try { const o = JSON.parse(fs.readFileSync(d, 'utf8')); this.veri = Array.isArray(bos) ? (Array.isArray(o) ? o : bos) : { ...bos, ...o }; break; } catch {} }
  kaydet() { clearTimeout(this.t); this.t = setTimeout(() => this.hemen(), 400); }
  hemen() { clearTimeout(this.t); try { fs.mkdirSync(path.dirname(this.dosya), { recursive: true }); const g = this.dosya + '.gecici';
    fs.writeFileSync(g, JSON.stringify(this.veri)); if (fs.existsSync(this.dosya)) fs.copyFileSync(this.dosya, this.dosya + '.yedek'); fs.renameSync(g, this.dosya); } catch (h) { console.error('kayit', h.message); } }
}
module.exports = { Kayit };
