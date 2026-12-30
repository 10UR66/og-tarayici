/* DYS'nin yazi editorune metni koyan kisim. Sayfanin kendi editor nesnesiyle konusur, baska hicbir seye dokunmaz. */
(()=>{
const gorunur=e=>{const r=e.getBoundingClientRect();return r.width>50&&r.height>50&&getComputedStyle(e).visibility!=='hidden'};
function editor(){
 for(const e of document.querySelectorAll('.e-documenteditor,.e-documenteditorcontainer,[id*="ocument"]')){
  for(const i of e.ej2_instances||[]){const d=i.documentEditor||i;if(d&&d.editor&&d.selection&&typeof d.editor.paste==='function'&&gorunur(e))return d}
 }
 return null;
}
const ara=(d,t)=>{try{d.search.findAll(t,'None');const n=d.search.searchResults.length;d.search.searchResults.clear();return n}catch{return -1}};
const IPUCU=['Belge metnini yazınız...','Belge metnini yazınız…','Belge metnini yazınız'];
/* DYS sablonunda satir basinda hazir bosluk (sekme) varsa sil: girinti bir kez olsun */
function girinti(d,ilk){
 if(!ilk||ara(d,ilk)!==1)return;d.search.find(ilk,'None');const s=d.selection,b=s.startOffset,p=b.split(';'),n=+p.pop();
 if(n>0){s.select([...p,0].join(';'),b);if(!s.text||s.text.trim())return;d.editor.delete()}
 s.select([...p,0].join(';'),[...p,0].join(';'));const f=s.paragraphFormat;if(f.leftIndent)f.leftIndent=0;if(f.firstLineIndent!==36)f.firstLineIndent=36;
}
const is={
 durum(){const d=editor();return {editor:!!d,bos:!!d&&IPUCU.some(t=>ara(d,t)>0)}},
 yaz({sfdt,ilk}){
  const d=editor();if(!d)return {tamam:false,neden:'editor'};
  const t=IPUCU.find(t=>ara(d,t)===1);if(!t)return {tamam:false,neden:'ipucu'};
  d.search.find(t,'None');
  if((d.selection.text||'').trim()!==t)return {tamam:false,neden:'secim'};
  d.editor.paste(sfdt);try{girinti(d,ilk)}catch{}d.selection.moveToDocumentStart();
  return {tamam:true};
 },
 kontrol({ara:l}){const d=editor();if(!d)return {tamam:false,neden:'editor'};const e=l.filter(t=>ara(d,t)<1),b=IPUCU.some(t=>ara(d,t)>0);d.selection.moveToDocumentStart();return {tamam:!e.length&&!b,eksik:e}},
 surum(){const d=editor();return {editor:!!d,siniflar:[...document.querySelectorAll('.e-documenteditor,.e-documenteditorcontainer,[contenteditable=true],canvas,iframe')].slice(0,20).map(e=>e.tagName+'.'+String(e.className).slice(0,120)+' ej2:'+!!e.ej2_instances)}}
};
document.addEventListener('kt-sor',e=>{let c;const {no,ne,veri}=JSON.parse(e.detail);try{c=is[ne](veri||{})}catch(h){c={tamam:false,neden:String(h&&h.message||h).slice(0,200)}}
 document.dispatchEvent(new CustomEvent('kt-cevap',{detail:JSON.stringify({no,c})}))});
})();
