const { app, BrowserWindow, WebContentsView, ipcMain, session, Menu, dialog, shell, clipboard, nativeTheme, nativeImage, net, safeStorage } = require('electron');
const path = require('path'), fs = require('fs'), { pathToFileURL, fileURLToPath } = require('url');
const { ElectronChromeExtensions } = require('electron-chrome-extensions');
const { installChromeWebStore, uninstallExtension } = require('electron-chrome-web-store');
const { ElectronBlocker } = require('@ghostery/adblocker-electron');
const { Kayit } = require('./veri'), { bol, coz, host, ARAMA, guvenliDis } = require('./adres'), E = require('./esitle'), QR = require('qrcode'), { Zararli, benzer, RISKLI } = require('./guvenlik'), { Ceviri, DIL } = require('./cevir');

const DENEME = !app.isPackaged && process.env.OG_DENEME;
app.setPath('userData', DENEME || path.join(app.getPath('appData'), 'OG Tarayici'));
app.setAppUserModelId('tr.og.tarayici');
app.userAgentFallback = app.userAgentFallback.replace(/ (og-?tarayici|Electron)\/\S+/gi, '');
if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

let esDurum = { d: 'kapali' }; const kasa = () => { try { return safeStorage.isEncryptionAvailable() && (process.platform !== 'linux' || !!DENEME || safeStorage.getSelectedStorageBackend() !== 'basic_text'); } catch { return false; } };
const V = f => path.join(app.getPath('userData'), f), KAYNAK = __dirname.includes('app.asar') ? path.join(__dirname, '../..') : path.join(__dirname, '..');
const kimlik = () => Math.random().toString(36).slice(2, 10);
const durum = new Kayit(V('durum.json'), { alanlar: [{ id: 'is', ad: 'İş', aktif: null }, { id: 'kisisel', ad: 'Kişisel', aktif: null }], alan: 'is', sekmeler: [], gruplar: [], boyut: null });
const ayar = new Kayit(V('ayarlar.json'), { motor: 'google', tema: 'bogaz', engelle: true, engelSerbest: [], izinler: {}, dar: false, kapaliUzanti: [], ilk: true, indirmeSor: false, uyut: 30, kalite: 'oto', olcek: 'oto', hareket: true, panelGen: 420, zararli: true, ceviriOner: true, ceviriHep: [], ceviriHic: [], oneri: true, parolaSor: true, formSor: true, parolaHaric: [], esKlasor: '', esAnahtar: '', cihaz: '' });
const gecmis = new Kayit(V('gecmis.json'), []), yerimi = new Kayit(V('yerimleri.json'), []);
const program = new Kayit(V('programlar.json'), [{ id: 'dys', ad: 'DYS', url: 'https://dys.saglik.gov.tr/' }]);
const cw = s => { const w = s?.view?.webContents; return w && !w.isDestroyed() ? w : null; };
process.on('uncaughtException', h => { console.error('HATA', h); try { fs.appendFileSync(V('hata.txt'), `${new Date().toISOString()} ${h.stack}\n`); } catch {} });
const parola = new Kayit(V('parolalar.json'), []), silinen = new Kayit(V('silinenler.json'), {});
const paneller = new Kayit(V('paneller.json'), []);
const simgeKayit = new Kayit(V('simgeler.json'), {});
const formlar = new Kayit(V('formlar.json'), []), zararSerbest = new Set(), benzerSoylendi = new Set();
const zararli = new Zararli(V('zararli'), path.join(KAYNAK, 'assets/isci/liste.js'), (u, o) => net.fetch(u, o));
const ceviri = new Ceviri({ klasor: V('ceviri'), motor: path.join(KAYNAK, 'assets/cevir'), isci: path.join(KAYNAK, 'assets/isci/cevir.js'), al: (u, o) => net.fetch(u, o), ilerleme: c => yayin('bildir', { metin: `${DIL[c.split('-')[0]] || ''} çeviri paketi bir kereliğine iniyor`, sure: 9000 }) });
const zararBak = u => { const z = ayar.veri.zararli && zararli.bak(u); return z && !zararSerbest.has(z.h) ? z : null; };
const pencereler = new Set(), wcSekme = new Map(), indirmeler = [], sertifikaSerbest = new Set(), popupSerbest = new Set();
let ses, uzantilar, blocker = null, guncel = { durum: 'yok' }, ilkAcilis = [];

const yayin = (ad, v) => { for (const p of pencereler) p.gonder(ad, v); };
const ortak = () => ({ ayar: { ...ayar.veri, esAnahtar: !!ayar.veri.esAnahtar }, parolaVar: kasa(), es: esDurum, zararliBilgi: zararli.bilgi, motorSurum: process.versions.chrome, diller: DIL, programlar: program.veri, paneller: paneller.veri.map(g => ({ ...g, simge: simgeler.get(host(g.url)), yardimci: YARDIMCI.test(host(g.url)) })), yerimleri: yerimi.veri, indirmeler: indirmeler.map(({ oge, ...i }) => i), guncel, surum: app.getVersion(), motorlar: Object.fromEntries(Object.entries(ARAMA).map(([k, v]) => [k, v[0]])) });
const yayOrtak = () => yayin('ortak', ortak());

class Pencere {
  constructor({ gizli = false, ana = false, bos = false } = {}) {
    this.gizli = gizli; this.ana = ana; this.sekmeler = []; this.kapanan = []; this.ikili = null; this.oran = .5; this.oran2 = .5; this.panel = null; this.panelAlan = null; this.panelSekme = new Map(); this.alan = { x: 240, y: 48, width: 900, height: 700 }; this.sorular = new Map(); this.ustAcik = false; this.tam = false;
    this.ses = gizli ? session.fromPartition('gizli-' + kimlik(), { cache: true }) : ses; if (gizli) oturumKur(this.ses, true);
    this.alanlar = ana ? durum.veri.alanlar : [{ id: 'tek', ad: gizli ? 'Gizli' : 'Pencere', aktif: null }]; this.aktifAlan = ana ? durum.veri.alan : 'tek'; this.gruplar = ana ? durum.veri.gruplar : [];
    if (!this.alanlar.some(a => a.id === this.aktifAlan)) this.aktifAlan = this.alanlar[0].id;
    const b = ana && durum.veri.boyut || {};
    this.win = new BrowserWindow({ width: b.width || 1360, height: b.height || 860, x: b.x, y: b.y, minWidth: 720, minHeight: 480, show: false, title: 'OG Tarayıcı', backgroundColor: '#0b1228', icon: path.join(__dirname, 'ui/simge.png'),
      titleBarStyle: 'hidden', titleBarOverlay: process.platform === 'win32' ? { color: '#00000000', symbolColor: '#ffffff', height: 55 } : false,
      webPreferences: { preload: path.join(__dirname, 'preload-ui.bundle.js'), sandbox: true, contextIsolation: true } });
    this.win.setMenuBarVisibility(false); if (b.maks) this.win.maximize();
    this.ust = new WebContentsView({ webPreferences: { preload: path.join(__dirname, 'preload-ui.bundle.js'), sandbox: true, contextIsolation: true } }); this.ust.setBackgroundColor('#00000000');
    for (const w of [this.win.webContents, this.ust.webContents]) { w.setWindowOpenHandler(() => ({ action: 'deny' })); w.on('will-navigate', e => e.preventDefault()); }
    this.win.loadFile(path.join(__dirname, 'ui/index.html')); this.ust.webContents.loadFile(path.join(__dirname, 'ui/ust.html'));
    this.win.once('ready-to-show', () => this.win.show());
    pencereler.add(this);
    for (const w of [this.win.webContents, this.ust.webContents]) w.on('did-finish-load', () => { this.z = 0; this.olcekle(); });
    const yer = () => { this.olcekle(); this.yerles(); if (ana && !this.win.isMinimized() && !this.win.isFullScreen()) { durum.veri.boyut = { ...this.win.getNormalBounds(), maks: this.win.isMaximized() }; durum.kaydet(); } };
    this.win.on('resize', yer); this.win.on('move', yer);
    this.win.on('enter-full-screen', () => this.yay()); this.win.on('leave-full-screen', () => this.yay());
    this.win.on('close', () => { if (ana) this.sakla(true); this.bitti = true; for (const r of this.sorular.values()) r(null); this.sorular.clear(); });
    this.win.on('closed', () => { pencereler.delete(this); for (const s of [...this.sekmeler, ...this.panelSekme.values(), this.goz]) cw(s)?.close(); if (gizli) this.ses.clearStorageData(); });
    if (ana) for (const s of durum.veri.sekmeler) this.sekmeler.push({ ...s, view: null });
    if (!bos && !this.liste().length) this.ac('og://yeni'); else if (this.liste().length) this.sec(this.alanBilgi().aktif && this.bul(this.alanBilgi().aktif) ? this.alanBilgi().aktif : this.liste()[0].id);
  }
  /* Büyük ekranda arayüz de büyür: 1800 noktadan genişte orantılı, en çok %135 */
  olcekle() { const [gw] = this.win.getContentSize(), a = ayar.veri.olcek, z = a === 'oto' ? Math.min(1.35, Math.max(1, Math.round(gw / 1800 * 20) / 20)) : +a || 1; if (z === this.z) return; this.z = z; for (const w of [this.win.webContents, this.ust.webContents]) if (!w.isDestroyed()) w.setZoomFactor(z); this.baslik(); }
  baslik() { if (process.platform === 'win32') try { this.win.setTitleBarOverlay({ color: '#00000000', symbolColor: '#ffffff', height: this.odakta ? 30 : Math.round(55 * (this.z || 1)) }); } catch {} }
  gonder(ad, v) { for (const w of [this.win, this.ust]) try { if (!w.webContents.isDestroyed()) w.webContents.send('og:olay', ad, v); } catch {} }
  alanBilgi() { return this.alanlar.find(a => a.id === this.aktifAlan); }
  liste() { return this.sekmeler.filter(s => s.alan === this.aktifAlan); }
  bul(id) { return this.sekmeler.find(s => s.id === id); }
  get aktif() { return this.bul(this.alanBilgi().aktif); }
  get wc() { return cw(this.aktif); }
  yay() { if (this.bekleyen) return; this.bekleyen = setTimeout(() => { this.bekleyen = null; if (this.bitti) return;
    const w = this.wc; this.gonder('durum', { gizli: this.gizli, ana: this.ana, odak: !!this.odakta, tam: this.win.isFullScreen(), sayfaTam: this.tam, gruplar: this.gruplar, alanlar: this.alanlar, alan: this.aktifAlan, aktif: this.alanBilgi().aktif, ikili: this.ikiliGoster() ? this.ikili : null, oran: this.oran, oran2: this.oran2, panel: this.panel,
      sekmeler: this.sekmeler.map(({ view, ...s }) => ({ ...s, gecmis: undefined, uyuyor: !view && !s.url.startsWith('og:') })), geri: !!w?.navigationHistory.canGoBack(), ileri: !!w?.navigationHistory.canGoForward(), yakin: w ? Math.round(w.getZoomFactor() * 100) : 100, wcId: w?.id });
    if (this.ana) this.sakla(); }, 16); }
  sakla(hemen) { durum.veri.alan = this.aktifAlan; durum.veri.sekmeler = this.sekmeler.filter(s => !/^chrome-extension:/.test(s.url)).map(({ id, url, ad, simge, alan, sabit, grup }) => ({ id, url, ad, simge: simge?.length < 14000 ? simge : '', alan, sabit, grup })); this.gruplar = durum.veri.gruplar = this.gruplar.filter(g => this.sekmeler.some(s => s.grup === g.id)); hemen ? durum.hemen() : durum.kaydet(); }

