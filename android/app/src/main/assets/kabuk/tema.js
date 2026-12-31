/* Sahneler: [ad, sabit saat ya da null, ek ayar] */
const TEMALAR={bogaz:['Boğaz',null],gunbatimi:['Gün batımı',18.15],kutup:['Kutup ışığı',23.2,{kutup:1}],dolunay:['Dolunay',23.4],sis:['Sabah sisi',6.9,{sis:1}],gunduz:['Açık deniz',10.4]};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(x=>Math.round(x).toString(16).padStart(2,'0')).join(''),kar=(a,b,t)=>{a=rgb(a);b=rgb(b);return hex(a.map((x,i)=>x+(b[i]-x)*t))};
const saat=()=>{const o=window.OG_SAAT;if(o!=null)return o;const d=new Date;return d.getHours()+d.getMinutes()/60};
const ANL=typeof ANLAR==='undefined'?null:ANLAR;
function an(ad,gizli){const t=TEMALAR[ad]||TEMALAR.bogaz,s=gizli?1.5:t[1]??saat();if(!ANL)return null;let i=ANL.findIndex(g=>g[0]>s);if(i<1)i=ANL.length-1;const a=ANL[i-1],b=ANL[i],k=(s-a[0])/(b[0]-a[0]),[z,h,c,d]=a.slice(1).map((x,n)=>kar(x,b[n+1],k)),gd=s>5.6&&s<19.4,g=gd?(s-5.6)/13.8:((s+4.6)%24)/10.2,ka=(a,b)=>Math.min(1,Math.max(0,(s-a)/(b-a)));
 return{z,h,c,d,gunes:gd?[-.7+g*1.28,.012+Math.sin(g*Math.PI)*.74]:[-.44+g*.24,.17+Math.sin(g*Math.PI)*.25],yildiz:s<12?1-ka(4.4,6):ka(19.2,20.8),isik:s<12?1-ka(6.2,7.6):ka(17,18.6),kutup:0,sis:0,...(gizli?{}:t[2])}}
function temaUygula(ad,gizli){const o=an(ad,gizli),k=document.documentElement.style;if(o){k.setProperty('--z',o.z);k.setProperty('--h',o.h);k.setProperty('--d',o.d);Sahne.ayarla(o)}return o}
const h=(t,o={},...c)=>{const e=document.createElement(t);for(const k in o){const v=o[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='s')e.className=v;else if(k==='data')Object.assign(e.dataset,v);else if(k in e&&k!=='list'&&k!=='role')e[k]=v;else e.setAttribute(k,v===true?'':v)}e.append(...c.flat().filter(x=>x!=null&&x!==false));return e};
const S=(ad,b=18)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',b);s.setAttribute('height',b);s.setAttribute('class','sm');s.setAttribute('aria-hidden','true');s.innerHTML=SIMGE[ad]||'';return s};
const hostu=u=>{try{const x=new URL(u);return x.protocol==='file:'?decodeURIComponent(x.pathname.split('/').pop()):x.hostname.replace(/^www\./,'')}catch{return u||''}};
const RENK=[['#4facfe','#1552d8'],['#ff8a5c','#d92b5a'],['#3fe0a5','#06806f'],['#ffc857','#e8590c'],['#a78bfa','#5b21d6'],['#5eead4','#0e7490'],['#f783c6','#9d1fa8'],['#93a5be','#364863']];
const tint=t=>{let n=0;for(const c of t||'')n=(n*31+c.charCodeAt(0))>>>0;return`linear-gradient(150deg,${RENK[n%8].join()})`};
const OZEL={'og://yeni':['Başlangıç','dunya'],'og://gecmis':['Geçmiş','gecmis'],'og://indirilenler':['İndirilenler','indir'],'og://yerimleri':['Yer imleri','yildiz'],'og://uzantilar':['Eklentiler','uzanti'],'og://ayarlar':['Ayarlar','ayar'],'og://parolalar':['Parolalar','anahtar'],'og://formlar':['Adresler','adres']};
const harf=t=>(t||'?').trim().replace(/^(https?:\/\/)?(www\.)?/,'').slice(0,1).toLocaleUpperCase('tr');
const kisa=a=>{const k=a.trim().split(/[\s_-]+/);return a.length<=4?a:k.length>1?k.slice(0,2).map(x=>x[0].toLocaleUpperCase('tr')).join(''):a.slice(0,1).toLocaleUpperCase('tr')};
const ikon=(u,sm,ad,b=18)=>OZEL[u]?S(OZEL[u][1],b):sm?h('img',{src:sm,width:b,height:b,alt:''}):/^file:/.test(u)?S('dosya',b):h('span',{s:'hf',style:`--t:${tint(hostu(u))};width:${b}px;height:${b}px;font-size:${b*.6}px`},harf(hostu(u)||ad));
/* parlak uygulama simgesi */
const kare=(ad,sm,b)=>h('span',{s:'kare'+(sm?' rs':''),style:`--t:${tint(ad)};--b:${b}px`},sm?h('img',{src:sm,alt:''}):h('b',{},kisa(ad)));
