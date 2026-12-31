# OG Tarayıcı
Chromium tabanlı (Electron) Windows tarayıcısı. Kurulum dosyası [Sürümler](https://github.com/10UR66/og-tarayici/releases/latest) sayfasında.

`npm ci`, `npm start` ile çalışır. Actions > Windows > Run workflow, Windows'ta dener, derler ve package.json'daki sürümü yayınlar.
Reklam engelleme listeleri EasyList, EasyPrivacy ve uBlock Origin projelerine aittir (GPLv3 / CC BY-SA).

Zararlı adres listeleri: [USOM](https://github.com/elliotwutingfeng/USOM-Blocklists) (BSD-3-Clause derleme) ve [Phishing.Database](https://github.com/Phishing-Database/Phishing.Database) (MIT). Bilgisayara iner, gezilen adres dışarı gönderilmez.
Çeviri: [Bergamot](https://github.com/browsermt/bergamot-translator) motoru ve Mozilla'nın Firefox çeviri modelleri (MPL-2.0).
`motor.yml` haftada iki kez yeni Electron sürümüne bakar; Windows denemeleri geçerse yeni sürümü kendisi yayınlar.

## Android
Kaynak `android/`, telefon arayüzü `android/kabuk/`. `node build/android.js` ortak dosyaları hazırlar, sonra `cd android && gradle assembleRelease`. İmza anahtarı depoda yoktur (`android/keystore.properties` yalnız derleyen yerde durur). Yayınlanan APK `ota/` klasöründedir, uygulama kendini oradan günceller.
