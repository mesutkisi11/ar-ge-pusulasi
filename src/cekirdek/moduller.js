// Yedi analiz modülü. Her kontrol açık bir kuraldır; puan üretilmez.
import { ogeleri, kodlar, gecerliBaglar } from './model.js';
import { eksikAlanlar, alanAdi, bosMu, kelimeSayisi, karakterSayisi, sayiIcerir, kucuk, para } from './metin.js';
import { doiKontrol, kunyeFarklari, crossrefGuncelMi } from './doi.js';
import { izlenebilirlik } from './izlenebilirlik.js';
import { programBul, BELGELER } from './programlar.js';

const kes = (s, n = 60) => (String(s).length > n ? String(s).slice(0, n - 1).trimEnd() + '…' : String(s));

const KAYNAKLAR = { ekran: 'kaynaklar' };
const ogede = (l, ...ozellikler) => ({ oge: l.map((o) => o.id), ozellikler });
const bagla = (b) => ({ bag: b.dugum, gerek: b.gerek });

/** Kontrol toplayıcı. sonuc: tamam | eksik | uyari | bekliyor | elle */
function defter() {
  const k = [];
  return {
    k,
    // duzelt: bulgunun nerede giderileceği (bkz. arayuz/duzelt.js)
    ekle(sonuc, ad, detay = '', oneri = '', ilgili = [], duzelt = null) { k.push({ sonuc, ad, detay, oneri, ilgili, duzelt }); },
    /** kosul doğruysa tamam, değilse verilen önemde bulgu */
    bak(kosul, ad, onem, detay, oneri, ilgili, duzelt) { kosul ? this.ekle('tamam', ad) : this.ekle(onem, ad, detay, oneri, ilgili, duzelt); },
  };
}

function literatur(p, x) {
  const d = defter(), kay = ogeleri(p, 'kaynak').filter((k) => !bosMu(k.baslik)), yilSimdi = new Date().getFullYear();
  d.bak(kay.length, 'Kaynak listesi', 'eksik', 'Hiç kaynak girilmemiş.', 'Taradığınız yayınları ekleyin.', [], { yeni: 'kaynak' });
  if (kay.length) d.bak(kay.length >= 5, 'Kaynak sayısı', 'uyari', `${kay.length} kaynak var. Uygulama 5 kaynağın altını gözden geçirilecek olarak işaretler; bu resmî bir koşul değildir.`, 'Taramayı genişletin: farklı veri tabanları, derlemeler ve karşıt bulgular.', [], { yeni: 'kaynak' });
  for (const b of x.izl.bulgular.filter((b) => b.kural === 'I-KAYNAK')) d.ekle('eksik', `${b.baslik}`, `${b.neden} İddia: "${kes(x.ad(b.dugum))}"`, b.oneri, [b.dugum], bagla(b));
  if (ogeleri(p, 'iddia').some((i) => i.altTur !== 'soru') && !x.izl.bulgular.some((b) => b.kural === 'I-KAYNAK')) d.ekle('tamam', 'Bütün iddialar bir kaynağa bağlı');
  for (const b of x.izl.bulgular.filter((b) => b.kural === 'K-IDDIA')) d.ekle('uyari', b.baslik, `${b.neden} Kaynak: "${kes(x.ad(b.dugum))}"`, b.oneri, [b.dugum], bagla(b));
  const yilli = kay.filter((k) => Number(k.yil));
  if (yilli.length) d.bak(yilli.some((k) => yilSimdi - k.yil <= 5), 'Güncel yayın', 'uyari', `Son beş yıldan (${yilSimdi - 5}–${yilSimdi}) kaynak yok. En yeni kaynak: ${Math.max(...yilli.map((k) => +k.yil))}.`, 'Konuyla ilgili son yıllardaki çalışmaları tarayın.', [], { yeni: 'kaynak' });
  const kunyesiz = kay.filter((k) => bosMu(k.yazarlar) || !Number(k.yil));
  if (kay.length) d.bak(!kunyesiz.length, 'Künye bilgisi', 'uyari', `Yazar veya yıl eksik: ${kunyesiz.map((k) => x.kod[k.id]).join(', ')}`, 'Eksik künye bilgilerini tamamlayın.', kunyesiz.map((k) => k.id), ogede(kunyesiz, 'yazarlar', 'yil'));
  return d.k;
}

