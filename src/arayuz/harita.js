// Bilimsel İzlenebilirlik Haritası çizimi: her tür bir satır, eksik ilişki kırmızı kesikli boş kutu.
import { TURLER, SIRA } from '../cekirdek/model.js';
import { zincir } from '../cekirdek/izlenebilirlik.js';
import { ham, kacis } from './yardimci.js';

const ETIKET = 118, YUK = 56, ARA = 40, UST = 14;
let olcer;
function genislik(s, punto) {
  try { olcer ??= document.createElement('canvas').getContext('2d'); olcer.font = `500 ${punto}px Archivo, Arial, sans-serif`; return olcer.measureText(s).width; } catch { return s.length * punto * 0.54; }
}
function sar(metin, en, punto, satir) {
  const cikti = []; let s = '';
  for (const k of String(metin).split(/\s+/)) {
    const d = s ? `${s} ${k}` : k;
    if (s && genislik(d, punto) > en) { cikti.push(s); s = k; } else s = d;
  }
  if (s) cikti.push(s);
  if (cikti.length > satir) { cikti.length = satir; cikti[satir - 1] += '…'; }
  while (cikti.length && genislik(cikti.at(-1), punto) > en && cikti.at(-1).length > 3) cikti[cikti.length - 1] = cikti.at(-1).replace(/…$/, '').slice(0, -1).trimEnd() + '…';
  return cikti;
}

export function yerlesim(p, izl, W) {
  const satir = Object.fromEntries(SIRA.map((t) => [t, p.ogeler.filter((o) => o.tur === t).map((o) => ({ id: o.id, o, tur: t }))]));
  const bag = izl.baglar.map(([a, b]) => ({ a, b }));
  for (const e of izl.eksik) {
    const id = `bos:${e.kural}:${e.dugum}`;
    satir[e.gerek].push({ id, bos: true, sahip: e.dugum, tur: e.gerek, metin: `${izl.kod[e.dugum]} için ${e.kisa}` });
    const once = SIRA.indexOf(e.gerek) < SIRA.indexOf(p.ogeler.find((o) => o.id === e.dugum).tur);
    bag.push(once ? { a: id, b: e.dugum, bos: true } : { a: e.dugum, b: id, bos: true });
  }
  for (const t of izl.bosTurler) if (!satir[t].length) satir[t].push({ id: `tur:${t}`, bos: true, sahip: null, turBos: t, tur: t, metin: `Henüz ${TURLER[t].ad.toLocaleLowerCase('tr')} eklenmedi` });

  // Çaprazlamayı azaltmak için komşu ortalamasına göre sıralama
  const oran = {}, komsu = {};
  const konumla = (t) => satir[t].forEach((d, i) => { oran[d.id] = (i + 0.5) / satir[t].length; });
  SIRA.forEach(konumla);
  for (const { a, b } of bag) { (komsu[a] ??= []).push(b); (komsu[b] ??= []).push(a); }
  for (let tur = 0; tur < 6; tur++) for (const t of tur % 2 ? [...SIRA].reverse() : SIRA) {
    const ort = (d) => { const k = komsu[d.id] ?? []; return k.length ? k.reduce((x, y) => x + oran[y], 0) / k.length : oran[d.id]; };
    const o = new Map(satir[t].map((d) => [d, ort(d)]));
    satir[t].sort((x, y) => o.get(x) - o.get(y)); konumla(t);
  }
  const enCok = Math.max(...SIRA.map((t) => satir[t].length)), en = Math.max(W, ETIKET + enCok * 160 + 6);
  const alan = en - ETIKET - 6, dugum = {};
  SIRA.forEach((t, r) => {
    const n = satir[t].length, yuva = alan / n, w = Math.min(232, yuva - 16);
    satir[t].forEach((d, i) => { dugum[d.id] = Object.assign(d, { x: ETIKET + yuva * i + (yuva - w) / 2, y: UST + r * (YUK + ARA), w, r }); });
  });

  // Satır atlayan bağlar, aradaki satırın en yakın boşluğundan geçer.
  const bosluk = (r, x) => {
    const l = satir[SIRA[r]].map((d) => dugum[d.id]).sort((m, n) => m.x - n.x), aday = [];
    for (let i = 0; i <= l.length; i++) { const s = i ? l[i - 1].x + l[i - 1].w : ETIKET - 4, e = i < l.length ? l[i].x : en - 2; if (e - s > 8) aday.push(s + Math.min((e - s) / 2, i ? 60 : 1e4)); }
    return aday.reduce((m, n) => (Math.abs(n - x) < Math.abs(m - x) ? n : m), aday[0]);
  };
  const kullanim = {};
  for (const e of bag) {
    const a = dugum[e.a], b = dugum[e.b]; e.ara = [];
    for (let r = a.r + 1; r < b.r; r++) {
      const g = bosluk(r, (a.x + a.w / 2 + b.x + b.w / 2) / 2), k = `${r}:${Math.round(g)}`, n = (kullanim[k] = (kullanim[k] || 0) + 1);
      e.ara.push([g + (n % 2 ? -1 : 1) * Math.floor(n / 2) * 5, r]);
    }
  }
  const merkez = (d) => d.x + d.w / 2;
  const uc = (id, yon) => {
    const l = bag.filter((e) => e[yon] === id).sort((m, n) => (yon === 'a' ? (m.ara[0]?.[0] ?? merkez(dugum[m.b])) - (n.ara[0]?.[0] ?? merkez(dugum[n.b])) : (m.ara.at(-1)?.[0] ?? merkez(dugum[m.a])) - (n.ara.at(-1)?.[0] ?? merkez(dugum[n.a]))));
    const adim = Math.min(18, (dugum[id].w * 0.6) / Math.max(1, l.length));
    l.forEach((e, i) => { e[yon === 'a' ? 'x1' : 'x2'] = merkez(dugum[id]) + (i - (l.length - 1) / 2) * adim; });
  };
  Object.keys(dugum).forEach((id) => { uc(id, 'a'); uc(id, 'b'); });
  for (const e of bag) {
    let x = e.x1, y = dugum[e.a].y + YUK, d = `M${x.toFixed(1)} ${y}`;
    const git = (nx, ny) => { const o = (y + ny) / 2; d += `C${x.toFixed(1)} ${o} ${nx.toFixed(1)} ${o} ${nx.toFixed(1)} ${ny}`; x = nx; y = ny; };
    for (const [gx, r] of e.ara) { git(gx, UST + r * (YUK + ARA)); y += YUK; d += `V${y}`; }
    git(e.x2, dugum[e.b].y);
    e.d = d;
  }
  return { en, boy: UST + SIRA.length * YUK + (SIRA.length - 1) * ARA + 10, dugum: Object.values(dugum), bag, satir };
}

