# Kadraj

**Kadraj**, izlediğin filmleri kaydedip kişisel koleksiyonlara ayırabileceğin bir film günlüğüdür.

![Kadraj ana ekranı](screenshots/kadraj-anaekran.png)

## Özellikler

- TMDB'de film arama; afiş, yıl, tür, süre ve yönetmen bilgisini forma aktarma
- İzledim ve izlenecek durumlarını takip etme
- Kişisel puan ve not ekleme
- Koleksiyon oluşturma ve filmleri koleksiyonlara ayırma
- Filmleri arama, sıralama, güncelleme ve silme
- Arşivi tarayıcıda `localStorage` ile saklama

## Yerel olarak çalıştırma

```bash
npm install
```

Proje kökünde `.env` dosyası oluşturup TMDB anahtarını ekle:

```env
TMDB_READ_ACCESS_TOKEN=TMDB_API_READ_ACCESS_TOKENIN
```

Ardından Netlify Function ile birlikte başlat:

```bash
npm run dev:netlify
```

Yerel adres genellikle `http://localhost:8888` olur. Alternatif olarak `TMDB_API_KEY` değişkenine v3 anahtarı eklenebilir. Gerçek anahtarları Git'e ekleme; `.env` dosyası `.gitignore` içindedir.

## Netlify'a yayınlama

Netlify'da yeni site oluşturup bu depoyu bağla. Build komutu `npm run build`, yayın klasörü `dist` olarak ayarlanmıştır. Site ayarlarının environment variables bölümüne `TMDB_READ_ACCESS_TOKEN` değerini ekle.

## Teknolojiler

React, Vite, CSS, Netlify Functions ve TMDB API.

## Kaynak / Credits

Film bilgileri ve afişler [TMDB](https://www.themoviedb.org/) tarafından sağlanır.

This product uses the TMDB API but is not endorsed or certified by TMDB.
