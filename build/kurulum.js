// Kurulum dosyasını ve program içi güncellemenin okuduğu latest.yml dosyasını üretir.
const fs=require('fs'),p=require('path'),os=require('os'),c=require('crypto'),{execFileSync}=require('child_process');
const v=require('../package.json').version,ad=`OG-Tarayici-Kurulum-${v}.exe`,cik=p.resolve('dist',ad),win=process.platform==='win32';
const kok=win?p.join(os.homedir(),'AppData/Local/electron-builder/Cache'):p.join(os.homedir(),'.cache/electron-builder');
const bul=(d,n)=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const y=p.join(d,e.name);if(e.isDirectory()){const r=bul(y,n);if(r)return r}else if(y.endsWith(n))return y}return null};
const mk=process.env.MAKENSIS||bul(kok,win?p.join('Bin','makensis.exe'):'linux/makensis');
// Güncelleyici depo adresini buradan okur; electron-builder 'dir' hedefinde bu dosyayı üretmez.
const pb=require('../package.json').build.publish[0];fs.writeFileSync('dist/win-unpacked/resources/app-update.yml',`provider: ${pb.provider}\nowner: ${pb.owner}\nrepo: ${pb.repo}\nupdaterCacheDirName: og-tarayici-updater\n`);
execFileSync(mk,['-V2','-INPUTCHARSET','UTF8',`-DSURUM=${v}`,`-DCIKTI=${cik}`,`-DAYRAC=${p.sep}`,`-DKAYNAK=${p.resolve('dist/win-unpacked')}`,p.resolve('build/kurulum.nsi')],{stdio:'inherit',cwd:'build',env:process.env.MAKENSIS?process.env:{...process.env,NSISDIR:p.dirname(p.dirname(mk))}});
const b=fs.readFileSync(cik),h=c.createHash('sha512').update(b).digest('base64');
fs.writeFileSync('dist/latest.yml',`version: ${v}\nfiles:\n  - url: ${ad}\n    sha512: ${h}\n    size: ${b.length}\npath: ${ad}\nsha512: ${h}\nreleaseDate: '${new Date().toISOString()}'\n`);console.log(ad,(b.length/1e6).toFixed(1)+' MB');
