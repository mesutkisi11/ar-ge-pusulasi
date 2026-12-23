// AR-GE Pusulası'nın kendi projesi. Yalnızca README ve belgeler klasöründeki bilgilerden yazıldı.
// Kaynaklar gerçek yayınlardır; DOI kayıtları 23 Aralık 2026'da Crossref'ten kontrol edildi.
// Henüz yapılmayan veya kararlaştırılmayanlar (kullanıcı çalışması, iş paketi ayları ve katkıları, bütçe) boş bırakıldı.
import { bosProje } from '../cekirdek/model.js';

export function pusulaProjesi() {
  return Object.assign(bosProje('AR-GE Pusulası: Bilimsel İzlenebilirlik Haritası'), {
    hazir: 'pusula', program: 'genel',
    alanlar: {
      ozet: 'AR-GE Pusulası, araştırmacının hedeflerini, iddialarını, kaynaklarını, yöntemlerini, doğrulama deneylerini, iş paketlerini ve çıktılarını birbirine bağlayan Türkçe bir web uygulamasıdır. Kopuk kalan ilişkileri Bilimsel İzlenebilirlik Haritası üzerinde gösterir ve eksikleri sırayla düzelttirir. Eksikleri açık kurallar belirler; BİLGE Embedding modeli ise iddialar ile yayın metinleri arasındaki anlam yakınlığını hesaplar. Uygulama projeyi araştırmacının yerine yazmaz.',
      problem: 'Araştırma projesi taslaklarında bütün alanlar dolu görünse bile hedef, yöntem ve kanıt arasında kopukluk kalabilir: bir hedefin doğrulama deneyi, bir iddianın kaynağı ya da bir iş paketinin çıktısı eksik olabilir. Metin düz okunduğunda bu kopukluklar kolayca gözden kaçar. Kaynak metinleri başka sözcüklerle veya başka bir dilde yazıldığında, iddiayı destekleyen bölümü sözcük aramasıyla bulmak da güçleşir.',
      amac: 'Projenin amacı, bir araştırma projesinin hedeften çıktıya giden yolunu görünür kılan ve eksik ilişkileri açıklanabilir kurallarla bulan bir web uygulaması geliştirmektir. Uygulama eksik alanları ve hatalı DOI biçimlerini denetleyecek, araştırmacıya eksikleri sırayla düzelttirecek ve Türkçe rapor üretecektir. Türkçe iddialara anlamca en yakın yayın bölümleri BİLGE Embedding ile sıralanacaktır.',
      hedefKitle: 'Araştırma projesi hazırlayan üniversite öğrencileri, araştırmacılar ve proje danışmanları.',
      ozgunDeger: 'Uygulama metin üretmek yerine proje öğeleri arasındaki ilişkiyi denetler ve her bulgunun dayandığı kuralı gösterir. Bir sohbet robotundan farklı olarak puan veya hazır metin vermez; çözümü araştırmacı yazar. Yazılım mühendisliğindeki izlenebilirlik yaklaşımını araştırma projesinin kaynak, iddia, hedef, yöntem, deney, iş paketi ve çıktı zincirine uygular. Türkçe anlam yakınlığı için açık ağırlıklı BİLGE Embedding modelini kullanır.',
      yontem: 'Proje; metin alanları, öğeler ve öğeler arasındaki bağlar olarak modellenir. İzlenebilirlik kuralları her öğenin gerekli bağlarını denetler ve eksikleri haritada gösterir. Yedi analiz modülü eksik alan, kaynak, yöntem, iş planı ve bütçe kontrollerini kural tabanlı yapar. BİLGE Embedding modeli Google Colab üzerinde çalıştırılır, metin vektörleri dosyayla uygulamaya taşınır ve kosinüs benzerliği tarayıcıda hesaplanır. Sonuçlar, beklenen değerleri önceden yazılmış T1–T5 testleriyle karşılaştırılır.',
    },
    ogeler: [
      { id: 'k1', tur: 'kaynak', baslik: 'An analysis of the requirements traceability problem', yazarlar: 'O. C. Z. Gotel, C. W. Finkelstein', yil: 1994, doi: '10.1109/icre.1994.292398', url: '' },
      { id: 'k2', tur: 'kaynak', baslik: 'The program logic model as an integrative framework for a multimethod evaluation', yazarlar: 'Leslie J. Cooksy, Paige Gill, P. Adam Kelly', yil: 2001, doi: '10.1016/s0149-7189(01)00003-9', url: '' },
      { id: 'k3', tur: 'kaynak', baslik: 'The vocabulary problem in human-system communication', yazarlar: 'G. W. Furnas, T. K. Landauer, L. M. Gomez, S. T. Dumais', yil: 1987, doi: '10.1145/32206.32212', url: '' },
      { id: 'k4', tur: 'kaynak', baslik: 'Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks', yazarlar: 'Nils Reimers, Iryna Gurevych', yil: 2019, doi: '10.18653/v1/d19-1410', url: '' },
      { id: 'k5', tur: 'kaynak', baslik: 'Dense Passage Retrieval for Open-Domain Question Answering', yazarlar: 'Vladimir Karpukhin, Barlas Oguz, Sewon Min ve diğerleri', yil: 2020, doi: '10.18653/v1/2020.emnlp-main.550', url: '' },
      { id: 's1', tur: 'iddia', altTur: 'iddia', baslik: 'Gereksinimler arasındaki bağların izlenememesi projelerde sık görülen bir sorundur' },
      { id: 's2', tur: 'iddia', altTur: 'iddia', baslik: 'Mantık modeli, bir programın girdiden sonuca giden yolunu görünür kılar' },
      { id: 's3', tur: 'iddia', altTur: 'iddia', baslik: 'İnsanlar aynı şeyi farklı sözcüklerle anlatır, bu yüzden sözcük araması ilgili metni kaçırabilir' },
      { id: 's4', tur: 'iddia', altTur: 'iddia', baslik: 'Cümle vektörleri iki cümlenin anlamca yakınlığını ölçmeyi sağlar' },
      { id: 's5', tur: 'iddia', altTur: 'iddia', baslik: 'Vektör tabanlı arama, soruyu yanıtlayan pasajı sözcük aramasından daha iyi bulabilir' },
      { id: 's6', tur: 'iddia', altTur: 'soru', baslik: 'Eksik ilişkileri haritada görmek araştırmacının projesini iyileştirir mi?' },
      { id: 'h1', tur: 'hedef', baslik: 'Projedeki kopuk ilişkileri haritada göstermek', olcut: 'T3: 5 senaryonun 5’inde doğru tespit' },
      { id: 'h2', tur: 'hedef', baslik: 'Eksik alanları ve hatalı DOI biçimlerini kurallarla bulmak', olcut: 'T1 ve T2: 5’er senaryonun tamamında doğru sonuç' },
      { id: 'h3', tur: 'hedef', baslik: 'Türkçe iddiaya anlamca en yakın yayın bölümünü bulmak', olcut: 'T5: 15 soruda sözcük eşleşmesinden (3/15) yüksek sonuç' },
      { id: 'h4', tur: 'hedef', baslik: 'Araştırmacının eksikleri kendi başına giderebilmesini sağlamak', olcut: '' },
      { id: 'y1', tur: 'yontem', baslik: 'İlişki kurallarıyla izlenebilirlik haritası çizimi', aciklama: 'JavaScript, SVG' },
      { id: 'y2', tur: 'yontem', baslik: 'Kural tabanlı yedi analiz modülü', aciklama: 'JavaScript, Crossref REST API' },
      { id: 'y3', tur: 'yontem', baslik: 'BİLGE Embedding vektörleriyle kosinüs benzerliği hesabı', aciklama: 'Bilge-embedding-1B, Google Colab T4' },
      { id: 'y4', tur: 'yontem', baslik: 'Eksikleri sırayla gösteren düzeltme paneli', aciklama: 'JavaScript' },
      { id: 'd1', tur: 'deney', baslik: 'T3: Önceden yazılmış senaryolarda ilişki tespiti', olcut: '5/5 doğru ilişki ve eksik bağlantı' },
      { id: 'd2', tur: 'deney', baslik: 'T1 ve T2: Eksik alan ve DOI biçimi testleri', olcut: '5/5 ve 5/5 doğru sonuç' },
      { id: 'd3', tur: 'deney', baslik: 'T5: İddiaya doğru pasajı bulmada BİLGE ile sözcük eşleşmesinin karşılaştırılması', olcut: '15 soruda ilk sıradaki pasajın doğruluğu' },
      { id: 'd4', tur: 'deney', baslik: 'T4: Gerçek tarayıcıda kullanıcı iş akışı testi', olcut: 'Bütün adımlar başarılı' },
      { id: 'p1', tur: 'paket', baslik: 'Analiz kuralları ve izlenebilirlik haritası', risk: 'Kurallar metnin anlamını değerlendiremez', bplani: 'Bulgular açıklamasıyla gösterilir, son kararı araştırmacı verir' },
      { id: 'p2', tur: 'paket', baslik: 'BİLGE Embedding ile anlam yakınlığı', risk: 'Google Colab ekran kartını garanti etmez', bplani: 'Kayıtlı BİLGE sonucu veya kural tabanlı Temel MVP modu kullanılır' },
      { id: 'p3', tur: 'paket', baslik: 'Arayüz, testler ve yayın', risk: 'Uygulama yalnızca Chrome’da sınandı', bplani: 'Sunum Chrome’da yapılır, öteki tarayıcılar ayrıca sınanır' },
      { id: 'c1', tur: 'cikti', baslik: 'Bilimsel İzlenebilirlik Haritası' },
      { id: 'c2', tur: 'cikti', baslik: 'BİLGE Colab defteri ve kayıtlı model sonucu' },
      { id: 'c3', tur: 'cikti', baslik: 'Herkese açık web uygulaması ve test sonuçları belgesi' },
    ],
    baglar: [['k1', 's1'], ['k2', 's2'], ['k3', 's3'], ['k4', 's4'], ['k5', 's5'], ['s1', 'h1'], ['s2', 'h1'], ['s1', 'h2'], ['s3', 'h3'], ['s4', 'h3'], ['s5', 'h3'], ['s6', 'h4'], ['h1', 'y1'], ['h2', 'y2'], ['h3', 'y3'], ['h4', 'y4'], ['h1', 'd1'], ['h2', 'd2'], ['h3', 'd3'], ['y1', 'd1'], ['y2', 'd2'], ['y3', 'd3'], ['y4', 'd4'], ['y1', 'p1'], ['y2', 'p1'], ['d1', 'p1'], ['d2', 'p1'], ['y3', 'p2'], ['d3', 'p2'], ['y4', 'p3'], ['d4', 'p3'], ['p1', 'c1'], ['p2', 'c2'], ['p3', 'c3']],
  });
}
