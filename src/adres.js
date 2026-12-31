const path = require('path'), { pathToFileURL } = require('url');
const ARAMA = { google: ['Google', 'https://www.google.com/search?q='], yandex: ['Yandex', 'https://yandex.com.tr/search/?text='], bing: ['Bing', 'https://www.bing.com/search?q='], duck: ['DuckDuckGo', 'https://duckduckgo.com/?q='] };
const UZANTI = /\.(html?|pdf|txt|png|jpe?g|svg|xml|json)$/i;
/* Yazılan metni adrese çevirir; adres değilse arama yapar. */
function coz(m, motor = 'google') {
  m = String(m || '').trim(); if (!m) return null;
  if (/^og:\/\/\w+/.test(m)) return m;
  if (/^(https?|file|chrome-extension|view-source):/i.test(m) || /^about:blank$/.test(m)) return m;
  if (/^[a-z]:[\\/]/i.test(m) || m.startsWith('\\\\')) return process.platform === 'win32' ? pathToFileURL(m).href : 'file:///' + m.replace(/\\/g, '/');
  if (m.startsWith('/') && UZANTI.test(m)) return pathToFileURL(path.resolve(m)).href;
  if (!/\s/.test(m)) {
    if (/^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?([/?#]|$)/i.test(m)) return 'http://' + m;
    if (/^[\p{L}\d-]+(\.[\p{L}\d-]+)*\.\p{L}{2,}(:\d+)?([/?#].*)?$/u.test(m)) return 'https://' + m;
  }
  return (ARAMA[motor] || ARAMA.google)[1] + encodeURIComponent(m);
}
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const guvenliDis = u => /^(mailto|tel|sms|whatsapp|tg|msteams|zoommtg|ms-word|ms-excel|ms-powerpoint):/i.test(u);
/* Bölünmüş ekran: 2 yan yana, 3 solda bir sağda iki, 4 dörtlü ızgara */
function bol(n, a, o, o2, g) { const w = Math.round((a.width - g) * o), h = Math.round((a.height - g) * o2), x2 = a.x + w + g, y2 = a.y + h + g, w2 = a.width - w - g, h2 = a.height - h - g; if (n < 2) return [a]; const sol = { x: a.x, y: a.y, width: w, height: a.height }, R = (x, y, width, height) => ({ x, y, width, height });
  return n === 2 ? [sol, R(x2, a.y, w2, a.height)] : n === 3 ? [sol, R(x2, a.y, w2, h), R(x2, y2, w2, h2)] : [R(a.x, a.y, w, h), R(x2, a.y, w2, h), R(a.x, y2, w, h2), R(x2, y2, w2, h2)]; }
module.exports = { bol, coz, host, ARAMA, guvenliDis };
