const {execSync}=require('child_process');const bek=ms=>new Promise(r=>setTimeout(r,ms));
process.on('uncaughtException',e=>console.log('YAKALANMAYAN',e.stack));process.on('unhandledRejection',e=>console.log('RED',e));
module.exports=async({app,komut,sorgu,pencereler,ses,ayar,program,Pencere,wcSekme,indirmeler})=>{
 const cek=n=>execSync(`import -window root /tmp/og/${n}.png`),T=(a,s)=>console.log(s?'GEÇTİ':'KALDI',a);
 const S={'dys.saglik.gov.tr':'<!doctype html><meta charset=utf-8><title>DYS</title><body style="font:16px sans-serif;margin:0"><div style="background:#2a5;color:#fff;padding:16px">DYS (deneme sayfası)</div><button title="Yeni Taslak Oluştur" onclick="this.dataset.b=1;document.title=\'tiklandi\'" style="margin:20px">+</button><button onclick="document.title=\'GONDERILDI\'">Gönder</button>',
 'haber.test':'<!doctype html><meta charset=utf-8><title>Boğaz hattında yeni vapur</title><article><h1>Boğaz hattında yeni vapur</h1>'+'<p>Üsküdar iskelesinden kalkan vapur, sabah saatlerinde yoğun ilgi gördü. Yolcular yolculuğun hem hızlı hem rahat olduğunu söyledi. Sefer saatleri gün boyunca yarım saatte bir olacak.</p>'.repeat(8)+'</article><a id=l href="https://haber.test/2" target=_blank>iki</a><script>fetch("https://securepubads.g.doubleclick.net/tag/js/gpt.js",{mode:"no-cors"}).then(()=>document.body.dataset.r="gecti",()=>document.body.dataset.r="engel")</script>'};
 ses.protocol.handle('https',r=>{const u=new URL(r.url);if(u.pathname==='/dosya.csv')return new Response('a;b',{headers:{'content-disposition':'attachment; filename="rapor.csv"','content-type':'text/csv'}});const b=S[u.hostname];return b?new Response(b,{headers:{'content-type':'text/html'}}):new Response('x',{status:200})});
 await bek(3000);const p=[...pencereler][0];if(process.env.OG_IKINCI){T('oturum geri geldi: '+p.sekmeler.length+' sekme',p.sekmeler.length>4);T('uyuyan sekmeler yüklenmedi',p.sekmeler.filter(s=>s.view).length<=1);const s=p.sekmeler.find(x=>/program\.html/.test(x.url));p.sec(s.id);await bek(1200);T('uyuyan sekme uyanıyor',await p.wc.executeJavaScript('document.title')==='Komisyon Tablosu deneme');T('geçmiş kalıcı',(await sorgu.gecmis(p,'vapur')).length>0);app.quit();return}const js=(c,g=true)=>p.wc.executeJavaScript(c,g),ui=c=>p.win.webContents.executeJavaScript(c,true),ust=c=>p.ust.webContents.executeJavaScript(c,true);
 p.win.webContents.on('console-message',e=>console.log('UI',e.message,e.lineNumber));p.ust.webContents.on('console-message',e=>console.log('UST',e.message));
 try{
 p.win.setSize(1360,860);p.win.setPosition(0,0);
 for(const s of [7.2,13,18.6,22.5]){await ui(`OG_SAAT=${s};tema();sahne(true)`);await bek(5000);cek("yeni-"+s)}
 for(const t of ['kutup','dolunay','sis']){komut.ayarla(p,'tema',t);await bek(2500);cek('tema-'+t)}komut.ayarla(p,'tema','bogaz');await ui('OG_SAAT=18.1;tema();sahne(true)');
 program.veri.push({id:'kt',ad:'Komisyon Tablosu',url:'file:///tmp/og/program.html'});p.gonder('ortak',await sorgu.baslangic(p));
 komut.programAc(p,'kt');await bek(1200);T('program açıldı',p.aktif.url.includes('program.html'));
 await js('document.getElementById("a").click()');await bek(3500);T('DYS sekmesi öne geldi',/dys\.saglik/.test(p.aktif.url));
 T('DYS gömülü panel yazıları aldı',await js('document.getElementById("kt-dys")?.shadowRoot.querySelectorAll(".y").length')===2);cek('dys');
 const prog=p.sekmeler.find(s=>s.url.includes('program.html'));T('programa alındı bilgisi döndü',await prog.view.webContents.executeJavaScript('p.textContent')==='ALINDI');
 await js('document.getElementById("kt-dys").shadowRoot.querySelector("[data-o=y0]").click()');await bek(1500);T('doldurma başladı (Yeni Taslak basıldı)',await js('document.title')==='tiklandi');cek('dys2');
 T('Gönder basılmadı',await js('document.title')!=='GONDERILDI');T('editör köprüsü yanıtlıyor',await js(`new Promise(r=>{document.addEventListener('kt-cevap',e=>r(!!JSON.parse(e.detail).c));document.dispatchEvent(new CustomEvent('kt-sor',{detail:JSON.stringify({no:99,ne:'durum'})}));setTimeout(()=>r(0),1500)})`));
 p.sec(prog.id);await bek(300);await js('document.getElementById("a").click()');await bek(1500);T('ikinci aktarımda DYS yine öne geldi',/dys\.saglik/.test(p.aktif.url));
 const pr=js('prompt("Adın?","Onur")');await bek(700);cek('soru');await ust('document.querySelector("form").requestSubmit()');T('prompt() çalışıyor',await pr==='Onur');
 p.ac('https://haber.test/');await bek(1800);T('reklam engellendi',await js('document.body.dataset.r')==='engel'&&p.aktif.engel>0);
 const once=p.sekmeler.length;p.aktif.dokunma=Date.now();await js('l.click()');await bek(900);T('target=_blank yeni sekme',p.sekmeler.length===once+1);komut.kapat(p);await bek(600);T('kapatınca açana döndü',p.aktif.url==='https://haber.test/'&&p.sekmeler.length===once);
 await komut.okuma(p);await bek(500);T('okuma modu',p.aktif.okuma===true);cek('okuma');await komut.okuma(p);
 komut.yildiz(p);komut.kutu(p,'');await bek(400);await ust('girdi.value="vapur";getir()');await bek(500);await bek(900);cek('kutu');T('öneri geldi',await ust('son.length')>=2);await ust('kapat()');
 await komut.vitrin(p);await bek(3500);cek('vitrin');T('vitrin önizlemeli',await ust('document.querySelectorAll(".vk img.on2").length')>=2);await ust('kapat()');komut.menu(p);await bek(400);await bek(900);cek('menu');await ust('kapat()');
 p.yanYana(p.sekmeler.find(s=>/dys/.test(s.url)).id);await bek(900);cek('ikili');T('yan yana',p.ikiliGoster());p.yanYana();
 komut.bulAc(p);await bek(300);await ui('document.querySelector("#bulkutu input").value="vapur";document.querySelector("#bulkutu input").dispatchEvent(new Event("input"))');await bek(700);T('sayfada bul',/\d+ \/ \d+/.test(await ui('document.getElementById("buln").textContent')));cek('bul');await ui('bulKapat()');
 p.wc.downloadURL('https://haber.test/dosya.csv');await bek(1200);T('indirme',indirmeler[0]?.durum==='bitti');
 for(const s of ['ayarlar','uzantilar','gecmis','indirilenler','yerimleri']){p.git('og://'+s);await bek(2600);cek('ic-'+s)}
 ses.protocol.unhandle('https');p.ac('https://olmayan-adres.invalid/');await bek(2500);cek('hata');T('hata sayfası',!!p.aktif.hata);
 require('fs').mkdirSync('/tmp/og/uz',{recursive:true});require('fs').writeFileSync('/tmp/og/uz/manifest.json',JSON.stringify({manifest_version:3,name:'Deneme eklentisi',version:'1',action:{default_popup:'p.html',default_title:'Deneme'},permissions:['tabs'],background:{service_worker:'b.js'}}));require('fs').writeFileSync('/tmp/og/uz/p.html','<body style="width:200px;height:80px">Merhaba<script src=p.js></script>');require('fs').writeFileSync('/tmp/og/uz/p.js','chrome.tabs.query({active:true},t=>document.title="t"+t.length)');require('fs').writeFileSync('/tmp/og/uz/b.js','');
 const u=await ses.extensions.loadExtension('/tmp/og/uz');await bek(1200);T('eklenti düğmesi göründü',await ui('document.querySelector("browser-action-list").shadowRoot.querySelectorAll("button").length')===1);
 await ui('document.querySelector("browser-action-list").shadowRoot.querySelector("button").click()');await bek(1500);const pop=require('electron').webContents.getAllWebContents().find(w=>w.getURL().includes('p.html'));T('eklenti penceresi açıldı ve sekmeyi gördü',pop?.getTitle()==='t1');cek('eklenti');
 komut.gizliPencere();await bek(2000);await bek(2500);cek('gizli');T('gizli pencere',pencereler.size===2);const g=[...pencereler][1];g.ac('https://gizli-iz.invalid/');await bek(500);await bek(800);T('gizli geçmişe yazmıyor',!(await sorgu.gecmis(p,'gizli-iz')).length&&g.sekmeler.some(s=>/gizli-iz/.test(s.url)));g.win.close();
 komut.ayarla(p,'dar',true);p.git('og://yeni');await bek(800);await bek(4000);cek('dar');komut.ayarla(p,'dar',false);
 console.log('UA',ses.getUserAgent());
 }catch(e){console.log('HATA',e)}
 await bek(500);p.win.close();
};
