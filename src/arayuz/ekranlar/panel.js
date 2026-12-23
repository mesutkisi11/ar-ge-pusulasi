import { h, durum, simge } from '../yardimci.js';
import { ALANLAR, eksikAlanlar, tarih } from '../../cekirdek/metin.js';
import { izlenebilirlik } from '../../cekirdek/izlenebilirlik.js';
import { ogeleri } from '../../cekirdek/model.js';
import { crossrefGuncelMi } from '../../cekirdek/doi.js';
import { programBul } from '../../cekirdek/programlar.js';
import { haritaSvg } from '../harita.js';
import { ornekProje } from '../../veri/ornek-proje.js';
const ORNEK = ornekProje();

const jsonAc = h`<label class="dugme">JSON dosyasından aç<input type="file" accept=".json,application/json" data-dosya="json" hidden></label>`;
export const motorKutusu = (s) => h`<section class="motor"><div><h2>Analiz motoru: ${s.motor === 'bilge' ? 'BİLGE modu' : 'Temel MVP'}</h2><p>${s.motor === 'bilge' ? `Kural tabanlı kontrollere BİLGE Embedding yakınlıkları eklenir. ${s.bilge.aciklama}.` : `Kural tabanlı, yerel analiz. Şu anda yapay zekâ modeli kullanılmıyor. ${s.bilge.aciklama}.`}</p></div><a class="dugme" href="#bilge">BİLGE ekranını aç</a></section>`;

const bosPanel = () => h`<section class="karsilama"><div>
    <h1>Projenizin hedeften çıktıya giden yolunu görün</h1>
    <p>AR-GE Pusulası hedeflerinizi, kaynaklarınızı, yöntemlerinizi ve çıktılarınızı birbirine bağlar; kopuk kalan yerleri gösterir. Projeyi sizin yerinize yazmaz.</p>
    <div class="dizi"><button class="birincil" data-is="ornek">Örnek projeyi yükle</button><button data-is="pusula">AR-GE Pusulası projesini aç</button><button data-is="yeni">Yeni proje oluştur</button>${jsonAc}</div></div>
  <figure>${haritaSvg(ORNEK, izlenebilirlik(ORNEK), { W: 860, etkilesimli: false })}<figcaption>Örnek projenin haritası. Kırmızı kutular eksik ilişkileri gösterir.</figcaption></figure></section>`;

export function panel(s) {
  const p = s.proje;
  if (!p) return h`${bosPanel()}${motorKutusu(s)}`;
  const izl = izlenebilirlik(p), eksikAlan = eksikAlanlar(p), kay = ogeleri(p, 'kaynak'), hedef = ogeleri(p, 'hedef').length;
  const kayitli = kay.filter((k) => crossrefGuncelMi(k) && k.crossref.durum === 'bulundu').length;
  const olcu = (ad, a, b, metin = '') => h`<li><span>${ad}</span><b>${a} / ${b}${metin}</b><progress max="${b || 1}" value="${a}" aria-label="${ad}"></progress></li>`;
  return h`<header class="ekran-bas"><div><h1>${p.ad || 'Adsız proje'}</h1><p>${programBul(p.program)?.ad ?? 'Program seçilmedi'}${p.ornek ? '. Temsili örnek proje, gizli bilgi içermez.' : ''}</p></div></header>
  <div class="ozet-izgara">
    <section class="ozet-harita"><div class="bolum-bas"><h2>Bilimsel İzlenebilirlik Haritası</h2><a href="#harita">Haritayı aç</a></div>
      <p class="buyuk ${izl.eksik.length ? 'kirmizi' : ''}">${izl.eksik.length ? `${izl.eksik.length} ilişki eksik` : izl.baglar.length ? 'Eksik ilişki bulunmadı' : 'Henüz ilişki kurulmadı'}</p>
      <a class="kucuk-harita" href="#harita" aria-hidden="true" tabindex="-1">${haritaSvg(p, izl, { W: 900, etkilesimli: false })}</a></section>
    <section class="gelisim"><h2>Yapılacaklar</h2>
      ${p.analiz ? (s.isler.length ? h`<ul class="isler">${s.isler.slice(0, 7).map((k) => h`<li>${simge(k.sonuc)}<button class="baglanti" data-is="duzelt" data-v="${k.anahtar}">${k.ad}</button></li>`)}</ul>${s.isler.length > 7 ? h`<button class="baglanti" data-is="duzelt">Kalan ${s.isler.length - 7} işi de göster</button>` : ''}` : h`<p>Kurallar giderilecek bir şey bulmadı.</p>`) : h`<p>Yapılacaklar analizden sonra burada listelenir.</p>`}
      <h2 class="ikinci">Geliştirme durumu</h2><ul class="olcumler">${olcu('Proje alanları', ALANLAR.length - eksikAlan.length, ALANLAR.length, ' dolu')}${olcu('Çıktıya ulaşan hedefler', izl.ciktiyaUlasan.length, hedef)}${olcu('Crossref’te bulunan kaynaklar', kayitli, kay.length)}</ul></section>
  </div>
  <section><div class="bolum-bas"><h2>Projeler</h2><div class="dizi"><button data-is="yeni">Yeni proje oluştur</button><button data-is="ornek">Örnek projeyi yükle</button><button data-is="pusula">AR-GE Pusulası projesini aç</button>${jsonAc}</div></div>
    <div class="kaydir"><table class="projeler"><thead><tr><th>Proje</th><th>Program</th><th>Alanlar</th><th>Eksik ilişki</th><th>Son değişiklik</th><th><span class="gizli">İşlemler</span></th></tr></thead><tbody>
    ${s.projeler.map((x) => { const e = izlenebilirlik(x).eksik.length; return h`<tr class="${x.id === p.id ? 'secili' : ''}"><td><button class="baglanti" data-is="ac" data-v="${x.id}">${x.ad || 'Adsız proje'}</button></td><td>${programBul(x.program)?.ad ?? 'Seçilmedi'}</td><td>${ALANLAR.length - eksikAlanlar(x).length} / ${ALANLAR.length}</td><td>${e ? durum('eksik', String(e)) : durum(x.baglar.length ? 'tamam' : 'bekliyor', x.baglar.length ? 'Yok' : 'İlişki kurulmadı')}</td><td>${tarih(x.guncelleme)}</td><td><button class="baglanti sil" data-is="proje-sil" data-v="${x.id}">Sil</button></td></tr>`; })}
    </tbody></table></div></section>${motorKutusu(s)}`;
}