function ozgunDeger(p, x) {
  const d = defter(), m = p.alanlar.ozgunDeger, t = kucuk(m);
  d.bak(!bosMu(m), 'Özgün değer alanı', 'eksik', 'Özgün değer yazılmamış.', 'Projenin hangi boşluğu, hangi yeni yaklaşımla doldurduğunu yazın.', [], { alan: ['ozgunDeger'] });
  if (!bosMu(m)) {
    d.bak(kelimeSayisi(m) >= 40, 'Açıklama uzunluğu', 'uyari', `${kelimeSayisi(m)} kelime. 40 kelimenin altındaki açıklamalar gözden geçirilecek olarak işaretlenir.`, 'Farkın ne olduğunu ve neden önemli olduğunu ayrıntılandırın.', [], { alan: ['ozgunDeger'] });
    d.bak(/mevcut|literatür|önceki|yaygın|çalışmalar|yaklaşımlar|farklı olarak|aksine|kıyasla/.test(t), 'Mevcut çalışmalarla karşılaştırma', 'uyari', 'Metinde önceki çalışmalarla karşılaştırma ifadesi bulunamadı.', '"Mevcut çalışmalar … yapıyor, bu proje … yapacak" biçiminde açık bir karşılaştırma ekleyin.', [], { alan: ['ozgunDeger'] });
    const buyuk = t.match(/dünyada ilk|türkiye.?de ilk|ilk kez|ilk defa|benzeri yok|benzersiz|hiçbir çalışma/);
    d.bak(!buyuk, 'Kanıt isteyen ifade', 'uyari', `"${buyuk?.[0]}" ifadesi kanıt gerektirir.`, 'Bu ifadeyi sistematik bir taramayla destekleyin ya da yumuşatın.', [], { alan: ['ozgunDeger'] });
  }
  d.bak(ogeleri(p, 'iddia').length, 'Araştırma sorusu veya iddia', 'eksik', 'Araştırma sorusu ya da iddia tanımlanmamış.', 'Projenin yanıtlayacağı en az bir soru yazın.', [], { yeni: 'iddia' });
  return d.k;
}

function kaynakDogrulama(p, x) {
  const d = defter(), kay = ogeleri(p, 'kaynak');
  if (!kay.length) d.ekle('eksik', 'Kaynak listesi', 'Kontrol edilecek kaynak yok.', 'Kaynak ekleyin.', [], { yeni: 'kaynak' });
  const gorulen = {};
  for (const k of kay) {
    const c = doiKontrol(k.doi), ad = `${x.kod[k.id]}: ${kes(k.baslik || 'Başlıksız kaynak', 48)}`;
    if (bosMu(k.doi)) { d.ekle('uyari', ad, bosMu(k.url) ? 'DOI ve bağlantı yok; kaynak izlenemiyor.' : 'DOI yok, bağlantı var.', 'Yayının DOI numarası varsa ekleyin.', [k.id], ogede([k], 'doi', 'url')); continue; }
    if (!c.gecerli) { d.ekle('eksik', ad, `DOI biçimi geçersiz ("${k.doi}"). ${c.neden}`, 'DOI’yi yayıncının sayfasından kopyalayıp düzeltin.', [k.id], ogede([k], 'doi')); continue; }
    if (gorulen[kucuk(c.doi)]) { d.ekle('uyari', ad, `${gorulen[kucuk(c.doi)]} ile aynı DOI.`, 'Yinelenen kaydı silin.', [k.id], KAYNAKLAR); continue; }
    gorulen[kucuk(c.doi)] = x.kod[k.id];
    const r = crossrefGuncelMi(k) ? k.crossref : null;
    if (!r) d.ekle('bekliyor', ad, 'DOI biçimi uygun. Crossref kayıt kontrolü henüz yapılmadı.', 'Kaynaklar ekranından Crossref kontrolünü başlatın.', [k.id], KAYNAKLAR);
    else if (r.durum === 'bulundu') {
      const f = kunyeFarklari(k, r.kayit);
      f.length ? d.ekle('uyari', ad, `Crossref kaydı bulundu ama künye uyuşmuyor. ${f.join('; ')}`, 'Künyeyi veya DOI’yi düzeltin.', [k.id], ogede([k], 'baslik', 'yil', 'doi'))
        : d.ekle('tamam', ad, 'Biçim uygun, Crossref kaydı bulundu, künye uyumlu.');
    } else if (r.durum === 'bulunamadi') d.ekle('eksik', ad, r.ileti, 'DOI’yi doi.org üzerinden açarak kontrol edin.', [k.id], ogede([k], 'doi'));
    else d.ekle('bekliyor', ad, `DOI biçimi uygun. ${r.ileti}`, 'Bağlantı kurulduğunda yeniden deneyin.', [k.id], KAYNAKLAR);
  }
  return d.k;
}

