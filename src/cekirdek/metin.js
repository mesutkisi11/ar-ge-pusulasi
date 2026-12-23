// Türkçe metin yardımcıları ve eksik alan kontrolü.
import { ogeleri } from './model.js';

export const kucuk = (s) => String(s ?? '').toLocaleLowerCase('tr');
export const kelimeSayisi = (s) => (String(s ?? '').trim().match(/\S+/g) || []).length;
export const karakterSayisi = (s) => String(s ?? '').trim().length;
export const sayiIcerir = (s) => /\d/.test(String(s ?? ''));

const YER_TUTUCU = /^(?:[-–—._…\s]+|yok|tbd|todo|xxx*|lorem ipsum.*|(?:daha sonra |sonra )?(?:doldurulacak|eklenecek|yazılacak|belirlenecek)\.?)$/u;
/** Boş, yalnızca boşluk ya da yer tutucu ("Doldurulacak", "-", "yok") metni eksik sayılır. */
export const bosMu = (s) => { const t = kucuk(s).trim(); return !t || YER_TUTUCU.test(t); };

export const ALANLAR = [
  { id: 'ad', ad: 'Proje adı', dolu: (p) => !bosMu(p.ad) },
  { id: 'program', ad: 'Başvurulacak program', dolu: (p) => !bosMu(p.program) },
  { id: 'problem', ad: 'Problem tanımı', dolu: (p) => !bosMu(p.alanlar?.problem) },
  { id: 'amac', ad: 'Proje amacı', dolu: (p) => !bosMu(p.alanlar?.amac) },
  { id: 'hedefKitle', ad: 'Hedef kitle', dolu: (p) => !bosMu(p.alanlar?.hedefKitle) },
  { id: 'ozgunDeger', ad: 'Özgün değer', dolu: (p) => !bosMu(p.alanlar?.ozgunDeger) },
  { id: 'yontem', ad: 'Araştırma yöntemi', dolu: (p) => !bosMu(p.alanlar?.yontem) },
  { id: 'ciktilar', ad: 'Beklenen çıktılar', dolu: (p) => ogeleri(p, 'cikti').some((o) => !bosMu(o.baslik)) },
  { id: 'kaynaklar', ad: 'Kaynaklar', dolu: (p) => ogeleri(p, 'kaynak').some((o) => !bosMu(o.baslik)) },
  { id: 'isPaketleri', ad: 'İş paketleri', dolu: (p) => ogeleri(p, 'paket').some((o) => !bosMu(o.baslik)) },
  { id: 'butce', ad: 'Tahmini bütçe', dolu: (p) => p.butce.some((b) => !bosMu(b.kalem) && Number(b.tutar) > 0) },
];
export const eksikAlanlar = (p) => ALANLAR.filter((a) => !a.dolu(p)).map((a) => a.id);
export const alanAdi = (id) => ALANLAR.find((a) => a.id === id)?.ad ?? id;

const sozcukler = (s) => new Set(kucuk(s).replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').filter((w) => w.length > 2));
/** İki başlığın ortak sözcük oranı (Jaccard, 0–1). */
export function baslikBenzerligi(a, b) {
  const x = sozcukler(a), y = sozcukler(b);
  if (!x.size || !y.size) return 0;
  const ortak = [...x].filter((w) => y.has(w)).length;
  return ortak / (x.size + y.size - ortak);
}
export const para = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(n) + ' TL';
export const tarih = (iso) => (iso ? new Date(iso).toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
