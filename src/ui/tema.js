/* Boğaz teması: çerçeve ve manzara günün saatine göre renk değiştirir. [saat, çerçeve, gökÜst, gökAlt, uzak, yakın, su, vurgu] */
const GUN=[[0,'#142433','#0b1622','#24405a','#1a3044','#0c1924','#132739','#f2c14e'],[5,'#2b3550','#25304f','#a3728a','#4b4a6c','#1b2138','#3f4568','#f6b38a'],[7,'#7a4b58','#5f7fa6','#f3bb93','#a88796','#4a3a4d','#8b7f98','#ffd9a8'],[10,'#1d5b78','#5aa7cf','#cfe8ee','#7fa9bb','#2c5a70','#3c88a5','#ffe08a'],[15,'#1c5670','#4f9ac4','#dbe9e4','#7ba3b3','#29546a','#397f9c','#ffd87a'],[18,'#87423b','#54618f','#f49a62','#93627a','#44293d','#9a5f62','#ffc46b'],[20,'#3a2c4e','#232a52','#b5657a','#4f3d63','#1d1830','#443a63','#ffb27a'],[22,'#172a3b','#0e1b2a','#2b4a66','#1d364b','#0e1c29','#163044','#f2c14e'],[24,'#142433','#0b1622','#24405a','#1a3044','#0c1924','#132739','#f2c14e']];
const TEMALAR={bogaz:['Boğaz',null],lacivert:['Lacivert','#1d2f55'],cam:['Çam','#1f4d3f'],visne:['Vişne','#6d2238'],komur:['Kömür','#1e2226'],kum:['Kum','#d9d2c3'],buz:['Buz','#dbe5ec']};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(x=>Math.round(x).toString(16).padStart(2,'0')).join(''),kar=(a,b,t)=>{a=rgb(a);b=rgb(b);return hex(a.map((x,i)=>x+(b[i]-x)*t))};
const isik=h=>{const[r,g,b]=rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const saat=()=>{const o=window.OG_SAAT;if(o!=null)return o;const d=new Date;return d.getHours()+d.getMinutes()/60};
function gun(){const s=saat();let i=GUN.findIndex(g=>g[0]>s);if(i<1)i=GUN.length-1;const a=GUN[i-1],b=GUN[i],t=(s-a[0])/(b[0]-a[0]);return a.slice(1).map((c,k)=>kar(c,b[k+1],t))}
function temaUygula(ad,gizli){
 const g=gun(),c=gizli?'#17131f':TEMALAR[ad]?.[1]||g[0],koyu=isik(c)<.32,k=document.documentElement.style;
 k.setProperty('--c',c);k.setProperty('--ust',koyu?'#fff':'#101820');k.setProperty('--v',koyu?g[6]:'#0d5c7d');k.setProperty('--katman',koyu?'255 255 255':'16 24 32');
 ['gu','ga','uz','ya','su'].forEach((n,i)=>k.setProperty('--'+n,gizli?['#0f0c15','#2a2238','#211b2d','#0c0a11','#17131f'][i]:g[i+1]));document.documentElement.classList.toggle('acik',!koyu);return{c,koyu};
}
const h=(t,o={},...c)=>{const e=document.createElement(t);for(const k in o){const v=o[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='s')e.className=v;else if(k==='data')Object.assign(e.dataset,v);else if(k in e&&k!=='list'&&k!=='role')e[k]=v;else e.setAttribute(k,v===true?'':v)}e.append(...c.flat().filter(x=>x!=null&&x!==false));return e};
const S=(ad,b=18)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',b);s.setAttribute('height',b);s.setAttribute('class','sm');s.setAttribute('aria-hidden','true');s.innerHTML=SIMGE[ad]||'';return s};
const hostu=u=>{try{const x=new URL(u);return x.protocol==='file:'?decodeURIComponent(x.pathname.split('/').pop()):x.hostname.replace(/^www\./,'')}catch{return u||''}};
const tint=t=>{let n=0;for(const c of t||'')n=(n*31+c.charCodeAt(0))>>>0;return['#0f6d8c','#8a3b52','#2f6b4f','#a35a1f','#4a4a93','#7a6a1c','#5c3f7a','#1f5d5d'][n%8]};
const OZEL={'og://yeni':['Başlangıç','dunya'],'og://gecmis':['Geçmiş','gecmis'],'og://indirilenler':['İndirilenler','indir'],'og://yerimleri':['Yer imleri','yildiz'],'og://uzantilar':['Eklentiler','uzanti'],'og://ayarlar':['Ayarlar','ayar']};
const harf=t=>(t||'?').trim().replace(/^(https?:\/\/)?(www\.)?/,'').slice(0,1).toLocaleUpperCase('tr');
const ikon=(u,sm,ad,b=18)=>OZEL[u]?S(OZEL[u][1],b):sm?h('img',{src:sm,width:b,height:b,alt:''}):/^file:/.test(u)?S('dosya',b):h('span',{s:'hf',style:`--t:${tint(hostu(u))};width:${b}px;height:${b}px;font-size:${b*.62}px`},harf(hostu(u)||ad));
