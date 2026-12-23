import { h, durum } from '../yardimci.js';
import { TURLER, ogeleri, kodlar } from '../../cekirdek/model.js';
import { bagSecici } from '../baglar.js';
import { eksikAlanlar, para } from '../../cekirdek/metin.js';
import { PROGRAMLAR, programBul, KONTROL_TARIHI } from '../../cekirdek/programlar.js';

export const SEKMELER = [
  ['temel', 'Temel bilgiler', ['ad', 'program', 'problem', 'amac', 'hedefKitle', 'ozgunDeger', 'yontem']],
  ['hedefler', 'Hedefler ve sorular', []], ['yontemler', 'Yöntem ve doğrulama', []],
  ['paketler', 'İş paketleri ve çıktılar', ['isPaketleri', 'ciktilar']], ['butce', 'Bütçe', ['butce']], ['belge', 'Belgeden aktar', []],
];
const YARDIM = {
  ozet: 'Bilimsel nitelik, yöntem, yönetim ve etkiyi kısaca anlatın. En son yazmanız önerilir.',
  problem: 'Hangi sorunu, kimin için, hangi kanıta dayanarak ele alıyorsunuz?', amac: 'Projenin sonunda neyi göstermiş ya da geliştirmiş olacaksınız?',
  hedefKitle: 'Sonuçları kim kullanacak?', ozgunDeger: 'Mevcut çalışmalardan farkınız ne?', yontem: 'Araştırma tasarımı, veri, değişkenler ve araçlar.',
};
const alan = (p, id, ad, satir, eksik) => h`<div class="alan"><label for="f-${id}">${ad}${eksik.includes(id) ? durum('eksik', 'Boş') : ''}</label><p class="yardim" id="y-${id}">${YARDIM[id]}</p><textarea id="f-${id}" rows="${satir}" data-alan="${id}" aria-describedby="y-${id}">${p.alanlar[id]}</textarea></div>`;

export const girdi = (o, ad, etiket, ek = '') => h`<div class="alan"><label for="o-${o.id}-${ad}">${etiket}</label>${ad === 'baslik' ? h`<textarea class="tek" id="o-${o.id}-baslik" rows="2" data-oge="${o.id}" data-ozellik="baslik">${o.baslik}</textarea>` : h`<input id="o-${o.id}-${ad}" data-oge="${o.id}" data-ozellik="${ad}" value="${o[ad] ?? ''}" ${ek}>`}</div>`;
const EKLER = {
  hedef: (o) => girdi(o, 'olcut', 'Ölçülebilir değer'), deney: (o) => girdi(o, 'olcut', 'Kabul ölçütü'), yontem: (o) => girdi(o, 'aciklama', 'Araç veya veri'),
  iddia: (o) => h`<div class="alan"><label for="o-${o.id}-altTur">Tür</label><select id="o-${o.id}-altTur" data-oge="${o.id}" data-ozellik="altTur"><option value="iddia" ${o.altTur !== 'soru' ? h`selected` : ''}>Bilimsel iddia</option><option value="soru" ${o.altTur === 'soru' ? h`selected` : ''}>Araştırma sorusu</option></select></div>`,
  paket: (o) => h`<div class="uclu">${girdi(o, 'basla', 'Başlangıç ayı', h`type="number" min="1"`)}${girdi(o, 'bitir', 'Bitiş ayı', h`type="number" min="1"`)}${girdi(o, 'katki', 'Başarıya katkı (%)', h`type="number" min="0" max="100"`)}</div>${girdi(o, 'risk', 'En olası risk')}${girdi(o, 'bplani', 'B planı')}`,
  cikti: () => '',
};
const ogeListesi = (p, tur, aciklama, kod) => h`<section class="oge-bolum"><div class="bolum-bas"><div><h2>${TURLER[tur].cogul}</h2><p>${aciklama}</p></div><button data-is="oge-ekle" data-v="${tur}">${TURLER[tur].ad} ekle</button></div>
  ${ogeleri(p, tur).map((o) => h`<article class="oge" id="oge-${o.id}"><span class="kod">${kod[o.id]}</span><div class="oge-ic">${girdi(o, 'baslik', TURLER[tur].ad)}${EKLER[tur](o)}${bagSecici(p, o, kod)}</div><button class="baglanti sil" data-is="oge-sil" data-v="${o.id}" aria-label="${kod[o.id]} öğesini sil">Sil</button></article>`)}
  ${ogeleri(p, tur).length ? '' : h`<p class="bos">Henüz ${TURLER[tur].ad.toLocaleLowerCase('tr')} eklenmedi.</p>`}</section>`;