function metodoloji(p, x) {
  const d = defter(), kural = (kod) => x.izl.bulgular.filter((b) => b.kural === kod);
  d.bak(!bosMu(p.alanlar.yontem), 'Yöntem açıklaması', 'eksik', 'Araştırma yöntemi yazılmamış.', 'Araştırma tasarımını, veriyi, değişkenleri ve araçları yazın.', [], { alan: ['yontem'] });
  if (!bosMu(p.alanlar.yontem)) d.bak(/değişken|parametre|karşılaştır|senaryo|kontrol grubu|örneklem/.test(kucuk(p.alanlar.yontem)), 'Değişkenler veya karşılaştırma düzeni', 'uyari', 'Yöntem metninde değişken, senaryo veya karşılaştırma ifadesi bulunamadı.', 'Bağımlı ve bağımsız değişkenleri açıkça yazın.', [], { alan: ['yontem'] });
  d.bak(ogeleri(p, 'hedef').length, 'Hedefler', 'eksik', 'Hedef tanımlanmamış.', 'En az bir ölçülebilir hedef ekleyin.', [], { yeni: 'hedef' });
  for (const kod of ['H-YONTEM', 'H-DENEY', 'Y-PAKET', 'D-PAKET', 'P-CIKTI']) {
    const l = kural(kod);
    for (const b of l) d.ekle('eksik', b.baslik, `${b.neden} "${kes(x.ad(b.dugum))}"`, b.oneri, [b.dugum], bagla(b));
    const tur = { H: 'hedef', Y: 'yontem', D: 'deney', P: 'paket' }[kod[0]];
    if (!l.length && ogeleri(p, tur).length) d.ekle('tamam', { 'H-YONTEM': 'Her hedefin yöntemi var', 'H-DENEY': 'Her hedefin doğrulama deneyi var', 'Y-PAKET': 'Her yöntem bir iş paketinde', 'D-PAKET': 'Her deney bir iş paketinde', 'P-CIKTI': 'Her iş paketinin çıktısı var' }[kod]);
  }
  const olcusuz = ogeleri(p, 'hedef').filter((h) => !sayiIcerir(h.baslik + ' ' + (h.olcut || '')));
  if (ogeleri(p, 'hedef').length) d.bak(!olcusuz.length, 'Ölçülebilir hedefler', 'uyari', `Sayısal ölçüt bulunamadı: ${olcusuz.map((h) => x.kod[h.id]).join(', ')}`, 'Hedefe bir değer, yüzde veya sınır ekleyin.', olcusuz.map((h) => h.id), ogede(olcusuz, 'olcut'));
  const olcutsuz = ogeleri(p, 'deney').filter((o) => bosMu(o.olcut));
  if (ogeleri(p, 'deney').length) d.bak(!olcutsuz.length, 'Deneylerin kabul ölçütü', 'uyari', `Kabul ölçütü yazılmamış: ${olcutsuz.map((o) => x.kod[o.id]).join(', ')}`, 'Deneyin hangi sonuçta başarılı sayılacağını yazın.', olcutsuz.map((o) => o.id), ogede(olcutsuz, 'olcut'));
  const takvimsiz = ogeleri(p, 'paket').filter((o) => !(+o.basla > 0 && +o.bitir >= +o.basla));
  if (ogeleri(p, 'paket').length) d.bak(!takvimsiz.length, 'İş paketi takvimi', 'uyari', `Başlangıç veya bitiş ayı eksik ya da tutarsız: ${takvimsiz.map((o) => x.kod[o.id]).join(', ')}`, 'Her paketin başlangıç ve bitiş ayını girin.', takvimsiz.map((o) => o.id), ogede(takvimsiz, 'basla', 'bitir'));
  return d.k;
}