export function haritaSvg(p, izl, { W = 980, secili = null, sadeceEksik = false, etkilesimli = true, seciliBag = null } = {}) {
  const y = yerlesim(p, izl, W), vurgu = secili && p.ogeler.some((o) => o.id === secili) ? zincir(p, secili, izl) : null;
  const sorunlu = new Set(izl.bulgular.map((b) => b.dugum)), uyarili = new Set(izl.uyari.map((b) => b.dugum));
  const acik = (d) => (vurgu ? vurgu.has(d.id) || (d.bos && vurgu.has(d.sahip)) : sadeceEksik ? d.bos || sorunlu.has(d.id) : true);
  const soluk = Object.fromEntries(y.dugum.map((d) => [d.id, !acik(d)]));
  const kenar = (e) => `${etkilesimli && !e.bos ? `<path class="bag-alan" data-bagsec="${kacis(e.a)}|${kacis(e.b)}" d="${e.d}"><title>${kacis(`${izl.kod[e.a]} ile ${izl.kod[e.b]} bağlantısı`)}</title></path>` : ''}<path class="bag${e.bos ? ' bos' : ''}${soluk[e.a] || soluk[e.b] ? ' soluk' : vurgu ? ' vurgu' : ''}${seciliBag && seciliBag[0] === e.a && seciliBag[1] === e.b ? ' secili' : ''}" d="${e.d}"/>`;
  const kutu = (d) => {
    const sinif = `dugum${d.bos ? ' bos' : ''}${uyarili.has(d.id) ? ' bosta' : ''}${soluk[d.id] ? ' soluk' : ''}${secili === d.id ? ' secili' : ''}`;
    const kod = d.bos ? '' : izl.kod[d.id], metin = d.bos ? d.metin : d.o.baslik || 'Başlıksız', sol = d.bos ? 12 : 44;
    const l = sar(metin, d.w - sol - 8, 12.5, 3), y0 = d.y + YUK / 2 - ((l.length - 1) * 15) / 2 + 4.3;
    const ad = d.bos ? `Eksik ilişki: ${metin}` : `${kod} ${metin}, ${TURLER[d.tur].ad}${sorunlu.has(d.id) ? ' (sorun var)' : ''}`;
    return `<g class="${sinif}"${etkilesimli ? ` data-dugum="${kacis(d.bos ? d.sahip ?? '' : d.id)}" data-tur-ekle="${kacis(d.turBos ?? '')}" tabindex="0" role="button"` : ''}><title>${kacis(ad)}</title>`
      + `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${YUK}" rx="4"/>${kod ? `<path class="kod-zemin" d="M${d.x + 35} ${d.y + 1}H${d.x + 4}q-3 0 -3 3v${YUK - 8}q0 3 3 3h31z"/><text aria-hidden="true" class="kod" text-anchor="middle" x="${d.x + 18}" y="${d.y + YUK / 2 + 5}">${kod}</text>` : ''}`
      + l.map((s, i) => `<text aria-hidden="true" x="${d.x + sol}" y="${y0 + i * 15}">${kacis(s)}</text>`).join('') + '</g>';
  };
  const satirlar = SIRA.map((t, r) => {
    const ust = UST + r * (YUK + ARA), l = sar(TURLER[t].cogul, ETIKET - 44, 13, 2);
    return `<rect class="serit" x="0" y="${ust - 8}" width="${y.en}" height="${YUK + 16}"/>${l.map((s, i) => `<text class="satir-ad" x="8" y="${ust + YUK / 2 + 5 + (i - (l.length - 1) / 2) * 16}">${s}</text>`).join('')}`;
  }).join('');
  const ekleler = etkilesimli ? SIRA.map((t, r) => { const cy = UST + r * (YUK + ARA) + YUK / 2; return `<g class="ekle" data-serit="${t}" tabindex="0" role="button"><title>${TURLER[t].ad} ekle</title><circle cx="${ETIKET - 20}" cy="${cy}" r="12"/><path d="M${ETIKET - 25} ${cy}h10M${ETIKET - 20} ${cy - 5}v10"/></g>`; }).join('') : '';
  return ham(`<svg class="harita" viewBox="0 0 ${y.en} ${y.boy}" width="${y.en}" height="${y.boy}" role="group" aria-label="Bilimsel İzlenebilirlik Haritası">${satirlar}<g>${y.bag.filter((e) => !e.bos).map(kenar).join('')}${y.bag.filter((e) => e.bos).map(kenar).join('')}</g>${ekleler}${y.dugum.map(kutu).join('')}<path class="cekme" d=""/></svg>`);
}
