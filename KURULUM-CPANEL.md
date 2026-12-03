# cPanel (PHP) hosting kurulumu

Gereken: PHP 7.4 veya üstü ve HTTPS (SSL) açık bir alan adı.

## İlk kurulum
1. `.env.production` içindeki `VITE_SITE_URL` değerini kendi alan adınız yapın (sonunda `/` olmadan).
2. Projede `npm run build` çalıştırın.
3. `dist` klasörünün **içindekileri** cPanel Dosya Yöneticisi ile `public_html` içine yükleyin
   (`server.cjs` ve `server.cjs.map` yüklenmez).
4. Sunucuda `api/config.sample.php` dosyasını `api/config.php` adıyla kopyalayın ve içine
   en az 8 karakterlik yeni bir şifre yazın.
5. `https://alanadiniz/api/index.php?action=data` adresi `{"ok":true,...}` göstermelidir.
6. `https://alanadiniz/#/admin` adresinden yeni şifreyle giriş yapın.

`api` klasörüne PHP yazabilmelidir (`api/data` ve `uploads` klasörleri ilk kayıtta oluşur).

## Tur yükleme (müşteri için)
1. Admin paneli → **Word (.docx) Dosyasından Tur Yükle**.
2. Açılan önizlemede başlık, fiyatlar, metin ve günleri kontrol edin, fotoğraf ekleyin.
3. **Kaydet**'e basın. Tur o anda sitede herkese görünür.

Aynı adlı dosya tekrar yüklenirse mevcut turu güncellemek isteyip istemediğiniz sorulur.

## Siteyi güncellerken
Yeni `dist` içeriğini yükleyin; sunucudaki `api/config.php`, `api/data/` ve `uploads/` **silinmemelidir**.
Sunucuda bir kez kayıt yapıldıktan sonra site turları oradan okur; koddaki `seedTours.json` değişiklikleri görünmez.

## Yedek
`api/data/` ve `uploads/` klasörlerini düzenli indirin. Her listenin bir önceki sürümü
`api/data/*.backup.json.php` dosyasında durur.
