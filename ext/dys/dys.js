/* Komisyon Tablosu -> DYS. Yeni taslagi doldurur ve durur.
   KURAL: Gonder, Kaydet, imzala, sil gibi hicbir dugmeye basilmaz (YASAK). Gonder'e yalniz kullanici basar. */
(()=>{
if(window.top!==window)return;
const YASAK=/(^|[^\p{L}])(gönder|gönderi|gönderildi|kaydet|imzala|e-imza|paraflayıp|onayla|sil|kaldır|temizle|kapat|yenile|çıkış)([^\p{L}]|$)/u;
const N=t=>String(t??'').toLocaleLowerCase('tr').replace(/\s*-\s*/g,'-').replace(/\s*\/\s*/g,'/').replace(/\s+/g,' ').trim();
const bek=ms=>new Promise(r=>setTimeout(r,ms));
/* ---- sayfayi okuma ---- */
let kutu;
const bizim=e=>kutu&&(e===kutu||kutu.contains(e));
const gorunur=e=>{if(!e||bizim(e))return false;const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'};
const ipucu=e=>[e.getAttribute('title'),e.getAttribute('aria-label'),e.getAttribute('data-original-title'),e.getAttribute('data-tip'),e.getAttribute('data-tooltip-content'),e.getAttribute('alt')].filter(Boolean).map(N);
function yazilar(t,kok=document.body,gizli=false){
 t=N(t);const o=[];
 for(const e of kok.querySelectorAll('*')){
  if(/^(SCRIPT|STYLE|OPTION|TITLE)$/.test(e.tagName)||(e.textContent||'').length>t.length*3+60)continue;
  if(N(e.textContent)!==t||(!gizli&&!gorunur(e))||bizim(e))continue;
  if([...e.children].some(c=>N(c.textContent)===t))continue;
  o.push(e);
 }
 return o;
}
const alanMi=e=>/^(INPUT|TEXTAREA)$/.test(e.tagName)&&!/^(hidden|checkbox|radio|file|button|submit|password)$/.test(e.type);
const alanlar=k=>[...k.querySelectorAll('input,textarea')].filter(e=>alanMi(e)&&gorunur(e));
function etiket(e){
 const o=[e.placeholder,e.getAttribute('aria-label')];
 if(e.id)document.querySelectorAll('label').forEach(l=>{if(l.htmlFor===e.id)o.push(l.textContent)});
 let p=e.parentElement;for(let i=0;p&&i<4;i++,p=p.parentElement){if([...p.querySelectorAll('input,textarea')].filter(alanMi).length>1)break;if((p.textContent||'').length<90)o.push(p.textContent)}
 return N(o.filter(Boolean).join(' | '));
}
/* ---- dokunma ---- */
function tikla(e){
 let d=e.closest('button,a,[role=button],[role=menuitem],[role=option],li')||e;if(d!==e&&!/^(BUTTON|A)$/.test(d.tagName)&&d.querySelectorAll('button,input,svg,[role=button]').length>1)d=e; /* butun bir satir ise yalniz dokunulan parcaya bak */
 const ad=[N(d.textContent),...ipucu(d),...ipucu(e)].filter(t=>t&&t.length<60);
 if(ad.some(t=>YASAK.test(t)))throw Error('yasak');
 e.scrollIntoView({block:'center',inline:'nearest'});
 const r=e.getBoundingClientRect(),v={bubbles:true,cancelable:true,composed:true,view:window,clientX:r.x+r.width/2,clientY:r.y+r.height/2,button:0};
 ustune(e);
 e.dispatchEvent(new PointerEvent('pointerdown',{...v,buttons:1,pointerId:1,isPrimary:true}));const odakla=e.dispatchEvent(new MouseEvent('mousedown',{...v,buttons:1,detail:1}));
 const o=odakla&&e.closest('button,input,textarea,a[href],[tabindex]');if(o)o.focus?.({preventScroll:true});
 e.dispatchEvent(new PointerEvent('pointerup',{...v,pointerId:1,isPrimary:true}));e.dispatchEvent(new MouseEvent('mouseup',{...v,detail:1}));e.dispatchEvent(new MouseEvent('click',{...v,detail:1}));
}
function ustune(e){const r=e.getBoundingClientRect(),v={bubbles:true,composed:true,view:window,clientX:r.x+r.width/2,clientY:r.y+r.height/2};
 e.dispatchEvent(new PointerEvent('pointerover',v));e.dispatchEvent(new MouseEvent('mouseover',v));for(let p=e,i=0;p&&i<8;p=p.parentElement,i++)p.dispatchEvent(new MouseEvent('mouseenter',{...v,bubbles:false}));e.dispatchEvent(new MouseEvent('mousemove',v))}
function yazdir(e,t){
 e.focus();const P=e.tagName==='TEXTAREA'?HTMLTextAreaElement:HTMLInputElement;
 e.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:t.slice(-1)||'Backspace'}));
 Object.getOwnPropertyDescriptor(P.prototype,'value').set.call(e,t);
 e.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,data:t,inputType:'insertText'}));e.dispatchEvent(new Event('change',{bubbles:true}));
 e.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true,key:t.slice(-1)||'Backspace'}));
}
let no=0;const sor=(ne,veri)=>new Promise(r=>{const n=++no,z=setTimeout(()=>son({tamam:false,neden:'cevap yok'}),6000),d=e=>{const x=JSON.parse(e.detail);if(x.no===n)son(x.c)},son=c=>{clearTimeout(z);document.removeEventListener('kt-cevap',d);r(c)};document.addEventListener('kt-cevap',d);document.dispatchEvent(new CustomEvent('kt-sor',{detail:JSON.stringify({no:n,ne,veri})}))});
/* ---- DYS ekraninin parcalari ---- */
const BOL=['Standart Dosya Planı','Dağıtım','Akış','Ekler','İlgi'];
function bolum(ad){
 for(const b of yazilar(ad)){
  if(b.closest('label'))continue;
  let e=b;while(e.parentElement&&e.parentElement!==document.body&&!BOL.some(x=>x!==ad&&yazilar(x,e.parentElement,true).length))e=e.parentElement;
  if(e.parentElement&&e.parentElement!==document.body)return {bas:b,kap:e};
 }
 return null;
}
const metni=e=>N(e.textContent);
async function ol(f,ms=6000){const s=Date.now();for(;;){let x;try{x=await f()}catch(h){if(h.message==='dur')throw h}if(x)return x;if(dur)throw Error('dur');if(Date.now()-s>ms)return null;await bek(130)}}
async function bolumAc(ad){
 let b=await ol(()=>bolum(ad));if(!b)return null;
 for(let i=0;i<2&&!alanlar(b.kap).length;i++){tikla(b.bas);await ol(()=>(b=bolum(ad))&&alanlar(b.kap).length,2500);b=bolum(ad)}
 return b&&alanlar(b.kap).length?{...b,alan:alanlar(b.kap)[0]}:null;
}
function dugmeler(b){ /* arama kutusunun yanindaki kucuk dugmeler */
 const y=b.alan.getBoundingClientRect(),o=[];
 for(const e of b.kap.querySelectorAll('button,[role=button],a,i,svg,img,span')){
  if(!gorunur(e))continue;const r=e.getBoundingClientRect(),m=r.y+r.height/2;
  if(m<y.top-4||m>y.bottom+4||r.left<y.right-6||r.width>60)continue;
  if(o.some(x=>x.contains(e)))continue;for(let i=o.length;i--;)if(e.contains(o[i]))o.splice(i,1);o.push(e);
 }
 return o.sort((a,c)=>a.getBoundingClientRect().x-c.getBoundingClientRect().x);
}
const adli=(b,t)=>dugmeler(b).find(e=>[e,...e.querySelectorAll('*')].some(x=>ipucu(x).includes(N(t)))||ipucu(e.parentElement).includes(N(t)));
async function kip(ad,etk,sira){ /* arama kipini sec: Favoriler ya da Dosya Plani */
 const b=await bolumAc(ad);if(!b)return null;const d=adli(b,sira<0?'Favoriler':etk)||dugmeler(b).at(sira);if(!d)return null;
 tikla(d);await ol(()=>{const y=bolum(ad);return y&&alanlar(y.kap)[0]&&etiket(alanlar(y.kap)[0]).includes(N(etk))},2500);
 const y=bolum(ad);return y&&{...y,alan:alanlar(y.kap)[0]};
}
async function favoriden(ad,isim){
 const eski=new Set(yazilar(isim)),yeni=()=>yazilar(isim).find(e=>!eski.has(e));
 const b=await kip(ad,'Favoriler Ara',-1);if(!b)return false;
 let s=await ol(yeni,3500);
 if(!s){tikla(b.alan);s=await ol(yeni,1800)}
 if(!s){yazdir(b.alan,isim);s=await ol(yeni,3500)}
 if(!s)return false;tikla(s);await bek(500);return true;
}
const kod3=x=>(x.tagName==='INPUT'?x.value:x.children.length?'':x.textContent||'').trim();
function satir(isim){ /* akistaki kisi ve solundaki gorev kutusu: ekrandaki yerine gore bulunur */
 const b=bolum('Akış');if(!b)return null;const kd=[...b.kap.querySelectorAll('*')].filter(x=>/^[A-ZÇĞİÖŞÜ]{3}$/.test(kod3(x))&&gorunur(x)).map(x=>({x,r:x.getBoundingClientRect()}));
 for(const e of yazilar(isim,b.kap)){const q=e.getBoundingClientRect(),m=q.y+q.height/2,s=kd.filter(({x,r})=>x!==e&&r.left<q.left&&Math.abs(r.y+r.height/2-m)<14).sort((a,c)=>a.r.left-c.r.left)[0];if(s)return {e,z:s.x,t:N(kod3(s.x))}}
 return null;
}
const varMi=isim=>{const b=bolum('Akış');return !!b&&(satir(isim)||(/[1-9]\d* adet akış/.test(metni(b.kap))&&yazilar(isim,b.kap).length))};
const tus=(e,key,keyCode)=>{for(const t of ['keydown','keyup'])e.dispatchEvent(new KeyboardEvent(t,{bubbles:true,cancelable:true,composed:true,key,code:key,keyCode,which:keyCode}))};
const konuAlani=()=>{const t=alanlar(document.body).filter(e=>!e.readOnly);return t.find(e=>/(^|\| )konu( \*)?( \||$)/.test(etiket(e)))||t.find(e=>e.tagName==='TEXTAREA'&&/konu/.test(etiket(e)))};
const taslak=()=>yazilar('Belge Sayısı').length&&konuAlani();
const KART='Resmi Yazışma - Olur/Onay',SABLON=[KART,'Resmi Yazışma'];
const sadeAd=t=>{let e;do{e=t;t=t.replace(/^\s*(dt|dr|prof|doç|uzm|op|öğr|gör|üyesi)\.?\s+(?=\S+\s)/i,'')}while(e!==t);return t.trim()};
/* ---- adimlar: tamam() dogruysa adim bitmistir; yap() dener; olmazsa el() yazisi kullaniciya gosterilir ---- */
const ADIM=[
 {ad:'Yeni taslak',tamam:()=>yazilar(KART).length||(basla.acik&&taslak()),el:'Sol alttaki Yeni Taslak Oluştur düğmesine bas.',async yap(){
  const b=[...document.querySelectorAll('button,a,[role=button],[title],[aria-label],img,svg,i,span,div')].find(e=>gorunur(e)&&ipucu(e).includes(N('Yeni Taslak Oluştur')))||yazilar('Yeni Taslak Oluştur')[0]||yazilar('Yeni Taslak Oluştur',document.body,true)[0];
  if(b){tikla(b);if(await ol(this.tamam,3500))return}
  if(location.hash==='#/NewDraft'){const a=yazilar('Anasayfa')[0];if(a)tikla(a);await bek(500);if(location.hash==='#/NewDraft'){location.hash='#/';await bek(700)}}
  location.hash='#/NewDraft';
 }},
 {ad:'Birim',tamam:()=>basla.acik||yazilar(Y.birim).some(e=>e.closest('h1,h2,h3,h4,h5,h6')||parseFloat(getComputedStyle(e).fontSize)>=17),el:()=>`Birim Seçimi altından ${Y.birim} seç.`,async yap(){
  const b=yazilar('Birim Seçimi')[0];if(!b)return;let k=b;while(k&&!yazilar(Y.birim,k).length)k=k.parentElement;const s=k&&yazilar(Y.birim,k)[0];if(s)tikla(s)}},
 {ad:'Şablon',tamam:()=>{const t=taslak();if(t)basla.acik=true;return t},ms:15000,el:()=>`${Y.kart} kartında Aç düğmesine bas.`,async yap(){
  /* ayni ad baska yerde de yazabilir: kendi kartinda Ac dugmesi olani sec */
  const l=yazilar(Y.kart);let a,k0;for(const k of l){ustune(k);await bek(350);let p=k;for(let i=0;p&&i<6&&!a;i++,p=p.parentElement){if(SABLON.filter(x=>yazilar(x,p,true).length).length>1||/dosyadan taslak/.test(metni(p)))break;ustune(p);a=yazilar('Aç',p,true)[0]}if(a){k0=k;break}}
  if(!a&&l.length>1)return;await bek(100);if(a||l[0])tikla(a||l[0])}},
 {ad:'Konu',tamam:()=>N(konuAlani()?.value)===N(Y.konu),el:()=>`Konu alanına yaz: ${Y.konu}`,async yap(){const a=konuAlani();if(!a)return;yazdir(a,Y.konu);await bek(150);a.dispatchEvent(new FocusEvent('focusout',{bubbles:true}));a.blur()}},
 {ad:'Dosya planı',tamam:()=>{const b=bolum('Standart Dosya Planı');return b&&/(^|[^\d])[1-9]\d* adet sdp/.test(metni(b.kap))&&yazilar(`${Y.kod}-${Y.kodAd}`,b.kap).length},el:()=>`Standart Dosya Planı bölümünden ${Y.kod} - ${Y.kodAd} ekle.`,async yap(){
  const b=await kip('Standart Dosya Planı','Dosya Planı Ara',0);if(!b)return;yazdir(b.alan,Y.kod);
  const s=await ol(()=>yazilar(`${Y.kod}-${Y.kodAd}`)[0],7000);if(s)tikla(s)}},
 {ad:'Dağıtım',tamam:()=>{const b=bolum('Dağıtım');return b&&yazilar('GRĞ',b.kap).length&&yazilar(Y.dagitim,b.kap).length},el:()=>`Dağıtım bölümünden ${Y.dagitim} ekle.`,yap:()=>favoriden('Dağıtım',Y.dagitim)},
 {ad:()=>Y.k2?'Müdür imzası':'Başhekim imzası',tamam:()=>imzaMi(Y.k1),el:()=>`Akış bölümüne ${Y.k1} ekle, soldaki PRF kutusuna basıp İmza seç.`,yap:()=>imzaci(Y.k1)},
 {ad:'Başhekim oluru',yok:()=>!Y.k2,tamam:()=>imzaMi(Y.k2),el:()=>`Akış bölümüne ${Y.k2} ekle, soldaki PRF kutusuna basıp İmza seç.`,yap:()=>imzaci(Y.k2)},
 {ad:'Metin ve isimler',tamam:async()=>(await sor('kontrol',{ara:Y.ara})).tamam,ms:9000,metin:true,el:'“Metni kopyala”ya bas, belgede “Belge metnini yazınız...” yazısını seçip Ctrl+V yap.',async yap(){await sor('yaz',{sfdt:Y.sfdt,ilk:Y.ilk||Y.metin.split(/[“"]/)[0].trim()})}}
];
const imzaMi=isim=>/^[iı]mz$/.test(satir(isim)?.t||'');
async function imzaci(isim){
 if(!varMi(isim)&&!await favoriden('Akış',isim))return;
 let s=await ol(()=>satir(isim),4000);if(!s||imzaMi(isim))return;
 if(s.z.tagName==='SELECT')return;
 const eski=new Set(yazilar('İmza')),sec=()=>yazilar('İmza').find(e=>!eski.has(e))||[...document.querySelectorAll('[role=option],[role=menuitem]')].find(e=>gorunur(e)&&N(e.textContent)==='imza');
 /* gorev kutusunu acmanin yollari: ustundeki parca, kendisi, disindaki kutu, asagi ok tusu */
 const r=s.z.getBoundingClientRect(),ust=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2),yol=[...new Set([s.z,ust&&!bizim(ust)?ust:null,s.z.closest('[role=combobox],[aria-haspopup]'),s.z.parentElement,s.z.parentElement?.parentElement].filter(Boolean))].filter(e=>e.getBoundingClientRect().width<130);
 for(const y of [...yol,'tus']){
  if(y==='tus'){s=satir(isim);if(!s)return;const o=s.z.closest('input,[tabindex],button')||s.z;o.focus?.({preventScroll:true});tus(o,'ArrowDown',40)}else if(y.isConnected)tikla(y);
  const i=await ol(sec,1100);if(!i)continue;
  tikla(i);if(await ol(()=>imzaMi(isim),1500))return;
  /* fareyle secilmediyse klavyeyle sec: yalniz isaretli secenek gercekten Imza ise */
  s=satir(isim);if(!s)return;const o=document.activeElement;if(!sec()){(s.z.closest('input,[tabindex]')||s.z).focus?.();tus(document.activeElement,'ArrowDown',40);await bek(300)}
  for(let k=0;k<5;k++){const a=document.getElementById(document.activeElement?.getAttribute('aria-activedescendant')||'-');if(a&&N(a.textContent)==='imza'){tus(document.activeElement,'Enter',13);break}tus(document.activeElement,'ArrowUp',38);await bek(120)}
  if(await ol(()=>imzaMi(isim),1200))return;
 }
}
/* ---- calistirma ---- */
let A=ADIM,sonY=-1;const adi=x=>typeof x.ad==='function'?x.ad():x.ad;
let L=null,Y=null,dur=false,calis=false,durumlar=[],uyari='',atla=new Set,biten=new Set,secili=0,basla={},acik=true;
async function doldur(i){
 if(calis||!L)return;clearTimeout(kapanis);hazir=false;calis=true;dur=false;atla=new Set;secili=i;const y=L.yazi[i];
 const im=y.imza||[L.k1,L.k2];Y={...y,birim:L.birim,kod:L.kod,kodAd:L.kodAd,dagitim:y.dagitim||L.dagitim,kart:y.kart||KART,k1:sadeAd(im[0]),k2:im[1]?sadeAd(im[1]):''};durumlar=(A=ADIM.filter(x=>!x.yok?.())).map(()=>'');uyari='';
 /* yarim kalmis ve ayni konuya ait acik taslak varsa oradan devam eder; baska taslaga dokunmaz */
 const a=taslak()&&konuAlani();basla={acik:sonY===i&&!!a&&N(a.value)===N(Y.konu)};sonY=i;
 try{
  for(let n=0;n<A.length;n++){
   const s=A[n];if(dur)throw Error('dur');durumlar[n]='su';uyari='';ciz();
   if(!await s.tamam()){
    for(let d=0;d<2;d++){try{await s.yap.call(s)}catch(h){if(h.message==='dur')throw h}if(await ol(()=>s.tamam(),d?s.ms||3500:s.ms||4500))break}
    if(!await s.tamam()){uyari=typeof s.el==='function'?s.el():s.el;durumlar[n]='el';ciz();while(!await ol(()=>atla.has(n)||s.tamam(),4000));if(n===2)basla.acik=true;}
   }
   durumlar[n]='ok';ciz();await bek(200);
  }
  /* son kontrol: yazarken bozulan bir adim kaldi mi */
  uyari='';for(let n=3;n<A.length;n++)if(!atla.has(n)&&!await A[n].tamam()){durumlar[n]='el';uyari=`${adi(A[n])} yerinde görünmüyor, göndermeden önce bak.`}
  if(!uyari){biten.add(i);hazir=true;isaretle(y);chrome.storage.local.set({kt:{...L,biten:[...biten]}});try{sessionStorage.setItem('kt-acik','doldu')}catch{}}
 }catch(h){if(h.message!=='dur')uyari='Beklenmeyen bir durum oldu, yazıyı elle kontrol et.'}
 calis=false;ciz();
 if(hazir&&biten.size===L?.yazi.length)kapanis=setTimeout(kapat,15000);
}
/* ---- acilma ve kapanma: pencere yalniz programdan aktarilinca, yalniz o sekmede gorunur ---- */
let hazir=false,kapanis=0;
const iz=y=>{let h=5381;for(const c of y.ad+y.konu+y.metin)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)}; /* isim saklamadan hangi yazinin dolduruldugunu hatirlar */
async function isaretle(y){const {ktb={}}=await chrome.storage.local.get('ktb');ktb[iz(y)]=Date.now();chrome.storage.local.set({ktb:Object.fromEntries(Object.entries(ktb).sort((a,b)=>b[1]-a[1]).slice(0,60))})}
function kapat(){clearTimeout(kapanis);dur=true;L=null;durumlar=[];uyari='';hazir=false;try{sessionStorage.removeItem('kt-acik')}catch{}chrome.storage.local.remove('kt');ciz()}
let giris=false;
function giriseBak(){if(!L)return;const g=(document.body?.textContent||'').includes('Ortak Giriş Noktası');let d='';try{d=sessionStorage.getItem('kt-acik')}catch{}
 if(g&&d==='doldu'&&!calis)return kapat(); /* is yapildi ve oturum kapandi */
 if(g!==giris){giris=g;ciz()}}
setInterval(giriseBak,1500);
document.addEventListener('click',e=>{ /* Gonder'e kullanici kendisi basinca */
 if(!e.isTrusted||!hazir||calis||!L)return;let g=false;for(let p=e.target,i=0;p&&p.nodeType===1&&i<5;p=p.parentElement,i++)if(N(p.textContent)==='gönder'){g=true;break}
 if(!g)return;hazir=false;if(biten.size===L.yazi.length)return kapat();durumlar=[];uyari='';acik=false;ciz();
},true);
/* ---- pencere ---- */
const el=(t,o={},...c)=>{const e=document.createElement(t);for(const k in o)k==='on'?e.addEventListener('click',o.on):k in e&&k!=='list'?e[k]=o[k]:e.setAttribute(k,o[k]);e.append(...c.filter(x=>x!=null&&x!==false));return e};
const CSS=`:host{all:initial}*{box-sizing:border-box;margin:0;font-family:"Segoe UI",system-ui,sans-serif}.p{position:fixed;z-index:2147483647;left:8px;bottom:64px;width:290px;max-height:calc(100vh - 90px);overflow:auto;background:#fff;color:#0b1a4a;border-radius:18px;box-shadow:0 18px 60px #0a1f5c4d,0 0 0 1px #0a1f5c1f;font-size:15px;line-height:1.4}.b{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#1746d1;color:#fff;padding:12px 10px 12px 18px;position:sticky;top:0}.b h2{font-size:17px;font-weight:700}button{font:inherit;font-weight:600;border:0;border-radius:12px;min-height:44px;padding:0 16px;cursor:pointer;background:#e6edff;color:#0b1a4a}button:hover{background:#d2defd}button:focus-visible{outline:3px solid #ff8a68;outline-offset:2px}.b h2{flex:1}.b{gap:6px}.b .x{min-width:44px;padding:0}.b button{padding:0 12px;background:#ffffff26;color:#fff}.an{background:#1746d1;color:#fff}.an:hover{background:#0f35a8}.i{padding:14px 18px 18px;display:grid;gap:12px}ul{list-style:none;padding:0;display:grid;gap:2px}.y{width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;background:none;padding:6px 12px;font-weight:500}.y:hover{background:#f1f5ff}.y[aria-current=true]{background:#e6edff;font-weight:700}.y span{font-size:14px;color:#1746d1;font-weight:600;white-space:nowrap}.a li{display:grid;grid-template-columns:22px 1fr;gap:8px;padding:3px 0;color:#53618a}.a .ok,.a .su,.a .el{color:#0b1a4a}.a .su,.a .el{font-weight:700}.a b{color:#1746d1}.a .el b{color:#b0430f}.u{background:#fff3cf;color:#5f4300;border-radius:12px;padding:10px 14px}.t{background:#e6edff;border-radius:12px;padding:12px 14px}.t strong{display:block;font-size:17px}.d{display:flex;flex-wrap:wrap;gap:8px}.k{color:#53618a;font-size:14px}.sf{background:none;color:#53618a;padding:0 6px;font-weight:500}`;
let kok;
function ciz(){
 if(!kutu){kutu=el('div',{id:'kt-dys'});kutu.style.cssText='position:fixed;left:0;top:0;width:0;height:0;z-index:2147483647';kok=kutu.attachShadow({mode:'open'});document.documentElement.append(kutu)}
 if(!L||giris){kutu.style.display='none';return}kutu.style.display='';
 const y=L.yazi[secili],bitti=!calis&&durumlar.length&&durumlar.every(d=>d==='ok'),son=L.yazi.findIndex((_,i)=>!biten.has(i)),kalan=kok.querySelector('.p')?.scrollTop||0,odak=kok.activeElement?.dataset?.o;
 const g=el('div',{className:'i'});
 if(!acik){}
 else if(calis||durumlar.length){
  g.append(...[el('strong',{textContent:y.ad}),bitti&&!uyari?null:el('ul',{className:'a'},...A.map((s,i)=>el('li',{className:durumlar[i]||''},el('b',{textContent:{ok:'✓',su:'…',el:'!'}[durumlar[i]]||''}),adi(s))))].filter(Boolean));
  if(uyari)g.append(el('p',{className:'u',role:'status',textContent:(calis?'Bu adımı sen yap, gerisine devam ederim. ':'')+uyari}));
  if(calis&&durumlar.includes('el')){const n=durumlar.indexOf('el');g.append(el('div',{className:'d'},A[n].metin?el('button',{className:'an','data-o':'kp',textContent:'Metni kopyala',on:async e=>{const b=e.currentTarget;try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([y.html],{type:'text/html'}),'text/plain':new Blob([y.metin],{type:'text/plain'})})]);b.textContent='Kopyalandı'}catch{b.textContent='Kopyalanamadı'}}}):null,el('button',{'data-o':'yp',textContent:'Yaptım, devam et',on(){atla.add(n)}}),el('button',{'data-o':'rp',className:'sf',textContent:'Ekran raporu indir',on:rapor})))}
  if(bitti&&!uyari)g.append(el('div',{className:'t',role:'status'},el('strong',{textContent:'Yazı hazır'}),(y.not?y.not+' ':'')+'Belgeyi oku, doğruysa DYS\'nin Gönder düğmesine sen bas.'+(son<0?' Bütün yazılar bitti, bu pencere birazdan kapanır.':'')));
  g.append(el('div',{className:'d'},calis?el('button',{'data-o':'dr',textContent:'Durdur',on(){dur=true}}):el('button',{className:bitti&&!uyari?'':'an','data-o':'ls',textContent:bitti&&!uyari?'Yazı listesi':'Listeye dön',on(){durumlar=[];uyari='';ciz()}}),bitti&&!uyari&&son>=0?el('button',{className:'an','data-o':'sr',textContent:'Gönderdim, sıradaki',on:()=>doldur(son)}):null));
 }else{
  g.append(el('p',{textContent:`${L.yil} yılının ${L.yazi.length} yazısı. Bas, taslağı doldurayım; Gönder sana kalır.`}),el('ul',{},...L.yazi.map((z,i)=>el('li',{},el('button',{className:'y','data-o':'y'+i,on:()=>doldur(i)},z.ad,el('span',{textContent:biten.has(i)?'Dolduruldu':'Doldur'}))))));
 }
 if(acik&&!calis)g.append(el('div',{className:'d'},el('button',{className:'sf','data-o':'rp',textContent:'Ekran raporu indir',title:'Bir adım takılırsa: ekranın yapısını, içindeki kişisel yazılar gizlenmiş olarak dosyaya yazar',on:rapor})));
 const p=el('section',{className:'p','aria-label':'DYS aktarımı'},el('div',{className:'b'},el('h2',{textContent:"DYS'ye aktar"}),el('button',{'data-o':'kc',textContent:acik?'Küçült':'Aç',on(){acik=!acik;ciz()}}),el('button',{'data-o':'x',className:'x','aria-label':'Pencereyi kapat',title:'Kapat',textContent:'✕',on:kapat})),acik?g:'');
 kok.replaceChildren(el('style',{textContent:CSS}),p);p.scrollTop=kalan;if(odak)kok.querySelector(`[data-o="${odak}"]`)?.focus();
}
/* Ekran raporu: etiketler, siniflar ve bilinen basliklar. Diger butun yazilar noktayla gizlenir. */
async function rapor(){
 const TANI=new Set([...BOL,KART,'Aç','Konu','Gönder','Kaydet','Belge Sayısı','Birim Seçimi','Taslak Seçimi','Yeni Taslak Oluştur','Favoriler','Paraf','İmza','PRF','IMZ','SEÇ','GRĞ','Üstveri','Normal','Tablo','Bul','Hazır Metin','Gizlilik Türü','Aciliyet Türü','Yetkili Birim Adı','Lütfen konu giriniz.','Favori Grubu Ara'].map(N)),g=t=>{t=N(t);return !t?'':TANI.has(t)||/\((favori|dosya planı|iç birim|tüm kullanıcı).*ara\)|\d adet (sdp|dağıtım|akış)/.test(t)?t.slice(0,60):`[${t.length} harf]`};
 const s=[`DYS'ye aktar 1.4 ekran raporu`,`adres: ${location.host}${location.hash.split('?')[0].replace(/\d{4,}/g,'#')}`,`adımlar: ${A.map((a,i)=>(Y?adi(a):'')+'='+(durumlar[i]||'-')).join(', ')}`,'editör: '+JSON.stringify(await sor('surum')),''];
 const gez=(e,d)=>{if(d>40||s.length>12000||bizim(e)||/^(SCRIPT|STYLE|LINK|META|path|NOSCRIPT)$/i.test(e.tagName))return;const y=[...e.childNodes].filter(c=>c.nodeType===3).map(c=>c.data).join(' ');
  s.push(' '.repeat(d)+e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,5).join('.'):'')+['role','type','title','aria-label','placeholder'].map(k=>e.getAttribute(k)?` ${k}="${g(e.getAttribute(k))}"`:'').join('')+(e.tagName==='INPUT'&&e.value?` değer="${g(e.value)}"`:'')+(e.getAttribute('aria-haspopup')?' açılır':'')+(gorunur(e)?'':' (gizli)')+(g(y)?' : '+g(y):''));for(const c of e.children)gez(c,d+1)};
 gez(document.body,0);const a=el('a',{href:URL.createObjectURL(new Blob([s.join('\n')],{type:'text/plain'})),download:'DYS ekran raporu.txt'});kok.append(a);a.click();
}
/* ---- programdan yazilari alma: yalniz bu sekmeyi acan pencereden ---- */
const kisa=(t,n)=>typeof t==='string'&&t.length>0&&t.length<=n;
const gecer=v=>v&&v.tur==='komisyon-dys'&&(v.surum===1||v.surum===2)&&['birim','kod','kodAd','dagitim','k1','k2'].every(k=>kisa(v[k],120))&&Number.isInteger(v.yil)&&Array.isArray(v.yazi)&&v.yazi.length>0&&v.yazi.length<=20&&v.yazi.every(y=>kisa(y.ad,120)&&kisa(y.konu,300)&&kisa(y.metin,4000)&&kisa(y.html,12000)&&kisa(y.sfdt,40000)&&Array.isArray(y.ara)&&y.ara.length<=20&&y.ara.every(t=>kisa(t,120))&&(y.kart===undefined||SABLON.includes(y.kart))&&(y.dagitim===undefined||kisa(y.dagitim,200))&&(y.ilk===undefined||kisa(y.ilk,120))&&(y.not===undefined||kisa(y.not,200))&&(y.imza===undefined||Array.isArray(y.imza)&&y.imza.length>0&&y.imza.length<3&&y.imza.every(t=>kisa(t,120))));
addEventListener('message',e=>{
 if(!window.opener||e.source!==window.opener||!gecer(e.data))return;
 e.source.postMessage({tur:'komisyon-dys-alindi',an:e.data.an},'*');
 if(calis||L?.an===e.data.an)return;clearTimeout(kapanis);L=e.data;biten=new Set;durumlar=[];uyari='';hazir=false;acik=true;try{sessionStorage.setItem('kt-acik','1')}catch{}
 const v=L;chrome.storage.local.get('ktb').then(({ktb={}})=>{if(L!==v||calis)return;v.yazi.forEach((y,i)=>ktb[iz(y)]&&biten.add(i));chrome.storage.local.set({kt:{...v,biten:[...biten]}});giriseBak();ciz()});
});
chrome.storage.local.get('kt').then(({kt})=>{if(!kt||L)return;let a=null;try{a=sessionStorage.getItem('kt-acik')}catch{}if(Date.now()-kt.an>432e5||!gecer(kt))return chrome.storage.local.remove('kt');L=kt;if(!a)return void(L=null);biten=new Set(kt.biten||[]);setTimeout(()=>{giriseBak();ciz()},700)});
})();
