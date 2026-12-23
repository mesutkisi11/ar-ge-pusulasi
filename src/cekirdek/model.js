// Proje veri modeli: öğe türleri, izin verilen bağlantılar ve küçük yardımcılar.

export const TURLER = {
  kaynak: { ad: 'Akademik kaynak', cogul: 'Akademik kaynaklar', kod: 'K' },
  iddia: { ad: 'Soru veya iddia', cogul: 'Sorular ve iddialar', kod: 'S' },
  hedef: { ad: 'Hedef', cogul: 'Hedefler', kod: 'H' },
  yontem: { ad: 'Yöntem', cogul: 'Yöntemler', kod: 'Y' },
  deney: { ad: 'Doğrulama deneyi', cogul: 'Doğrulama deneyleri', kod: 'D' },
  paket: { ad: 'İş paketi', cogul: 'İş paketleri', kod: 'P' },
  cikti: { ad: 'Çıktı', cogul: 'Beklenen çıktılar', kod: 'C' },
};
export const SIRA = Object.keys(TURLER);

// Haritada kurulabilen ilişki türleri [üst, alt]
export const ILISKILER = [
  ['kaynak', 'iddia'], ['iddia', 'hedef'], ['hedef', 'yontem'], ['hedef', 'deney'],
  ['yontem', 'deney'], ['yontem', 'paket'], ['deney', 'paket'], ['paket', 'cikti'],
];
export const iliskiTurleri = (tur) =>
  ILISKILER.filter((i) => i.includes(tur)).map(([a, b]) => (a === tur ? b : a));

export const kimlik = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const bosProje = (ad = '') => ({
  id: kimlik(), ad, program: '',
  alanlar: { ozet: '', problem: '', amac: '', hedefKitle: '', ozgunDeger: '', yontem: '' },
  ogeler: [], baglar: [], butce: [], butceLimiti: '',
  olusturma: new Date().toISOString(), guncelleme: new Date().toISOString(), analiz: null,
});

export const ogeleri = (p, tur) => p.ogeler.filter((o) => o.tur === tur);
export const ogeBul = (p, id) => p.ogeler.find((o) => o.id === id);

/** Öğelere sıraya göre okunur kod verir: H1, H2, Y1 … */
export function kodlar(p) {
  const sayac = {}, k = {};
  for (const o of p.ogeler) {
    sayac[o.tur] = (sayac[o.tur] || 0) + 1;
    k[o.id] = TURLER[o.tur].kod + sayac[o.tur];
  }
  return k;
}

const uygunBag = (p, a, b) => {
  const x = ogeBul(p, a), y = ogeBul(p, b);
  if (!x || !y) return null;
  if (ILISKILER.some(([u, v]) => u === x.tur && v === y.tur)) return [a, b];
  if (ILISKILER.some(([u, v]) => u === y.tur && v === x.tur)) return [b, a];
  return null;
};

/** Yalnızca var olan öğeler arasındaki, izin verilen ve tekrarsız bağlar. */
export function gecerliBaglar(p) {
  const gorulen = new Set(), sonuc = [];
  for (const [a, b] of p.baglar) {
    const bag = uygunBag(p, a, b);
    if (!bag || gorulen.has(bag.join())) continue;
    gorulen.add(bag.join());
    sonuc.push(bag);
  }
  return sonuc;
}
export const bagliMi = (p, a, b) => p.baglar.some((x) => x.includes(a) && x.includes(b));
export function bagDegistir(p, a, b, bagli) {
  p.baglar = p.baglar.filter((x) => !(x.includes(a) && x.includes(b)));
  const bag = bagli && uygunBag(p, a, b);
  if (bag) p.baglar.push(bag);
}
export function ogeEkle(p, tur, ek = {}) {
  const o = { id: kimlik(), tur, baslik: '', ...(tur === 'iddia' ? { altTur: 'iddia' } : {}), ...ek };
  p.ogeler.push(o);
  return o;
}
export function ogeSil(p, id) {
  p.ogeler = p.ogeler.filter((o) => o.id !== id);
  p.baglar = p.baglar.filter((b) => !b.includes(id));
}