  ac(url, { arka = false, yan = null, hazir = null, alan = this.aktifAlan, tembel = false } = {}) {
    const s = { id: kimlik(), url: url || 'og://yeni', ad: '', simge: '', alan, sabit: false, grup: yan && yan.alan === alan ? yan.grup : undefined, son: Date.now(), yukleniyor: false, ses: false, sessiz: false, hata: null, view: null };
    const yi = this.sekmeler.indexOf(yan), i = yi >= 0 ? yi + 1 : this.sekmeler.length; this.sekmeler.splice(i, 0, s);
    if (hazir) this.kur(s, hazir); else if (!s.url.startsWith('og:') && !tembel) this.kur(s);
    if (!arka) { this.sec(s.id); if (s.url === 'og://yeni') setTimeout(() => this.odak(), 60); } else this.yay();
    return s;
  }
  odak() { this.win.webContents.focus(); this.gonder('odak'); }
  kur(s, hazir) {
    const v = hazir ? new WebContentsView(hazir) : new WebContentsView({ webPreferences: { session: this.ses, sandbox: true, contextIsolation: true, plugins: true, autoplayPolicy: 'user-gesture-required' } });
    s.view = v; v.setBorderRadius(16); v.setBackgroundColor('#ffffff'); const w = v.webContents; wcSekme.set(w.id, { p: this, s }); const wid = w.id;
    if (!this.gizli) uzantilar.addTab(w, this.win);
    const iyi = f => (...a) => { if (!this.bitti && this.sekmeler.includes(s)) { f(...a); this.yay(); } };
    w.on('page-title-updated', iyi((_e, t) => { s.ad = t; if (!this.gizli) { const g = gecmis.veri.at(-1); if (g?.u === s.url) { g.a = t; gecmis.kaydet(); } } }));
    w.on('page-favicon-updated', iyi((_e, l) => { const k = l.find(x => /^(https?|data):/.test(x)); s.simge = ''; if (k?.startsWith('data:')) s.simge = k; else if (k) simgeAl(this.ses, k).then(d => { s.simge = d; if (d && !this.gizli) { const hh = host(s.url), g = program.veri.find(x => /^http/.test(x.url) && host(x.url) === hh); if (g && !g.buyuk && g.simge !== d && d.length < 14000) { g.simge = d; program.kaydet(); yayOrtak(); } if (hh && d.length < 14000 && !simgeler.get(hh)) simgeler.set(hh, d); } this.yay(); }); }));
    w.on('did-start-loading', iyi(() => { s.yukleniyor = true; })); w.on('did-stop-loading', iyi(() => { s.yukleniyor = false; }));
    w.on('did-start-navigation', iyi(d => { if (!d.isMainFrame) return; if (!d.isSameDocument) { s.kirli = false; korumaliBak(this, d.url); googleBak(this, s, d.url); s.hata = null; s.zarar = null; s.engel = 0; s.okuma = false; s.dil = null; s.cevir = null; }
      /* başka bir sekmedeki program bu sekmeyi yeni bir adrese gönderdiyse öne getir (Chrome da böyle yapar) */
      const b = d.initiator && [...wcSekme.values()].find(x => cw(x.s)?.mainFrame === d.initiator.top);
      if (b && b.s !== s && b.p === this && (this.aktif === b.s || [...this.panelSekme.values()].includes(b.s))) this.sec(s.id); }));
    const git = iyi(u => { s.url = u; if (!this.gizli && /^(https?|file):/.test(u)) { const g = gecmis.veri; if (g.at(-1)?.u !== u) g.push({ u, a: w.getTitle(), z: Date.now() }); if (g.length > 8000) g.splice(0, g.length - 8000); gecmis.kaydet(); } });
    w.on('did-navigate', (_e, u) => git(u)); w.on('did-navigate-in-page', (_e, u, ana) => ana && git(u));
    w.on('did-fail-load', iyi((_e, kod, ne, u, ana) => { if (!ana || kod === -3) return; s.url = u; s.hata = kod === -20 && s.zarar ? { kod, ne: 'zararli', ...s.zarar } : { kod, ne }; if (this.aktif === s) this.yerles(); }));
    w.on('did-finish-load', iyi(() => { this.yerles(); this.buyukSimge(s, w); }));
    w.on('render-process-gone', iyi((_e, d) => { if (d.reason !== 'clean-exit') { s.hata = { kod: 0, ne: 'cokme' }; this.yerles(); } }));
    w.on('audio-state-changed', iyi(() => { s.ses = w.isCurrentlyAudible(); }));
    w.on('zoom-changed', (_e, y) => this.yakinlas(y === 'in' ? .1 : -.1));
    w.on('found-in-page', (_e, r) => this.gonder('bulundu', { n: r.matches, i: r.activeMatchOrdinal }));
    w.on('focus', () => { if (this.ikiliGoster() && this.ikili.includes(s.id) && this.alanBilgi().aktif !== s.id) { this.alanBilgi().aktif = s.id; if (!this.gizli) uzantilar.selectTab(w); this.yay(); } });
    w.on('enter-html-full-screen', () => { this.tam = true; this.yerles(); this.yay(); }); w.on('leave-html-full-screen', () => { this.tam = false; this.yerles(); this.yay(); });
    w.on('input-event', (_e, i) => { if (/mouseDown|keyDown|rawKeyDown|touchStart/.test(i.type)) s.dokunma = Date.now(); });
    w.on('before-input-event', (_e, i) => { if (i.type === 'keyDown') s.dokunma = Date.now(); });
    w.on('will-prevent-unload', e => { if (0 === dialog.showMessageBoxSync(this.win, { type: 'question', message: 'Bu sayfadan çıkılsın mı?', detail: 'Kaydetmediğin değişiklikler kaybolabilir.', buttons: ['Çık', 'Sayfada kal'], cancelId: 1, defaultId: 1, noLink: true })) e.preventDefault(); });
    w.on('will-navigate', e => { if (guvenliDis(e.url)) { e.preventDefault(); this.disAc(e.url); } });
    w.on('login', (e, _d, bilgi, geri) => { e.preventDefault(); this.sor({ baslik: 'Oturum aç', metin: `${bilgi.host} kullanıcı adı ve parola istiyor.`, alanlar: [{ ad: 'Kullanıcı adı' }, { ad: 'Parola', gizli: true }], tamam: 'Oturum aç' }).then(c => c ? geri(c[0], c[1]) : geri()); });
    w.on('context-menu', (_e, b) => this.sagTik(s, w, b));
    w.setWindowOpenHandler(d => {
      if (guvenliDis(d.url)) { this.disAc(d.url); return { action: 'deny' }; }
      if (!/^(https?:|file:|about:blank|blob:|data:|chrome-extension:|$)/.test(d.url)) return { action: 'deny' };
      const h = host(s.url), rahat = !/^https?:/.test(s.url) || /\.gov\.tr$/.test(h) || popupSerbest.has(h) || Date.now() - (s.dokunma || 0) < 6000;
      if (!rahat) { this.gonder('popup', { h, url: d.url }); return { action: 'deny' }; }
      if (d.disposition === 'new-window' && !d.features && this.goz !== s) return { action: 'allow', outlivesOpener: true, createWindow: o => this.gozAt(d.url, o).view.webContents };
      const arka = d.disposition === 'background-tab';
      return { action: 'allow', outlivesOpener: true, createWindow: o => { const y = this.ac(d.url || 'about:blank', { arka, yan: s, hazir: o, alan: s.alan }); y.acan = s.id; return y.view.webContents; } };
    });
    w.once('destroyed', () => { wcSekme.delete(wid); if (!this.bitti && this.sekmeler.includes(s) && s.view === v) this.sil(s); });
    if (!hazir && s.gecmis) { const g = s.gecmis; s.gecmis = null; w.navigationHistory.restore(g).catch(() => w.loadURL(s.url).catch(() => {})); } else if (!hazir) w.loadURL(s.url).catch(() => {});
  }
  async disAc(u) { const c = await this.sor({ baslik: 'Başka programda aç', metin: `Sayfa, bilgisayarındaki bir programı açmak istiyor:\n${u.slice(0, 120)}`, tamam: 'Aç' }); if (c) shell.openExternal(u); }
  sec(id) {
    const s = this.bul(id); if (!s) return; const es = this.aktif; if (es && es !== s) { es.son = Date.now(); this.resim(es); } s.son = Date.now(); if (s.alan !== this.aktifAlan) this.aktifAlan = s.alan; this.alanBilgi().aktif = id;
    if (!s.view && !s.url.startsWith('og:')) this.kur(s);
    if (cw(s) && !this.gizli) uzantilar.selectTab(cw(s));
    this.gonder('bulKapat'); this.yerles(); if (!this.ustAcik) cw(s)?.focus(); this.yay();
  }
  /* vitrin için küçük önizleme: yalnız bellekte durur, diske yazılmaz */
  async resim(s) { const w = cw(s); if (!w || s.hata || !this.win.contentView.children.includes(s.view)) return; try { const g = await w.capturePage(); if (!g.isEmpty()) resimler.set(s.id, { u: s.url, r: 'data:image/jpeg;base64,' + (g.getSize().width > 1280 ? g.resize({ width: 1280, quality: 'best' }) : g).toJPEG(88).toString('base64') }); } catch {} }
  /* Dock ve kartlar için sitenin en büyük simgesini bulur (telefon ana ekranı simgesi genelde 180 pikseldir) */
  async buyukSimge(s, w) { if (this.gizli || !/^https?:/.test(s.url)) return; const h = host(s.url); try { const l = await w.executeJavaScriptInIsolatedWorld(992, [{ code: `[...document.querySelectorAll('link[rel~="apple-touch-icon"],link[rel="apple-touch-icon-precomposed"],link[rel~="icon"]')].map(l=>({u:l.href,b:l.rel.includes('apple')?180:/svg/.test(l.type+l.href)?100:Math.max(0,...(l.getAttribute('sizes')||'').split(' ').map(x=>parseInt(x)||0))}))` }]); const e = l.filter(x => x.b >= 96 && x.b <= 512 && /^https?:/.test(x.u)).sort((a, b) => Math.abs(a.b - 180) - Math.abs(b.b - 180))[0]; if (!e) return; const d = await simgeAl(this.ses, e.u); if (!d || d.length > 90000) return; simgeler.set(h, d); const g = program.veri.find(x => /^http/.test(x.url) && host(x.url) === h); if (g && g.simge !== d) { g.simge = d; g.buyuk = true; program.kaydet(); yayOrtak(); } } catch {} }
  /* Uzun süre dokunulmayan sekmenin belleğini boşaltır; tıklayınca geçmişiyle geri yüklenir */
  uyut(s, zorla) { const w = cw(s), a = this.alanBilgi().aktif; if (!w || s.id === a || this.ikili?.includes(s.id) || s.ses || s.kirli || s.yukleniyor || s.hata || !/^https?:/.test(s.url) || /\.gov\.tr$/.test(host(s.url)) || w.isDevToolsOpened() || w.isCurrentlyAudible()) return false;
    if ([...wcSekme.values()].some(x => x.s.acan === s.id && cw(x.s))) return false; if (!zorla && Date.now() - s.son < ayar.veri.uyut * 6e4) return false;
    try { const h = w.navigationHistory; s.gecmis = { entries: h.getAllEntries(), index: h.getActiveIndex() }; } catch { s.gecmis = null; }
    wcSekme.delete(w.id); const v = s.view; s.view = null; try { this.win.contentView.removeChildView(v); } catch {} w.close(); this.yay(); return true; }
  ikiliGoster() { return !!this.ikili && this.ikili.every(i => this.bul(i)) && this.ikili.includes(this.alanBilgi().aktif); }
  yerles() {
    if (this.bitti) return; const c = this.win.contentView, a = this.alan, ikili = this.ikiliGoster(), gor = this.tam ? [this.alanBilgi().aktif] : ikili ? this.ikili : [this.alanBilgi().aktif];
    if (ikili) for (const i of gor) { const s = this.bul(i); if (!s.view && !s.url.startsWith('og:')) this.kur(s); }
    for (const s of this.sekmeler) if (s.view && (!gor.includes(s.id) || s.hata) && c.children.includes(s.view)) c.removeChildView(s.view);
    const [gw, gh] = this.win.getContentSize(), ara = Math.round(10 * (this.z || 1)), yer = bol(gor.length, a, this.oran, this.oran2, ara);
    gor.forEach((i, n) => { const s = this.bul(i); if (!s?.view || s.hata) return; if (!c.children.includes(s.view)) c.addChildView(s.view);
      s.view.setBorderRadius(this.tam ? 0 : this.odakta ? 10 : Math.round(16 * (this.z || 1)));
      s.view.setBounds(this.tam ? { x: 0, y: 0, width: gw, height: gh } : yer[n]); });
    for (const [id, s] of this.panelSekme) if (cw(s)) { if (id === this.panel && this.panelAlan && !this.tam && !this.odakta) { if (!c.children.includes(s.view)) c.addChildView(s.view); s.view.setBorderRadius(Math.round(12 * (this.z || 1))); s.view.setBounds(this.panelAlan); } else if (c.children.includes(s.view)) c.removeChildView(s.view); }
    this.ust.setBounds({ x: 0, y: 0, width: gw, height: gh }); if (this.ustAcik) c.addChildView(this.ust); if (this.goz) { const w = Math.round(Math.min(1320 * (this.z || 1), gw * .78)), y = Math.round(gh * .09), b = { x: Math.round((gw - w) / 2), y: y + 30, width: w, height: Math.round(gh * .84) }; c.addChildView(this.goz.view); this.goz.view.setBounds(b); }
  }
  /* Göz at: bağlantıyı sekme açmadan, sayfanın üstünde bir kartta gösterir */
  gozAt(url, hazir) { this.gozKapat(); const s = { id: kimlik(), url, ad: '', simge: '', alan: this.aktifAlan, sabit: false, son: Date.now(), hata: null, view: null, acan: this.aktif?.id }; this.kur(s, hazir); this.goz = s; this.ustGoster('goz', { u: url }); s.view.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'Escape' && this.goz === s) { e.preventDefault(); this.gozKapat(); } }); return s; }
  gozKapat() { const s = this.goz; if (!s) return; this.goz = null; try { this.win.contentView.removeChildView(s.view); } catch {} cw(s)?.close(); this.ustKapat(); }
  gozSekme() { const s = this.goz; if (!s) return; this.goz = null; const w = cw(s); if (!w) return this.ustKapat(); s.url = w.getURL() || s.url; s.ad = w.getTitle(); const a = this.aktif; this.sekmeler.splice(this.sekmeler.indexOf(a) + 1, 0, s); this.ustKapat(); this.sec(s.id); }
  ustGoster(ne, v) { this.ustAcik = true; this.yerles(); this.ust.webContents.focus(); this.gonder('ust', { ne, v }); }
  ustKapat() { if (this.sorular.size) return; this.ustAcik = false; if (this.win.contentView.children.includes(this.ust)) this.win.contentView.removeChildView(this.ust); (this.wc || this.win.webContents).focus(); }
  sor(b) { return new Promise(r => { const no = kimlik(); this.sorular.set(no, r); this.ustGoster('soru', { ...b, no }); }); }
  cevap(no, c) { const r = this.sorular.get(no); if (!r) return; this.sorular.delete(no); r(c); if (!this.sorular.size) this.ustKapat(); }
  sil(s) {
    const i = this.sekmeler.indexOf(s); if (i < 0) return; if (this.gizli) resimler.delete(s.id); else setTimeout(() => { while (resimler.size > 40) resimler.delete(resimler.keys().next().value); }, 0); if (this.ikili?.includes(s.id)) { this.ikili = this.ikili.filter(x => x !== s.id); if (this.ikili.length < 2) this.ikili = null; else if (this.alanlar.find(x => x.id === s.alan).aktif === s.id) s.acan = this.ikili[0]; } if (!this.gizli && s.url !== 'og://yeni') this.kapanan.push({ url: s.url, alan: s.alan }); this.tam = false;
    const l = this.sekmeler.filter(x => x.alan === s.alan), n = l.indexOf(s), a = this.alanlar.find(x => x.id === s.alan);
    this.sekmeler.splice(i, 1); try { if (s.view) this.win.contentView.removeChildView(s.view); } catch {}
    if (a.aktif === s.id) { const y = this.bul(s.acan) || l[n + 1] || l[n - 1]; a.aktif = y?.id || null; if (s.alan === this.aktifAlan) { if (y) this.sec(y.id); else this.ac('og://yeni'); } }
    this.yay();
  }
  kapat(id) { const s = this.bul(id); if (!s) return; const w = cw(s); w ? w.close({ waitForBeforeUnload: true }) : this.sil(s); }
  git(url, id) {
    const s = id ? this.bul(id) : this.aktif; if (!s || !url) return; if (url.startsWith('og://')) { if (s.url.startsWith('og:') && !this.liste().some(x => x.url === url)) { s.url = url; s.ad = ''; return this.yay(); } const v = this.liste().find(x => x.url === url); return v ? this.sec(v.id) : this.ac(url); }
    if (guvenliDis(url)) return this.disAc(url); if (!/^(https?|file|chrome-extension|view-source|about):/i.test(url)) return;
    s.hata = null; s.url = url; if (!s.view) { s.ad = ''; this.kur(s); } else s.view.webContents.loadURL(url).catch(() => {}); this.sec(s.id);
  }
  yakinlas(d) { const w = this.wc; if (!w) return; w.setZoomFactor(d === 0 ? 1 : Math.min(4, Math.max(.3, +(w.getZoomFactor() + d).toFixed(2)))); this.yay(); }
  sagTik(s, w, b) {
    const m = [], ay = () => m.length && m.at(-1).type !== 'separator' && m.push({ type: 'separator' }), e = (label, click, o = {}) => m.push({ label, click, ...o });
    if (b.linkURL && /^(https?|file):/.test(b.linkURL)) { e('Bağlantıyı yeni sekmede aç', () => this.ac(b.linkURL, { arka: true, yan: s })); e('Göz at (Shift + tık)', () => this.gozAt(b.linkURL)); e('Bağlantıyı yan yana aç', () => this.yanYana(this.ac(b.linkURL, { arka: true, yan: s }).id)); e('Bağlantıyı gizli pencerede aç', () => { const p = new Pencere({ gizli: true, bos: true }); p.ac(b.linkURL); }); e('Bağlantı adresini kopyala', () => clipboard.writeText(b.linkURL)); e('Bağlantıyı farklı kaydet', () => w.downloadURL(b.linkURL)); ay(); }
    if (b.mediaType === 'image') { e('Resmi yeni sekmede aç', () => this.ac(b.srcURL, { yan: s })); e('Resmi kaydet', () => w.downloadURL(b.srcURL)); e('Resmi kopyala', () => w.copyImageAt(b.x, b.y)); ay(); }
    if (b.mediaType === 'video') { e('Videoyu küçük pencerede izle', () => komut.pip(this)); ay(); }
    if (b.isEditable) { e('Geri al', () => w.undo(), { enabled: b.editFlags.canUndo }); ay(); e('Kes', () => w.cut(), { enabled: b.editFlags.canCut }); }
    if (b.selectionText || b.isEditable) e('Kopyala', () => w.copy(), { enabled: b.editFlags.canCopy });
    if (b.isEditable) { e('Yapıştır', () => w.paste()); e('Biçimsiz yapıştır', () => w.pasteAndMatchStyle()); e('Tümünü seç', () => w.selectAll()); }
    if (b.selectionText) { const t = b.selectionText.trim(); e(`${ARAMA[ayar.veri.motor][0]} ile ara: “${t.slice(0, 24)}${t.length > 24 ? '…' : ''}”`, () => this.ac((ARAMA[ayar.veri.motor])[1] + encodeURIComponent(t), { yan: s })); if (t.length > 1) e('Seçimi Türkçeye çevir', () => komut.secimCevir(this, t, s)); } ay();
    if (!m.length) { e('Geri', () => w.navigationHistory.goBack(), { enabled: w.navigationHistory.canGoBack() }); e('İleri', () => w.navigationHistory.goForward(), { enabled: w.navigationHistory.canGoForward() }); e('Yenile', () => w.reload()); ay(); e('Okuma modu', () => komut.okuma(this)); if (/^https?:/.test(s.url)) e(s.cevir ? 'Çevirinin aslını göster' : 'Sayfayı Türkçeye çevir', () => komut.cevir(this)); e('Yazdır…', () => w.print()); e('PDF olarak kaydet', () => komut.pdf(this)); e('Ekran görüntüsü al', () => komut.goruntu(this)); ay(); }
    if (!this.gizli) { const u = uzantilar.getContextMenuItems(w, b); if (u.length) { m.push(...u); ay(); } }
    e('Sayfayı incele', () => w.inspectElement(b.x, b.y)); Menu.buildFromTemplate(m).popup({ window: this.win });
  }
  bolN(n) { const a = this.alanBilgi().aktif, l = [a, ...(this.ikiliGoster() ? this.ikili : []), ...this.liste().map(s => s.id)].filter((x, i, d) => d.indexOf(x) === i).slice(0, n); while (l.length < n) l.push(this.ac('og://yeni', { arka: true }).id); this.ikili = l; this.oran = this.oran2 = .5; this.yerles(); this.yay(); }
  /* Yan panel: site ya da program sekmelerden bağımsız olarak sağda açık durur */
  panelAc(id) { const g = paneller.veri.find(x => x.id === id); if (!g || this.gizli) return; if (this.panel === id) return this.panelKapat(); if (/^https:/.test(g.url) && GOOGLE.test(host(g.url)) && disTarayici()) return disPencere(g.url);
    if (!cw(this.panelSekme.get(id))) { const s = { id: 'panel-' + id, url: g.url, ad: g.ad, simge: '', alan: this.aktifAlan, son: Date.now(), hata: null, view: null }; this.panelSekme.set(id, s); this.kur(s); const w = s.view.webContents; s.view.setBackgroundColor('#ffffff');
      w.on('did-navigate', (_e, u) => { s.url = u; }); w.on('did-finish-load', () => this.buyukSimge({ url: w.getURL() }, w).then(yayOrtak)); w.on('did-fail-load', (_e, k, _n, _u, ana) => { if (ana && k !== -3) this.gonder('bildir', { metin: `${g.ad} paneli açılamadı. Bağlantını kontrol edip panelde Yenile'ye bas.` }); }); w.once('destroyed', () => { if (this.panelSekme.get(id) === s) this.panelSekme.delete(id); }); }
    this.panel = id; this.panelAlan = null; this.yerles(); this.yay(); }
  panelKapat() { this.panel = null; this.yerles(); this.yay(); }
  yanYana(id) { const a = this.alanBilgi().aktif; if (this.ikiliGoster() && id) { if (this.ikili.includes(id)) { this.ikili = this.ikili.filter(x => x !== id); if (this.ikili.length < 2) this.ikili = null; else if (a === id) return this.sec(this.ikili[0]); } else this.ikili = [...this.ikili.slice(0, 3), id]; } else if (this.ikiliGoster()) { this.ikili = null; } else { let d = id && id !== a ? id : this.liste().find(s => s.id !== a)?.id; if (!d) d = this.ac('og://yeni', { arka: true }).id; this.ikili = [a, d]; } this.yerles(); this.yay(); }
}

