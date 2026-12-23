import { h, durum, simge, bilgeKunyesi } from '../yardimci.js';
import { ALANLAR, eksikAlanlar, tarih } from '../../cekirdek/metin.js';
import { izlenebilirlik } from '../../cekirdek/izlenebilirlik.js';
import { ogeleri, bagliMi, kodlar, TURLER, SIRA } from '../../cekirdek/model.js';
import { iddiaYakinliklari } from './analiz.js';
import { crossrefGuncelMi } from '../../cekirdek/doi.js';
import { programBul } from '../../cekirdek/programlar.js';
import { haritaSvg } from '../harita.js';
import { ornekProje } from '../../veri/ornek-proje.js';
const ORNEK = ornekProje();

const jsonAc = h`<label class="dugme sade">JSON dosyasından aç<input type="file" accept=".json,application/json" data-dosya="json" hidden></label>`;
export const motorKutusu = (s) => h`<section class="motor"><div><h2>Analiz motoru: ${s.motor === 'bilge' ? 'BİLGE modu' : 'Temel MVP'}</h2><p>${s.motor === 'bilge' ? `Kural tabanlı kontrollere BİLGE Embedding yakınlıkları eklenir. ${s.bilge.aciklama}.` : `Kural tabanlı, yerel analiz. Şu anda yapay zekâ modeli kullanılmıyor. ${s.bilge.aciklama}.`}</p></div><a class="dugme" href="#bilge">BİLGE ekranını aç</a></section>`;

/** İddiaların BİLGE'ye göre en yakın kaynağı. Vektör yoksa motor kutusu gösterilir, sonuç uydurulmaz. */
function bilgeOzeti(s) {
  const p = s.proje, l = s.motor === 'bilge' ? iddiaYakinliklari(p) : [], kod = kodlar(p); if (!l.length) return motorKutusu(s);
  const kaynakli = l.filter((a) => a.k.some((k) => bagliMi(p, a.o.id, k.x.id))), uyan = kaynakli.filter((a) => bagliMi(p, a.o.id, a.k[0].x.id)).length;
  return h`<section><div class="bolum-bas"><h2>BİLGE ne buldu?</h2><a href="#bilge">BİLGE ekranını aç</a></div>
    ${kaynakli.length ? h`<p>Kaynağa bağladığınız ${kaynakli.length} iddianın ${uyan} tanesinde anlamca en yakın kaynak, sizin bağladığınız kaynak.</p>` : ''}
    <div class="kaydir"><table class="yakinlik"><thead><tr><th>İddia veya soru</th><th>Anlamca en yakın kaynak</th><th>Yakınlık</th><th>Haritada</th></tr></thead><tbody>${l.map(({ o, k: [e] }) => h`<tr><td><b>${kod[o.id]}</b> ${o.baslik}</td><td><b>${kod[e.x.id]}</b> ${e.x.baslik}</td><td>${e.puan.toFixed(2)}</td><td>${bagliMi(p, o.id, e.x.id) ? durum('tamam', 'Bağlı') : durum('bekliyor', 'Bağlı değil')}</td></tr>`)}</tbody></table></div>
    <p class="yardim">Kayıtlı BİLGE sonucu, yalnızca başlıkları karşılaştırır. Yakınlık, kaynağın iddiayı desteklediğini göstermez; kararı siz verirsiniz.</p>${bilgeKunyesi()}</section>`;
}

const ADIMLAR = [['Projenizi girin', 'Alanları doldurun veya PDF ve TXT dosyasından aktarın.'], ['Kopuk yeri görün', 'Harita, kaynaktan çıktıya eksik kalan bağlantıyı gösterir.'], ['Düzeltip raporlayın', 'Eksiği siz giderirsiniz; analiz ve rapor hemen güncellenir.']];
const bosPanel = () => h`<section class="karsilama">
    <h1>Projenizin hedeften çıktıya giden yolunu görün</h1>
    <div class="k-alt"><p>AR-GE Pusulası hedeflerinizi, kaynaklarınızı, yöntemlerinizi ve çıktılarınızı birbirine bağlar; kopuk kalan yerleri gösterir. Projeyi sizin yerinize yazmaz.</p>
    <div class="dizi"><button class="birincil" data-is="ornek">Örnek projeyi yükle</button><button data-is="yeni">Yeni proje oluştur</button><button class="sade" data-is="pusula">AR-GE Pusulası projesini aç</button>${jsonAc}</div></div>
  <figure class="kaydir" tabindex="0" aria-label="Örnek projenin haritası">${haritaSvg(ORNEK, izlenebilirlik(ORNEK), { W: 1100, etkilesimli: false })}</figure><p class="yardim">Örnek projenin haritası. Kırmızı kutular eksik ilişkileri gösterir.</p></section>
  <section><h2>Nasıl çalışır?</h2><ol class="adimlar">${ADIMLAR.map(([a, b]) => h`<li><h3>${a}</h3><p>${b}</p></li>`)}</ol><a href="#hakkinda">Projenin amacı, hedefleri ve test sonuçları</a></section>`;

