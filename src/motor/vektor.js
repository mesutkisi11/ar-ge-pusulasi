// BİLGE Embedding vektörleri. Colab defteri ya da canlı sunucu üretir; benzerlik tarayıcıda hesaplanır.
// Rol: 'sorgu' (iddia, soru), 'belge' (başlık, pasaj), 'sts' (öğeler arası yakınlık). Aynı metnin vektörü role göre değişir.
export const MODEL = 'BILGEM-AI/Bilge-embedding-1B';
export const BOYUT = 2048;
const ANAHTAR = 'arge-pusulasi:bilge';
const depo = new Map();
export let bilgi = null; // { model, surum, zaman, ortam, t5 }

const anahtar = (rol, metin) => `${rol}\u0000${metin.trim()}`;
function coz(b64) { const s = atob(b64), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Int16Array(b.buffer); }

/** Sonuç dosyasını doğrular ve yükler. Başka bir modelin çıktısını kabul etmez. */
export function yukle(v, { sakla = true } = {}) {
  if (v?.tur !== 'bilge-sonuc' || !Array.isArray(v.vektorler)) throw new Error('Bu dosya bir BİLGE sonuç dosyası değil.');
  if (v.model !== MODEL) throw new Error(`Dosya ${MODEL} ile üretilmemiş (${String(v.model).slice(0, 80)}).`);
  if (v.boyut !== BOYUT) throw new Error('Vektör boyutu beklenenden farklı.');
  const yeni = v.vektorler.map((x) => { const d = coz(x.v); if (d.length !== BOYUT) throw new Error('Bozuk vektör.'); return [anahtar(x.rol, String(x.metin)), d]; });
  depo.clear(); for (const [k, d] of yeni) depo.set(k, d);
  bilgi = { model: v.model, surum: v.surum ?? '', zaman: v.zaman ?? '', ortam: v.ortam ?? '', t5: Array.isArray(v.t5) ? v.t5 : null, adet: yeni.length };
  if (sakla) try { localStorage.setItem(ANAHTAR, JSON.stringify(v)); } catch { bilgi.kalici = false; }
  return bilgi;
}
export function ekle(rol, metinler, b64) { metinler.forEach((m, i) => depo.set(anahtar(rol, m), coz(b64[i]))); }
export function geriYukle() { try { const v = JSON.parse(localStorage.getItem(ANAHTAR)); if (v) yukle(v, { sakla: false }); } catch { /* kayıt yok ya da bozuk */ } return bilgi; }
/** Kullanıcının kendi sonucu yoksa siteyle gelen örnek proje sonucunu açar. Kaldırıldıysa yeniden açmaz. */
export async function ornekYukle() {
  try {
    if (bilgi || localStorage.getItem(ANAHTAR) === 'null') return;
    const y = await fetch(new URL('../../bilge/ornek-sonuc.json', import.meta.url), { signal: AbortSignal.timeout(60000) }), v = y.ok ? await y.json() : null;
    if (v && !bilgi && localStorage.getItem(ANAHTAR) !== 'null') yukle(v, { sakla: false }).ornek = true;
  } catch { /* dosya yok ya da depolama kapalı */ }
}
export function temizle({ hazirKalsin = false } = {}) { depo.clear(); bilgi = null; try { hazirKalsin ? localStorage.removeItem(ANAHTAR) : localStorage.setItem(ANAHTAR, 'null'); } catch { /* depolama kapalı */ } }
export const varMi = (rol, metin) => depo.has(anahtar(rol, metin));

/** Kosinüs benzerliği; vektörlerden biri yoksa null döner, tahmin üretmez. */
export function yakinlik(rolA, a, rolB, b) {
  const x = depo.get(anahtar(rolA, a)), y = depo.get(anahtar(rolB, b));
  if (!x || !y) return null;
  let t = 0, m = 0, n = 0;
  for (let i = 0; i < x.length; i++) { t += x[i] * y[i]; m += x[i] * x[i]; n += y[i] * y[i]; }
  return m && n ? t / Math.sqrt(m * n) : null;
}