async function simgeAl(o, u) { try { const r = await o.fetch(u); if (!r.ok) return ''; const b = Buffer.from(await r.arrayBuffer()), t = (r.headers.get('content-type') || 'image/x-icon').split(';')[0]; if (!/^image\//.test(t) && !/icon|octet/.test(t)) return '';
  const n = nativeImage.createFromBuffer(b); if (!n.isEmpty()) return (n.getSize().width > 144 ? n.resize({ width: 144, height: 144, quality: 'best' }) : n).toDataURL(); return b.length < 60000 ? `data:${/^image\//.test(t) ? t : 'image/x-icon'};base64,${b.toString('base64')}` : ''; } catch { return ''; } }
/* korumalı yayın (DRM): lisanslı çözücü bizde yok, Edge'de açmayı öner */
const KORUMALI = /(^|\.)(netflix\.com|disneyplus\.com|primevideo\.com|max\.com|hbomax\.com|blutv\.com|exxen\.com|gain\.tv|tabii\.com|mubi\.com|open\.spotify\.com|beinconnect\.com\.tr|todtv\.com\.tr)$/, korumaliSoylendi = new Set();
/* Google, Chromium gömülü programlardan hesap girişine izin vermez. Engeli aşmayız: Google sayfaları Chrome ya da Edge'in kendi penceresinde açılır. */
const GOOGLE = /^(mail|drive|docs|sheets|slides|calendar|photos|meet|chat|contacts|keep|myaccount|accounts)\.google\.com$/;
function disTarayici() { const E_ = process.env, l = [['Chrome', 'Google/Chrome/Application/chrome.exe'], ['Edge', 'Microsoft/Edge/Application/msedge.exe']]; for (const [ad, y] of l) for (const k of [E_.ProgramFiles, E_['ProgramFiles(x86)'], E_.LOCALAPPDATA]) if (k && fs.existsSync(path.join(k, y))) return { ad, yol: path.join(k, y) }; return null; }
function disPencere(u) { let x; try { x = new URL(u); } catch { return false; } if (x.protocol !== 'https:') return false; const t = disTarayici(); if (!t) { shell.openExternal(x.href); return true; } const c = require('child_process').spawn(t.yol, ['--app=' + x.href], { detached: true, stdio: 'ignore' }); c.on('error', () => shell.openExternal(x.href)); c.unref(); return true; }
const YARDIMCI = /(^|\.)(chatgpt\.com|claude\.ai)$/;
async function metinAl(w) { if (!w) return null; const R = fs.readFileSync(require.resolve('@mozilla/readability/Readability.js'), 'utf8').replace(/if \(typeof module[\s\S]*$/, ''); try { const t = await w.executeJavaScriptInIsolatedWorld(991, [{ code: `(()=>{${R}\nconst s=String(getSelection()).trim(),d=document.documentElement.lang;if(s.length>20)return{metin:s,dil:d};const y=new Readability(document.cloneNode(true)).parse();const b=document.createElement('div');if(y){b.innerHTML=y.content;b.querySelectorAll('p,li,h1,h2,h3,h4,blockquote,tr,div').forEach(e=>e.append('\\n'))}const m=((y&&b.textContent.length>120?b.textContent:document.body.innerText)||'').replace(/[ \\t]+/g,' ').replace(/\\s*\\n\\s*/g,'\\n').trim();return m.length>20?{metin:m.slice(0,60000),dil:d}:null})()` }]); return t; } catch (h) { console.error('metin', h.message); return null; } }
let googleSon = 0;
function googleBak(p, s, u) { let x; try { x = new URL(u); } catch { return; } if (x.hostname !== 'accounts.google.com' || !/signin|servicelogin|interactivelogin|oauth2|gsi|identifier/i.test(x.pathname) || Date.now() - googleSon < 15000) return; googleSon = Date.now();
  const ad = disTarayici()?.ad || 'Edge', oa = /oauth2|gsi/i.test(x.pathname) || x.searchParams.has('client_id'), acan = p.bul(s.acan)?.url; let h = 'https://mail.google.com/'; try { const c = new URL(x.searchParams.get('continue')); if (c.protocol === 'https:' && /(^|\.)(google|youtube)\.com$/.test(c.hostname)) h = c.href; } catch {} if (oa) h = /^https:/.test(acan || '') ? acan : null;
  p.gonder('bildir', { metin: oa ? 'Google, bizim tarayıcımızdan hesap girişine izin vermiyor. Bu siteye Google ile girmek için siteyi ' + ad + (ad === 'Edge' ? "'de" : "'da") + ' aç.' : 'Google, bizim tarayıcımızdan hesap girişine izin vermiyor. ' + (ad === 'Edge' ? "Edge'in" : "Chrome'un") + ' ayrı bir penceresinde açabilirim.', dugmeler: [...(h ? [[ad + (ad === 'Edge' ? "'de aç" : "'da aç"), ['disAcik', h]]] : []), ...(!oa && !program.veri.some(g => host(g.url) === 'mail.google.com') ? [["Gmail'i programlarıma ekle", ['programKaydet', 'Gmail', 'https://mail.google.com/']]] : [])], sure: 40000 }); }
function korumaliBak(p, u) { const hh = host(u); if (!/^https:/.test(u) || !KORUMALI.test(hh) || korumaliSoylendi.has(hh)) return; korumaliSoylendi.add(hh); p.gonder('bildir', { metin: `${hh} korumalı yayın kullanıyor, videolar burada açılmayabilir.`, dugmeler: [["Edge'de aç", ['edge', u]]], sure: 20000 }); }

/* ---- parolalar: Windows'un kendi kasasıyla (DPAPI) şifrelenir, yalnız bu Windows kullanıcısı çözebilir ---- */
const sifre = t => safeStorage.encryptString(t).toString('base64'), ac_ = b => { try { return safeStorage.decryptString(Buffer.from(b, 'base64')); } catch { return null; } };
const sayfaKok = e => { const x = wcSekme.get(e.sender.id); if (!x || x.p.gizli || !e.senderFrame || e.senderFrame !== e.sender.mainFrame) return null; let k; try { k = new URL(e.senderFrame.url).origin; } catch { return null; } return /^https?:/.test(k) ? { x, k } : null; };
const bekleyenParola = new Map();
const parolaYaz = (k, ad, sf) => { const v = parola.veri.find(y => y.k === k && y.ad === ad); if (v) { v.sf = sifre(sf); v.z = Date.now(); } else parola.veri.push({ id: kimlik(), k, ad, sf: sifre(sf), z: Date.now() }); delete silinen.veri['p|' + k + '|' + ad]; parola.kaydet(); silinen.kaydet(); esPlanla(); };
ipcMain.on('og:parola', (e, v) => { const y = sayfaKok(e); if (!y || !kasa() || !ayar.veri.parolaSor || typeof v?.sf !== 'string' || !v.sf || typeof v.ad !== 'string' || ayar.veri.parolaHaric.includes(y.k)) return;
  const l = parola.veri.filter(q => q.k === y.k), es = l.find(q => q.ad === v.ad); if (es && ac_(es.sf) === v.sf) return; const no = kimlik(); bekleyenParola.set(no, { k: y.k, ad: v.ad.slice(0, 200), sf: v.sf.slice(0, 500) }); setTimeout(() => bekleyenParola.delete(no), 60000);
  setTimeout(() => y.x.p.gonder('bildir', { metin: `${host(y.k)}${v.ad ? ' için ' + v.ad.slice(0, 40) : ''}: parola ${es ? 'güncellensin' : 'kaydedilsin'} mi?`, dugmeler: [[es ? 'Güncelle' : 'Kaydet', ['parolaOnay', no, true]], ['Bu sitede sorma', ['parolaOnay', no, false]]], sure: 45000 }), 900); });
ipcMain.handle('og:hesaplar', e => { const y = sayfaKok(e); return y && kasa() ? parola.veri.filter(q => q.k === y.k).slice(0, 8).map(({ id, ad }) => ({ id, ad })) : null; });
ipcMain.handle('og:doldur', (e, id) => { const y = sayfaKok(e), q = y && parola.veri.find(q => q.id === id && q.k === y.k), sf = q && ac_(q.sf); return sf ? { ad: q.ad, sf } : null; });
ipcMain.handle('og:hareketAcik', () => ayar.veri.hareket);
ipcMain.on('og:hareket', (e, y) => { const x = wcSekme.get(e.sender.id); if (x && x.p.aktif === x.s && ayar.veri.hareket && /^[LRUD]{1,3}$/.test(y)) komut.hareket(x.p, y); });
ipcMain.on('og:kirli', e => { const x = wcSekme.get(e.sender.id); if (x) x.s.kirli = true; });
/* ---- adres ve form bilgileri: parolalar gibi şifreli durur, sayfaya yalnız kullanıcı seçince yazılır ---- */
const FORM = ['ad', 'soyad', 'eposta', 'telefon', 'kurum', 'adres', 'ilce', 'il', 'posta'], bekleyenForm = new Map(), formAc = x => { try { return JSON.parse(ac_(x.v)); } catch { return null; } };
ipcMain.handle('og:adresler', e => { const y = sayfaKok(e); return y && kasa() ? formlar.veri.slice(0, 6).map(x => ({ id: x.id, v: formAc(x) })).filter(x => x.v).map(({ id, v }) => ({ id, ad: [v.ad, v.soyad].filter(Boolean).join(' ') || v.eposta || v.kurum || 'Adres', ozet: [v.ilce, v.il].filter(Boolean).join(', ') || v.eposta || '' })) : []; });
ipcMain.handle('og:adresDoldur', (e, id) => { const y = sayfaKok(e), x = y && formlar.veri.find(q => q.id === id); return x ? formAc(x) : null; });
ipcMain.on('og:adres', (e, v) => { const y = sayfaKok(e); if (!y || !kasa() || !ayar.veri.formSor || !v || typeof v !== 'object' || /(^|\.)gov\.tr$/.test(host(y.k))) return; const o = {}; for (const k of FORM) if (typeof v[k] === 'string' && v[k].trim()) o[k] = v[k].trim().slice(0, 300); if (!o.adres || Object.keys(o).length < 3) return;
  const d = t => tr(t).replace(/[^a-z0-9]/g, ''); if (formlar.veri.some(x => d(formAc(x)?.adres) === d(o.adres))) return; const no = kimlik(); bekleyenForm.set(no, o); setTimeout(() => bekleyenForm.delete(no), 60000); setTimeout(() => y.x.p.gonder('bildir', { metin: 'Bu adresi bir dahaki sefere doldurmak için kaydedeyim mi?', dugmeler: [['Kaydet', ['formOnay', no, true]], ['Bir daha sorma', ['formOnay', no, false]]], sure: 30000 }), 1000); });
/* ---- çeviri ---- */
const duz = t => t.replace(/<[^>]*>/g, '').replace(/&(lt|gt|quot|nbsp|#39|amp);/g, (_, k) => ({ lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'", amp: '&' })[k]);
ipcMain.handle('og:cevirMetin', async (e, d, l) => { const x = wcSekme.get(e.sender.id); if (!x || !x.s.cevir || e.senderFrame !== e.sender.mainFrame || !DIL[d] || !Array.isArray(l) || l.length > 80 || l.some(t => typeof t !== 'string' || t.length > 40000)) return null; try { return await ceviri.cevir(d, l); } catch (h) { console.error('ceviri', h.message); if (x.s.cevir === 'suruyor') { x.s.cevir = null; x.p.yay(); x.p.gonder('bildir', { metin: 'Sayfa çevrilemedi: ' + (/model|liste|fetch|net::|timeout/i.test(h.message) ? 'çeviri paketi inemedi, internet bağlantını kontrol et.' : 'çeviri motoru durdu.'), dugmeler: [['Google Çeviri ile aç', ['cevirGoogle']]] }); } return null; } });
ipcMain.on('og:cevrildi', e => { const x = wcSekme.get(e.sender.id); if (x?.s.cevir === 'suruyor') { x.s.cevir = 'tamam'; x.p.yay(); } });
const ceviriSoylendi = new Set();
ipcMain.on('og:dil', (e, d) => { const y = wcSekme.get(e.sender.id); if (!y || e.senderFrame !== e.sender.mainFrame || typeof d !== 'string') return; const { p, s } = y, h = host(s.url), be = benzer(h); if (be && !benzerSoylendi.has(h)) { benzerSoylendi.add(h); p.gonder('bildir', { metin: `Dikkat: ${h} bu kurumun resmî adresi değil. Resmî adres: ${be}. Parola ya da kart bilgisi yazma.`, sure: 40000 }); }
  s.dil = d; p.yay(); if (d === 'tr' || !DIL[d] || s.cevir || p.goz === s || s.id.startsWith('panel-')) return; if (p.aktif !== s) return; if (s.cevirHost === h || ayar.veri.ceviriHep.includes(d)) return komut.cevir(p);
  if (!ayar.veri.ceviriOner || ayar.veri.ceviriHic.includes(d) || ceviriSoylendi.has(h)) return; ceviriSoylendi.add(h); p.gonder('bildir', { metin: `Bu sayfa ${DIL[d]}. Türkçeye çevireyim mi?`, dugmeler: [['Çevir', ['cevir']], [`${DIL[d]} hep çevir`, ['cevirHep', d]], ['Bu dilde sorma', ['cevirHic', d]]], sure: 15000 }); });
function csv(t) { const o = []; let s = [], a = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { a += c; i++; } else q = false; } else a += c; } else if (c === '"') q = true; else if (c === ',') { s.push(a); a = ''; } else if (c === '\n' || c === '\r') { if (a || s.length) { s.push(a); o.push(s); } s = []; a = ''; } else a += c; } if (a || s.length) { s.push(a); o.push(s); } return o; }

/* ---- eşitleme ---- */
let esZaman = null, esSon = 0; const esPlanla = () => { if (!ayar.veri.esKlasor) return; clearTimeout(esZaman); esZaman = setTimeout(esitle, 4000); };
const esDe = (d, x = {}) => { esDurum = { d, ...x }; yayOrtak(); };
const sil_ = k => { silinen.veri[k] = Date.now(); silinen.kaydet(); esPlanla(); };
async function esitle() {
  const kl = ayar.veri.esKlasor, pr = ayar.veri.esAnahtar && ac_(ayar.veri.esAnahtar); if (!kl || !pr) return; const y = E.yol(kl);
  try {
    if (!ayar.veri.cihaz) { ayar.veri.cihaz = kimlik(); ayar.kaydet(); } const ana = [...pencereler].find(p => p.ana);
    const biz = { silinen: silinen.veri, yerimleri: yerimi.veri, programlar: program.veri.filter(g => !g.url.startsWith('file:')), parolalar: parola.veri.map(({ sf, ...q }) => ({ ...q, sf: ac_(sf) })).filter(q => q.sf), cihazlar: { [ayar.veri.cihaz]: { ad: require('os').hostname(), z: Date.now(), l: (ana?.sekmeler || []).filter(s => /^https?:/.test(s.url)).slice(0, 60).map(s => ({ u: s.url, a: s.ad })) } } };
    let o = biz; if (fs.existsSync(y)) o = E.birlestir(biz, E.coz(fs.readFileSync(y, 'utf8'), pr));
    const eskiP = new Map(parola.veri.map(q => [q.k + '|' + q.ad, q]));
    yerimi.veri = o.yerimleri; program.veri = [...program.veri.filter(g => g.url.startsWith('file:') || o.programlar.some(x => x.url === g.url)).map(g => ({ ...g, ...(o.programlar.find(x => x.url === g.url) || {}), id: g.id })), ...o.programlar.filter(g => !program.veri.some(x => x.url === g.url))];
    parola.veri = o.parolalar.map(q => { const e = eskiP.get(q.k + '|' + q.ad); return { ...q, id: e?.id || q.id, sf: e && e.z === q.z ? e.sf : sifre(q.sf) }; }); silinen.veri = o.silinen; cihazlar = Object.entries(o.cihazlar).filter(([k]) => k !== ayar.veri.cihaz).map(([, v]) => v);
    for (const k of [yerimi, program, parola, silinen]) k.kaydet(); E.yaz(y, E.sifrele(o, pr)); esSon = fs.statSync(y).mtimeMs; esDe('tamam', { z: Date.now() });
  } catch (h) { esDe('hata', { ne: /auth|unsupported state/i.test(h.message) ? 'Eşitleme parolası bu klasördekiyle aynı değil.' : 'Eşitleme klasörüne ulaşılamadı.' }); }
}
let cihazlar = [];
const kimden = w => { const x = wcSekme.get(w?.id); if (x) return x.p; return [...pencereler].find(p => p.win.webContents === w || p.ust.webContents === w) || onde(); };
const onde = () => [...pencereler].find(p => p.win.isFocused()) || [...pencereler].find(p => p.ana) || [...pencereler][0];

/* ---- oturum: izinler, indirme, reklam engelleme ---- */
const IZIN = { media: 'kamera veya mikrofonu kullanmak', geolocation: 'konumunu bilmek', notifications: 'bildirim göndermek', 'clipboard-read': 'panodaki metni okumak', midi: 'MIDI aygıtlarını kullanmak', fileSystem: 'bilgisayarındaki bir dosya ya da klasörle çalışmak', 'display-capture': 'ekranını paylaşmak' };
const SERBEST = new Set(['fullscreen', 'clipboard-sanitized-write', 'pointerLock', 'keyboardLock', 'background-sync']);
const koken = u => { try { const x = new URL(u); return x.protocol === 'file:' ? 'file://' : x.origin; } catch { return ''; } };
function oturumKur(o, gizli) {
  o.setUserAgent(app.userAgentFallback, 'tr-TR,tr,en-US,en');
  o.registerPreloadScript({ type: 'frame', filePath: path.join(__dirname, 'preload-sayfa.js') });
  o.setPermissionCheckHandler((_w, izin, k) => SERBEST.has(izin) || /^chrome-extension:/.test(k || '') || ayar.veri.izinler[koken(k) + '|' + izin] === true);
  o.setPermissionRequestHandler(async (w, izin, geri, d) => {
    const k = koken(d.requestingUrl || w?.getURL()); if (SERBEST.has(izin) || /^chrome-extension:/.test(d.requestingUrl || '')) return geri(true);
    const a = k + '|' + izin; if (!IZIN[izin] || !k) return geri(false); if (!gizli && a in ayar.veri.izinler) return geri(ayar.veri.izinler[a]);
    const c = await kimden(w).sor({ baslik: 'İzin istiyor', metin: `${k === 'file://' ? 'Bilgisayarındaki program' : host(k)}, ${IZIN[izin]} istiyor.`, tamam: 'İzin ver', vazgec: 'İzin verme' });
    if (!gizli) { ayar.veri.izinler[a] = !!c; ayar.kaydet(); yayOrtak(); } geri(!!c);
  });
  o.on('will-download', (olay, oge, w) => {
    const zr = [...oge.getURLChain(), oge.getURL()].map(zararBak).find(Boolean); if (zr) { olay.preventDefault(); kimden(w).gonder('bildir', { metin: `İndirme durduruldu: ${zr.h} zararlı siteler listesinde`, sure: 12000 }); return; }
    const ad = oge.getFilename().replace(/[<>:"/\\|?*\x00-\x1f]/g, '_') || 'indirilen'; const dizin = app.getPath('downloads'), { name, ext } = path.parse(ad);
    if (!ayar.veri.indirmeSor) { let y = path.join(dizin, ad), n = 1; while (fs.existsSync(y) || indirmeler.some(i => i.yol === y && i.durum === 'suruyor')) y = path.join(dizin, `${name} (${n++})${ext}`); oge.setSavePath(y); } else oge.setSaveDialogOptions({ defaultPath: path.join(dizin, ad) });
    const k = { id: kimlik(), ad, yol: oge.getSavePath(), alinan: 0, toplam: oge.getTotalBytes(), durum: 'suruyor', z: Date.now(), oge, kaynak: host(w?.getURL() || '') || host(oge.getURL()), adres: /^https?:/.test(oge.getURL()) ? oge.getURL().slice(0, 1500).replace(/[?#].*$/, '') : '' }; indirmeler.unshift(k); indirmeler.length > 60 && indirmeler.pop(); let son = 0;
    oge.on('updated', (_x, d) => { k.alinan = oge.getReceivedBytes(); k.toplam = oge.getTotalBytes(); k.durum = d === 'interrupted' ? 'kesildi' : oge.isPaused() ? 'durdu' : 'suruyor'; if (Date.now() - son > 250) { son = Date.now(); yayOrtak(); } });
    oge.once('done', (_x, d) => { k.yol = oge.getSavePath(); k.ad = path.basename(k.yol) || k.ad; k.alinan = oge.getReceivedBytes(); k.durum = d === 'completed' ? 'bitti' : d === 'cancelled' ? 'iptal' : 'kesildi'; k.oge = null; if (k.durum === 'bitti') internetten(k); yayOrtak(); if (k.durum === 'bitti') yayin('bildir', { metin: `${k.ad} indi`, is: ['indirmeAc', k.id], dugme: 'Aç' }); });
    const x = wcSekme.get(w?.id); if (x && (!cw(x.s)?.getURL() || x.s.url === oge.getURL())) setTimeout(() => x.p.kapat(x.s.id), 300);
    yayOrtak(); setTimeout(() => k.durum === 'suruyor' && yayin('bildir', { metin: `${ad} iniyor` }), 900);
  });
  o.webRequest.onBeforeRequest({ urls: ['<all_urls>'] }, (d, geri) => {
    const x = wcSekme.get(d.webContentsId), z = zararBak(d.url); if (z) { if (d.resourceType === 'mainFrame' && x) x.s.zarar = z; return geri({ cancel: true }); }
    if (!blocker || !ayar.veri.engelle || d.resourceType === 'mainFrame' || !x || serbestMi(x.s.url)) return geri({});
    blocker.onBeforeRequest(d, c => { if (c.cancel || c.redirectURL) { x.s.engel = (x.s.engel || 0) + 1; x.p.yay(); } geri(c); });
  });
  o.setSpellCheckerEnabled(false);
}
/* Windows'a dosyanın internetten geldiğini söyler: açılırken SmartScreen ve Office korumalı görünümü devreye girer */
const internetten = k => { if (process.platform !== 'win32' || /\.html?$/i.test(k.yol)) return; try { fs.writeFileSync(k.yol + ':Zone.Identifier', `[ZoneTransfer]\r\nZoneId=3\r\n${k.adres ? 'HostUrl=' + k.adres + '\r\n' : ''}`); } catch {} };
const serbestMi = u => !/^https?:/.test(u) || /(^|\.)gov\.tr$/.test(host(u)) || ayar.veri.engelSerbest.includes(host(u));
async function engelleyiciKur() {
  const y = V('engel.bin'), oku = f => ElectronBlocker.deserialize(new Uint8Array(fs.readFileSync(f)));
  for (const f of [y, path.join(KAYNAK, 'assets/engel.bin')]) try { blocker = oku(f); break; } catch {}
  if (blocker) { ipcMain.handle('@ghostery/adblocker/inject-cosmetic-filters', (e, u, m) => { const x = wcSekme.get(e.sender.id); if (ayar.veri.engelle && x && !serbestMi(x.s.url)) return blocker.onInjectCosmeticFilters(e, u, m); });
    ipcMain.handle('@ghostery/adblocker/is-mutation-observer-enabled', e => { const x = wcSekme.get(e.sender.id); return !!(ayar.veri.engelle && x && !serbestMi(x.s.url)); });
    ses.registerPreloadScript({ type: 'frame', filePath: require.resolve('@ghostery/adblocker-electron-preload') }); }
  try { if (!DENEME && (!fs.existsSync(y) || Date.now() - fs.statSync(y).mtimeMs > 4 * 864e5)) { const b = await ElectronBlocker.fromPrebuiltAdsAndTracking(net.fetch); fs.writeFileSync(y, b.serialize()); blocker = b; } } catch (h) { console.log('engel listesi güncellenemedi', h.message); }
}

/* ---- arayüzden gelen komutlar ---- */
const komut = {
  alan(p, a) { const z = p.z || 1; p.alan = Object.fromEntries(['x', 'y', 'width', 'height'].map(k => [k, Math.max(0, Math.round((+a[k] || 0) * z))])); p.yerles(); },
  async vitrin(p) { await p.resim(p.aktif); p.ustGoster('vitrin', { aktif: p.aktif?.id, l: p.liste().map(({ id, ad, url, simge }) => ({ id, ad, url, simge, r: resimler.get(id)?.r })) }); },
  yeni(p) { p.ac('og://yeni'); }, ac(p, u, o) { p.ac(coz(u, ayar.veri.motor), { arka: !!o?.arka }); }, git(p, m, id) { p.git(coz(m, ayar.veri.motor), id); }, sec(p, id) { p.sec(id); }, kapat(p, id) { p.kapat(id || p.aktif?.id); },
  geri(p) { p.wc?.navigationHistory.goBack(); }, ileri(p) { p.wc?.navigationHistory.goForward(); }, dur(p) { p.wc?.stop(); },
  yenile(p, tam) { const s = p.aktif; if (!s?.view) return; if (s.hata) { s.hata = null; p.yerles(); s.view.webContents.loadURL(s.url).catch(() => {}); } else tam ? p.wc.reloadIgnoringCache() : p.wc.reload(); },
  geriAc(p) { const k = p.kapanan.pop(); if (k) { if (p.alanlar.some(a => a.id === k.alan)) p.aktifAlan = k.alan; p.ac(k.url); } },
  kutu(p, v) { p.ustGoster('kutu', { metin: v ?? '' }); }, menu(p) { p.ustGoster('menu'); }, ustKapat(p) { p.goz ? p.gozKapat() : p.ustKapat(); }, gozSekme(p) { p.gozSekme(); }, gozAt(p, u) { if (/^https?:/.test(u)) p.gozAt(u); },
  odakModu(p) { p.odakta = !p.odakta; p.baslik(); p.yay(); }, cevap(p, no, c) { p.cevap(no, c); },
  tasi(p, id, once) { const s = p.bul(id); if (!s) return; p.sekmeler.splice(p.sekmeler.indexOf(s), 1); const i = once ? p.sekmeler.findIndex(x => x.id === once) : -1; p.sekmeler.splice(i < 0 ? p.sekmeler.length : i, 0, s); p.yay(); },
  alanSec(p, id) { if (!p.alanlar.some(a => a.id === id)) return; p.aktifAlan = id; const a = p.alanBilgi(); const s = p.bul(a.aktif) || p.liste()[0]; s ? p.sec(s.id) : p.ac('og://yeni'); },
  async alanEkle(p) { const c = await p.sor({ baslik: 'Yeni alan', metin: 'Sekmelerini ayrı bir başlık altında topla.', alanlar: [{ ad: 'Alan adı' }], tamam: 'Ekle' }); if (c?.[0]?.trim() && p.ana) { const a = { id: kimlik(), ad: c[0].trim().slice(0, 24), aktif: null }; p.alanlar.push(a); komut.alanSec(p, a.id); } },
  alanMenu(p, id) { const a = p.alanlar.find(x => x.id === id); if (!a || !p.ana) return; Menu.buildFromTemplate([{ label: 'Adını değiştir', click: async () => { const c = await p.sor({ baslik: 'Alanın adı', alanlar: [{ ad: 'Alan adı', deger: a.ad }], tamam: 'Kaydet' }); if (c?.[0]?.trim()) { a.ad = c[0].trim().slice(0, 24); p.yay(); } } }, { label: 'Alanı ve sekmelerini kaldır', enabled: p.alanlar.length > 1, click: async () => { const n = p.sekmeler.filter(s => s.alan === id).length; if (n && !await p.sor({ baslik: `${a.ad} kaldırılsın mı?`, metin: `İçindeki ${n} sekme de kapanır.`, tamam: 'Kaldır' })) return; if (p.aktifAlan === id) komut.alanSec(p, p.alanlar.find(x => x.id !== id).id); for (const s of p.sekmeler.filter(x => x.alan === id)) { p.sekmeler.splice(p.sekmeler.indexOf(s), 1); cw(s)?.close(); } p.alanlar.splice(p.alanlar.indexOf(a), 1); p.yay(); } }]).popup({ window: p.win }); },
  sekmeMenu(p, id) { const s = p.bul(id); if (!s) return; const web = !s.url.startsWith('og:');
    Menu.buildFromTemplate([{ label: s.sabit ? 'Sabitlemeyi kaldır' : 'Sabitle', click: () => { s.sabit = !s.sabit; p.yay(); } }, { label: 'Çoğalt', click: () => p.ac(s.url, { yan: s }) }, { label: s.sessiz ? 'Sesi aç' : 'Sesi kapat', enabled: !!s.view, click: () => { s.sessiz = !s.sessiz; s.view.webContents.setAudioMuted(s.sessiz); p.yay(); } }, { label: p.ikiliGoster() ? (p.ikili.includes(id) ? 'Bölünmüş ekrandan çıkar' : 'Bölünmüş ekrana ekle') : 'Yan yana göster', click: () => p.yanYana(id) }, { label: 'Gruba ekle', submenu: [{ label: 'Yeni grup…', click: () => komut.grupYeni(p, id) }, ...p.gruplar.filter(g => g.alan === s.alan && g.id !== s.grup).map(g => ({ label: g.ad, click: () => { s.grup = g.id; p.yay(); } }))] }, ...(s.grup ? [{ label: 'Gruptan çıkar', click: () => { s.grup = undefined; p.yay(); } }] : []), { label: 'Uyut', enabled: !!s.view && s !== p.aktif, click: () => { if (!p.uyut(s, true)) p.gonder('bildir', { metin: 'Bu sekme şu an uyutulamaz: ses, yarım kalmış form ya da resmî site olabilir' }); } }, { label: 'Yan panele ekle', enabled: web && !p.gizli, click: () => komut.panelEkle(p, s.ad || host(s.url), s.url) }, { label: 'Programlarıma ekle', enabled: web, click: () => komut.programKaydet(p, s.ad || host(s.url), s.url) },
      ...(p.alanlar.length > 1 ? [{ label: 'Alana taşı', submenu: p.alanlar.filter(a => a.id !== s.alan).map(a => ({ label: a.ad, click: () => { const e = p.alanlar.find(x => x.id === s.alan); s.alan = a.id; s.grup = undefined; if (e.aktif === s.id) { const y = p.sekmeler.find(x => x.alan === e.id); e.aktif = null; if (e.id === p.aktifAlan) y ? p.sec(y.id) : p.ac('og://yeni'); } p.yay(); } })) }] : []), { type: 'separator' },
      { label: 'Kapat', click: () => p.kapat(id) }, { label: 'Diğerlerini kapat', click: () => p.liste().filter(x => x !== s && !x.sabit).forEach(x => p.kapat(x.id)) }]).popup({ window: p.win }); },
  yanYana(p, id) { p.yanYana(id); }, oran(p, o, o2) { const k = x => Math.min(.8, Math.max(.2, +x || .5)); if (o != null) p.oran = k(o); if (o2 != null) p.oran2 = k(o2); p.yerles(); p.yay(); },
  bolMenu(p) { Menu.buildFromTemplate([...[['İkiye böl', 2], ['Üçe böl', 3], ['Dörde böl', 4]].map(([label, n]) => ({ label, click: () => p.bolN(n) })), { type: 'separator' }, { label: 'Tek sayfaya dön', enabled: p.ikiliGoster(), click: () => { p.ikili = null; p.yerles(); p.yay(); } }]).popup({ window: p.win }); },
  panelAc(p, id) { p.panelAc(id); }, panelKapat(p) { p.panelKapat(); },
  panelAlan(p, a) { const z = p.z || 1; p.panelAlan = a && a.width > 40 ? Object.fromEntries(['x', 'y', 'width', 'height'].map(k => [k, Math.max(0, Math.round((+a[k] || 0) * z))])) : null; p.yerles(); },
  panelGen(p, g) { ayar.veri.panelGen = Math.min(900, Math.max(320, Math.round(+g || 420))); ayar.kaydet(); yayOrtak(); },
  panelYenile(p) { const g = paneller.veri.find(x => x.id === p.panel), w = cw(p.panelSekme.get(p.panel)); if (w && g) w.getURL() ? w.reload() : w.loadURL(g.url).catch(() => {}); },
  panelSekme(p) { const s = p.panelSekme.get(p.panel); if (s) { p.ac(cw(s)?.getURL() || s.url); p.panelKapat(); } },
  panelEkle(p, ad, u) { u = coz(u); if (!u || !/^(https?|file):/.test(u)) return; let g = paneller.veri.find(x => x.url === u); if (!g) { g = { id: kimlik(), ad: String(ad).slice(0, 40), url: u }; paneller.veri.push(g); paneller.kaydet(); yayOrtak(); } if (p.panel !== g.id) p.panelAc(g.id); },
  panelMenu(p, id) { const g = paneller.veri.find(x => x.id === id), E1 = (label, u) => ({ label, enabled: !paneller.veri.some(x => x.url === u), click: () => komut.panelEkle(p, label, u) }), s = p.aktif;
    Menu.buildFromTemplate(g ? [{ label: 'Aç ya da kapat', click: () => p.panelAc(id) }, { label: 'Panelden kaldır', click: () => { if (p.panel === id) p.panelKapat(); for (const x of pencereler) { cw(x.panelSekme.get(id))?.close(); x.panelSekme.delete(id); } paneller.veri = paneller.veri.filter(x => x !== g); paneller.kaydet(); yayOrtak(); } }]
      : [{ label: 'Bu sayfayı panele ekle', enabled: /^(https?|file):/.test(s?.url || ''), click: () => komut.panelEkle(p, s.ad || host(s.url), s.url) }, ...(program.veri.length ? [{ label: 'Programlarımdan', submenu: program.veri.map(x => ({ label: x.ad, click: () => komut.panelEkle(p, x.ad, x.url) })) }] : []), { type: 'separator' }, E1('WhatsApp', 'https://web.whatsapp.com/'), E1('Telegram', 'https://web.telegram.org/'), { type: 'separator' }, E1('ChatGPT', 'https://chatgpt.com/'), E1('Claude', 'https://claude.ai/'), { type: 'separator' }, { label: 'Başka bir site…', click: async () => { const c = await p.sor({ baslik: 'Panele site ekle', alanlar: [{ ad: 'Ad' }, { ad: 'Adres' }], tamam: 'Ekle' }); if (c?.[0]?.trim() && c[1]?.trim()) komut.panelEkle(p, c[0].trim(), c[1]); } }]).popup({ window: p.win }); },
  yardimci(p) { const g = paneller.veri.find(x => YARDIMCI.test(host(x.url))); if (g) { if (p.panel !== g.id) p.panelAc(g.id); } else Menu.buildFromTemplate([['ChatGPT', 'https://chatgpt.com/'], ['Claude', 'https://claude.ai/']].map(([label, u]) => ({ label: label + ' panelini aç', click: () => komut.panelEkle(p, label, u) }))).popup({ window: p.win }); },
  /* Sayfa yazısı yalnız panoya kopyalanır; göndermeye kullanıcı karar verir. Resmî sitelerde ve kendi programlarında kapalıdır. */
  async yardimciAktar(p) { const s = p.aktif; if (!/^https?:/.test(s?.url || '')) return p.gonder('bildir', { metin: 'Önce bir web sayfası aç' }); if (/(^|\.)gov\.tr$/.test(host(s.url))) return p.gonder('bildir', { metin: 'Resmî sitelerde kapalı: kurum bilgisi dışarıdaki bir yapay zekâ servisine gitmesin' }); const t = await metinAl(cw(s)); if (!t) return p.gonder('bildir', { metin: 'Bu sayfada alınacak bir yazı bulamadım' }); clipboard.writeText(`Aşağıdaki sayfayı Türkçe ve kısaca özetle, önemli noktaları madde madde yaz.\n\n${s.ad}\n${s.url}\n\n${t.metin.slice(0, 14000)}`); cw(p.panelSekme.get(p.panel))?.focus(); p.gonder('bildir', { metin: 'Sayfanın yazısı kopyalandı. Paneldeki yazı kutusuna Ctrl+V ile yapıştır' }); },
  async sesliOku(p) { const t = await metinAl(p.wc); if (!t) return p.gonder('bildir', { metin: 'Bu sayfada okunacak bir yazı bulamadım' }); p.gonder('oku', { ...t, ad: p.aktif.ad }); },
  sesAyar() { if (process.platform === 'win32') shell.openExternal('ms-settings:speech'); },
  async hareket(p, y) { const s = p.aktif, w = p.wc; if (!s || !w) return; const kor = async ne => !s.kirli || await p.sor({ baslik: ne, metin: 'Bu sayfada yazdıkların kaybolabilir.', tamam: 'Devam et', vazgec: 'Sayfada kal' }); if (y === 'D') p.ac('og://yeni'); else if (y === 'L') { if (w.navigationHistory.canGoBack() && await kor('Geri dönülsün mü?')) w.navigationHistory.goBack(); } else if (y === 'R') { if (w.navigationHistory.canGoForward() && await kor('İleri gidilsin mi?')) w.navigationHistory.goForward(); } else if (y === 'DR') { if (await kor('Sekme kapatılsın mı?')) p.kapat(s.id); } else if (y === 'UD') { if (await kor('Sayfa yenilensin mi?')) w.reload(); } else if (y === 'RU') komut.geriAc(p); else if (y === 'U') komut.vitrin(p); },
  yakin(p, d) { p.yakinlas(+d); }, bul(p, t, ileri, sonraki) { t ? p.wc?.findInPage(t, { forward: ileri !== false, findNext: !sonraki }) : p.wc?.stopFindInPage('clearSelection'); }, bulAc(p) { if (p.wc) { p.win.webContents.focus(); p.gonder('bulAc'); } }, bulBitti(p) { p.wc?.stopFindInPage('keepSelection'); p.wc?.focus(); },
  yazdir(p) { p.wc?.print(); }, tamEkran(p) { p.win.setFullScreen(!p.win.isFullScreen()); }, arac(p) { p.wc?.toggleDevTools(); }, yeniPencere() { new Pencere(); }, gizliPencere() { new Pencere({ gizli: true }); },
  async pdf(p) { const w = p.wc; if (!w) return; const r = await dialog.showSaveDialog(p.win, { defaultPath: path.join(app.getPath('documents'), dosyaAdi(p.aktif.ad) + '.pdf'), filters: [{ name: 'PDF', extensions: ['pdf'] }] }); if (r.canceled) return; fs.writeFileSync(r.filePath, await w.printToPDF({ printBackground: true, preferCSSPageSize: true })); p.gonder('bildir', { metin: 'PDF kaydedildi' }); },
  async goruntu(p) { const w = p.wc; if (!w) return; const g = await w.capturePage(), y = path.join(app.getPath('pictures'), `${dosyaAdi(p.aktif.ad)} ${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.png`); fs.writeFileSync(y, g.toPNG()); clipboard.writeImage(g); p.gonder('bildir', { metin: 'Ekran görüntüsü Resimler klasörüne kaydedildi, panoya da kopyalandı' }); },
  async pip(p) { const r = await p.wc?.executeJavaScript(`(async()=>{const v=[...document.querySelectorAll('video')].filter(v=>v.readyState>1).sort((a,b)=>b.clientWidth-a.clientWidth)[0];if(!v)return 0;if(document.pictureInPictureElement)await document.exitPictureInPicture();else{v.disablePictureInPicture=false;await v.requestPictureInPicture()}return 1})()`, true).catch(() => 0); if (!r) p.gonder('bildir', { metin: 'Bu sayfada oynayan video bulamadım' }); },
  async okuma(p) { const s = p.aktif, w = p.wc; if (!w) return; const R = fs.readFileSync(require.resolve('@mozilla/readability/Readability.js'), 'utf8').replace(/if \(typeof module[\s\S]*$/, ''), J = fs.readFileSync(path.join(__dirname, 'okuma.js'), 'utf8');
    const c = await w.executeJavaScriptInIsolatedWorld(991, [{ code: `(()=>{${R}\n${J}})()` }]).catch(() => 'yok'); s.okuma = c === 'acik'; if (c === 'yok') p.gonder('bildir', { metin: 'Bu sayfada okunacak bir yazı bulamadım' }); p.yay(); },
  async cevir(p) { const s = p.aktif, w = p.wc; if (!w || !/^https?:/.test(s.url)) return; if (s.cevir) { w.send('og:cevir', { ne: 'geri' }); s.cevir = null; s.cevirHost = null; return p.yay(); }
    const dil = s.dil || await w.executeJavaScriptInIsolatedWorld(999, [{ code: 'window.ogDil?.()||null' }]).catch(() => null); if (dil === 'tr') return p.gonder('bildir', { metin: 'Bu sayfa zaten Türkçe' }); if (!dil || !DIL[dil]) return p.gonder('bildir', { metin: 'Sayfanın dilini anlayamadım.', dugmeler: [['Google Çeviri ile aç', ['cevirGoogle']]] });
    let var_; try { var_ = await ceviri.destek(dil); } catch { return p.gonder('bildir', { metin: 'Çeviri paketine ulaşılamadı. İnternet bağlantını kontrol et.', dugmeler: [['Google Çeviri ile aç', ['cevirGoogle']]] }); }
    if (!var_) return p.gonder('bildir', { metin: `${DIL[dil]} için bilgisayarda çalışan çeviri yok.`, dugmeler: [['Google Çeviri ile aç', ['cevirGoogle']]] }); if (cw(s) !== w) return; s.dil = dil; s.cevir = 'suruyor'; s.cevirHost = host(s.url); w.send('og:cevir', { ne: 'basla', dil }); p.yay(); },
  cevirHep(p, d) { if (!DIL[d]) return; if (!ayar.veri.ceviriHep.includes(d)) ayar.veri.ceviriHep.push(d); ayar.veri.ceviriHic = ayar.veri.ceviriHic.filter(x => x !== d); ayar.kaydet(); yayOrtak(); if (!p.aktif?.cevir) komut.cevir(p); },
  cevirHic(p, d) { if (!DIL[d]) return; if (!ayar.veri.ceviriHic.includes(d)) ayar.veri.ceviriHic.push(d); ayar.kaydet(); yayOrtak(); },
  cevirUnut(p, d) { for (const k of ['ceviriHep', 'ceviriHic']) ayar.veri[k] = ayar.veri[k].filter(x => x !== d); ayar.kaydet(); yayOrtak(); },
  async secimCevir(p, t, s) { const d = s.dil && s.dil !== 'tr' ? s.dil : 'en'; try { if (!await ceviri.destek(d)) throw Object.assign(Error(), { kod: 'dil' }); const [c] = await ceviri.cevir(d, [t.slice(0, 3000).replace(/&/g, '&amp;').replace(/</g, '&lt;')]), m = duz(c); if (await p.sor({ baslik: `${DIL[d]} metnin çevirisi`, metin: m, tamam: 'Kopyala', vazgec: 'Kapat' })) clipboard.writeText(m); } catch (h) { console.error('secim', h.message); p.gonder('bildir', { metin: 'Çevrilemedi. İnternet bağlantını kontrol edip yeniden dene' }); } },
  zararliAc(p) { const s = p.aktif; if (s?.hata?.ne !== 'zararli') return; zararSerbest.add(s.hata.h); komut.yenile(p); }, zararliDon(p) { const s = p.aktif; if (!s) return; if (p.wc?.navigationHistory.canGoBack()) { s.hata = null; p.yerles(); p.wc.navigationHistory.goBack(); } else { p.ac('og://yeni'); p.kapat(s.id); } },
  async zararliGuncelle(p) { await zararli.guncelle(true); yayOrtak(); p.gonder('bildir', { metin: zararli.bilgi.n ? `Liste güncel: ${zararli.bilgi.n.toLocaleString('tr')} zararlı adres` : 'Listeye ulaşılamadı' }); },
  formKaydet(p, id, v) { if (!kasa() || !v || typeof v !== 'object') return; const o = {}; for (const k of FORM) if (typeof v[k] === 'string' && v[k].trim()) o[k] = v[k].trim().slice(0, 300); if (!Object.keys(o).length) return; const e = formlar.veri.find(x => x.id === id); if (e) { e.v = sifre(JSON.stringify(o)); e.z = Date.now(); } else formlar.veri.push({ id: kimlik(), v: sifre(JSON.stringify(o)), z: Date.now() }); formlar.kaydet(); yayin('form'); p.gonder('bildir', { metin: 'Adres kaydedildi' }); },
  async formSil(p, id) { if (!await p.sor({ baslik: 'Adres silinsin mi?', tamam: 'Sil' })) return; formlar.veri = formlar.veri.filter(x => x.id !== id); formlar.kaydet(); yayin('form'); },
  formOnay(p, no, evet) { const v = bekleyenForm.get(no); bekleyenForm.delete(no); if (evet && v) komut.formKaydet(p, null, v); else { ayar.veri.formSor = false; ayar.kaydet(); yayOrtak(); } },
  cevirGoogle(p) { const s = p.aktif; if (/^https?:/.test(s?.url || '')) p.ac('https://translate.google.com/translate?sl=auto&tl=tr&u=' + encodeURIComponent(s.url), { yan: s }); },
  yildiz(p) { const s = p.aktif; if (!s || s.url.startsWith('og:')) return; const i = yerimi.veri.findIndex(y => y.u === s.url); if (i >= 0) { sil_('y|' + s.url); yerimi.veri.splice(i, 1); } else yerimi.veri.unshift({ z: Date.now(), u: s.url, a: s.ad || host(s.url), s: s.simge?.length < 6000 ? s.simge : '' }); yerimi.kaydet(); esPlanla(); yayOrtak(); },
  yerimiSil(p, u) { sil_('y|' + u); yerimi.veri = yerimi.veri.filter(y => y.u !== u); yerimi.kaydet(); yayOrtak(); },
  programAc(p, id) { const g = program.veri.find(x => x.id === id); if (!g) return; if (/^https:/.test(g.url) && GOOGLE.test(new URL(g.url).hostname) && disTarayici()) return disPencere(g.url); const ayni = u => u && (/^file:/.test(g.url) ? u.split('#')[0] === g.url : host(u) === host(g.url)); const v = p.sekmeler.find(s => ayni(s.url)); if (v) return p.sec(v.id); p.aktif?.url === 'og://yeni' ? p.git(g.url) : p.ac(g.url); },
  programKaydet(p, ad, u) { u = coz(u); if (!u || program.veri.some(x => x.url === u)) return; esPlanla(); program.veri.push({ z: Date.now(), id: kimlik(), ad: String(ad).slice(0, 40), url: u }); program.kaydet(); yayOrtak(); p.gonder('bildir', { metin: 'Programlarıma eklendi' }); },
  async programDosya(p, id) { const r = await dialog.showOpenDialog(p.win, { title: 'Program dosyasını seç', filters: [{ name: 'HTML programı', extensions: ['html', 'htm'] }], properties: ['openFile'] }); if (r.canceled) return; const u = pathToFileURL(r.filePaths[0]).href, g = program.veri.find(x => x.id === id); if (g) { g.url = u; program.kaydet(); yayOrtak(); p.gonder('bildir', { metin: `${g.ad} yeni dosyaya bağlandı` }); } else komut.programKaydet(p, path.parse(r.filePaths[0]).name, u); },
  async programAdres(p) { const c = await p.sor({ baslik: 'Site ekle', alanlar: [{ ad: 'Ad' }, { ad: 'Adres' }], tamam: 'Ekle' }); if (c?.[0]?.trim() && c[1]?.trim()) komut.programKaydet(p, c[0].trim(), c[1]); },
  programMenu(p, id) { const g = program.veri.find(x => x.id === id); if (!g) return Menu.buildFromTemplate([{ label: 'HTML programı seç…', click: () => komut.programDosya(p) }, { label: 'Site adresi ekle…', click: () => komut.programAdres(p) }]).popup({ window: p.win });
    Menu.buildFromTemplate([{ label: 'Aç', click: () => komut.programAc(p, id) }, { label: 'Adını değiştir', click: async () => { const c = await p.sor({ baslik: 'Programın adı', alanlar: [{ ad: 'Ad', deger: g.ad }], tamam: 'Kaydet' }); if (c?.[0]?.trim()) { g.ad = c[0].trim().slice(0, 40); program.kaydet(); yayOrtak(); } } }, { label: 'Yeni sürüm dosyasını seç…', visible: g.url.startsWith('file:'), click: () => komut.programDosya(p, id) }, { type: 'separator' }, { label: 'Listeden kaldır', click: () => { sil_('g|' + g.url); program.veri.splice(program.veri.indexOf(g), 1); program.kaydet(); yayOrtak(); } }]).popup({ window: p.win }); },
  async indirmeAc(p, id) { const i = indirmeler.find(x => x.id === id); if (i?.durum !== 'bitti') return; if (RISKLI.test(i.yol) && !i.onay) { if (!await p.sor({ baslik: 'Bu dosya açılsın mı?', metin: `${i.ad}\n${i.kaynak ? i.kaynak + ' adresinden indi. ' : ''}Bu tür dosyalar bilgisayarında program çalıştırabilir. Tanımadığın bir yerden geldiyse açma.`, tamam: 'Yine de aç' })) return; i.onay = true; } if (/\.(html?|pdf)$/i.test(i.yol)) p.ac(pathToFileURL(i.yol).href); else shell.openPath(i.yol); },
  indirmeGoster(p, id) { const i = indirmeler.find(x => x.id === id); if (i) shell.showItemInFolder(i.yol); }, indirmeDurdur(p, id) { const o = indirmeler.find(x => x.id === id)?.oge; if (o) o.isPaused() ? o.resume() : o.pause(); }, indirmeIptal(p, id) { indirmeler.find(x => x.id === id)?.oge?.cancel(); },
  parolaOnay(p, no, evet) { const b = bekleyenParola.get(no); if (!b) return; bekleyenParola.delete(no); if (evet) { parolaYaz(b.k, b.ad, b.sf); p.gonder('bildir', { metin: 'Parola kaydedildi' }); } else { ayar.veri.parolaHaric.push(b.k); ayar.kaydet(); } yayin('parola'); },
  async parolaSil(p, id) { const q = parola.veri.find(x => x.id === id); if (!q || !await p.sor({ baslik: 'Parola silinsin mi?', metin: `${host(q.k)}\n${q.ad}`, tamam: 'Sil' })) return; parola.veri = parola.veri.filter(x => x !== q); parola.kaydet(); sil_('p|' + q.k + '|' + q.ad); yayin('parola'); },
  parolaKopyala(p, id) { const q = parola.veri.find(x => x.id === id), t = q && ac_(q.sf); if (!t) return; clipboard.writeText(t); p.gonder('bildir', { metin: 'Parola kopyalandı, 30 saniye sonra panodan silinir' }); setTimeout(() => { if (clipboard.readText() === t) clipboard.clear(); }, 30000); },
  async parolaAl(p) { if (!kasa()) return; const r = await dialog.showOpenDialog(p.win, { title: "Chrome'dan dışa aktarılan parola dosyası", filters: [{ name: 'CSV', extensions: ['csv'] }] }); if (r.canceled) return; const n = csvAl(fs.readFileSync(r.filePaths[0], 'utf8')); yayin('parola');
    if (await p.sor({ baslik: `${n} parola alındı`, metin: 'Bu dosyada parolaların açık yazıyor. Çöp kutusuna taşıyayım mı?', tamam: 'Çöpe taşı', vazgec: 'Kalsın' })) shell.trashItem(r.filePaths[0]).catch(() => {}); },
  haricSil(p, k) { ayar.veri.parolaHaric = ayar.veri.parolaHaric.filter(x => x !== k); ayar.kaydet(); yayOrtak(); yayin('parola'); },
  async grupYeni(p, id) { const s = p.bul(id); if (!s) return; const c = await p.sor({ baslik: 'Yeni sekme grubu', alanlar: [{ ad: 'Grup adı' }], tamam: 'Oluştur' }); if (!c) return; const g = { id: kimlik(), ad: c[0].trim().slice(0, 30) || 'Grup', renk: p.gruplar.length % 7, alan: s.alan, kapali: false }; p.gruplar.push(g); s.grup = g.id; p.yay(); },
  grupKapa(p, id) { const g = p.gruplar.find(x => x.id === id); if (g) { g.kapali = !g.kapali; p.yay(); } },
  grupMenu(p, id) { const g = p.gruplar.find(x => x.id === id); if (!g) return; const l = () => p.sekmeler.filter(s => s.grup === id); Menu.buildFromTemplate([{ label: 'Adını değiştir', click: async () => { const c = await p.sor({ baslik: 'Grubun adı', alanlar: [{ ad: 'Grup adı', deger: g.ad }], tamam: 'Kaydet' }); if (c?.[0]?.trim()) { g.ad = c[0].trim().slice(0, 30); p.yay(); } } }, { label: 'Renk', submenu: ['Mavi', 'Mercan', 'Yeşil', 'Sarı', 'Mor', 'Turkuaz', 'Pembe'].map((ad, i) => ({ label: ad, type: 'radio', checked: g.renk === i, click: () => { g.renk = i; p.yay(); } })) }, { label: 'Bu grupta yeni sekme', click: () => { const s = p.ac('og://yeni'); s.grup = id; g.kapali = false; p.yay(); } }, { type: 'separator' }, { label: 'Grubu dağıt', click: () => { l().forEach(s => { s.grup = undefined; }); p.yay(); } }, { label: 'Gruptaki sekmeleri kapat', click: () => l().forEach(s => p.kapat(s.id)) }]).popup({ window: p.win }); },
  uyutHepsi(p) { let n = 0; for (const s of p.sekmeler) if (p.uyut(s, true)) n++; p.gonder('bildir', { metin: n ? `${n} sekme uyutuldu, belleği boşaltıldı` : 'Uyutulacak sekme yok' }); },
  disAcik(p, u) { disPencere(u); },
  edge(p, u) { if (/^https:/.test(u)) shell.openExternal(process.platform === 'win32' ? 'microsoft-edge:' + u : u); },
  async telefon(p) { const s = p.aktif; if (!/^https?:/.test(s?.url || '')) return; p.ustGoster('qr', { u: s.url, r: await QR.toDataURL(s.url, { margin: 1, width: 520, errorCorrectionLevel: 'M' }) }); },
  async esKur(p) { if (!kasa()) return; const r = await dialog.showOpenDialog(p.win, { title: 'Eşitleme klasörü (OneDrive ya da Google Drive içinde bir klasör)', properties: ['openDirectory', 'createDirectory'] }); if (r.canceled) return; const var_ = fs.existsSync(E.yol(r.filePaths[0])), c = await p.sor({ baslik: var_ ? 'Eşitleme parolasını yaz' : 'Eşitleme parolası belirle', metin: var_ ? 'Diğer bilgisayarında belirlediğin parola.' : 'Verilerin bu parolayla şifrelenir. En az 8 karakter olsun ve unutma, geri getirilemez.', alanlar: [{ ad: 'Eşitleme parolası', gizli: true }], tamam: 'Başlat' }); if (!c) return; if (c[0].length < 8) return p.gonder('bildir', { metin: 'Parola en az 8 karakter olmalı' }); ayar.veri.esKlasor = r.filePaths[0]; ayar.veri.esAnahtar = sifre(c[0]); ayar.hemen(); esitle(); },
  esSimdi() { esitle(); }, esKapat() { ayar.veri.esKlasor = ayar.veri.esAnahtar = ''; ayar.kaydet(); esDe('kapali'); },
  gecmisSil(p, z) { gecmis.veri = z ? gecmis.veri.filter(g => g.z !== z) : []; gecmis.kaydet(); p.gonder('gecmis'); },
  async veriSil(p) { if (!await p.sor({ baslik: 'Tarama verileri silinsin mi?', metin: 'Geçmiş, önbellek ve çerezler silinir, açık oturumların kapanır. Yer imlerin, programların ve programların kendi kayıtları kalır.', tamam: 'Sil' })) return; gecmis.veri = []; gecmis.hemen(); await ses.clearCache(); await ses.clearStorageData({ storages: ['cookies', 'cachestorage', 'shadercache'] }); p.gonder('gecmis'); p.gonder('bildir', { metin: 'Tarama verileri silindi' }); },
  ayarla(p, k, v) { const t = { motor: x => x in ARAMA, tema: x => /^[a-z]{2,12}$/.test(x), engelle: x => typeof x === 'boolean', dar: x => typeof x === 'boolean', ilk: x => typeof x === 'boolean', indirmeSor: x => typeof x === 'boolean', oneri: x => typeof x === 'boolean', zararli: x => typeof x === 'boolean', ceviriOner: x => typeof x === 'boolean', formSor: x => typeof x === 'boolean', hareket: x => typeof x === 'boolean', parolaSor: x => typeof x === 'boolean', olcek: x => ['oto', '1', '1.15', '1.3', '1.5'].includes(x), kalite: x => ['oto', 'yuksek', 'hafif'].includes(x), uyut: x => [0, 10, 30, 60, 180].includes(x) }; if (!t[k]?.(v)) return; ayar.veri[k] = v; ayar.kaydet(); if (k === 'olcek') for (const x of pencereler) { x.olcekle(); x.yerles(); } yayOrtak(); },
  izinSil(p, a) { delete ayar.veri.izinler[a]; ayar.kaydet(); yayOrtak(); },
  siteEngel(p) { const h = host(p.aktif?.url || ''); if (!h) return; const l = ayar.veri.engelSerbest, i = l.indexOf(h); i < 0 ? l.push(h) : l.splice(i, 1); ayar.kaydet(); yayOrtak(); p.wc?.reload(); },
  sertifika(p) { const s = p.aktif; if (!s?.hata) return; sertifikaSerbest.add(host(s.url)); komut.yenile(p); }, http(p) { const s = p.aktif; if (s?.hata) p.git(s.url.replace(/^https:/, 'http:')); }, popupAc(p, v) { popupSerbest.add(v.h); if (/^https?:/.test(v.url)) p.ac(v.url); },
  uzantiDurum(p, id, acik) { const l = ayar.veri.kapaliUzanti, i = l.indexOf(id); if (acik && i >= 0) { l.splice(i, 1); const y = uzantiYol.get(id); if (y) ses.extensions.loadExtension(y).catch(() => {}).then(() => yayin('uzanti')); } else if (!acik && i < 0) { l.push(id); ses.extensions.removeExtension(id); yayin('uzanti'); } ayar.kaydet(); },
  async uzantiKaldir(p, id) { const u = uzantiBilgi.get(id); if (!await p.sor({ baslik: 'Eklenti kaldırılsın mı?', metin: u?.ad, tamam: 'Kaldır' })) return; if (u?.magaza) await uninstallExtension(id, { session: ses }).catch(() => {}); else ses.extensions.removeExtension(id); uzantiBilgi.delete(id); uzantiYol.delete(id); ayar.veri.kapaliUzanti = ayar.veri.kapaliUzanti.filter(x => x !== id); acikUzanti.veri = acikUzanti.veri.filter(y => y !== u?.yol); acikUzanti.kaydet(); ayar.kaydet(); yayin('uzanti'); },
  uzantiAyar(p, id) { const u = uzantiBilgi.get(id); if (u?.secenek) p.ac(`chrome-extension://${id}/${u.secenek}`); },
  async uzantiKlasor(p) { const r = await dialog.showOpenDialog(p.win, { title: 'Eklenti klasörünü seç', properties: ['openDirectory'] }); if (r.canceled) return; try { await ses.extensions.loadExtension(r.filePaths[0]); acikUzanti.veri.push(r.filePaths[0]); acikUzanti.kaydet(); } catch (h) { p.gonder('bildir', { metin: 'Bu klasörde çalışan bir eklenti yok' }); } yayin('uzanti'); },
  async aktar(p, id) { const k = tarayicilar().find(t => t.id === id); if (!k) return; let n = 0; const gez = d => { if (d?.type === 'url' && /^https?:/.test(d.url) && !yerimi.veri.some(y => y.u === d.url)) { yerimi.veri.push({ u: d.url, a: d.name || host(d.url), s: '' }); n++; } (d?.children || []).forEach(gez); }; try { Object.values(JSON.parse(fs.readFileSync(k.yol, 'utf8')).roots).forEach(gez); } catch {} yerimi.kaydet(); yayOrtak(); p.gonder('bildir', { metin: `${k.ad}: ${n} yer imi alındı` }); },
  async aktarDosya(p) { const r = await dialog.showOpenDialog(p.win, { title: 'Yer imi dosyası', filters: [{ name: 'Yer imleri (HTML)', extensions: ['html', 'htm'] }] }); if (r.canceled) return; let n = 0; const T = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }, c = t => t.replace(/&(amp|lt|gt|quot|#39);/g, (_, k) => T[k]); for (const m of fs.readFileSync(r.filePaths[0], 'utf8').matchAll(/<a[^>]*href="(https?:[^"]+)"[^>]*>([^<]*)/gi)) { const u = c(m[1]); if (!yerimi.veri.some(y => y.u === u)) { yerimi.veri.push({ u, a: c(m[2]) || host(u), s: '' }); n++; } } yerimi.kaydet(); yayOrtak(); p.gonder('bildir', { metin: `${n} yer imi alındı` }); },
  varsayilan() { app.setAsDefaultProtocolClient('http'); app.setAsDefaultProtocolClient('https'); if (process.platform === 'win32') shell.openExternal('ms-settings:defaultapps'); },
  guncelle(p) { guncelBak(p); }, yenidenBaslat() { if (guncel.durum === 'hazir') require('electron-updater').autoUpdater.quitAndInstall(true, true); }
};
const dosyaAdi = t => (t || 'sayfa').replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'sayfa';
const tarayicilar = () => { const L = process.env.LOCALAPPDATA || '', R = process.env.APPDATA || ''; return [['chrome', 'Chrome', L, 'Google/Chrome/User Data/Default'], ['edge', 'Edge', L, 'Microsoft/Edge/User Data/Default'], ['brave', 'Brave', L, 'BraveSoftware/Brave-Browser/User Data/Default'], ['vivaldi', 'Vivaldi', L, 'Vivaldi/User Data/Default'], ['opera', 'Opera', R, 'Opera Software/Opera Stable/Default'], ['yandex', 'Yandex', L, 'Yandex/YandexBrowser/User Data/Default']].map(([id, ad, k, y]) => ({ id, ad, yol: path.join(k, y, 'Bookmarks') })).filter(t => { try { return fs.existsSync(t.yol); } catch { return false; } }); };
const resimler = new Map(), simgeler = { get: h => simgeKayit.veri[h], set: (h, d) => { if (simgeKayit.veri[h] === d) return; simgeKayit.veri[h] = d; const l = Object.keys(simgeKayit.veri); if (l.length > 220) delete simgeKayit.veri[l[0]]; simgeKayit.kaydet(); } }, uzantiYol = new Map(), uzantiBilgi = new Map(), acikUzanti = new Kayit(V('uzantilar.json'), []); let dysId = null;
const csvAl = t => { const [b, ...l] = csv(t.replace(/^\uFEFF/, '')), i = n => b.findIndex(x => n.includes(x.trim().toLowerCase())), u = i(['url', 'login_uri', 'website']), a = i(['username', 'login_username', 'kullanıcı adı']), s = i(['password', 'login_password', 'şifre']); let n = 0; if (u < 0 || s < 0) return 0; for (const x of l) { let k; try { k = new URL(x[u]).origin; } catch { continue; } if (!/^https?:/.test(k) || !x[s]) continue; parolaYaz(k, x[a] || '', x[s]); n++; } return n; };
const sorgu = {
  formlar: () => formlar.veri.map(x => ({ id: x.id, v: formAc(x) })).filter(x => x.v),
  parolalar: () => parola.veri.map(({ id, k, ad, z }) => ({ id, k, ad, z })).sort((a, b) => host(a.k).localeCompare(host(b.k), 'tr')),
  parolaGor: (p, id) => { const q = parola.veri.find(x => x.id === id); return q ? ac_(q.sf) : null; },
  cihazlar: () => cihazlar, bellek: () => Math.round(app.getAppMetrics().reduce((t, m) => t + (m.memory?.workingSetSize || 0), 0) / 1024),
  async webOneri(p, m) { m = m.trim(); if (!ayar.veri.oneri || p.gizli || m.length < 2 || m.length > 80 || /[/\\@:]/.test(m) || !coz(m, ayar.veri.motor).startsWith(ARAMA[ayar.veri.motor][1])) return []; const q = encodeURIComponent(m), U = { google: 'https://suggestqueries.google.com/complete/search?client=firefox&hl=tr&ie=utf8&oe=utf8&q=' + q, bing: 'https://www.bing.com/osjson.aspx?query=' + q, duck: 'https://duckduckgo.com/ac/?type=list&q=' + q, yandex: 'https://suggest.yandex.com.tr/suggest-ff.cgi?part=' + q }; try { const r = await ses.fetch(U[ayar.veri.motor], { credentials: 'omit', signal: AbortSignal.timeout(1500) }); return ((await r.json())[1] || []).filter(x => typeof x === 'string').slice(0, 6).map(a => ({ tur: 'ara', a, u: coz('? ' + a, ayar.veri.motor).replace('%3F%20', ''), motor: ARAMA[ayar.veri.motor][0] })); } catch { return []; } },
  baslangic: p => { p.yay(); return ortak(); },
  gecmis: (p, t) => { t = tr(t); return gecmis.veri.filter(g => !t || tr(g.a + ' ' + g.u).includes(t)).slice(-400).reverse().map(g => ({ ...g, s: simgeler.get(host(g.u)) })); },
  sik: () => { const m = new Map(); for (const g of gecmis.veri) { const h = host(g.u); if (!h || /^file/.test(g.u)) continue; const x = m.get(h) || { h, a: g.a, u: new URL(g.u).origin, n: 0 }; x.n++; m.set(h, x); } return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 8).map(x => ({ ...x, ad: x.h.replace(/\.(com|org|net|gov|edu)?(\.?tr)?$/, '').split('.').pop().replace(/^./, c => c.toLocaleUpperCase('tr')), s: simgeler.get(x.h) || yerimi.veri.find(y => host(y.u) === x.h)?.s })); },
  son: () => { const o = [], v = new Set(); for (let i = gecmis.veri.length - 1; i >= 0 && o.length < 4; i--) { const g = gecmis.veri[i], k = /^file:/.test(g.u) ? g.u.split('#')[0] : g.a + host(g.u); if (v.has(k) || !g.a) continue; v.add(k); o.push({ ...g, s: simgeler.get(host(g.u)), r: [...resimler.values()].findLast(x => x.u === g.u)?.r }); } return o; },
  uzantilar: () => [...uzantiBilgi.values()].map(u => ({ ...u, acik: !ayar.veri.kapaliUzanti.includes(u.id) })),
  tarayicilar: () => tarayicilar().map(({ id, ad }) => ({ id, ad })),
  oneri(p, m) {
    const t = tr(m.trim()), o = [], var_ = new Set(), ek = x => { if (!var_.has(x.u || x.id)) { var_.add(x.u || x.id); o.push(x); } }, uy = (...a) => t.split(/\s+/).every(k => a.some(x => tr(x || '').includes(k)));
    if (!t) { for (const g of program.veri.slice(0, 6)) ek({ tur: 'program', id: g.id, a: g.ad, u: g.url }); for (const s of p.sekmeler.filter(s => s !== p.aktif && !s.url.startsWith('og:')).slice(-5)) ek({ tur: 'sekme', id: s.id, a: s.ad, u: s.url, s: s.simge }); return o; }
    const y = coz(m, ayar.veri.motor), arama = y.startsWith(ARAMA[ayar.veri.motor][1]); if (!arama) ek({ tur: 'adres', a: m, u: y });
    for (const g of program.veri) if (uy(g.ad, host(g.url))) ek({ tur: 'program', id: g.id, a: g.ad, u: g.url });
    for (const s of p.sekmeler) if (s !== p.aktif && !s.url.startsWith('og:') && uy(s.ad, s.url)) ek({ tur: 'sekme', id: s.id, a: s.ad, u: s.url, s: s.simge });
    if (arama) ek({ tur: 'ara', a: m, u: y, motor: ARAMA[ayar.veri.motor][0] });
    for (const g of yerimi.veri) if (o.length < 10 && uy(g.a, g.u)) ek({ tur: 'yerimi', a: g.a, u: g.u, s: g.s });
    if (!p.gizli) { const say = new Map(); for (let i = gecmis.veri.length - 1; i >= 0; i--) { const g = gecmis.veri[i]; if (uy(g.a, g.u)) { const x = say.get(g.u) || { ...g, n: 0 }; x.n++; say.set(g.u, x); } if (say.size > 80) break; } for (const g of [...say.values()].sort((a, b) => b.n - a.n)) if (o.length < 11) ek({ tur: 'gecmis', a: g.a || g.u, u: g.u }); }
    return o.slice(0, 11);
  }
};
const tr = t => String(t || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ç/g, 'c').replace(/ö/g, 'o').replace(/ü/g, 'u');
const yetkili = e => [...pencereler].find(p => (p.win.webContents === e.sender || p.ust.webContents === e.sender) && e.senderFrame === e.sender.mainFrame);
ipcMain.on('og:yap', (e, ad, a) => { const p = yetkili(e); if (p && Object.hasOwn(komut, ad)) Promise.resolve(komut[ad](p, ...a)).catch(h => console.error(ad, h.message)); });
ipcMain.handle('og:al', (e, ad, a) => { const p = yetkili(e); return p && Object.hasOwn(sorgu, ad) ? sorgu[ad](p, ...a) : null; });
ipcMain.on('og:prompt', (e, m, d) => { const x = wcSekme.get(e.sender.id); if (!x) { e.returnValue = null; return; } x.p.sor({ baslik: x.s.url.startsWith('file:') ? 'Program soruyor' : host(x.s.url) + ' soruyor', metin: String(m), alanlar: [{ ad: '', deger: String(d) }], tamam: 'Tamam' }).then(c => { e.returnValue = c ? c[0] : null; }); });

app.on('certificate-error', (e, _w, u, _h, _c, geri) => { if (sertifikaSerbest.has(host(u))) { e.preventDefault(); geri(true); } else geri(false); });
app.on('select-client-certificate', (e, w, u, liste, geri) => { e.preventDefault(); if (!liste.length) return geri(); const i = dialog.showMessageBoxSync(kimden(w).win, { message: `${host(u) || u} için sertifika seç`, buttons: [...liste.slice(0, 6).map(c => `${c.subjectName} (${c.issuerName})`), 'Vazgeç'], cancelId: Math.min(liste.length, 6), noLink: true }); geri(liste.slice(0, 6)[i]); });
app.on('web-contents-created', (_e, w) => w.on('will-attach-webview', e => e.preventDefault()));

function guncelBak(p) {
  if (!app.isPackaged) return; const { autoUpdater: g } = require('electron-updater'); const de = (d, x = {}) => { guncel = { durum: d, ...x }; yayOrtak(); };
  if (!guncelBak.kurulu) { guncelBak.kurulu = true; g.autoDownload = true; g.on('checking-for-update', () => de('bakiliyor')); g.on('update-available', i => de('iniyor', { s: i.version })); g.on('update-not-available', () => de('son')); g.on('update-downloaded', i => de('hazir', { s: i.version })); g.on('error', h => { try { fs.appendFileSync(V('hata.txt'), `${new Date().toISOString()} guncelleme ${h?.stack || h}\n`); } catch {} de('hata', { ne: String(h?.message || h).split('\n')[0].slice(0, 160) }); }); }
  g.checkForUpdates().catch(() => {});
}
const K = (accelerator, label, f) => ({ label, accelerator, click: () => { const p = onde(); if (p && !p.sorular.size) { if (p.goz) p.gozKapat(); f(p); } } });
function kisayollar() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'OG', submenu: [K('Ctrl+T', 'Yeni sekme', p => komut.yeni(p)), K('Ctrl+N', 'Yeni pencere', () => komut.yeniPencere()), K('Ctrl+Shift+N', 'Gizli pencere', () => komut.gizliPencere()), K('Ctrl+W', 'Sekmeyi kapat', p => komut.kapat(p)), K('Ctrl+F4', 'Kapat', p => komut.kapat(p)), K('Ctrl+Shift+T', 'Kapananı aç', p => komut.geriAc(p)),
    K('Ctrl+L', 'Adres', p => komut.kutu(p, p.aktif?.url.startsWith('og:') ? '' : p.aktif?.url)), K('Ctrl+K', 'Ara', p => komut.kutu(p, '')), K('F6', 'Adres', p => komut.kutu(p, p.aktif?.url)), K('Ctrl+R', 'Yenile', p => komut.yenile(p)), K('F5', 'Yenile', p => komut.yenile(p)), K('Ctrl+Shift+R', 'Tam yenile', p => komut.yenile(p, true)), K('Alt+Left', 'Geri', p => komut.geri(p)), K('Alt+Right', 'İleri', p => komut.ileri(p)),
    K('Ctrl+F', 'Bul', p => komut.bulAc(p)), K('Ctrl+P', 'Yazdır', p => komut.yazdir(p)), K('Ctrl+D', 'Yer imi', p => komut.yildiz(p)), K('Ctrl+H', 'Geçmiş', p => p.git('og://gecmis')), K('Ctrl+J', 'İndirilenler', p => p.git('og://indirilenler')), K('Ctrl+Plus', 'Yakınlaştır', p => komut.yakin(p, .1)), K('Ctrl+=', 'Yakınlaştır', p => komut.yakin(p, .1)), K('Ctrl+-', 'Uzaklaştır', p => komut.yakin(p, -.1)), K('Ctrl+0', 'Sıfırla', p => komut.yakin(p, 0)),
    K('F11', 'Tam ekran', p => komut.tamEkran(p)), K('F12', 'Geliştirici', p => komut.arac(p)), K('Ctrl+Shift+I', 'Geliştirici', p => komut.arac(p)), K('Ctrl+Shift+P', 'Telefona gönder', p => komut.telefon(p)), K('Ctrl+Shift+U', 'Sesli oku', p => komut.sesliOku(p)), K('Ctrl+F10', 'Odak modu', p => komut.odakModu(p)), K('Ctrl+Shift+A', 'Sekme vitrini', p => komut.vitrin(p)), K('Ctrl+B', 'Yan çubuk', () => komut.ayarla(null, 'dar', !ayar.veri.dar)), K('Ctrl+E', 'Yan yana', p => p.yanYana()), K('F9', 'Okuma modu', p => komut.okuma(p)),
    ...[['Ctrl+Tab', 1], ['Ctrl+Shift+Tab', -1], ['Ctrl+PageDown', 1], ['Ctrl+PageUp', -1]].map(([k, y]) => K(k, 'Sekme', p => { const l = p.liste(), i = l.indexOf(p.aktif); if (l.length) p.sec(l[(i + y + l.length) % l.length].id); })), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => K('Ctrl+' + n, 'Sekme ' + n, p => { const l = p.liste(), s = n === 9 ? l.at(-1) : l[n - 1]; if (s) p.sec(s.id); }))] },
    { label: 'Düzen', submenu: [{ role: 'undo' }, { role: 'redo' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'pasteAndMatchStyle' }, { role: 'selectAll' }] }]));
}
const adresler = l => l.slice(1).filter(x => /^(https?|file):/i.test(x) || (/\.(html?|pdf)$/i.test(x) && fs.existsSync(x))).map(x => coz(path.isAbsolute(x) || /^\w+:/.test(x) ? x : path.resolve(x)));
app.on('second-instance', (_e, l) => { const p = [...pencereler].find(x => x.ana) || new Pencere({ ana: true }); const a = adresler(l); a.forEach(u => p.ac(u)); if (p.win.isMinimized()) p.win.restore(); p.win.focus(); });

app.whenReady().then(async () => {
  ses = session.fromPartition('persist:og'); oturumKur(ses, false); kisayollar(); ElectronChromeExtensions.handleCRXProtocol(session.defaultSession);
  uzantilar = new ElectronChromeExtensions({ session: ses,
    createTab: async d => { const p = [...pencereler].find(x => !x.gizli) || new Pencere({ ana: true, bos: true }); const s = p.ac(d.url || 'og://yeni', { arka: d.active === false }); if (!s.view) { s.url = 'about:blank'; p.kur(s); p.yerles(); } return [s.view.webContents, p.win]; },
    selectTab: w => { const x = wcSekme.get(w.id); if (x && x.p.aktif !== x.s) x.p.sec(x.s.id); }, removeTab: w => { const x = wcSekme.get(w.id); if (x) x.p.kapat(x.s.id); },
    createWindow: async d => { const p = new Pencere({ bos: true }); for (const u of [].concat(d.url || [])) p.ac(u); if (!p.sekmeler.length) p.ac('og://yeni'); return p.win; }, removeWindow: async w => { if (!w.isDestroyed()) w.close(); },
    requestPermissions: async (u, i) => !!await onde().sor({ baslik: `${u.name} ek izin istiyor`, metin: [...(i.permissions || []), ...(i.origins || [])].join('\n'), tamam: 'İzin ver', vazgec: 'İzin verme' }) });
  const X = ses.extensions, yaz = u => { const m = u.manifest || {}; if (u.id === dysId || /[\\/]ext[\\/]dys$/.test(u.path)) return; uzantiYol.set(u.id, u.path); const k = Object.values(m.icons || {}).at(-1); let sm = ''; try { if (k) sm = nativeImage.createFromPath(path.join(u.path, k)).resize({ width: 64 }).toDataURL(); } catch {}
    uzantiBilgi.set(u.id, { id: u.id, ad: u.name, surum: u.version, ne: String(m.description || '').startsWith('__MSG') ? '' : m.description, simge: sm, yol: u.path, magaza: u.path.startsWith(V('Extensions')), secenek: m.options_ui?.page || m.options_page }); yayin('uzanti'); };
  X.on('extension-loaded', (_e, u) => yaz(u));
  const D = path.join(KAYNAK, 'ext/dys'); try { dysId = (await X.loadExtension(D)).id; } catch (h) { console.error('dys', h.message); }
  await engelleyiciKurHizli();
  const ilk = new Pencere({ ana: true }); adresler(process.argv.slice(app.isPackaged ? 0 : 1)).forEach(u => ilk.ac(u));
  installChromeWebStore({ session: ses, beforeInstall: async d => ({ action: await onde().sor({ baslik: `${d.localizedName} eklensin mi?`, metin: ['Bu eklenti şunlara erişebilecek:', ...new Set([...(d.manifest.permissions || []), ...(d.manifest.host_permissions || [])].map(String))].slice(0, 14).join('\n') + ((d.manifest.permissions || []).some(x => /^declarativeNetRequest/.test(x)) ? '\n\nBu bir engelleyici eklenti. OG Tarayıcı bu tür eklentilerin engelleme bölümünü desteklemez, yerleşik engelleyicimiz aynı işi zaten yapıyor.' : ''), tamam: 'Ekle' }) ? 'allow' : 'deny' }) })
    .then(async () => { for (const y of acikUzanti.veri) await X.loadExtension(y).catch(() => {}); for (const id of ayar.veri.kapaliUzanti) try { X.removeExtension(id); } catch {} yayin('uzanti'); }).catch(h => console.error('magaza', h.message));
  const zg = () => zararli.guncelle().then(yayOrtak); if (!DENEME) { setTimeout(zg, 1500); setInterval(zg, 2 * 36e5); }
  setTimeout(guncelBak, 8000); setInterval(guncelBak, 4 * 36e5);
  setInterval(() => { if (ayar.veri.uyut) for (const p of pencereler) for (const s of p.sekmeler) p.uyut(s); }, 60000);
  if (ayar.veri.esKlasor) setTimeout(esitle, 3000); setInterval(() => { try { if (ayar.veri.esKlasor && fs.statSync(E.yol(ayar.veri.esKlasor)).mtimeMs !== esSon) esitle(); } catch {} }, 45000);
  if (process.env.OG_TEST && !app.isPackaged) require(process.env.OG_TEST)({ app, komut, sorgu, pencereler, ses, ayar, program, paneller, metinAl, Pencere, wcSekme, indirmeler, parola, csvAl, esitle, sifre, yerimi, E, zararli, ceviri, formlar, V, DIL, RISKLI, installExtension: require('electron-chrome-web-store').installExtension });
});
const engelleyiciKurHizli = () => Promise.race([engelleyiciKur(), new Promise(r => setTimeout(r, 1500))]);
app.on('window-all-closed', () => { for (const k of [durum, ayar, gecmis, yerimi, program, acikUzanti, parola, silinen, simgeKayit, paneller, formlar]) k.hemen(); app.quit(); });
app.on('before-quit', () => { for (const p of pencereler) if (p.ana && !p.bitti) p.sakla(true); for (const k of [ayar, gecmis, yerimi, program, acikUzanti, parola, silinen, formlar]) k.hemen(); });
