# Test sonuçları

Bu dosya `npm run test:tablo` ile kayıtlı sonuçlardan üretilir. T5'in BİLGE sonucu Colab'da gerçek modelle bir kez ölçüldü. Küme 15 soruluktur, proje ekibi hazırladı ve sözcük aramasını bilerek zorlar; genel model başarımı değildir. T4'te dosya yükleme adımı yapay vektör kullanır ve yalnızca kodu sınar.

| Test | Hedef | Sonuç |
|---|---|---|
| T1 Eksik alan tespiti | 5/5 doğru tespit | 5/5 başarılı |
| T2 DOI biçim kontrolü | 5/5 doğru sınıflandırma | 5/5 başarılı |
| T3 İzlenebilirlik haritası | 5/5 doğru ilişki ve eksik bağlantı tespiti | 5/5 başarılı |
| T4 Kullanıcı iş akışı | Bütün adımlar | 33/33 başarılı |
| T5 İddiaya doğru pasajı bulma, sözcük eşleşmesi | Karşılaştırma tabanı | 3/15 |
| T5 İddiaya doğru pasajı bulma, BİLGE | Tabandan yüksek | 12/15 |
| Crossref canlı sorgu | 3 gerçek DOI | 3/3 kayıt bulundu |

## T1: Eksik alan tespiti

Çalıştırma: 23 Aralık 2026 22:52, Node v24.13.1. Girdilerin tamamı `testler/senaryolar.js` içinde.

| Girdi | Beklenen | Gerçekleşen | Durum | Hata |
|---|---|---|---|---|
| Yalnızca adı girilmiş proje | amac, butce, ciktilar, hedefKitle, isPaketleri, kaynaklar, ozgunDeger, problem, program, yontem | amac, butce, ciktilar, hedefKitle, isPaketleri, kaynaklar, ozgunDeger, problem, program, yontem | Başarılı | Yok |
| Bütün alanları dolu proje | eksik yok | eksik yok | Başarılı | Yok |
| Yöntem ve bütçe boş | butce, yontem | butce, yontem | Başarılı | Yok |
| Boşluk ve yer tutucu metin girilmiş | amac, hedefKitle | amac, hedefKitle | Başarılı | Yok |
| Satır var ama başlığı boş | isPaketleri, kaynaklar | isPaketleri, kaynaklar | Başarılı | Yok |

## T2: DOI biçim kontrolü

Çalıştırma: 23 Aralık 2026 22:52, Node v24.13.1. Girdilerin tamamı `testler/senaryolar.js` içinde.

| Girdi | Beklenen | Gerçekleşen | Durum | Hata |
|---|---|---|---|---|
| Yalın DOI: 10.1126/science.aba3758 | geçerli | geçerli | Başarılı | Yok |
| doi.org bağlantısı olarak yazılmış DOI: https://doi.org/10.1002/qj.3803 | geçerli | geçerli | Başarılı | Yok |
| Özel karakter içeren eski tip DOI: doi:10.1175/1525-7541(2003)004&lt;1147:TVGPCP>2.0.CO;2 | geçerli | geçerli | Başarılı | Yok |
| Son eki eksik: 10.1016/ | geçersiz | geçersiz | Başarılı | Yok |
| Ön eki 10 ile başlamıyor: 11.1126/science.aba3758 | geçersiz | geçersiz | Başarılı | Yok |

## T3: İzlenebilirlik haritası

Çalıştırma: 23 Aralık 2026 22:52, Node v24.13.1. Girdilerin tamamı `testler/senaryolar.js` içinde.