const temel = (p, eksik) => { const pr = programBul(p.program); return h`<div class="form">
  <div class="alan"><label for="f-ad">Proje adı${eksik.includes('ad') ? durum('eksik', 'Boş') : ''}</label><input id="f-ad" data-kok="ad" value="${p.ad}"></div>
  <div class="alan"><label for="f-program">Başvurulacak program${eksik.includes('program') ? durum('eksik', 'Seçilmedi') : ''}</label><select id="f-program" data-kok="program" data-yenile><option value="">Seçin</option>${Object.entries(PROGRAMLAR).map(([k, v]) => h`<option value="${k}" ${p.program === k ? h`selected` : ''}>${v.ad}: ${v.aciklama}</option>`)}</select>${pr ? h`<p class="yardim">${pr.not ?? ''} ${pr.kaynaklar.length ? `Koşullar ${KONTROL_TARIHI} tarihinde kontrol edildi.` : ''}</p>` : ''}</div>
  ${alan(p, 'problem', 'Problem tanımı', 5, eksik)}${alan(p, 'amac', 'Proje amacı', 5, eksik)}${alan(p, 'hedefKitle', 'Hedef kitle', 2, eksik)}${alan(p, 'ozgunDeger', 'Özgün değer', 5, eksik)}${alan(p, 'yontem', 'Araştırma yöntemi', 5, eksik)}${alan(p, 'ozet', 'Özet', 4, [])}</div>`; };

const butce = (p, kod) => { const pr = programBul(p.program), toplam = p.butce.reduce((a, b) => a + (Number(b.tutar) || 0), 0); return h`<section><div class="bolum-bas"><div><h2>Tahmini bütçe</h2><p>Her kalemi kullanılacağı iş paketine bağlayın.</p></div><button data-is="butce-ekle">Kalem ekle</button></div>
  ${p.butce.map((b) => h`<div class="butce-satir">${[['kalem', 'Kalem', ''], ['tutar', 'Tutar (TL)', h`type="number" min="0"`], ['gerekce', 'Gerekçe', '']].map(([k, ad, ek]) => h`<div class="alan"><label for="b-${b.id}-${k}">${ad}</label><input id="b-${b.id}-${k}" data-butce="${b.id}" data-ozellik="${k}" value="${b[k] ?? ''}" ${ek}></div>`)}
    <div class="alan"><label for="b-${b.id}-paket">İş paketi</label><select id="b-${b.id}-paket" data-butce="${b.id}" data-ozellik="paket"><option value="">Seçin</option>${ogeleri(p, 'paket').map((o) => h`<option value="${o.id}" ${o.id === b.paket ? h`selected` : ''}>${kod[o.id]} ${o.baslik}</option>`)}</select></div><button class="baglanti sil" data-is="butce-sil" data-v="${b.id}" aria-label="${b.kalem || 'Kalemi'} sil">Sil</button></div>`)}
  ${p.butce.length ? '' : h`<p class="bos">Henüz bütçe kalemi eklenmedi.</p>`}
  <div class="toplam"><span>Toplam</span><b id="butce-toplam">${para(toplam)}</b></div>
  ${pr?.limit ? h`<p class="yardim">${pr.ad} üst limiti: ${para(pr.limit)} (${pr.limitNot}). ${pr.not}</p>` : h`<div class="alan dar"><label for="f-limit">Programın güncel üst limiti (TL)</label><p class="yardim">Uygulama bu değeri bilmiyor. Programın sayfasından bakıp yazın.</p><input id="f-limit" type="number" min="0" data-kok="butceLimiti" value="${p.butceLimiti}"></div>`}</section>`; };

