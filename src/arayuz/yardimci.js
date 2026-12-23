// Güvenli HTML şablonu: araya giren her değer kaçışlanır; yalnızca h`…` çıktısı işaretleme sayılır.
class Ham { constructor(s) { this.s = s; } toString() { return this.s; } }
export const kacis = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ac = (v) => (v instanceof Ham ? v.s : Array.isArray(v) ? v.map(ac).join('') : v === false || v == null ? '' : kacis(v));
export const h = (p, ...d) => new Ham(p.reduce((a, s, i) => a + s + (i < d.length ? ac(d[i]) : ''), ''));

export const ham = (s) => new Ham(s);

const CIZIM = {
  tamam: '<path d="M4 8.5l2.8 2.8L12.2 5"/>', eksik: '<path d="M8 3.5v5.5M8 12v.6"/>', uyari: '<path d="M4 8h8"/>',
  bekliyor: '<path d="M8 4.5V8l2.4 1.6"/>', elle: '<path d="M4 11.8l.6-2.4 5.6-5.6 1.8 1.8-5.6 5.6z"/>',
};
export const SONUC_ADI = { tamam: 'Tamam', eksik: 'Eksik', uyari: 'Gözden geçir', bekliyor: 'Yapılmadı', elle: 'Siz doğrulayın' };
export const simge = (s) => new Ham(`<svg class="simge s-${s}" viewBox="0 0 16 16" aria-hidden="true">${CIZIM[s]}</svg>`);
export const durum = (s, metin = SONUC_ADI[s]) => h`<span class="durum d-${s}">${simge(s)}${metin}</span>`;
/** Pusula gülü: uygulamanın kendi motifi. Her uç, ışık alan ve gölgede kalan iki yüzden oluşur. */
export const pusulaGulu = () => {
  const n = (r, a) => `${(200 + r * Math.sin((a * Math.PI) / 180)).toFixed(1)} ${(200 - r * Math.cos((a * Math.PI) / 180)).toFixed(1)}`;
  const uc = (a, r, ic, acik, koyu) => `<path fill="${acik}" d="M200 200L${n(ic, a - 45)}L${n(r, a)}z"/><path fill="${koyu}" d="M200 200L${n(r, a)}L${n(ic, a + 45)}z"/>`;
  const cizgi = Array.from({ length: 72 }, (_, i) => `M${n(i % 9 ? 187 : 181, i * 5)}L${n(194, i * 5)}`).join('');
  return ham(`<svg class="gul" viewBox="0 0 400 400" aria-hidden="true"><g fill="none" stroke="#7f97cc"><circle cx="200" cy="200" r="197" stroke-width="1.5"/><circle cx="200" cy="200" r="124" stroke-width="1" opacity=".55"/><path d="${cizgi}" stroke-width="1.6"/></g><g class="gul-ibre">${[45, 135, 225, 315].map((a) => uc(a, 122, 44, '#6f8bc9', '#2c4a8c')).join('')}${[90, 180, 270].map((a) => uc(a, 176, 46, '#f3f6fd', '#93a9d8')).join('')}${uc(0, 176, 46, '#f0495a', '#b3192b')}<circle cx="200" cy="200" r="13" fill="#0e2147" stroke="#f3f6fd" stroke-width="4"/></g></svg>`);
};
/** BİLGE künyesi. Logo resmî basın kitindeki özgün dosyadır, değiştirilmez; yalnızca BİLGE'den söz edilen yerde kullanılır. */
export const bilgeKunyesi = () => h`<div class="bilge-kunye"><img src="./varlik/bilge-yatay-renkli.png" alt="TÜBİTAK BİLGE" width="150" height="64"><p>Bilge ile geliştirilmiştir. <a href="https://bilge.gov.tr/license" target="_blank" rel="noopener noreferrer">Lisans</a><br><span class="yardim">Logo kullanılan modeli gösterir; ortaklık veya onay anlamına gelmez.</span></p></div>`;
export const MARKA = new Ham('<svg class="marka-isaret" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M20 3v5M20 32v5M3 20h5M32 20h5" stroke="currentColor" stroke-width="2.5"/><path d="M29 11 22.4 22.4 17.6 17.6z" fill="#e5384a"/><path d="M11 29l6.6-11.4 4.8 4.8z" fill="currentColor"/></svg>');
