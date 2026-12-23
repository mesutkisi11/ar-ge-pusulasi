# 90 saniyelik demo akışı

Sunumdan önce `npm start` ile açın, Hakkında ekranından eski projeleri silin ve Chrome'u tam ekran yapın. Örnek projenin BİLGE sonucu siteyle birlikte gelir.

| Süre | Yapılan | Söylenecek |
|---|---|---|
| 0–10 sn | Karşılama ekranı | "Proje taslaklarında hedef, yöntem ve kanıt arasındaki kopukluğu gösteriyoruz." |
| 10–20 sn | **Örnek projeyi yükle**, **Analizi başlat** | "Bütün alanlar dolu, ilk bakışta tamam görünüyor. Yedi modül beş eksik buldu." |
| 20–40 sn | Kırmızı şerit, haritada **H3 için doğrulama deneyi yok** | "Hedef, hatayı yüzde 10'un altında tutmak. Ama bunu ölçecek deney yok." |
| 40–60 sn | **Sırayla düzelt**, deney başlığını yaz, Enter | "Çözümü araştırmacı yazıyor. Harita, analiz ve rapor aynı anda güncelleniyor." |
| 60–75 sn | Panelde kapat, haritada K3'ü S3'e sürükle | "Bağlantıyı kuran da araştırmacı. Uygulama yalnızca kopukluğu gösteriyor." |
| 75–90 sn | **Rapor** | "Rapor eksikleri, önerileri ve sınırları birlikte veriyor." |

BİLGE sonucu yüklüyse K3 adımı yerine BİLGE ekranındaki T5 karşılaştırmasını gösterin. Sonuç yüklü değilse BİLGE için başarı iddia etmeyin.

## Jüri sorularına kısa yanıtlar

- **BİLGE çalışıyor mu?** Sonuç dosyası yüklüyse: "Evet, Colab'da çalıştırdık; bu ekran kayıtlı sonucu gösteriyor, model şu anda canlı değil." Yüklü değilse: "Kod ve defter hazır, model henüz çalıştırılmadı."
- **Bu bir sohbet robotundan nasıl farklı?** Metin üretmiyor. Proje öğeleri arasındaki ilişkiyi denetliyor ve her bulgunun kuralını gösteriyor.
- **BİLGE burada ne işe yarıyor?** Türkçe bir iddiayı, içinde ortak sözcük olmayan ya da İngilizce yazılmış bir paragrafla eşleştirmek için. Hazırladığımız 15 soruluk T5'te sözcük araması 3, BİLGE 12 soruyu doğru buldu. Küme küçük ve sözcük aramasını bilerek zorluyor; genel başarım değildir.
- **DOI geçerliyse kaynak doğru mu?** Hayır. Yalnızca yayının kayıtlı olduğunu gösterir. İddiayı desteklediğine araştırmacı karar verir.
- **Veriler nereye gidiyor?** Tarayıcıda kalıyor. İstediğinizde DOI numaraları Crossref'e, iş dosyası da sizin Colab oturumunuza gidiyor.