const belge = (s) => { const b = s.belge; return h`<section class="belge"><h2>Belgeden aktar</h2><p>PDF veya TXT yükleyin ya da metni yapıştırın. Dosya bu tarayıcıda okunur, hiçbir yere gönderilmez.</p>
  <label class="birak" data-birak="belge" for="f-dosya"><b>PDF veya TXT seçin</b><span>ya da dosyayı buraya bırakın</span></label><input class="gizli" id="f-dosya" type="file" accept=".pdf,.txt,application/pdf,text/plain" data-dosya="belge">
  ${s.belgeHata ? h`<p class="hata" role="alert">${s.belgeHata}</p>` : ''}
  <div class="alan"><label for="f-metin">Proje metni</label><p class="yardim">"Problem tanımı", "Amaç", "Özgün değer", "Yöntem", "Hedefler", "İş paketleri", "Çıktılar" ve "Kaynaklar" başlıkları tanınır.</p><textarea id="f-metin" rows="10" data-belge>${s.belgeMetni}</textarea></div>
  <button data-is="belge-ayikla">Bölümleri bul</button>
  ${b ? h`<div class="ayiklanan"><h3>Bulunan bölümler</h3>${b.say ? h`<dl>${b.satirlar.map(([k, v]) => h`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl><p class="yardim">Dolu alanlarınız değiştirilmez; yalnızca boş alanlar doldurulur, liste öğeleri eklenir.</p><button class="birincil" data-is="belge-aktar">Projeye aktar</button>` : h`<p>Tanınan bir bölüm başlığı bulunamadı. Başlıkları ayrı satırlara yazıp yeniden deneyin.</p>`}</div>` : ''}</section>`; };

export function proje(s) {
  const p = s.proje, kod = kodlar(p), eksik = eksikAlanlar(p), t = s.sekme;
  return h`<header class="ekran-bas"><div><h1>Proje bilgileri</h1><p>${s.kalici ? 'Yazdıklarınız kendiliğinden kaydedilir.' : 'Tarayıcı depolaması kapalı. Sayfayı kapatmadan önce projeyi JSON olarak indirin.'}</p></div><button data-is="json-indir">Yedek indir (JSON)</button></header>
  <div class="sekmeler" role="tablist">${SEKMELER.map(([id, ad, l]) => { const n = l.filter((x) => eksik.includes(x)).length; return h`<button role="tab" aria-selected="${String(t === id)}" data-is="sekme" data-v="${id}">${ad}${n ? h`<span class="sayi" aria-label="${n} eksik">${n}</span>` : ''}</button>`; })}</div>
  <div role="tabpanel">${t === 'temel' ? temel(p, eksik) : t === 'hedefler' ? h`${ogeListesi(p, 'hedef', 'Ulaşılıp ulaşılmadığı ölçülebilen sonuçlar.', kod)}${ogeListesi(p, 'iddia', 'İddia kaynak ister; araştırma sorusu istemez.', kod)}`
    : t === 'yontemler' ? h`${ogeListesi(p, 'yontem', 'Hedefe nasıl ulaşacaksınız?', kod)}${ogeListesi(p, 'deney', 'Hedefe ulaştığınızı nasıl göstereceksiniz?', kod)}` : t === 'paketler' ? h`${ogeListesi(p, 'paket', 'İşin takvimi, riski ve B planı.', kod)}${ogeListesi(p, 'cikti', 'Proje sonunda elde kalacaklar.', kod)}` : t === 'butce' ? butce(p, kod) : belge(s)}</div>`;
}