const ETIK = [
  [/anket|görüşme|mülakat|katılımcı|gönüllü|denek|odak grup|öğrencilerden/, 'insan katılımcı'],
  [/kişisel veri|sağlık verisi|hasta|kimlik bilgi|biyometrik|yüz tanıma|ses kaydı/, 'kişisel veya sağlık verisi'],
  [/hayvan dene|deney hayvan|\bfare\b|\bsıçan\b/, 'deney hayvanı'],
  [/kan örneği|doku örneği|genetik materyal|klinik/, 'biyolojik veya klinik örnek'],
];
function etikRisk(p, x) {
  const d = defter();
  const metin = kucuk([...Object.values(p.alanlar), ...p.ogeler.filter((o) => o.tur !== 'kaynak').map((o) => `${o.baslik} ${o.aciklama || ''} ${o.olcut || ''}`)].join(' '));
  if (bosMu(metin)) d.ekle('bekliyor', 'Etik anahtar sözcük taraması', 'Taranacak proje metni yok.', 'Proje alanlarını doldurun.', [], { alan: ['problem', 'amac'] });
  else {
    const bulunan = ETIK.filter(([r]) => r.test(metin)).map(([, ad]) => ad);
    d.bak(!bulunan.length, 'Etik anahtar sözcük taraması', 'uyari', `Metinde şu konulara işaret eden sözcükler var: ${bulunan.join(', ')}.`, 'Etik kurul onayı gerekip gerekmediğini kurumunuzun etik kuruluna sorun.');
  }
  const paketler = ogeleri(p, 'paket');
  d.bak(paketler.length, 'İş paketleri', 'eksik', 'Risk değerlendirmesi için iş paketi yok.', 'İş paketlerini ekleyin.', [], { yeni: 'paket' });
  const risksiz = paketler.filter((o) => bosMu(o.risk)), plansiz = paketler.filter((o) => !bosMu(o.risk) && bosMu(o.bplani));
  if (paketler.length) {
    d.bak(!risksiz.length, 'Risk tanımı', 'eksik', `Risk yazılmamış: ${risksiz.map((o) => x.kod[o.id]).join(', ')}`, 'Her iş paketi için en olası riski yazın.', risksiz.map((o) => o.id), ogede(risksiz, 'risk', 'bplani'));
    d.bak(!plansiz.length, 'B planı', 'eksik', `Riski yazılmış ama B planı yok: ${plansiz.map((o) => x.kod[o.id]).join(', ')}`, 'Risk gerçekleşirse izlenecek yolu yazın. B planı temel hedeften sapmamalı.', plansiz.map((o) => o.id), ogede(plansiz, 'bplani'));
  }
  return d.k;
}

