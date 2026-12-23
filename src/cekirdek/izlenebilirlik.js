// Bilimsel İzlenebilirlik Haritası'nın kuralları. Açık kurallardır; yapay zekâ çıkarımı değildir.
import { TURLER, SIRA, gecerliBaglar, ogeleri, kodlar } from './model.js';

// gerek: öğenin en az bir bağlantı kurması gereken tür(ler)
export const KURALLAR = [
  { kod: 'H-IDDIA', tur: 'hedef', gerek: ['iddia'], onem: 'eksik', kisa: 'soru veya iddia yok', neden: 'Hedefin hangi araştırma sorusuna veya iddiaya dayandığı belli değil.', oneri: 'Hedefi en az bir araştırma sorusuna ya da iddiaya bağlayın.' },
  { kod: 'H-YONTEM', tur: 'hedef', gerek: ['yontem'], onem: 'eksik', kisa: 'yöntem yok', neden: 'Hedefe hangi yöntemle ulaşılacağı belirtilmemiş.', oneri: 'Hedefi gerçekleştirecek yöntemi ekleyin ve bağlayın.' },
  { kod: 'H-DENEY', tur: 'hedef', gerek: ['deney'], onem: 'eksik', kisa: 'doğrulama deneyi yok', neden: 'Hedefe ulaşılıp ulaşılmadığını gösterecek bir doğrulama yöntemi tanımlı değil.', oneri: 'Ölçülecek büyüklüğü, karşılaştırma verisini ve kabul sınırını içeren bir doğrulama deneyi ekleyin.' },
  { kod: 'I-KAYNAK', tur: 'iddia', kosul: (o) => o.altTur !== 'soru', gerek: ['kaynak'], onem: 'eksik', kisa: 'kaynak yok', neden: 'Bilimsel iddia herhangi bir akademik kaynağa dayandırılmamış.', oneri: 'İddiayı destekleyen yayını okuyup bağlayın. Kaynak bulamıyorsanız iddiayı araştırma sorusuna dönüştürün.' },
  { kod: 'Y-PAKET', tur: 'yontem', gerek: ['paket'], onem: 'eksik', kisa: 'iş paketi yok', neden: 'Yöntemin takvimde nerede uygulanacağı belli değil.', oneri: 'Yöntemi uygulandığı iş paketine bağlayın.' },
  { kod: 'D-PAKET', tur: 'deney', gerek: ['paket'], onem: 'eksik', kisa: 'iş paketi yok', neden: 'Doğrulama deneyi hiçbir iş paketinde planlanmamış.', oneri: 'Deneyi yürütüleceği iş paketine bağlayın.' },
  { kod: 'P-CIKTI', tur: 'paket', gerek: ['cikti'], onem: 'eksik', kisa: 'çıktı yok', neden: 'İş paketinin sonunda ne üretileceği belirtilmemiş.', oneri: 'İş paketine en az bir çıktı bağlayın.' },
  { kod: 'K-IDDIA', tur: 'kaynak', gerek: ['iddia'], onem: 'uyari', kisa: 'bağlı değil', neden: 'Kaynak hiçbir soruya veya iddiaya bağlanmamış.', oneri: 'Kaynağın neyi desteklediğini belirleyip bağlayın ya da listeden çıkarın.' },
  { kod: 'I-HEDEF', tur: 'iddia', gerek: ['hedef'], onem: 'uyari', kisa: 'bağlı değil', neden: 'Soru veya iddia hiçbir hedefe bağlanmamış.', oneri: 'İlgili hedefe bağlayın ya da proje kapsamından çıkarın.' },
  { kod: 'Y-HEDEF', tur: 'yontem', gerek: ['hedef'], onem: 'uyari', kisa: 'bağlı değil', neden: 'Yöntem hiçbir hedefe hizmet etmiyor görünüyor.', oneri: 'Yöntemi ilgili hedefe bağlayın.' },
  { kod: 'D-HEDEF', tur: 'deney', gerek: ['hedef'], onem: 'uyari', kisa: 'bağlı değil', neden: 'Deneyin hangi hedefi doğruladığı belli değil.', oneri: 'Deneyi doğruladığı hedefe bağlayın.' },
  { kod: 'P-IS', tur: 'paket', gerek: ['yontem', 'deney'], onem: 'uyari', kisa: 'bağlı değil', neden: 'İş paketinde hangi yöntemin veya deneyin yürütüleceği belli değil.', oneri: 'İş paketini bir yönteme ya da deneye bağlayın.' },
  { kod: 'C-PAKET', tur: 'cikti', gerek: ['paket'], onem: 'uyari', kisa: 'bağlı değil', neden: 'Çıktıyı hangi iş paketinin üreteceği belli değil.', oneri: 'Çıktıyı üreten iş paketine bağlayın.' },
];
export const kuralBul = (kod) => KURALLAR.find((k) => k.kod === kod);

export function izlenebilirlik(p) {
  const baglar = gecerliBaglar(p), kod = kodlar(p);
  const tur = Object.fromEntries(p.ogeler.map((o) => [o.id, o.tur]));
  const komsu = Object.fromEntries(p.ogeler.map((o) => [o.id, []]));
  for (const [a, b] of baglar) { komsu[a].push(b); komsu[b].push(a); }

  const bulgular = [];
  for (const k of KURALLAR) for (const o of ogeleri(p, k.tur)) {
    if (k.kosul && !k.kosul(o)) continue;
    if (komsu[o.id].some((x) => k.gerek.includes(tur[x]))) continue;
    bulgular.push({ kural: k.kod, dugum: o.id, onem: k.onem, gerek: k.gerek[0], kisa: k.kisa,
      baslik: `${kod[o.id]}: ${k.onem === 'eksik' ? k.kisa : `${TURLER[k.tur].ad.toLocaleLowerCase('tr')} boşta`}`, neden: k.neden, oneri: k.oneri });
  }
  const bosTurler = SIRA.filter((t) => !ogeleri(p, t).length);

  // Hedef → (yöntem | deney) → iş paketi → çıktı yolu var mı?
  const git = (idler, turler) => [...new Set(idler.flatMap((i) => komsu[i]))].filter((x) => turler.includes(tur[x]));
  const ciktiyaUlasan = ogeleri(p, 'hedef')
    .filter((h) => git(git(git([h.id], ['yontem', 'deney']), ['paket']), ['cikti']).length).map((h) => h.id);

  return { baglar, komsu, kod, bulgular, bosTurler, ciktiyaUlasan,
    eksik: bulgular.filter((b) => b.onem === 'eksik'), uyari: bulgular.filter((b) => b.onem === 'uyari') };
}

/** Seçilen düğümden yukarı ve aşağı izlenen bütün zincir (geri dönüş yapmadan). */
export function zincir(p, id, izl = izlenebilirlik(p)) {
  const gorulen = new Set([id]);
  for (const yon of [0, 1]) {
    let sira = [id];
    while (sira.length) {
      const sonraki = izl.baglar.filter((b) => sira.includes(b[yon])).map((b) => b[1 - yon]).filter((x) => !gorulen.has(x));
      sonraki.forEach((x) => gorulen.add(x));
      sira = sonraki;
    }
  }
  return gorulen;
}
