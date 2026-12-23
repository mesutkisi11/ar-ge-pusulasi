# Sistem mimarisi

Analiz çekirdeği arayüzden ve modelden bağımsızdır. Bu sayede aynı kurallar tarayıcıda, testlerde ve ileride BİLGE modunda çalışır.

```mermaid
flowchart TB
  subgraph T[Tarayıcı]
    A[Arayüz ekranları] --> D[(Yerel depo)]
    A --> M{Model adaptörü}
    M -->|Temel MVP| C[Analiz çekirdeği]
    M -->|BİLGE modu| C
    A --> H[Harita çizimi]
    H --> C
  end
  A -->|yalnızca DOI| X[Crossref API]
  M -->|canlı yol| S[Yerel Node sunucusu]
  S -.->|isteğe bağlı| V[Kurum sunucusunda vLLM ve BİLGE]
  G[Colab defterinde BİLGE] -.->|bilge-sonuc.json| M
```

## Klasörler

| Klasör | Görev |
|---|---|
| `src/cekirdek` | Veri modeli, eksik alan, DOI, izlenebilirlik kuralları, yedi modül, belge ayıklama |
| `src/motor` | Değiştirilebilir model adaptörü |
| `src/veri` | Yerel depo ve örnek proje |
| `src/arayuz` | Ekranlar, harita çizimi, stil |
| `server` | Yerel sunucu ve BİLGE köprüsü |
| `bilge` | Colab defteri ve üreticisi |
| `testler` | Senaryolar, birim ve iş akışı testleri, kayıtlı sonuçlar |

## Veri modeli

Bir proje dört parçadan oluşur: metin alanları, öğeler, bağlar ve bütçe. Haritadaki her düğüm bir öğedir (kaynak, soru veya iddia, hedef, yöntem, doğrulama deneyi, iş paketi, çıktı). Her bağ iki öğe kimliğidir; yalnızca `ILISKILER` listesindeki tür çiftleri geçerlidir.

## İzlenebilirlik kuralları

| Öğe | Bağlı olması gereken | Eksikse |
|---|---|---|
| Hedef | Soru veya iddia, yöntem, doğrulama deneyi | Eksik ilişki |
| Bilimsel iddia | Kaynak (araştırma sorusu için istenmez) | Eksik ilişki |
| Yöntem, deney | İş paketi | Eksik ilişki |
| İş paketi | Çıktı | Eksik ilişki |
| Hiçbir üst öğeye bağlanmamış kaynak, iddia, yöntem, deney, çıktı; içinde yöntem veya deney olmayan iş paketi | | Boşta öğe |

Uygulama ayrıca her hedeften çıktıya bir yol olup olmadığını hesaplar: hedef, yöntem veya deney, iş paketi, çıktı.

## Model adaptörü

Her motor üç işlev sağlar: `durum()`, `hazirla(proje)`, `analiz(proje)`. Yeni bir model eklemek için aynı üç işlevi sağlayan bir nesne yazıp `MOTORLAR` listesine eklemek yeterlidir.

Örnek proje ile AR-GE Pusulası projesinin sonucu (`bilge/ornek-sonuc.json`) siteyle gelir; kullanıcı kendi dosyasını yükleyince onun yerini alır. BİLGE motoru yalnızca iki durumda açılır: köprü canlı sunucuda beklenen modeli görürse ya da Colab'da üretilmiş bir sonuç dosyası yüklenirse. Dosyada model adı, sürümü, çalıştığı ortam ve tarih yazar; başka modelin dosyası reddedilir. Benzerlik, dosyadaki vektörlerden tarayıcıda hesaplanır. Vektörü olmayan metin için değer gösterilmez, tahmin üretilmez.

## Kararlar

| Karar | Kazanç | Bedel |
|---|---|---|
| Çatı ve derleme adımı yok | Kurulum olmadan açılır, internet kesilse de çalışır | Büyüyen arayüzde React benzeri bir yapı gerekebilir |
| Veriler tarayıcıda | Gizlilik, sunucu maliyeti yok | Cihazlar arası eşitleme ve ortak çalışma yok |
| Puan yerine kural sonucu | Her bulgu açıklanabilir, sonuç tekrarlanabilir | Metnin anlamını değerlendiremez |
| BİLGE sonucu dosyayla taşınır | Model kurmadan ve internetsiz sunum | Metin değişince yeniden hesaplamak gerekir |
| Haritada sabit satırlar | Eksik halka her zaman aynı yerde görünür | Serbest yerleşim yok |

## Büyüme sırası

1. T5 kümesini alan uzmanlarıyla büyütmek (ilk ölçüm: 12/15).
2. T5 kümesini alan uzmanlarıyla büyütüp yakınlık eşiğini ayarlamak.
3. BİLGE dil modeliyle yöntem ve özgün değer metnine geri bildirim vermek; her bulguyu metindeki yerine bağlamak.
4. Danışman ile ortak çalışma için kurum içi sunucu ve kullanıcı hesapları.