| Girdi | Beklenen | Gerçekleşen | Durum | Hata |
|---|---|---|---|---|
| Kaynaktan çıktıya tam zincir | 7 ilişki; eksik: yok; çıktıya ulaşan: h1 | 7 ilişki; eksik: yok; çıktıya ulaşan: h1 | Başarılı | Yok |
| Hedefin doğrulama deneyi yok | 9 ilişki; eksik: H-DENEY:h1; çıktıya ulaşan: h1, h2 | 9 ilişki; eksik: H-DENEY:h1; çıktıya ulaşan: h1, h2 | Başarılı | Yok |
| Hedefin yöntemi yok, yöntem boşta | 6 ilişki; eksik: H-YONTEM:h1, Y-HEDEF:y1; çıktıya ulaşan: h1 | 6 ilişki; eksik: H-YONTEM:h1, Y-HEDEF:y1; çıktıya ulaşan: h1 | Başarılı | Yok |
| İş paketi çıktıya bağlanmamış | 6 ilişki; eksik: C-PAKET:c1, P-CIKTI:p1; çıktıya ulaşan: yok | 6 ilişki; eksik: C-PAKET:c1, P-CIKTI:p1; çıktıya ulaşan: yok | Başarılı | Yok |
| İki hedef: biri tam, biri yalnız; bir iddia kaynaksız | 8 ilişki; eksik: H-DENEY:h2, H-YONTEM:h2, I-KAYNAK:s2; çıktıya ulaşan: h1 | 8 ilişki; eksik: H-DENEY:h2, H-YONTEM:h2, I-KAYNAK:s2; çıktıya ulaşan: h1 | Başarılı | Yok |

## T4: Kullanıcı iş akışı

Çalıştırma: 23 Aralık 2026 22:52, Chrome 159.0.8154.113, Node v24.13.1. Dış ağ kapalı.

