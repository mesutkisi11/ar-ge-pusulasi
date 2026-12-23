import { h, durum, simge } from '../yardimci.js';
import { MODULLER } from '../../cekirdek/moduller.js';
import { ogeBul, ogeleri, bagliMi, kodlar } from '../../cekirdek/model.js';
import { tarih } from '../../cekirdek/metin.js';
import { izlenebilirlik } from '../../cekirdek/izlenebilirlik.js';
import { ogeYakinligi } from '../../motor/adaptor.js';

export const MODUL_DURUM = { eksik: 'Eksik var', uyari: 'Gözden geçir', bekliyor: 'Tamamlanmadı', tamam: 'Eksik bulunmadı' };
export const iddiaYakinliklari = (p) => ogeleri(p, 'iddia').map((o) => ({ o, k: ogeleri(p, 'kaynak').map((x) => ({ x, puan: ogeYakinligi(o, x) })).filter((a) => a.puan != null).sort((a, b) => b.puan - a.puan) })).filter((a) => a.k.length);
function oneriler(p, kod) {
  const l = iddiaYakinliklari(p);
  return h`<h3>BİLGE: iddia ve kaynak başlığı yakınlığı</h3><p class="yardim">Sıralama başlıkların anlamına göredir; kaynağın iddiayı desteklediğini göstermez.</p>${l.length ? h`<div class="kaydir"><table><thead><tr><th>İddia</th><th>En yakın kaynaklar</th></tr></thead><tbody>${l.map(({ o, k }) => h`<tr><td><b>${kod[o.id]}</b> ${o.baslik}</td><td>${k.slice(0, 2).map((a) => h`<p><b>${kod[a.x.id]}</b> ${a.puan.toFixed(2)}${bagliMi(p, o.id, a.x.id) ? ', bağlı' : ''}</p>`)}</td></tr>`)}</tbody></table></div>` : h`<p>Bu projenin metinleri BİLGE ile henüz hesaplanmadı.</p>`}`;
}

export function analiz(s) {
  const p = s.proje, a = p.analiz, kod = kodlar(p);
  if (!a) return h`<header class="ekran-bas"><div><h1>Analiz</h1><p>${p.ad || 'Adsız proje'}</p></div></header><section class="baslat"><h2>Yedi kontrol modülü hazır</h2><p>Analiz bu tarayıcıda çalışır, proje metniniz dışarı gönderilmez.</p>${s.analizHata ? h`<p class="hata" role="alert">${s.analizHata}</p>` : ''}<button class="birincil" data-is="analiz">Analizi başlat</button><ul>${MODULLER.map((m) => h`<li>${m.ad}</li>`)}</ul></section>`;
  const m = a.moduller.find((x) => x.id === s.modul) ?? a.moduller[0], izl = izlenebilirlik(p);
  const sorun = m.kontroller.filter((k) => k.sonuc === 'eksik' || k.sonuc === 'uyari' || k.sonuc === 'bekliyor'), gecen = m.kontroller.filter((k) => k.sonuc === 'tamam'), elle = m.kontroller.filter((k) => k.sonuc === 'elle');
  const git = (k) => { const i = k.ilgili.find((x) => ogeBul(p, x)); return i ? h`<button class="baglanti" data-is="haritada" data-v="${i}">Haritada göster</button>` : ''; };
  const kay = [...new Set(p.ogeler.filter((o) => o.tur === 'kaynak' && (m.id === 'literatur' || m.id === 'kaynak' || m.kontroller.some((k) => k.ilgili.includes(o.id)))))];
  return h`<header class="ekran-bas"><div><h1>Analiz</h1><p>${a.motor === 'bilge' ? 'Kural tabanlı analiz ve BİLGE Embedding yakınlıkları.' : 'Temel MVP: kural tabanlı, yerel analiz. Yapay zekâ kullanılmadı.'} Siz düzelttikçe güncellenir.</p></div></header>
  ${s.analizHata ? h`<p class="hata" role="alert">${s.analizHata}</p>` : ''}
  <a class="harita-cagri ${izl.eksik.length ? 'eksikli' : ''}" href="#harita"><b>${izl.eksik.length ? `Haritada ${izl.eksik.length} eksik ilişki var` : 'Haritada eksik ilişki yok'}</b><span>${izl.eksik.map((b) => b.baslik).join(', ') || 'Bütün zincir bağlı.'}</span><i>Haritada göster</i></a>
  <div class="analiz-izgara"><nav class="moduller" aria-label="Analiz modülleri">${a.moduller.map((x) => h`<button data-is="modul" data-v="${x.id}" aria-current="${String(x.id === m.id)}"><b>${x.ad}</b>${durum(x.durum, MODUL_DURUM[x.durum])}</button>`)}</nav>
  <article class="modul" aria-live="polite"><h2>${m.ad}</h2>
    <p class="sayim">${gecen.length} kontrol geçti, ${m.sayim.eksik} eksik, ${m.sayim.uyari} gözden geçirilecek${m.sayim.bekliyor ? `, ${m.sayim.bekliyor} yapılmadı` : ''}${elle.length ? `, ${elle.length} madde sizde` : ''}</p>
    <h3>Tespit edilen eksiklikler ve öneriler</h3>
    ${sorun.length ? h`<ul class="kontroller">${sorun.map((k) => h`<li>${simge(k.sonuc)}<div><b>${k.ad}</b><p>${k.detay}</p>${k.oneri ? h`<p class="oneri"><span>Öneri</span> ${k.oneri}</p>` : ''}<div class="dizi">${k.duzelt ? h`<button class="kucuk" data-is="duzelt" data-v="${JSON.stringify(k.duzelt)}" data-ad="${k.ad}">Düzelt</button>` : ''}${git(k)}</div></div></li>`)}</ul>` : h`<p>Bu modülün kuralları bir eksik bulmadı.</p>`}
    ${elle.length ? h`<h3>Sizin doğrulamanız gerekenler</h3><ul class="kontroller elle">${elle.map((k) => h`<li>${simge('elle')}<div>${k.ad}${k.detay ? h`<p>${k.detay} ${k.oneri}</p>` : ''}</div></li>`)}</ul>` : ''}
    ${gecen.length ? h`<details><summary>Geçen kontroller (${gecen.length})</summary><ul class="kontroller">${gecen.map((k) => h`<li>${simge('tamam')}<div>${k.ad}</div></li>`)}</ul></details>` : ''}
    ${m.id === 'literatur' ? a.motor === 'bilge' ? oneriler(p, kod) : '' : ''}
    <h3>İlgili kaynaklar</h3><ul class="duz">${kay.map((k) => h`<li>${kod[k.id]} ${k.baslik}</li>`)}${m.belgeler.map((b) => h`<li><a href="${b.url}" target="_blank" rel="noopener noreferrer">${b.ad}</a></li>`)}${kay.length + m.belgeler.length ? '' : h`<li>Bu program için kayıtlı belge yok.</li>`}</ul>
    <div class="ikili"><div><h3>Sınırlılıklar</h3><p>${m.sinir}</p></div><div class="planlanan"><h3>Planlanan özellik</h3><p>${m.planlanan} ${m.id === 'literatur' ? 'İlk sürümü BİLGE modunda çalışır; model sonucu yüklenmelidir.' : 'Henüz çalışmıyor.'}</p></div></div>
  </article></div>`;
}
