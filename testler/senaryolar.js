// T1–T3 senaryoları. Girdiler ve BEKLENEN sonuçlar uygulama kodundan önce yazıldı.
// Aynı dosya hem Node'da (npm test) hem tarayıcıda (Test sonuçları ekranı) çalışır.

const oge = (id, tur, ek = {}) => ({ id, tur, baslik: `${tur} ${id}`, ...ek });

const tamProje = () => ({
  ad: 'Tam proje', program: 'genel',
  alanlar: { problem: 'Bir problem tanımı.', amac: 'Bir amaç.', hedefKitle: 'Araştırmacılar', ozgunDeger: 'Bir özgün değer.', yontem: 'Bir yöntem.' },
  ogeler: [oge('k1', 'kaynak'), oge('p1', 'paket'), oge('c1', 'cikti')],
  baglar: [],
  butce: [{ id: 'b1', kalem: 'Sensör', tutar: 1000 }],
});
const degistir = (f) => { const p = tamProje(); f(p); return p; };

export const T1 = {
  kod: 'T1', ad: 'Eksik alan tespiti', hedef: '5/5 doğru tespit',
  vakalar: [
    { ad: 'Yalnızca adı girilmiş proje',
      girdi: { ad: 'Yeni proje', program: '', alanlar: {}, ogeler: [], baglar: [], butce: [] },
      beklenen: ['problem', 'amac', 'hedefKitle', 'ozgunDeger', 'yontem', 'ciktilar', 'kaynaklar', 'isPaketleri', 'butce', 'program'] },
    { ad: 'Bütün alanları dolu proje', girdi: tamProje(), beklenen: [] },
    { ad: 'Yöntem ve bütçe boş', girdi: degistir((p) => { p.alanlar.yontem = ''; p.butce = []; }), beklenen: ['yontem', 'butce'] },
    { ad: 'Boşluk ve yer tutucu metin girilmiş', girdi: degistir((p) => { p.alanlar.amac = '   \n '; p.alanlar.hedefKitle = 'Doldurulacak'; }), beklenen: ['amac', 'hedefKitle'] },
    { ad: 'Satır var ama başlığı boş', girdi: degistir((p) => { p.ogeler[0].baslik = ''; p.ogeler[1].baslik = ' - '; }), beklenen: ['kaynaklar', 'isPaketleri'] },
  ],
};

export const T2 = {
  kod: 'T2', ad: 'DOI biçim kontrolü', hedef: '5/5 doğru sınıflandırma',
  vakalar: [
    { ad: 'Yalın DOI', girdi: '10.1126/science.aba3758', beklenen: 'geçerli' },
    { ad: 'doi.org bağlantısı olarak yazılmış DOI', girdi: 'https://doi.org/10.1002/qj.3803', beklenen: 'geçerli' },
    { ad: 'Özel karakter içeren eski tip DOI', girdi: 'doi:10.1175/1525-7541(2003)004<1147:TVGPCP>2.0.CO;2', beklenen: 'geçerli' },
    { ad: 'Son eki eksik', girdi: '10.1016/', beklenen: 'geçersiz' },
    { ad: 'Ön eki 10 ile başlamıyor', girdi: '11.1126/science.aba3758', beklenen: 'geçersiz' },
  ],
};

const zincir = () => [oge('k1', 'kaynak'), oge('s1', 'iddia', { altTur: 'iddia' }), oge('h1', 'hedef'), oge('y1', 'yontem'), oge('d1', 'deney'), oge('p1', 'paket'), oge('c1', 'cikti')];
const tamBag = [['k1', 's1'], ['s1', 'h1'], ['h1', 'y1'], ['h1', 'd1'], ['y1', 'p1'], ['d1', 'p1'], ['p1', 'c1']];
const bagsiz = (...cikar) => tamBag.filter((b) => !cikar.includes(b.join('-')));
const harita = (ogeler, baglar) => ({ ad: 'T3', program: 'genel', alanlar: {}, ogeler, baglar, butce: [] });

export const T3 = {
  kod: 'T3', ad: 'İzlenebilirlik haritası', hedef: '5/5 doğru ilişki ve eksik bağlantı tespiti',
  vakalar: [
    { ad: 'Kaynaktan çıktıya tam zincir', girdi: harita(zincir(), tamBag), beklenen: { iliski: 7, eksik: [], ciktiyaUlasan: ['h1'] } },
    { ad: 'Hedefin doğrulama deneyi yok',
      girdi: harita(zincir().filter((o) => o.tur !== 'deney').concat(oge('h2', 'hedef'), oge('d1', 'deney')),
        [...tamBag.filter((b) => b.join('-') !== 'h1-d1'), ['s1', 'h2'], ['h2', 'y1'], ['h2', 'd1']]),
      beklenen: { iliski: 9, eksik: ['H-DENEY:h1'], ciktiyaUlasan: ['h1', 'h2'] } },
    { ad: 'Hedefin yöntemi yok, yöntem boşta',
      girdi: harita(zincir(), bagsiz('h1-y1')),
      beklenen: { iliski: 6, eksik: ['H-YONTEM:h1', 'Y-HEDEF:y1'], ciktiyaUlasan: ['h1'] } },
    { ad: 'İş paketi çıktıya bağlanmamış',
      girdi: harita(zincir(), bagsiz('p1-c1')),
      beklenen: { iliski: 6, eksik: ['C-PAKET:c1', 'P-CIKTI:p1'], ciktiyaUlasan: [] } },
    { ad: 'İki hedef: biri tam, biri yalnız; bir iddia kaynaksız',
      girdi: harita([...zincir(), oge('h2', 'hedef'), oge('s2', 'iddia', { altTur: 'iddia' })], [...tamBag, ['s2', 'h2']]),
      beklenen: { iliski: 8, eksik: ['H-DENEY:h2', 'H-YONTEM:h2', 'I-KAYNAK:s2'], ciktiyaUlasan: ['h1'] } },
  ],
};

const ayni = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sirala = (d) => [...d].sort();

/** Senaryoları verilen çekirdek işlevleriyle çalıştırır; sonuçları hiçbir yerde varsaymaz. */
export function calistir({ eksikAlanlar, doiKontrol, izlenebilirlik }) {
  const kosucular = [
    [T1, (g) => sirala(eksikAlanlar(g)), (b) => sirala(b)],
    [T2, (g) => (doiKontrol(g).gecerli ? 'geçerli' : 'geçersiz'), (b) => b],
    [T3, (g) => {
      const s = izlenebilirlik(g);
      return { iliski: s.baglar.length, eksik: sirala(s.bulgular.map((b) => `${b.kural}:${b.dugum}`)), ciktiyaUlasan: sirala(s.ciktiyaUlasan) };
    }, (b) => ({ ...b, eksik: sirala(b.eksik) })],
  ];
  return kosucular.map(([t, kos, bekle]) => ({
    kod: t.kod, ad: t.ad, hedef: t.hedef,
    vakalar: t.vakalar.map((v) => {
      const beklenen = bekle(v.beklenen);
      let gerceklesen, hata = '';
      try { gerceklesen = kos(structuredClone(v.girdi)); } catch (e) { hata = String(e?.message || e); }
      return { ad: v.ad, girdi: v.girdi, beklenen, gerceklesen, basarili: !hata && ayni(beklenen, gerceklesen), hata };
    }),
  }));
}
