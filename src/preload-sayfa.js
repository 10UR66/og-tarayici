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

/* Fare hareketleri: sağ tuşa basılı tutup çiz. Windows'ta sağ tık menüsü tuş bırakılınca açıldığı için hareket yapılınca menü bastırılır. */
if (process.platform === 'win32' && /^(https?|file):$/.test(location.protocol)) {
  let acik = false, bas = null, yon = '', nokta = [], bastir = false, kap = null, cizgi, yazi; const AD = { D: 'Yeni sekme', L: 'Geri', R: 'İleri', DR: 'Sekmeyi kapat', UD: 'Yenile', RU: 'Kapananı aç', U: 'Sekme vitrini' };
  ipcRenderer.invoke('og:hareketAcik').then(x => { acik = x; }); const bit = () => { kap?.remove(); kap = null; bas = null; };
  addEventListener('mousedown', e => { bastir = false; if (e.isTrusted && e.button === 2 && acik) { bas = [e.clientX, e.clientY]; yon = ''; nokta = [[...bas]]; } else bit(); }, true);
  addEventListener('mousemove', e => { if (!bas) return; if (!(e.buttons & 2)) return bit(); const dx = e.clientX - bas[0], dy = e.clientY - bas[1]; nokta.push([e.clientX, e.clientY]); if (Math.hypot(dx, dy) > 34) { const y = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'R' : 'L' : dy > 0 ? 'D' : 'U'; if (yon.at(-1) !== y) yon += y; bas = [e.clientX, e.clientY]; }
    if (!yon) return; if (!kap) { kap = document.createElement('div'); kap.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none'; const g = kap.attachShadow({ mode: 'closed' }), N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'); s.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; cizgi = document.createElementNS(N, 'polyline'); for (const [k, v] of Object.entries({ fill: 'none', stroke: '#4a9dff', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) cizgi.setAttribute(k, v); s.append(cizgi); yazi = document.createElement('div'); yazi.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:14px 24px;border-radius:18px;background:#161e30ee;color:#fff;font:600 19px "Segoe UI",sans-serif;box-shadow:0 18px 60px #0007'; g.append(s, yazi); document.documentElement.append(kap); }
    cizgi.setAttribute('points', nokta.map(p => p.join()).join(' ')); yazi.textContent = AD[yon] || 'Tanınmayan hareket'; yazi.style.opacity = AD[yon] ? 1 : .55; }, true);
  addEventListener('mouseup', e => { if (e.button !== 2 || !bas) return; const y = yon; bit(); if (!y) return; bastir = true; setTimeout(() => { bastir = false; }, 400); if (AD[y]) ipcRenderer.send('og:hareket', y); }, true);
  addEventListener('contextmenu', e => { if (bastir) { e.preventDefault(); e.stopImmediatePropagation(); bastir = false; } }, true); addEventListener('blur', bit);
}