| Adım | Beklenen | Gerçekleşen | Durum |
|---|---|---|---|
| Yeni proje oluşturma ve kalıcı kayıt | Deneme projesi; 1 kurulu ilişki | Deneme projesi; 1 kurulu ilişki | Başarılı |
| Paylaşılan bağlantı AR-GE Pusulası projesini analiz edilmiş ve BİLGE modunda açar | AR-GE Pusulası: Bilimsel İzlenebilirlik Haritası; BİLGE modu; 1 eksik ilişki | AR-GE Pusulası: Bilimsel İzlenebilirlik Haritası; BİLGE modu; 1 eksik ilişki | Başarılı |
| Örnek projeyi tek tıkla yükleme | Karasal Veri Merkezleri İçin İklim Temelli Soğutma Simülasyonu | Karasal Veri Merkezleri İçin İklim Temelli Soğutma Simülasyonu | Başarılı |
| Analizi başlatma | 7 modül; H3: doğrulama deneyi yok | 7 modül; H3: doğrulama deneyi yok | Başarılı |
| Haritada planlanan eksikler | 2 eksik ilişki | 2 eksik ilişki | Başarılı |
| Düğüme tıklayınca ayrıntı | H3 Hedef; Eksik ilişki | H3 Hedef; Eksik ilişki | Başarılı |
| Sırayla düzelt: ilk iş giderilir, analiz kendiliğinden güncellenir | Giderildi; 4 eksik; sıradaki S3: kaynak yok | Giderildi; 4 eksik; sıradaki S3: kaynak yok | Başarılı |
| Sırayla düzelt: metin alanı yazılırken durum güncellenir | P3: B planını yazın; Giderildi | P3: B planını yazın; Giderildi | Başarılı |
| Haritada sürükleyerek bağlama | 0 eksik ilişki | 0 eksik ilişki | Başarılı |
| Uygun olmayan bağlantı reddedilir | Bağlanmadı; ilişki sayısı aynı | Bağlanmadı; ilişki sayısı aynı | Başarılı |
| Geri al ve yinele | 1 eksik ilişki; 0 eksik ilişki | 1 eksik ilişki; 0 eksik ilişki | Başarılı |
| Çizgiyi seçip bağlantıyı kaldırma | 1 eksik ilişki | 1 eksik ilişki | Başarılı |
| Silinen öğeyi geri alma | H1 yok; H1 geri geldi | H1 yok; H1 geri geldi | Başarılı |
| Klavyeyle düğüm seçme | H1 Hedef | H1 Hedef | Başarılı |
| Bozuk DOI işaretlenir | Biçim geçersiz | Biçim geçersiz | Başarılı |
| Crossref’e ulaşılamadığında açık bildirim | Crossref’e bağlanılamadı; doğrulanmış kayıt: 0 | Crossref’e bağlanılamadı; doğrulanmış kayıt: 0 | Başarılı |
| Crossref yanıtının işlenmesi (kaydedilmiş gerçek yanıtla, canlı değil) | Crossref’te kayıtlı | Crossref’te kayıtlı | Başarılı |
| Yayın metninde sözcük eşleşmesiyle kanıt bulma ve işaretleme | Sözcük eşleşmesi; doğru bölüm; 1 bölüm işaretli | Sözcük eşleşmesi; doğru bölüm; 1 bölüm işaretli | Başarılı |
| Siteyle gelen BİLGE sonucu açılır (Colab’da gerçek modelle hesaplandı) | Hazır; 12 / 15 | Hazır; 12 / 15 | Başarılı |
| BİLGE sonucu yokken mod seçilemez, model başarımı yazılmaz | Kapalı; Çalıştırılmadı | Kapalı; Çalıştırılmadı | Başarılı |
| Colab defteri ve iş dosyası indirilir | AR-GE-Pusulasi-BILGE.ipynb; bilge-is.json | AR-GE-Pusulasi-BILGE.ipynb; bilge-is.json | Başarılı |
| Başka modelin sonuç dosyası reddedilir | Reddedildi; Kapalı | Reddedildi; Kapalı | Başarılı |
| Sonuç dosyası yüklenince BİLGE modu açılır (yapay vektörlerle, model değil) | BİLGE modu; BİLGE Embedding ile anlamca sıralandı.; doğru bölüm | BİLGE modu; BİLGE Embedding ile anlamca sıralandı.; doğru bölüm | Başarılı |
| Raporu görüntüleme | Bütün bölümler var; motor: kural tabanlı | Bütün bölümler var; motor: kural tabanlı | Başarılı |
| Raporu PDF’e yazdırma | PDF oluştu | PDF oluştu | Başarılı |
| Raporu HTML olarak indirme | karasal-veri-merkezleri-icin-iklim-temelli-sogutma-simulasyonu.html | karasal-veri-merkezleri-icin-iklim-temelli-sogutma-simulasyonu.html | Başarılı |
| TXT dosyasından aktarma | Belge denemesi; Iğdır ve Şırnak için güneş ölçümü eksik. | Belge denemesi; Iğdır ve Şırnak için güneş ölçümü eksik. | Başarılı |
| PDF dosyasından aktarma (Türkçe karakterler) | Belge denemesi; Iğdır ve Şırnak için güneş ölçümü eksik. | Belge denemesi; Iğdır ve Şırnak için güneş ölçümü eksik. | Başarılı |
| T1–T3 testleri tarayıcıda | 15 başarılı, 0 başarısız | 15 başarılı, 0 başarısız | Başarılı |
| Zararlı metin çalıştırılmaz | Kaçışlandı | Kaçışlandı | Başarılı |
| Otomatik erişilebilirlik taraması (axe-core, WCAG 2.1 A ve AA, 9 ekran ve düzeltme paneli) | 0 ihlal | 0 ihlal | Başarılı |
| Telefon genişliğinde (390 px) yatay taşma yok | Taşma yok | Taşma yok | Başarılı |
| Sayfa hatası oluşmadı | 0 hata | 0 hata | Başarılı |

## T5: BİLGE sonucu

23 Aralık 2026 22:51. BILGEM-AI/Bilge-embedding-1B, sürüm 6bbb99d95649c27e6787f6fb1e54c2d059a3c41c. Tesla T4, torch.float32, torch 2.14.1+cu130.

