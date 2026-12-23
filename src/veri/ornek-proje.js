// Temsili örnek proje. Gizli veya gerçek proje verisi içermez.
// Kaynaklar gerçek yayınlardır; künyeleri 23 Aralık 2026'da Crossref kayıtlarından kontrol edildi.
// Bilerek bırakılan eksikler: H3'ün doğrulama deneyi, S3'ün kaynağı, K3'ün DOI'si, P3'ün B planı, bir bütçe gerekçesi.
import { bosProje } from '../cekirdek/model.js';

export function ornekProje() {
  const p = bosProje('Karasal Veri Merkezleri İçin İklim Temelli Soğutma Simülasyonu');
  return Object.assign(p, {
    ornek: true, program: '2209-A',
    alanlar: {
      ozet: 'Bu proje, karasal veri merkezlerinde soğutma için harcanan enerjiyi yerel iklim koşullarına göre inceleyen bir simülasyon geliştirmeyi önerir. Üç iklim bölgesine ait saatlik sıcaklık ve nem verileri analiz edilecek, mekanik soğutma, serbest soğutma ve sıvı soğutma senaryoları MATLAB ortamında karşılaştırılacaktır. Çalışma on ayda üç iş paketiyle yürütülecek; veri seti, açık simülasyon kodu ve karşılaştırma raporu üretilecektir.',
      problem: 'Veri merkezleri sürekli çalışan ve ısı üreten sistemlerdir; sunucuların güvenli sıcaklıkta tutulması için soğutma enerjisi gerekir. Soğutma ihtiyacı dış hava sıcaklığına ve neme bağlı olduğundan aynı tasarım farklı iklimlerde farklı enerji tüketir. Tasarım aşamasında yerel iklimi saatlik düzeyde hesaba katan, öğrencilerin ve küçük ekiplerin kullanabileceği açık bir karşılaştırma aracına ihtiyaç vardır.',
      amac: 'Projenin amacı, karasal veri merkezlerinde soğutma enerjisini saatlik iklim verisiyle hesaplayan bir simülasyon geliştirmek ve üç soğutma senaryosunu aynı koşullarda karşılaştırmaktır. Çalışma üç iklim bölgesi için yıllık soğutma enerjisini (kWh/yıl) ve enerji kullanım etkinliğini (PUE) hesaplayacak, hangi senaryonun hangi iklimde daha az enerji tükettiğini gösterecektir. Sonuçlar tasarım aşamasındaki kararları desteklemek için kullanılacaktır.',
      hedefKitle: 'Veri merkezi tasarımı yapan mühendisler, enerji verimliliği üzerine çalışan araştırmacılar ve üniversite öğrencileri.',
      ozgunDeger: 'Mevcut çalışmalar çoğunlukla tek bir tesisi ya da tek bir soğutma teknolojisini inceler. Bu proje, önceki çalışmalardan farklı olarak üç soğutma senaryosunu aynı ısı yükü ve aynı saatlik iklim verisiyle karşılaştırır. Kullanılan veri ve kod açık olacağı için başka araştırmacılar kendi iklim bölgeleri için hesabı yineleyebilir. Böylece iklim koşulunun soğutma tercihine etkisi doğrudan görülebilir.',
      yontem: 'ERA5 yeniden analiz veri setinden üç iklim bölgesi için bir yıllık saatlik sıcaklık ve nem serileri alınacaktır. MATLAB ortamında ısı dengesi tabanlı bir model kurulacak; bağımsız değişkenler dış hava koşulları ve soğutma senaryosu, bağımlı değişkenler soğutma enerjisi ve PUE olacaktır. Mekanik soğutma, serbest soğutma ve sıvı soğutma senaryoları aynı ısı yüküyle çalıştırılacak, sonuçlar aylık ve yıllık toplamlar üzerinden karşılaştırılacaktır.',
    },
    ogeler: [
      { id: 'k1', tur: 'kaynak', baslik: 'Recalibrating global data center energy-use estimates', yazarlar: 'Eric Masanet, Arman Shehabi, Nuoa Lei, Sarah Smith, Jonathan Koomey', yil: 2020, doi: '10.1126/science.aba3758', url: '' },
      { id: 'k2', tur: 'kaynak', baslik: 'The ERA5 global reanalysis', yazarlar: 'Hans Hersbach, Bill Bell, Paul Berrisford ve diğerleri', yil: 2020, doi: '10.1002/qj.3803', url: '' },
      { id: 'k3', tur: 'kaynak', baslik: 'A review of data center cooling technology, operating conditions and the corresponding low-grade waste heat recovery opportunities', yazarlar: 'Khosrow Ebrahimi, Gerard F. Jones, Amy S. Fleischer', yil: 2014, doi: '10.1016/', url: '' },
      { id: 's1', tur: 'iddia', altTur: 'iddia', baslik: 'ERA5 verisi saatlik çözünürlüğüyle soğutma yükü hesabına girdi sağlayabilir' },
      { id: 's2', tur: 'iddia', altTur: 'iddia', baslik: 'Veri merkezi enerji kullanımına ilişkin tahminler güncel verilerle yeniden hesaplanmalıdır' },
      { id: 's3', tur: 'iddia', altTur: 'iddia', baslik: 'Serbest soğutma serin iklimlerde yıllık soğutma enerjisini en az %20 azaltır' },
      { id: 's4', tur: 'iddia', altTur: 'soru', baslik: 'Isı dengesi modeli soğutma enerjisini hangi hata payıyla tahmin eder?' },
      { id: 'h1', tur: 'hedef', baslik: '3 iklim bölgesi için saatlik soğutma yükü profili çıkarmak', olcut: '8.760 saatlik veri, 3 bölge' },
      { id: 'h2', tur: 'hedef', baslik: '3 soğutma senaryosunun yıllık enerji tüketimini karşılaştırmak', olcut: 'kWh/yıl ve PUE, 3 senaryo' },
      { id: 'h3', tur: 'hedef', baslik: 'Soğutma enerjisi tahmin hatasını %10’un altında tutmak', olcut: 'Ortalama mutlak yüzde hata < %10' },
      { id: 'y1', tur: 'yontem', baslik: 'ERA5’ten saatlik sıcaklık ve nem serilerinin çıkarılması', aciklama: 'MATLAB, NetCDF' },
      { id: 'y2', tur: 'yontem', baslik: 'MATLAB’de ısı dengesi tabanlı soğutma simülasyonu', aciklama: 'MATLAB' },
      { id: 'y3', tur: 'yontem', baslik: 'Senaryoların aynı ısı yüküyle karşılaştırılması', aciklama: 'Mekanik, serbest ve sıvı soğutma' },
      { id: 'd1', tur: 'deney', baslik: 'İklim verisinde eksik saat ve aykırı değer kontrolü', olcut: 'Eksik saat oranı %1’in altında' },
      { id: 'd2', tur: 'deney', baslik: 'Dış sıcaklığı ±2 °C değiştirerek duyarlılık analizi', olcut: 'Senaryo sıralamasının değişip değişmediği raporlanır' },
      { id: 'p1', tur: 'paket', baslik: 'İklim verisinin hazırlanması', basla: 1, bitir: 3, katki: 30, risk: 'Veri indirme gecikebilir', bplani: 'Tek bölgeyle başlanıp diğer bölgeler sonradan eklenir' },
      { id: 'p2', tur: 'paket', baslik: 'MATLAB simülasyon modelinin kurulması', basla: 3, bitir: 7, katki: 40, risk: 'Model karmaşıklığı süreyi uzatabilir', bplani: 'Kararlı durum varsayımıyla sadeleştirilmiş model kullanılır' },
      { id: 'p3', tur: 'paket', baslik: 'Senaryoların çalıştırılması ve karşılaştırılması', basla: 7, bitir: 10, katki: 30, risk: 'Senaryolar arasında anlamlı fark çıkmayabilir', bplani: '' },
      { id: 'c1', tur: 'cikti', baslik: '3 bölge için soğutma yükü veri seti' },
      { id: 'c2', tur: 'cikti', baslik: 'Açık MATLAB simülasyon kodu' },
      { id: 'c3', tur: 'cikti', baslik: 'Senaryo karşılaştırma raporu' },
    ],
    baglar: [['k1', 's2'], ['k2', 's1'], ['s1', 'h1'], ['s2', 'h2'], ['s3', 'h2'], ['s4', 'h3'], ['h1', 'y1'], ['h2', 'y3'], ['h3', 'y2'], ['h1', 'd1'], ['h2', 'd2'], ['y1', 'd1'], ['y3', 'd2'], ['y1', 'p1'], ['y2', 'p2'], ['y3', 'p3'], ['d1', 'p1'], ['d2', 'p3'], ['p1', 'c1'], ['p2', 'c2'], ['p3', 'c3']],
    butce: [
      { id: 'b1', kalem: 'Taşınabilir disk (temsili)', tutar: 2500, gerekce: 'Saatlik iklim verisinin saklanması', paket: 'p1' },
      { id: 'b2', kalem: 'Sıcaklık ve nem sensörü (temsili)', tutar: 1800, gerekce: 'Model girdilerinin yerel ölçümle karşılaştırılması', paket: 'p2' },
      { id: 'b3', kalem: 'Hesaplama hizmeti (temsili)', tutar: 1500, gerekce: '', paket: 'p3' },
    ],
  });
}