function butce(p, x) {
  const d = defter(), pr = programBul(p.program), l = p.butce.filter((b) => !bosMu(b.kalem) || Number(b.tutar));
  d.bak(l.length, 'Bütçe kalemleri', 'eksik', 'Bütçe kalemi girilmemiş.', 'Kalemleri tutar ve gerekçesiyle ekleyin.', [], { ekran: 'proje', sekme: 'butce' });
  if (!l.length) return d.k;
  const toplam = x.butceToplami, tutarsiz = l.filter((b) => !(Number(b.tutar) > 0)), gerekcesiz = l.filter((b) => bosMu(b.gerekce)), paketsiz = l.filter((b) => !ogeleri(p, 'paket').some((o) => o.id === b.paket));
  const kalemde = (a, ...ozellikler) => ({ butce: a.map((b) => b.id), ozellikler });
  const say = (a) => a.map((b) => b.kalem || 'adsız kalem').join(', ');
  d.bak(!tutarsiz.length, 'Tutarlar', 'eksik', `Tutar yok veya sıfır: ${say(tutarsiz)}`, 'Kalemlerin tutarını girin.', [], kalemde(tutarsiz, 'tutar'));
  d.bak(!gerekcesiz.length, 'Gerekçeler', 'eksik', `Gerekçe yazılmamış: ${say(gerekcesiz)}`, 'Kalemin projede neden gerekli olduğunu yazın.', [], kalemde(gerekcesiz, 'gerekce'));
  d.bak(!paketsiz.length, 'İş paketiyle ilişki', 'uyari', `Hiçbir iş paketine bağlı değil: ${say(paketsiz)}`, 'Kalemin kullanılacağı iş paketini seçin.', [], kalemde(paketsiz, 'paket'));
  if (pr?.butceDisi) { const y = l.filter((b) => pr.butceDisi.desen.test(kucuk(b.kalem))); d.bak(!y.length, `${pr.ad} bütçe dışı kalemler`, 'eksik', `${pr.butceDisi.metin} Kontrol edin: ${say(y)}`, 'Bu kalemi bütçeden çıkarın veya çağrı metninden doğrulayın.', [], { ekran: 'proje', sekme: 'butce' }); }
  const limit = pr?.limit ?? Number(p.butceLimiti);
  if (limit) d.bak(toplam <= limit, 'Üst limit', 'eksik', `Toplam ${para(toplam)}, limit ${para(limit)}${pr?.limitNot ? ` (${pr.limitNot})` : ''}.`, 'Bütçeyi limite çekin.', [], { ekran: 'proje', sekme: 'butce' });
  else d.ekle('elle', 'Üst limit', `Toplam ${para(toplam)}. Karşılaştırılacak limit girilmemiş.`, 'Programın güncel sayfasındaki limiti Bütçe sekmesine yazın.');
  return d.k;
}

function basvuru(p, x) {
  const d = defter(), pr = programBul(p.program), eksik = eksikAlanlar(p), pk = ogeleri(p, 'paket');
  d.bak(!eksik.length, 'Zorunlu alanlar', 'eksik', `Eksik: ${eksik.map(alanAdi).join(', ')}`, 'Boş alanları tamamlayın.', [], { alan: eksik });
  if (!pr) return d.k;
  for (const [alan, n] of Object.entries(pr.enAzKarakter ?? {})) { const c = karakterSayisi(p.alanlar[alan]); d.bak(c >= n, `${alanAdi(alan)}: en az ${n} karakter`, 'eksik', `${c} karakter yazılmış.`, 'Bölümü genişletin.', [], { alan: [alan] }); }
  if (pr.ozetKelime) { const [a, b] = pr.ozetKelime, n = kelimeSayisi(p.alanlar.ozet); d.bak(n >= a && n <= b, `Özet: ${a}–${b} kelime`, 'eksik', `${n} kelime yazılmış.`, 'Özeti en son, bütün bölümleri kapsayacak biçimde yazın.', [], { alan: ['ozet'] }); }
  if (pr.enCokAy && pk.length) { const s = Math.max(0, ...pk.map((o) => +o.bitir || 0)); s ? d.bak(s <= pr.enCokAy, `Süre: en fazla ${pr.enCokAy} ay`, 'eksik', `Son iş paketi ${s}. ayda bitiyor.`, 'Takvimi kısaltın.', [], ogede(pk, 'basla', 'bitir')) : d.ekle('bekliyor', `Süre: en fazla ${pr.enCokAy} ay`, 'İş paketi ayları girilmemiş.', 'Ayları girin.', [], ogede(pk, 'basla', 'bitir')); }
  if (pr.katkiToplami && pk.length) { const t = pk.reduce((a, o) => a + (+o.katki || 0), 0); d.bak(t === pr.katkiToplami, 'Başarı ölçütü katkıları toplamı 100', 'eksik', `Toplam ${t}.`, 'İş paketlerinin katkı yüzdelerini toplam 100 olacak biçimde düzenleyin.', [], ogede(pk, 'katki')); }
  if (pr.ayriPaketOlamaz) { const y = pk.filter((o) => pr.ayriPaketOlamaz.test(kucuk(o.baslik))); d.bak(!y.length, 'Ayrı iş paketi olamayacak adımlar', 'eksik', `Kontrol edin: ${y.map((o) => x.kod[o.id]).join(', ')}. Literatür taraması, rapor yazımı, sonuç paylaşımı ve malzeme alımı ayrı adım olarak yazılmamalı.`, 'Bu adımı başka bir iş paketinin içine alın.', y.map((o) => o.id), { ekran: 'proje', sekme: 'paketler' }); }
  for (const e of pr.elle) d.ekle('elle', e);
  return d.k;
}