| Soru | Beklenen | Seçilen | Kosinüs | Durum |
|---|---|---|---|---|
| Serbest soğutma soğuk iklimlerde mekanik soğutma ihtiyacını azaltır | t1 | t1 | 0.483 | Doğru |
| Bilişim yükü arttıkça soğutma ihtiyacı da artar | t2 | t2 | 0.519 | Doğru |
| Enerji kullanım etkinliği (PUE) verimliliği gösteren bir ölçüttür | t3 | t10 | 0.289 | Yanlış |
| Eksik iklim verileri simülasyondan önce giderilmelidir | t4 | t4 | 0.395 | Doğru |
| Sayısal model ağdan bağımsız sonuç vermelidir | t5 | t5 | 0.479 | Doğru |
| İnsanlarla yapılan araştırmada aydınlatılmış onam alınmalıdır | t6 | t6 | 0.528 | Doğru |
| Suyla soğutma yüksek güç yoğunluğunda havadan üstündür | t7 | t7 | 0.533 | Doğru |
| Veri merkezinde nem belirli bir aralıkta tutulmalıdır | t8 | t8 | 0.484 | Doğru |
| Simülasyon gerçek ölçümlerle doğrulanmalıdır | t9 | t4 | 0.378 | Yanlış |
| Veri merkezinin atık ısısı yeniden kullanılabilir | t10 veya e1 | t2 | 0.583 | Yanlış |
| Atık ısı bölgesel ısıtma şebekesine verilebilir | e1 veya t10 | e1 | 0.614 | Doğru |
| Sunucu giriş sıcaklığını yükseltmek soğutma grubunun çalışma süresini kısaltır | e2 | e2 | 0.538 | Doğru |
| Yeniden analiz verisi saatlik hava sıcaklığı sağlar | e3 | e3 | 0.549 | Doğru |
| Duyarlılık analizinde her seferinde tek değişken değiştirilir | e4 | e4 | 0.592 | Doğru |
| Kod ve verinin açık olması çalışmanın yinelenmesini sağlar | e5 | e5 | 0.528 | Doğru |

## Crossref canlı sorgu

23 Aralık 2026 21:21. Masaüstü tarayıcı, başka bir siteden (example.com) çapraz köken isteği; src/cekirdek/doi.js içindeki sorgu işlevi.

| DOI | Sonuç | Kayıttaki başlık | Yıl |
|---|---|---|---|
| 10.1126/science.aba3758 | bulundu | Recalibrating global data center energy-use estimates | 2020 |
| 10.1002/qj.3803 | bulundu | The ERA5 global reanalysis | 2020 |
| 10.1016/j.rser.2013.12.007 | bulundu | A review of data center cooling technology, operating conditions and the corresponding low-grade waste heat recovery opportunities | 2014 |

## Geliştirme sırasında bulunan hatalar

İlk sürümde T4 ilk çalıştırmada 16/20 sonuç verdi. Beklenen işlev sonuçları değiştirilmedi; hatalar aşağıdaki gibi giderildi.

| Bulunan sorun | Türü | Yapılan |
|---|---|---|
| İndirilen dosya adında Türkçe harfler bozuluyordu | Uygulama hatası | Harf dönüşümü düzeltildi; ad uzunluğu sınırı 60'tan 80 karaktere çıkarıldı |
| Panel 390 px genişlikte yana taşıyordu | Uygulama hatası | Tablo kapsayıcısı düzeltildi |
| PDF çıktısında haritanın sağ tarafı kesiliyordu | Uygulama hatası | Yazdırma biçimi ekran biçiminden ayrıldı |
| Mod düğmesi, liste ve harita düğümlerinde erişilebilirlik ihlalleri | Uygulama hatası | Etiketler ve yapı düzeltildi; tarama 0 ihlal |
| İki adım sayfa geçişini beklemiyordu | Test hatası | Teste bekleme eklendi |
| Tarayıcı testi eski T4 kayıtlarını da sayıyordu | Test hatası | Sayım T1–T3 tablolarıyla sınırlandı |
| Düzeltme paneli açıkken harita sağdan kesiliyordu | Uygulama hatası (ikinci sürüm) | Harita alana sığdırıldı, teste taşma kontrolü eklendi |

## Test edilmeyenler ve öneriler

- **BİLGE modeli:** T5 yalnızca 15 soruyla ve bir kez ölçüldü. Kümeyi alan uzmanlarıyla büyütün. Canlı sunucu köprüsü gerçek modelle denenmedi.
- **Kuralların bilimsel yararı:** Testler kuralların doğru çalıştığını gösterir, projeyi iyileştirdiğini göstermez. Gerçek öğrenciler ve danışmanlarla kullanıcı çalışması yapın.
- **Tarayıcılar:** Yalnızca Chrome'da sınandı. Firefox ve Safari denenmedi.
- **Ekran okuyucu:** Otomatik tarama yapıldı, gerçek ekran okuyucuyla denenmedi.
- **Taranmış PDF:** Görüntüden metin okuma yok; uygulama bunu kullanıcıya bildirir.
