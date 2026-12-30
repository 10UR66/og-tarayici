/* Sayfalarda, sayfanın kendi kodundan yalıtılmış çalışır. */
const { contextBridge, ipcRenderer } = require('electron');
if (/^(https?|file):$/.test(location.protocol)) {
  try { /* Electron window.prompt desteklemez; eski kurum programları kullandığı için ekliyoruz. */
    contextBridge.executeInMainWorld({ func: sor => { window.prompt = (m, d) => sor(String(m ?? ''), String(d ?? '')); },
      args: [(m, d) => ipcRenderer.sendSync('og:prompt', m.slice(0, 1000), d.slice(0, 5000))] });
  } catch {}
  let kirli = false; addEventListener('input', e => { if (e.isTrusted && !kirli && !/^(search)$/.test(e.target?.type || '')) { kirli = true; ipcRenderer.send('og:kirli'); } }, true);
}
if (/^https?:$/.test(location.protocol)) {
  const gor = e => { const r = e.getBoundingClientRect(); return r.width > 20 && r.height > 8 && getComputedStyle(e).visibility !== 'hidden'; };
  const metin = e => e.tagName === 'INPUT' && /^(text|email|tel|)$/.test(e.getAttribute('type') || '') && !e.readOnly && !e.disabled;
  const kod = e => /one-time|cc-|otp/i.test(e.autocomplete || '') || /otp|captcha|cvv|cvc|kart.?no|card.?n/i.test(e.name + e.id);
  const parolalar = k => [...k.querySelectorAll('input[type=password]')].filter(e => gor(e) && !kod(e));
  const kok = e => e.form || e.closest('form') || document;
  const adi = p => { const l = [...kok(p).querySelectorAll('input')], i = l.indexOf(p); return l.slice(0, i).reverse().find(e => metin(e) && gor(e) && !kod(e)); };
  let son = '';
  const bak = k => { const p = parolalar(k).filter(e => e.value); if (!p.length) return; const y = p.length > 1 && p.at(-1).value === p.at(-2).value ? p.at(-1) : p[0], a = adi(p[0]), v = { ad: (a?.value || '').trim().slice(0, 200), sf: y.value.slice(0, 500) }, i = v.ad + '\0' + v.sf; if (i === son) return; son = i; ipcRenderer.send('og:parola', v); };
  addEventListener('submit', e => bak(e.target), true);
  addEventListener('keydown', e => { if (e.isTrusted && e.key === 'Enter' && e.target.tagName === 'INPUT') bak(kok(e.target)); if (e.key === 'Escape') kapat(); }, true);
  addEventListener('click', e => { if (!e.isTrusted) return; const b = e.target.closest?.('button,input[type=submit],input[type=button],a,[role=button]'); if (b) bak(kok(b)); }, true);
  /* alan seçilince hesap kutusu: kapalı gölgede durur, sayfa içini okuyamaz; parola yalnız kullanıcı tıklayınca istenir */
  let kutu = null, hedef = null; const kapat = () => { kutu?.remove(); kutu = null; };
  const yaz = (e, t) => { e.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, t); e.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: t })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  const el = (t, s, m) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (m) e.textContent = m; return e; };
  addEventListener('focusin', async e => {
    const i = e.target; if (!e.isTrusted || i.tagName !== 'INPUT' || kod(i)) return; const p = i.type === 'password' ? i : metin(i) ? parolalar(kok(i)).find(x => adi(x) === i) : null; if (!p) return;
    const yeni = p.autocomplete === 'new-password' || parolalar(kok(p)).length > 1, l = await ipcRenderer.invoke('og:hesaplar'); if (document.activeElement !== i || (!l?.length && !(yeni && l))) return; kapat(); hedef = p;
    const r = i.getBoundingClientRect(); kutu = el('div', `all:initial;position:fixed;z-index:2147483647;left:${Math.max(6, Math.min(r.left, innerWidth - 306))}px;top:${r.bottom + 230 > innerHeight && r.top > 230 ? 'auto' : r.bottom + 6 + 'px'};bottom:${r.bottom + 230 > innerHeight && r.top > 230 ? innerHeight - r.top + 6 + 'px' : 'auto'}`);
    const g = kutu.attachShadow({ mode: 'closed' }), d = el('div', 'width:300px;box-sizing:border-box;padding:7px;border-radius:16px;background:#1a2335;color:#f3f6fb;font:14px/1.3 "Segoe UI",sans-serif;box-shadow:0 18px 50px #0008,inset 0 0 0 1px #ffffff26'); g.append(d);
    const st = el('style'); st.textContent = 'button{all:unset;box-sizing:border-box;display:block;width:100%;padding:9px 12px;border-radius:11px;cursor:pointer}button:hover{background:#ffffff1f}small{display:block;color:#aab6c8;font-size:12px}'; g.append(st);
    const satir = (a, b, f) => { const s = el('button', '', a); s.append(el('small', '', b)); s.addEventListener('mousedown', x => { x.preventDefault(); if (x.isTrusted) f(); }); d.append(s); };
    for (const h of l) satir(h.ad || 'Kullanıcı adı yok', 'Kayıtlı parola', async () => { const v = await ipcRenderer.invoke('og:doldur', h.id); kapat(); if (!v) return; const a = adi(hedef); if (a && v.ad) yaz(a, v.ad); yaz(hedef, v.sf); son = v.ad + '\0' + v.sf; });
    if (yeni) satir('Güçlü parola öner', 'Kaydetmek için sonra sorulur', () => { const H = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789-_!?', u = crypto.getRandomValues(new Uint32Array(18)); let t = 'aA7-'; t = [...u].map(x => H[x % H.length]).join('').slice(0, 14) + t; kapat(); for (const x of parolalar(kok(hedef))) yaz(x, t); });
    document.documentElement.append(kutu);
  }, true);
  addEventListener('mousedown', e => { if (kutu && e.target !== kutu) kapat(); }, true); addEventListener('scroll', kapat, true); addEventListener('focusout', () => setTimeout(() => { if (document.activeElement?.tagName !== 'INPUT') kapat(); }, 150), true);
}