export const MODULLER = [
  { id: 'literatur', ad: 'Literatür analizi', islev: literatur, belgeler: [BELGELER.BILGI_NOTU],
    sinir: 'Yalnızca girdiğiniz kaynakları sayar ve bağlantılarını denetler. Literatürü taramaz, yayınların içeriğini okumaz.',
    planlanan: 'BİLGE Embedding ile iddia ve kaynak metinleri arasında Türkçe anlamsal eşleştirme.' },
  { id: 'ozgun', ad: 'Özgün değer analizi', islev: ozgunDeger, belgeler: [BELGELER.BILGI_NOTU],
    sinir: 'Metnin yapısına bakar. Projenin özgün olduğunu göstermez ve özgünlük garantisi vermez.',
    planlanan: 'BİLGE dil modeliyle özgün değer metnine Türkçe geri bildirim ve benzer çalışma karşılaştırması.' },
  { id: 'kaynak', ad: 'Bilimsel kaynak doğrulama', islev: kaynakDogrulama, belgeler: [BELGELER.CROSSREF],
    sinir: 'Geçerli bir DOI, yayının iddianızı desteklediğini göstermez. Yayını okuyup karar vermek size aittir.',
    planlanan: 'Yayın özetinin iddiayı destekleyip desteklemediğine ilişkin BİLGE ön değerlendirmesi.' },
  { id: 'metodoloji', ad: 'Metodoloji ve teknik fizibilite', islev: metodoloji, belgeler: [BELGELER.BILGI_NOTU],
    sinir: 'Yöntemin tanımlı ve bağlantılı olup olmadığını denetler. Bilimsel olarak doğru ya da uygulanabilir olduğuna karar vermez.',
    planlanan: 'BİLGE dil modeliyle yöntem metninde belirsiz veya çelişkili adımların işaretlenmesi.' },
  { id: 'etik', ad: 'Etik ve risk analizi', islev: etikRisk, belgeler: [BELGELER.CAGRI],
    sinir: 'Sözcük taramasıdır, etik kurul değerlendirmesi değildir. Uyarı çıkmaması etik onay gerekmediği anlamına gelmez.',
    planlanan: 'BİLGE dil modeliyle iş paketlerine özgü risk soruları önerme.' },
  { id: 'butce', ad: 'Bütçe analizi', islev: butce, belgeler: [BELGELER.CAGRI, BELGELER.P1001],
    sinir: 'Toplama, gerekçe ve bağlantı kontrolü yapar. Fiyatların gerçekçi olduğunu doğrulamaz.',
    planlanan: 'Bütçe gerekçelerinin iş paketi metinleriyle BİLGE üzerinden tutarlılık kontrolü.' },
  { id: 'basvuru', ad: 'Başvuru gereksinimleri kontrolü', islev: basvuru, belgeler: null,
    sinir: 'Resmî ön inceleme değildir. Koşullar değişebilir; başvurudan önce güncel çağrı metnini okuyun.',
    planlanan: 'Çağrı metninin BİLGE ile okunup kontrol listesine dönüştürülmesi.' },
];

