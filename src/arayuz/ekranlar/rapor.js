import { h, durum, simge } from '../yardimci.js';
import { ALANLAR, tarih, para, bosMu } from '../../cekirdek/metin.js';
import { ogeleri, kodlar, TURLER } from '../../cekirdek/model.js';
import { izlenebilirlik } from '../../cekirdek/izlenebilirlik.js';
import { programBul } from '../../cekirdek/programlar.js';
import { haritaSvg } from '../harita.js';
import { MODUL_DURUM } from './analiz.js';
import { doiDurumu } from './kaynaklar.js';

export function raporGovdesi(p) {
  const a = p.analiz, izl = izlenebilirlik(p), kod = kodlar(p), met = a.moduller.find((m) => m.id === 'metodoloji');
  const sorunlu = (m) => m.kontroller.filter((k) => ['eksik', 'uyari', 'bekliyor'].includes(k.sonuc));
  return h`<article class="rapor">
  <header><p>AR-GE Pusulası proje geliştirme raporu</p><h1>${p.ad || 'Adsız proje'}</h1><p>${programBul(p.program)?.ad ?? 'Program seçilmedi'}. Analiz: ${tarih(a.zaman)}.</p>${p.ornek ? h`<p>Temsili örnek proje; gizli bilgi içermez.</p>` : ''}</header>
  <section class="rapor-sonuc"><p><b>${a.toplam.eksik}</b> eksik madde</p><p><b>${a.toplam.uyari}</b> gözden geçirilecek madde</p><p><b>${izl.eksik.length}</b> eksik ilişki (eksik maddelere dahil)</p></section>
  <section><h2>Proje özeti</h2><p>${bosMu(p.alanlar.ozet) ? (bosMu(p.alanlar.amac) ? 'Özet ve amaç yazılmamış.' : p.alanlar.amac) : p.alanlar.ozet}</p></section>
  <section><h2>Tamamlanan ve eksik alanlar</h2><ul class="alan-listesi">${ALANLAR.map((x) => h`<li>${simge(x.dolu(p) ? 'tamam' : 'eksik')}${x.ad}${x.dolu(p) ? '' : ' (eksik)'}</li>`)}</ul></section>
  <section class="rapor-harita"><h2>Bilimsel İzlenebilirlik Haritası</h2>${haritaSvg(p, izl, { W: 980, etkilesimli: false })}
    ${izl.bulgular.length ? h`<ul class="kontroller">${izl.bulgular.map((b) => h`<li>${simge(b.onem)}<div><b>${b.baslik}</b> <span>(${p.ogeler.find((o) => o.id === b.dugum).baslik})</span><p>${b.neden}</p></div></li>`)}</ul>` : h`<p>${p.ogeler.length ? 'Kurallar eksik ilişki bulmadı.' : 'Haritada gösterilecek öğe yok.'}</p>`}
    <details class="yazdirilir"><summary>Haritadaki öğelerin tam listesi</summary><ul class="duz">${p.ogeler.map((o) => h`<li><b>${kod[o.id]}</b> ${TURLER[o.tur].ad}: ${o.baslik}</li>`)}</ul></details></section>
  <section><h2>Metodolojik eksiklikler</h2>${sorunlu(met).length ? h`<ul class="kontroller">${sorunlu(met).map((k) => h`<li>${simge(k.sonuc)}<div><b>${k.ad}</b><p>${k.detay}</p></div></li>`)}</ul>` : h`<p>Kurallar metodolojik eksik bulmadı.</p>`}</section>
  <section><h2>Kaynak kontrol sonuçları</h2>${ogeleri(p, 'kaynak').length ? h`<ul class="rapor-kaynak">${ogeleri(p, 'kaynak').map((k) => h`<li><div><b>${kod[k.id]} ${k.baslik}</b><p>${[k.yazarlar, k.yil, k.doi && `DOI: ${k.doi}`].filter(Boolean).join('. ')}</p>${(k.kanitlar ?? []).filter((x) => p.ogeler.some((o) => o.id === x.iddia)).map((x) => h`<blockquote><b>${kod[x.iddia]} için işaretlenen bölüm</b> ${x.metin}</blockquote>`)}</div><div class="dogrulama">${doiDurumu(k)}</div></li>`)}</ul>` : h`<p>Kaynak girilmemiş.</p>`}<p class="yardim">Geçerli bir DOI, yayının proje iddiasını desteklediğini tek başına göstermez.</p></section>
  <section><h2>İyileştirme önerileri</h2>${a.moduller.map((m) => { const l = sorunlu(m).filter((k) => k.oneri); return h`<div class="rapor-modul"><h3>${m.ad} ${durum(m.durum, MODUL_DURUM[m.durum])}</h3>${l.length ? h`<ul>${l.map((k) => h`<li><b>${k.ad}:</b> ${k.oneri}</li>`)}</ul>` : ''}</div>`; })}</section>
  <section><h2>Sizin doğrulamanız gerekenler</h2><ul class="kontroller elle">${a.moduller.flatMap((m) => m.kontroller.filter((k) => k.sonuc === 'elle')).map((k) => h`<li>${simge('elle')}<div>${k.ad}${k.detay ? h`<p>${k.detay}</p>` : ''}</div></li>`)}</ul></section>
  <section><h2>Bütçe</h2><p>${p.butce.length} kalem, toplam ${para(p.butce.reduce((t, b) => t + (Number(b.tutar) || 0), 0))}.</p></section>
  <section><h2>Analiz motoru ve sınırlılıklar</h2><p>${a.motor === 'bilge' ? `Kural tabanlı analiz ile ${a.model} yakınlıkları kullanıldı${a.modelKaynagi === 'kayitli' ? ` (kayıtlı sonuç, ${tarih(a.modelZamani)})` : ''}. Eksikler yalnızca kurallardan gelir.` : 'Temel MVP: kural tabanlı, yerel analiz. BİLGE veya başka bir yapay zekâ modeli çalıştırılmadı.'}</p><ul>${a.moduller.map((m) => h`<li><b>${m.ad}:</b> ${m.sinir}</li>`)}</ul>
    <p>Bu rapor resmî bir değerlendirme, etik kurul görüşü veya özgünlük belgesi değildir. TÜBİTAK tarafından hazırlanmamış veya onaylanmamıştır. Nihai doğrulama araştırmacının sorumluluğundadır.</p></section></article>`;
}
export function rapor(s) {
  const p = s.proje;
  if (!p.analiz) return h`<header class="ekran-bas"><div><h1>Rapor</h1><p>Rapor, analiz sonuçlarından üretilir.</p></div></header><section class="baslat"><h2>Önce analizi çalıştırın</h2><p>${p.ad || 'Adsız proje'} için henüz analiz yapılmadı.</p><button class="birincil" data-is="analiz">Analizi başlat</button></section>`;
  return h`<header class="ekran-bas ekranda"><div><h1>Rapor</h1><p>Projedeki değişikliklerle birlikte güncellenir.</p></div><div class="dizi"><button data-is="rapor-indir">HTML olarak indir</button>${s.gomulu ? '' : h`<button class="birincil" data-is="yazdir">Yazdır veya PDF kaydet</button>`}</div></header>
  ${s.gomulu ? h`<p class="serit-uyari ekranda">${simge('uyari')}Bu paylaşım bağlantısında yazdırma kapalı. PDF için raporu HTML olarak indirip tarayıcıda açın ve yazdırın.</p>` : ''}${raporGovdesi(p)}`;
}
