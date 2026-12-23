// DOI kontrolü. 1. seviye: biçim (yerel). 2. seviye: Crossref kaydı (ağ gerekir).
import { baslikBenzerligi } from './metin.js';

/** Yalnızca BİÇİMİ denetler; DOI'nin gerçekten kayıtlı olduğunu göstermez. */
export function doiKontrol(girdi) {
  const doi = String(girdi ?? '').trim().replace(/^(?:https?:\/\/)?(?:dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '').replace(/[.,;]+$/, '');
  const sonuc = (gecerli, neden) => ({ gecerli, doi, neden });
  if (!doi) return sonuc(false, 'DOI girilmemiş.');
  if (/\s/.test(doi)) return sonuc(false, 'DOI içinde boşluk var.');
  if (!/^10\./.test(doi)) return sonuc(false, 'DOI "10." ile başlamalı.');
  if (!/^10\.\d{4,9}(?:\.\d+)*(?:\/|$)/.test(doi)) return sonuc(false, 'Ön ek "10." ve en az dört rakamdan oluşmalı.');
  if (!/^10\.[\d.]+\/\S+$/.test(doi)) return sonuc(false, 'Eğik çizgiden sonraki bölüm (son ek) eksik.');
  return sonuc(true, 'Biçim uygun.');
}

export const CROSSREF = 'https://api.crossref.org/works/';

/** Crossref'e yalnızca DOI'yi gönderir; proje metni gönderilmez. */
export async function crossrefSorgula(doi, { getir = fetch, sureMs = 12000 } = {}) {
  const zaman = new Date().toISOString();
  const k = new AbortController();
  const t = setTimeout(() => k.abort(), sureMs);
  try {
    const y = await getir(CROSSREF + encodeURIComponent(doi), { signal: k.signal, headers: { Accept: 'application/json' } });
    if (y.status === 404) return { durum: 'bulunamadi', zaman, ileti: 'Crossref bu DOI için kayıt döndürmedi. DOI başka bir kuruluşta (ör. DataCite) kayıtlı olabilir.' };
    if (!y.ok) return { durum: 'hata', zaman, ileti: `Crossref ${y.status} yanıtı verdi. Biraz sonra yeniden deneyin.` };
    const m = (await y.json()).message;
    return {
      durum: 'bulundu', zaman,
      kayit: {
        baslik: m.title?.[0] ?? '',
        yazarlar: (m.author ?? []).map((a) => a.name || [a.given, a.family].filter(Boolean).join(' ')),
        yil: m.issued?.['date-parts']?.[0]?.[0] ?? null,
        yayin: m['container-title']?.[0] ?? '', tur: m.type ?? '', doi: m.DOI ?? doi,
      },
    };
  } catch (e) {
    return { durum: 'baglanti-yok', zaman, ileti: e?.name === 'AbortError' ? 'Crossref süresi içinde yanıt vermedi.' : 'Crossref bağlantısı kurulamadı. Kayıt kontrolü yapılmadı.' };
  } finally { clearTimeout(t); }
}

/** Girilen künye ile Crossref kaydını karşılaştırır. */
export function kunyeFarklari(kaynak, kayit) {
  const f = [];
  if (kaynak.baslik && kayit.baslik && baslikBenzerligi(kaynak.baslik, kayit.baslik) < 0.5) f.push(`Başlık farklı: kayıtta "${kayit.baslik}"`);
  if (kaynak.yil && kayit.yil && Math.abs(Number(kaynak.yil) - kayit.yil) > 1) f.push(`Yıl farklı: kayıtta ${kayit.yil}`);
  return f;
}
export const crossrefGuncelMi = (k) => !!k.crossref && k.crossref.doi === doiKontrol(k.doi).doi;
