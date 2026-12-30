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
module.exports = { coz, host, ARAMA, guvenliDis };
