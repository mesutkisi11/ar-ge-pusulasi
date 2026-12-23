// Değiştirilebilir model adaptörü. Her motor üç işlev sağlar:
//   durum()          -> { hazir, kaynak: 'canli' | 'kayitli' | null, aciklama, model }
//   analiz(proje)    -> analiz sonucu
//   hazirla(proje)   -> gerekiyorsa modelden eksik vektörleri alır
import { analizEt } from '../cekirdek/moduller.js';
import { ogeleri } from '../cekirdek/model.js';
import { bosMu } from '../cekirdek/metin.js';
import * as V from './vektor.js';

/** Projede modelin göreceği metinler, role göre. Colab iş dosyası da buradan üretilir. */
export function isMetinleri(p) {
  const m = (t) => ogeleri(p, t).map((o) => o.baslik.trim()).filter((x) => !bosMu(x)), tek = (l) => [...new Set(l)];
  return {
    sorgu: tek([...m('iddia'), ...m('hedef')]),
    belge: tek([...m('kaynak'), ...ogeleri(p, 'kaynak').flatMap((k) => k.pasajlar ?? [])]),
    sts: tek(['hedef', 'yontem', 'deney', 'paket', 'cikti'].flatMap(m)),
  };
}
export const isDosyasi = (p) => ({ tur: 'bilge-is', surum: 1, proje: p.ad, zaman: new Date().toISOString(), metinler: isMetinleri(p) });
export const eksikVektor = (p) => Object.entries(isMetinleri(p)).flatMap(([rol, l]) => l.filter((x) => !V.varMi(rol, x)).map((x) => [rol, x]));

/** İki öğe arasındaki BİLGE yakınlığı; hesaplanmamışsa null. */
export function ogeYakinligi(a, b) {
  const [ust, alt] = a.tur === 'iddia' ? [a, b] : [b, a];
  if (ust.tur === 'iddia' && (alt.tur === 'kaynak' || alt.tur === 'hedef')) return alt.tur === 'kaynak' ? V.yakinlik('sorgu', ust.baslik, 'belge', alt.baslik) : V.yakinlik('sorgu', ust.baslik, 'sorgu', alt.baslik);
  return V.yakinlik('sts', a.baslik, 'sts', b.baslik);
}

export const kuralMotoru = {
  kimlik: 'kural', ad: 'Temel MVP',
  async durum() { return { hazir: true, kaynak: null, aciklama: 'Kural tabanlı, yerel analiz' }; },
  async hazirla() {}, async analiz(p) { return { ...analizEt(p), motor: 'kural', model: null }; },
};

const istek = async (yol, secenek) => {
  const y = await fetch(yol, { ...secenek, signal: AbortSignal.timeout(60000) });
  if (!y.headers.get('content-type')?.includes('json')) throw new Error('kopru-yok');
  const v = await y.json();
  if (!y.ok) throw new Error(v.hata || `Sunucu ${y.status} yanıtı verdi.`);
  return v;
};
export const bilgeMotoru = {
  kimlik: 'bilge', ad: 'BİLGE modu', canli: false,
  async durum() {
    let c; try { c = await istek('./api/bilge/durum'); } catch { c = { hazir: false }; }
    this.canli = !!c.hazir;
    if (c.hazir) return { ...c, kaynak: 'canli' };
    if (V.bilgi) return { hazir: true, kaynak: 'kayitli', model: V.bilgi.model, zaman: V.bilgi.zaman, aciklama: 'Kayıtlı BİLGE sonucu kullanılıyor' };
    return { hazir: false, kaynak: null, aciklama: 'BİLGE sonucu yüklenmedi' };
  },
  async hazirla(p) {
    if (!this.canli) return;
    const eksik = eksikVektor(p);
    for (const rol of ['sorgu', 'belge', 'sts']) {
      const l = eksik.filter(([r]) => r === rol).map(([, x]) => x);
      for (let i = 0; i < l.length; i += 32) { const g = l.slice(i, i + 32); V.ekle(rol, g, (await istek('./api/bilge/vektor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rol, metinler: g }) })).vektorler); }
    }
  },
  async analiz(p) {
    const d = await this.durum();
    if (!d.hazir) throw new Error(`BİLGE modu çalışmıyor: ${d.aciklama}.`);
    await this.hazirla(p);
    return { ...analizEt(p), motor: 'bilge', model: d.model, modelKaynagi: d.kaynak, modelZamani: d.zaman ?? null };
  },
};
export const MOTORLAR = { kural: kuralMotoru, bilge: bilgeMotoru };
