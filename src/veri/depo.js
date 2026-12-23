// Projeler yalnızca bu tarayıcıda (localStorage) saklanır.
const ANAHTAR = 'arge-pusulasi:v1';
export let kalici = true;
export function oku() {
  try { const v = JSON.parse(localStorage.getItem(ANAHTAR)); if (Array.isArray(v?.projeler)) return v; } catch { kalici = false; }
  return { projeler: [], aktif: null };
}
export function yaz(v) {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(v)); kalici = true; } catch { kalici = false; }
  return kalici;
}
export function sil() { try { localStorage.removeItem(ANAHTAR); } catch { /* depolama kapalı */ } }

/** Dışarıdan gelen JSON'u bilinen alanlara indirger. */
export function projeAl(metin, { bosProje, TURLER, kimlik }) {
  const h = JSON.parse(metin), p = bosProje(String(h.ad ?? ''));
  const s = (v) => String(v ?? '').slice(0, 20000);
  p.program = s(h.program); p.butceLimiti = s(h.butceLimiti);
  for (const a of Object.keys(p.alanlar)) p.alanlar[a] = s(h.alanlar?.[a]);
  const yeni = {};
  for (const o of Array.isArray(h.ogeler) ? h.ogeler : []) {
    if (!Object.hasOwn(TURLER, o?.tur)) continue;
    const id = (yeni[o.id] = kimlik()), t = { id, tur: o.tur, baslik: s(o.baslik) };
    for (const a of ['aciklama', 'olcut', 'yazarlar', 'yil', 'doi', 'url', 'basla', 'bitir', 'katki', 'risk', 'bplani']) if (o[a] != null) t[a] = s(o[a]);
    if (o.tur === 'kaynak' && Array.isArray(o.pasajlar)) { t.pasajlar = o.pasajlar.slice(0, 150).map(s); t.kanitlar = Array.isArray(o.kanitlar) ? o.kanitlar.map((x) => ({ iddia: String(x?.iddia ?? ''), metin: s(x?.metin) })) : []; }
    if (o.tur === 'iddia') t.altTur = o.altTur === 'soru' ? 'soru' : 'iddia';
    p.ogeler.push(t);
  }
  for (const t of p.ogeler) if (t.kanitlar) t.kanitlar = t.kanitlar.filter((x) => yeni[x.iddia]).map((x) => ({ ...x, iddia: yeni[x.iddia] }));
  p.baglar = (Array.isArray(h.baglar) ? h.baglar : []).filter((b) => yeni[b?.[0]] && yeni[b?.[1]]).map(([a, b]) => [yeni[a], yeni[b]]);
  p.butce = (Array.isArray(h.butce) ? h.butce : []).map((b) => ({ id: kimlik(), kalem: s(b?.kalem), tutar: Number(b?.tutar) || '', gerekce: s(b?.gerekce), paket: yeni[b?.paket] ?? '' }));
  return p;
}