/** Bütün modülleri çalıştırır. Proje nesnesini değiştirmez. */
export function analizEt(p) {
  const izl = izlenebilirlik(p), kod = kodlar(p);
  const x = { izl, kod, ad: (id) => p.ogeler.find((o) => o.id === id)?.baslik || 'başlıksız', butceToplami: p.butce.reduce((a, b) => a + (Number(b.tutar) || 0), 0) };
  const moduller = MODULLER.map((m) => {
    const ONEM = ['eksik', 'uyari', 'bekliyor', 'elle', 'tamam'];
    const kontroller = m.islev(p, x).sort((a, b) => ONEM.indexOf(a.sonuc) - ONEM.indexOf(b.sonuc)), say = (s) => kontroller.filter((k) => k.sonuc === s).length;
    return {
      id: m.id, ad: m.ad, sinir: m.sinir, planlanan: m.planlanan,
      belgeler: m.belgeler ?? programBul(p.program)?.kaynaklar ?? [],
      kontroller, durum: say('eksik') ? 'eksik' : say('uyari') ? 'uyari' : say('bekliyor') ? 'bekliyor' : 'tamam',
      sayim: { eksik: say('eksik'), uyari: say('uyari'), bekliyor: say('bekliyor'), elle: say('elle'), tamam: say('tamam') },
    };
  });
  return { zaman: new Date().toISOString(), moduller, eksikAlanlar: eksikAlanlar(p), iliskiSayisi: gecerliBaglar(p).length,
    toplam: { eksik: moduller.reduce((a, m) => a + m.sayim.eksik, 0), uyari: moduller.reduce((a, m) => a + m.sayim.uyari, 0) } };
}

const YAZ = { bplani: 'B planını yazın', risk: 'riski yazın', doi: 'DOI’yi düzeltin', olcut: 'ölçütü yazın', yazarlar: 'künyeyi tamamlayın', baslik: 'künyeyi düzeltin', basla: 'takvimi düzenleyin', katki: 'katkı yüzdesini düzenleyin', gerekce: 'gerekçe yazın', tutar: 'tutar girin', paket: 'iş paketi seçin' };
/** Bulguyu, listede yapılacak iş olarak adlandırır. */
function isAdi(k, kod) {
  const d = k.duzelt;
  if (d.oge) return `${d.oge.map((i) => kod[i]).join(', ')}: ${YAZ[d.ozellikler[0]]}`;
  if (d.butce) return `Bütçe: ${YAZ[d.ozellikler[0]]}`;
  if (d.ekran === 'kaynaklar' && k.sonuc === 'bekliyor') return 'Crossref kontrolünü yapın';
  return { 'Kaynak sayısı': 'Daha çok kaynak ekleyin', 'Güncel yayın': 'Son yıllardan kaynak ekleyin', 'Zorunlu alanlar': 'Boş alanları doldurun' }[k.ad] ?? k.ad;
}
const ONCELIK = ['metodoloji', 'ozgun', 'literatur', 'kaynak', 'etik', 'butce', 'basvuru'];
/** Giderilebilir bulgular: önce eksikler, sonra gözden geçirilecekler. Aynı yeri gösterenler tek kez sayılır. */
export function yapilacaklar(analiz, p) {
  const gorulen = new Set(), sonuc = [], kod = kodlar(p);
  for (const onem of ['eksik', 'uyari', 'bekliyor']) for (const id of ONCELIK) for (const k of analiz.moduller.find((m) => m.id === id).kontroller) {
    if (k.sonuc !== onem || !k.duzelt) continue;
    const anahtar = k.duzelt.yeni === 'kaynak' && k.sonuc === 'uyari' ? `${k.ad}` : JSON.stringify(k.duzelt);
    if (gorulen.has(anahtar)) continue;
    gorulen.add(anahtar);
    sonuc.push({ ...k, ad: isAdi(k, kod), anahtar, modul: MODULLER.find((m) => m.id === id).ad });
  }
  return sonuc;
}
