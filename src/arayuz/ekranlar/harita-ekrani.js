import { h, durum, simge } from '../yardimci.js';
import { TURLER, ogeBul, kodlar } from '../../cekirdek/model.js';
import { izlenebilirlik } from '../../cekirdek/izlenebilirlik.js';
import { haritaSvg } from '../harita.js';
import { bagSecici } from '../baglar.js';
import { girdi } from './proje.js';

export const haritaAlani = (s, W) => haritaSvg(s.proje, izlenebilirlik(s.proje), { W, secili: s.secili, sadeceEksik: s.sadeceEksik, seciliBag: s.seciliBag });
export function haritaOzeti(p) {
  const i = izlenebilirlik(p);
  return h`<span><b>${i.baglar.length}</b> kurulu ilişki</span><span class="${i.eksik.length ? 'kirmizi' : ''}"><b>${i.eksik.length}</b> eksik ilişki</span><span><b>${i.uyari.length}</b> boşta öğe</span>`;
}
export function detay(s) {
  const p = s.proje, izl = izlenebilirlik(p), o = ogeBul(p, s.secili), kod = kodlar(p), kapat = h`<button class="baglanti" data-is="sec" data-v="">Kapat</button>`;
  if (s.seciliBag) {
    const [a, b] = s.seciliBag.map((x) => ogeBul(p, x));
    if (a && b) return h`<div class="bolum-bas"><h2>${kod[a.id]} ve ${kod[b.id]} bağlantısı</h2>${kapat}</div><p><b>${TURLER[a.tur].ad}:</b> ${a.baslik}</p><p><b>${TURLER[b.tur].ad}:</b> ${b.baslik}</p><button data-is="bag-kaldir" data-v="${a.id}" data-diger="${b.id}">Bağlantıyı kaldır</button>`;
  }
  if (!o) return h`<h2>Eksik ilişkiler</h2>${izl.bulgular.length ? h`<ul class="kontroller">${izl.bulgular.map((b) => h`<li>${simge(b.onem)}<div><button class="baglanti" data-is="sec" data-v="${b.dugum}">${b.baslik}</button><p>${b.neden}</p></div></li>`)}</ul>` : p.ogeler.length ? h`<p>Kurallar eksik bir ilişki bulmadı. Bu sonuç bağlantıların bilimsel olarak doğru olduğunu göstermez.</p>` : h`<p>Soldaki + düğmeleriyle ilk hedefinizi, yönteminizi ve çıktınızı ekleyin.</p>`}
    <div class="ipucu"><h3>Haritayı düzenleme</h3><ul><li>Satırdaki <b>+</b> yeni öğe ekler.</li><li>Bir kutuyu fareyle başka bir kutuya sürüklerseniz bağlanır.</li><li>Bir çizgiye tıklarsanız bağlantıyı kaldırabilirsiniz.</li><li><b>Ctrl+Z</b> son değişikliği geri alır.</li></ul></div>`;
  const bulgu = izl.bulgular.filter((x) => x.dugum === o.id);
  return h`<div class="bolum-bas"><h2>${kod[o.id]} ${TURLER[o.tur].ad}</h2>${kapat}</div>
  ${bulgu.map((x) => h`<div class="bulgu b-${x.onem}">${durum(x.onem, x.onem === 'eksik' ? 'Eksik ilişki' : 'Boşta')}<p>${x.neden}</p><p class="oneri"><span>Öneri</span> ${x.oneri}</p><button class="birincil" data-is="bagli-ekle" data-v="${o.id}" data-tur="${x.gerek}">Yeni ${TURLER[x.gerek].ad.toLocaleLowerCase('tr')} ekle ve bağla</button></div>`)}
  ${girdi(o, 'baslik', 'Başlık')}${o.tur === 'hedef' ? girdi(o, 'olcut', 'Ölçülebilir değer') : o.tur === 'deney' ? girdi(o, 'olcut', 'Kabul ölçütü') : ''}
  ${o.tur === 'hedef' ? h`<p class="yol">${izl.ciktiyaUlasan.includes(o.id) ? 'Bu hedef bir çıktıya ulaşıyor.' : 'Bu hedeften çıktıya giden yol kopuk.'}</p>` : ''}
  <h3>Bağlantılar</h3>${bagSecici(p, o, kod)}<button class="baglanti sil" data-is="oge-sil" data-v="${o.id}">${kod[o.id]} öğesini sil</button>`;
}
export const harita = (s) => h`<header class="ekran-bas"><div><h1>Bilimsel İzlenebilirlik Haritası</h1><p>İlişkiler sizin girdiğiniz bilgilerden ve açık kurallardan kurulur; BİLGE çıkarımı değildir.</p></div><div class="harita-ozet" aria-live="polite">${haritaOzeti(s.proje)}</div></header>
  <div class="harita-arac"><div class="anahtar" role="group" aria-label="Görünüm"><button aria-pressed="${String(!s.sadeceEksik)}" data-is="suz" data-v="">Bütün ilişkiler</button><button aria-pressed="${String(s.sadeceEksik)}" data-is="suz" data-v="1">Yalnızca sorunlar</button></div>
    <ul class="gosterge"><li><i class="g-var"></i>Kurulu ilişki</li><li><i class="g-yok"></i>Eksik ilişki</li><li><i class="g-bosta"></i>Boşta öğe</li></ul><button class="kucuk" data-is="genis" aria-pressed="${String(s.genis)}">${s.genis ? 'Menüyü göster' : 'Sunum görünümü'}</button></div>
  <div class="harita-izgara"><div class="harita-alan" id="harita-alan" tabindex="-1"></div><aside class="detay" id="detay" aria-label="Seçilen öğe">${detay(s)}</aside></div>`;
