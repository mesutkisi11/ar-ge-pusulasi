// Program koşulları. Her koşulun resmî kaynağı ve kontrol tarihi yazılıdır; uygulama bunları kendiliğinden güncellemez.
export const KONTROL_TARIHI = '23 Aralık 2026';

const BILGI_NOTU = { ad: '2209-A Başvuru İçeriği Bilgi Notu (2026)', url: 'https://tubitak.gov.tr/sites/default/files/2026-10/2209-A_Basvuru_Icerigi_Bilgi_Notu.pdf' };
const CAGRI = { ad: '2209-A 2026 Yılı Çağrı Duyurusu', url: 'https://tubitak.gov.tr/sites/default/files/2026-10/2209-A_2026_Yili_Cagri_Duyurusu.pdf' };
const P1001 = { ad: '1001 program sayfası', url: 'https://www.tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/1001/icerik-basvuru-tarihleri' };

export const PROGRAMLAR = {
  '2209-A': {
    ad: 'TÜBİTAK 2209-A', aciklama: 'Üniversite Öğrencileri Araştırma Projeleri Destekleme Programı',
    not: '2026 çağrısının başvuru dönemi 11 Kasım 2026’da kapandı. Yeni çağrıda koşullar değişebilir.',
    enAzKarakter: { problem: 350, amac: 350, yontem: 350 }, ozetKelime: [25, 450],
    enCokAy: 12, katkiToplami: 100, doiGerekli: true, riskTablosu: true,
    ayriPaketOlamaz: /literatür\s+tara|rapor\s+(?:hazırla|yaz)|sonuçların?\s+paylaş|malzeme\s+(?:alım|temin)/,
    butceDisi: { desen: /kongre|konferans|yayın|patent|konaklama|gündelik/, metin: 'Konferans katılımı, yayın ve patent giderleri bütçeye eklenemez.' },
    elle: [
      'Yürütücü Türkiye’de lisans veya ön lisans programına kayıtlı (açıköğretim ve hazırlık sınıfı hariç).',
      'Akademik danışman belirlendi ve YÖK kaydı güncel.',
      'ARBİS kaydı eksiksiz ve güncel.',
      'Yürütücü dışında en fazla 4 proje ortağı var.',
      'Aynı dönemde başka başvuru, devam eden 2209-A/B projesi veya aynı proje için önceki TÜBİTAK desteği yok.',
      'Üretken yapay zekâ kullanımı TÜBİTAK’ın ilgili rehberine uygun; danışman içeriği kontrol etti.',
      'Destek üst limiti programın güncel sayfasından doğrulandı.',
    ],
    kaynaklar: [BILGI_NOTU, CAGRI],
  },
  1001: {
    ad: 'TÜBİTAK 1001', aciklama: 'Bilimsel ve Teknolojik Araştırma Projelerini Destekleme Programı',
    not: 'Buradaki üst limit 2026 yılı 1. dönemi için yayımlanan değerdir.',
    enCokAy: 36, limit: 3000000, limitNot: 'burs dahil; proje teşvik ikramiyesi ve kurum hissesi hariç', riskTablosu: true,
    elle: ['Yürütücünün başvuru koşullarını sağladığı doğrulandı.', 'Başvuru formu Arial 9 ile ve ekler hariç en fazla 25 sayfa.', 'Kurum onayı ve imza süreci planlandı.', 'Güncel dönem üst limiti ve tarihleri doğrulandı.'],
    kaynaklar: [P1001, { ad: '1001 başvuru kılavuzu', url: 'https://www.tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/1001/icerik-basvuru-kilavuzu' }],
  },
  genel: {
    ad: 'Diğer / genel proje', aciklama: 'Programa özel koşul uygulanmaz; yalnızca genel alan kontrolü yapılır.',
    elle: ['Başvurulacak programın güncel çağrı metni okundu ve koşullar tek tek karşılaştırıldı.'], kaynaklar: [],
  },
};
export const programBul = (id) => PROGRAMLAR[id] ?? null;
export const BELGELER = { BILGI_NOTU, CAGRI, P1001, CROSSREF: { ad: 'Crossref REST API', url: 'https://api.crossref.org' } };
