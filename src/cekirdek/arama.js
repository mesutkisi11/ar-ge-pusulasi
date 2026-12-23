// Metni pasajlara bölme ve sözcük eşleşmesine dayalı arama (BM25). Model kullanmaz.
import { kucuk } from './metin.js';

const DUR = new Set('ve veya ile için bir bu şu o da de ki mi mı en çok daha gibi olan olarak ise her ne kadar the of and to in a is for on with that by are as an be'.split(' '));
/** Türkçe eklerin etkisini azaltmak için sözcüklerin ilk beş harfi alınır. */
export const kokler = (s) => (kucuk(s).match(/[\p{L}\p{N}]+/gu) || []).filter((w) => w.length > 1 && !DUR.has(w)).map((w) => w.slice(0, 5));

export function sozcukPuanla(soru, belgeler) {
  const d = belgeler.map(kokler), N = d.length, ort = d.reduce((a, x) => a + x.length, 0) / (N || 1) || 1, q = [...new Set(kokler(soru))];
  const df = Object.fromEntries(q.map((w) => [w, d.filter((x) => x.includes(w)).length]));
  return d.map((x) => q.reduce((t, w) => { const f = x.filter((y) => y === w).length; return f ? t + Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5)) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * x.length / ort)) : t; }, 0));
}

const EN_COK = 150;
/** Yaklaşık 90 sözcüklük, cümle sınırında biten pasajlar. */
export function pasajla(metin, hedef = 90) {
  const cumleler = String(metin).replace(/-\n(?=\p{Ll})/gu, '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[\p{Lu}\d"(])/u), sonuc = [];
  let s = '', n = 0;
  for (const c of cumleler) {
    const w = c.split(' ').length;
    if (n && n + w > hedef * 1.4) { sonuc.push(s); s = ''; n = 0; }
    if (w > hedef * 2) { const l = c.split(' '); while (l.length) sonuc.push(l.splice(0, hedef).join(' ')); continue; }
    s += (s ? ' ' : '') + c; n += w;
    if (n >= hedef) { sonuc.push(s); s = ''; n = 0; }
  }
  if (s) sonuc.push(s);
  return { pasajlar: sonuc.filter((x) => x.length > 30).slice(0, EN_COK), kirpildi: sonuc.length > EN_COK };
}