/** Kaynaktan çıktıya yedi durak. Eksik ilişkinin beklendiği durak kırmızı gösterilir. */
function rota(p, izl) {
  const kod = kodlar(p), ilk = izl.eksik[0];
  const durak = (t) => { const n = ogeleri(p, t).length, e = izl.eksik.filter((x) => x.gerek === t).length; return h`<li class="${e ? 'kopuk' : n ? '' : 'yok'}"><b>${n}</b><span>${TURLER[t].cogul}</span>${e ? h`<em>${e} ilişki eksik</em>` : n ? '' : h`<em>Henüz yok</em>`}</li>`; };
  return h`<section class="rota"><div class="bolum-bas"><p class="buyuk ${ilk ? 'kirmizi' : ''}">${ilk ? `${izl.eksik.length} ilişki eksik` : izl.baglar.length ? 'Eksik ilişki bulunmadı' : 'Henüz ilişki kurulmadı'}</p><a class="dugme" href="#harita">Haritayı aç</a></div>
    ${ilk ? h`<p>${kod[ilk.dugum]} için ${ilk.kisa}${izl.eksik.length > 1 ? `, ${izl.eksik.length - 1} eksik daha var` : ''}.</p>` : ''}
    <ol aria-label="Kaynaktan çıktıya proje rotası">${SIRA.map(durak)}</ol></section>`;
}

export function panel(s) {
  const p = s.proje;
  if (!p) return h`${bosPanel()}${motorKutusu(s)}`;
  const izl = izlenebilirlik(p), eksikAlan = eksikAlanlar(p), kay = ogeleri(p, 'kaynak'), hedef = ogeleri(p, 'hedef').length;
  const kayitli = kay.filter((k) => crossrefGuncelMi(k) && k.crossref.durum === 'bulundu').length;
  const olcu = (ad, a, b, metin = '') => h`<li><span>${ad}</span><b>${a} / ${b}${metin}</b><progress max="${b || 1}" value="${a}" aria-label="${ad}"></progress></li>`;
  return h`<header class="ekran-bas"><div><h1>${p.ad || 'Adsız proje'}</h1><p>${p.hazir === 'pusula' ? h`Uygulamanın kendi projesi. <a href="#hakkinda">Proje hakkında</a>` : programBul(p.program)?.ad ?? 'Program seçilmedi'}${p.ornek ? '. Temsili örnek proje, gizli bilgi içermez.' : ''}</p></div></header>
  ${rota(p, izl)}
  <div class="ozet-izgara">
    <section><h2>Yapılacaklar</h2>
      ${p.analiz ? (s.isler.length ? h`<ul class="isler">${s.isler.slice(0, 7).map((k) => h`<li>${simge(k.sonuc)}<button class="baglanti" data-is="duzelt" data-v="${k.anahtar}">${k.ad}</button></li>`)}</ul>${s.isler.length > 7 ? h`<button class="baglanti" data-is="duzelt">Kalan ${s.isler.length - 7} işi de göster</button>` : ''}` : h`<p>Kurallar giderilecek bir şey bulmadı.</p>`) : h`<p>Yapılacaklar analizden sonra burada listelenir.</p>`}
    </section><section><h2>Geliştirme durumu</h2><ul class="olcumler">${olcu('Proje alanları', ALANLAR.length - eksikAlan.length, ALANLAR.length, ' dolu')}${olcu('Çıktıya ulaşan hedefler', izl.ciktiyaUlasan.length, hedef)}${olcu('Crossref’te bulunan kaynaklar', kayitli, kay.length)}</ul></section>
  </div>
  ${p.ogeler.length ? h`<section class="ozet-harita"><div class="bolum-bas"><h2>Bilimsel İzlenebilirlik Haritası</h2></div><a class="kucuk-harita" href="#harita" aria-hidden="true" tabindex="-1">${haritaSvg(p, izl, { W: 1100, etkilesimli: false })}</a></section>` : ''}
  ${bilgeOzeti(s)}
  <section><div class="bolum-bas"><h2>Projeler</h2><div class="dizi"><button data-is="yeni">Yeni proje oluştur</button><button class="sade" data-is="ornek">Örnek projeyi yükle</button><button class="sade" data-is="pusula">AR-GE Pusulası projesini aç</button>${jsonAc}</div></div>
    <div class="kaydir"><table class="projeler"><thead><tr><th>Proje</th><th>Program</th><th>Alanlar</th><th>Eksik ilişki</th><th>Son değişiklik</th><th><span class="gizli">İşlemler</span></th></tr></thead><tbody>
    ${s.projeler.map((x) => { const e = izlenebilirlik(x).eksik.length; return h`<tr class="${x.id === p.id ? 'secili' : ''}"><td><button class="baglanti" data-is="ac" data-v="${x.id}">${x.ad || 'Adsız proje'}</button></td><td>${programBul(x.program)?.ad ?? 'Seçilmedi'}</td><td>${ALANLAR.length - eksikAlanlar(x).length} / ${ALANLAR.length}</td><td>${e ? durum('eksik', String(e)) : durum(x.baglar.length ? 'tamam' : 'bekliyor', x.baglar.length ? 'Yok' : 'İlişki kurulmadı')}</td><td>${tarih(x.guncelleme)}</td><td><button class="baglanti sil" data-is="proje-sil" data-v="${x.id}">Sil</button></td></tr>`; })}
    </tbody></table></div></section>`;
}
