# AR-GE Pusulası

Araştırmacının hedeflerini, iddialarını, kaynaklarını, yöntemlerini, doğrulama deneylerini, iş paketlerini ve çıktılarını birbirine bağlayan; kopuk kalan ilişkileri **Bilimsel İzlenebilirlik Haritası** üzerinde gösteren Türkçe web uygulaması. Projeyi araştırmacının yerine yazmaz.

> Uygulama TÜBİTAK veya TÜBİTAK BİLGEM ürünü değildir; resmî ortaklık, destek veya onay yoktur.

![Bilimsel İzlenebilirlik Haritası](belgeler/ekran-goruntuleri/04-izlenebilirlik-haritasi.png)

**Canlı uygulama:** https://mesutkisi11.github.io/ar-ge-pusulasi/ · [AR-GE Pusulası projesini doğrudan aç](https://mesutkisi11.github.io/ar-ge-pusulasi/?proje=pusula)

## Çalıştırma

[Node.js](https://nodejs.org) 20 veya üstü gerekir. Uygulamayı çalıştırmak için paket kurmak gerekmez.

```bash
npm start
```

Tarayıcıda `http://localhost:5173` adresini açın. Windows'ta `baslat.bat` dosyasına çift tıklamak da yeterlidir. Kapı doluysa: `PORT=8080 npm start`.

`index.html` dosyasını doğrudan çift tıklayarak açmayın; tarayıcılar modülleri bu biçimde yüklemez.

## Testler

```bash
npm test             # T1, T2, T3, T5 tabanı ve sunucu testleri; paket gerekmez
npm install          # yalnızca T4 için
npm run test:e2e     # T4, kurulu Chrome ile
npm run test:tablo   # sonuç tablosunu yeniler
npm run bilge:defter # Colab defterini yeniden üretir
```

Güncel sonuçlar: [belgeler/TEST-SONUCLARI.md](belgeler/TEST-SONUCLARI.md)

## Nasıl kullanılır

1. Projeyi oluşturun, belgeden aktarın veya örnek projeyi yükleyin.
2. **Analizi başlat** deyin. Analiz bundan sonra her değişiklikte kendiliğinden yenilenir.
3. **Sırayla düzelt** eksikleri tek panelde, birer birer önünüze getirir.
4. Haritada satırdaki **+** ile öğe ekleyin, bir kutuyu diğerine sürükleyerek bağlayın, çizgiye tıklayıp bağlantıyı kaldırın. **Ctrl+Z** geri alır.
5. Raporu yazdırın veya HTML olarak indirin.

## İşlevlerin durumu

| İşlev | Durum |
|---|---|
| Proje formu, birden çok proje, yerel kayıt, JSON ile yedekleme | Çalışıyor |
| PDF ve TXT dosyasından bölüm aktarma | Çalışıyor (taranmış PDF hariç) |
| Yedi analiz modülü | Çalışıyor, kural tabanlı |
| Bilimsel İzlenebilirlik Haritası, sürükleyerek bağlama, geri alma | Çalışıyor |
| Eksikleri sırayla düzeltme | Çalışıyor |
| Yayın metninde sözcük eşleşmesiyle kanıt arama | Çalışıyor; aynı dildeki metinlerde |
| DOI biçim kontrolü | Çalışıyor |
| Crossref kayıt ve künye kontrolü | Çalışıyor, internet gerekir |
| Rapor: yazdırma, PDF, HTML | Çalışıyor |
| 2209-A ve 1001 kontrol listeleri | Çalışıyor; koşullar 23 Aralık 2026 tarihli |
| BİLGE Embedding: anlamca kanıt arama ve bağlantı sıralama | Çalışıyor; Colab'da hesaplanan kayıtlı sonuçla. 15 soruluk küçük T5 kümesinde 12/15, sözcük eşleşmesi 3/15; genel başarım değildir. Canlı köprü denenmedi |
| BİLGE dil modeliyle geri bildirim | Planlanan özellik |
| Literatür tarama, özet karşılaştırma | Planlanan özellik |

## BİLGE modunu açma

Bilge-embedding-1B metin yazmaz; iki metnin anlamca ne kadar yakın olduğunu hesaplar. Uygulama bunu iki yerde kullanır: yayın metninde iddiaya en yakın bölümü bulmak ve bağlantı adaylarını sıralamak. Eksikleri her zaman kurallar belirler.

**Yol 1: Google Colab (bilgisayara model inmez)**

1. [Model sayfasında](https://huggingface.co/BILGEM-AI/Bilge-embedding-1B) lisansı kendi hesabınızla kabul edin ve okuma yetkili bir erişim anahtarı oluşturun.
2. [Defteri Colab'da açın](https://colab.research.google.com/github/mesutkisi11/ar-ge-pusulasi/blob/main/bilge/BILGE_Colab.ipynb), anahtarı Secrets bölümüne `HF_TOKEN` adıyla ekleyin, T4 GPU seçin ve tümünü çalıştırın.
3. İnen `bilge-sonuc.json` dosyasını uygulamanın BİLGE ekranında yükleyin.

Defter önce T5 ölçümünü yapar, sonra projenizi hesaplar. Sonuç tarayıcıda saklanır; sunumda internet gerekmez. Metin değişirse yeni metin için yakınlık gösterilmez, yeniden hesaplatmak gerekir. Uygulama başka bir modelin çıktısını kabul etmez.

**Yol 2: Kurumunuzun Linux sunucusu (canlı)**

```bash
vllm serve BILGEM-AI/Bilge-embedding-1B --runner pooling --max-model-len 8192
BILGE_EMBEDDING_URL=http://sunucu-adresi:8000 npm start
```

| Ortam değişkeni | Anlamı |
|---|---|
| `BILGE_EMBEDDING_URL` | Model sunucusunun adresi. Varsayılan olarak yalnızca yerel ağ kabul edilir. |
| `BILGE_API_KEY` | Sunucunuz anahtar istiyorsa. Tarayıcıya gönderilmez. |
| `BILGE_DIS_SUNUCU=izin-ver` | Yerel ağ dışındaki sunucuya izin verir. Proje metinleri o sunucuya gider. |

BİLGE lisansı, modeli kullanan sürümlerde "Bilge ile geliştirilmiştir" ifadesini ve [lisans bağlantısını](https://www.bilge.gov.tr/license) görünür biçimde ister; uygulama sonuç yüklendiğinde bunu gösterir. Marka koşulları "Bilge" adının ürün markası olarak kullanılmasını sınırlar; projenin tam başlığını kamuya açık kullanmadan önce BİLGEM'e sorun.

## Veri güvenliği

- Projeler yalnızca tarayıcının yerel deposunda durur. Hesap, sunucu veritabanı ve izleme yoktur.
- Uygulamanın internete gönderdiği tek veri, kullanıcı başlattığında Crossref'e giden DOI numaralarıdır.
- Colab yolunu seçerseniz iş dosyasındaki başlıklar ve yayın metinleri sizin Colab oturumunuza yüklenir.
- Yerel sunucu yalnızca `127.0.0.1` üzerinden erişilir.
- Uygulama özgünlük garantisi vermez, etik kurul kararı veya resmî değerlendirme yapmaz. Nihai doğrulama araştırmacının sorumluluğundadır.

## Teknolojiler ve maliyet

| Bileşen | Kullanım | Ek maliyet |
|---|---|---|
| HTML, CSS, JavaScript modülleri | Arayüz ve analiz | 0 TL |
| Node.js yerleşik modülleri | Yerel sunucu, birim testleri | 0 TL |
| PDF.js 6.5 (Apache 2.0) | PDF okuma | 0 TL |
| Archivo yazı tipi (OFL) | Arayüz | 0 TL |
| Crossref REST API | DOI kaydı | 0 TL |
| Playwright, axe-core | Yalnızca T4 testi | 0 TL |

Şimdiye kadar ücretli API, sunucu veya lisans satın alınmadı. BİLGE için Colab'ın ücretsiz sürümü yeterli olabilir; Google ekran kartını garanti etmez. BİLGE sitesi embedding modeli için en az 4 GB, önerilen 8 GB ekran kartı belleği yazar.

## Belgeler

- [Sistem mimarisi](belgeler/MIMARI.md)
- [90 saniyelik demo akışı](belgeler/DEMO.md)
- [Test sonuçları](belgeler/TEST-SONUCLARI.md)
- [Örnek rapor (PDF)](belgeler/ornek-rapor.pdf)
- [Ekran görüntüleri](belgeler/ekran-goruntuleri)
