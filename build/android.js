/* Android kabuğunun dosyalarını hazırlar. Sahne, simgeler ve çeviri betiği masaüstüyle aynı kaynaktan gelir. */
const fs=require('fs'),p=require('path');process.chdir(p.join(__dirname,'..'));require('./hazirla.js');
const H='android/app/src/main/assets/kabuk/';fs.rmSync(H,{recursive:true,force:true});fs.mkdirSync(H,{recursive:true});
for(const f of fs.readdirSync('android/kabuk'))fs.copyFileSync('android/kabuk/'+f,H+f);for(const f of['sahne.js','tema.js','simgeler.js','latin.woff2','latin-ext.woff2'])fs.copyFileSync('src/ui/'+f,H+f);fs.copyFileSync('src/ui/simge.png',H+'simge.png');
for(const f of fs.readdirSync('assets/cevir'))fs.copyFileSync('assets/cevir/'+f,H+f);
const R=fs.readFileSync('node_modules/@mozilla/readability/Readability.js','utf8').replace(/if \(typeof module[\s\S]*$/,'');fs.writeFileSync(H+'Readability.js',R);fs.copyFileSync('src/okuma.js',H+'okuma.js');
fs.writeFileSync(H+'metin.js',`const y=new Readability(document.cloneNode(true)).parse();const b=document.createElement('div');if(y){const d=new DOMParser().parseFromString(y.content,'text/html');d.querySelectorAll('p,li,h1,h2,h3,h4,blockquote,tr,div').forEach(e=>e.append('\\n'));b.append(d.body.textContent)}const s=String(getSelection()).trim(),m=(s.length>20?s:(y&&b.textContent.length>120?b.textContent:document.body.innerText)||'').replace(/[ \\t]+/g,' ').replace(/\\s*\\n\\s*/g,'\\n').trim();ogKopru.postMessage(JSON.stringify({ne:'oku',metin:m.slice(0,60000),dil:document.documentElement.lang||''}));return 1`);
/* sayfaya girecek betik: masaüstündeki çeviri bölümü + ogKopru köprüsü */
const pr=fs.readFileSync('src/preload-sayfa.js','utf8'),i=pr.indexOf('/* Sayfa içi çeviri:');if(i<0)throw Error('çeviri bölümü yok');
fs.writeFileSync(H+'sayfa.js',`(()=>{if(window.__ogCevir||typeof ogKopru==='undefined')return;let no=0;const bek=new Map();ogKopru.addEventListener('message',e=>{let o;try{o=JSON.parse(e.data)}catch{return}const f=bek.get(o.no);if(f){bek.delete(o.no);f(o.r)}});const AD={'og:dil':'dil','og:cevrildi':'cevrildi'};let isle;const ipcRenderer={send:(ad,d)=>ogKopru.postMessage(JSON.stringify({ne:AD[ad],d})),invoke:(ad,dil,l)=>new Promise(r=>{const k='c'+(++no);bek.set(k,r);ogKopru.postMessage(JSON.stringify({ne:'cevirMetin',no:k,dil,l}))}),on:(ad,f)=>{isle=f}};
${pr.slice(i)}
Object.defineProperty(window,'__ogCevir',{value:k=>{isle(null,k);return 1}})})()`);
const sec=['.adsbygoogle','[id^="google_ads_iframe"]','[id^="div-gpt-ad"]','.trc_rbox_container','[id^="taboola-"]','.OUTBRAIN','.ad-banner','.ad-container:empty','iframe[src*="doubleclick.net"]','[data-ad-slot]','[class^="admatic"]','ins.adsbyyandex','[id^="yandex_rtb"]'];
fs.writeFileSync(H+'gizle.js',`(()=>{if(document.getElementById('og-gizle'))return;const s=document.createElement('style');s.id='og-gizle';s.textContent=${JSON.stringify(sec.join(',')+'{display:none!important}')};document.documentElement.append(s)})()`);
fs.writeFileSync(H+'ortak.txt',[...require('../src/guvenlik').ortak].join('\n'));fs.copyFileSync('assets/reklam.txt',H+'reklam.txt');
console.log('android kabuğu hazır',fs.readdirSync(H).length,'dosya');
