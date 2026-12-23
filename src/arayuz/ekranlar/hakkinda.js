// Proje tanıtımı. İçerik teknik rapordan alındı; test sonuçları elle yazılmaz, kayıttan veya o anda çalıştırılarak gelir.
import { h, durum, bilgeKunyesi } from '../yardimci.js';
import { t5Hesapla } from '../../../testler/t5-veri.js';
import { calistir } from '../../../testler/senaryolar.js';
import { sozcukPuanla } from '../../cekirdek/arama.js';
import { eksikAlanlar } from '../../cekirdek/metin.js';
import { doiKontrol } from '../../cekirdek/doi.js';
import { izlenebilirlik } from '../../cekirdek/izlenebilirlik.js';
import * as V from '../../motor/vektor.js';

const basarili = (l) => l.filter((x) => x.basarili).length;
const COZUMLER = [
  ['Kural tabanlı sistem', 'Hızlı ve ücretsiz; metnin anlamını değerlendiremez.', '3,90'],
  ['Genel yapay zekâ', 'Esnek metin analizi; kaynak izi ve veri kontrolü ek önlem ister.', '3,55'],
  ['Kurallar ve BİLGE birlikte', 'Kaynak izini korur, Türkçe anlam yakınlığını ekler; model çıktısı ayrıca hazırlanır.', '4,15'],
];
const ISLEVLER = ['Proje formu, PDF ve TXT aktarma, yerel kayıt', 'Yedi modülde kural tabanlı kontrol', 'Bilimsel İzlenebilirlik Haritası', 'DOI biçimi, istenirse Crossref künye kontrolü', 'Yayın metninde kanıt arama', 'Yazdırılabilir rapor ve HTML indirme'];

function hedefler(s) {
  const t = Object.fromEntries(calistir({ eksikAlanlar, doiKontrol, izlenebilirlik }).map((x) => [x.kod, x.vakalar])), b = V.bilgi?.t5, l = t5Hesapla(sozcukPuanla);
  const satir = (ad, olcut, v) => [ad, olcut, v ? durum(basarili(v) === v.length ? 'tamam' : 'eksik', `${basarili(v)} / ${v.length}`) : durum('bekliyor', 'Kayıt yok')];
  return h`<div class="kaydir"><table class="hedef-tablo"><thead><tr><th>Hedef</th><th>Ölçüt</th><th>Sonuç</th></tr></thead><tbody>${[
    satir('Eksik proje alanlarını bulmak', '5 örnekte doğru sınıflandırma (T1)', t.T1),
    satir('DOI biçimini denetlemek', '5 örnekte doğru kontrol (T2)', t.T2),
    satir('Tam ve kopuk ilişkileri haritada ayırmak', '5 senaryoda doğru tespit (T3)', t.T3),
    satir('Girişten rapora çalışan bir iş akışı', 'Gerçek tarayıcıda bütün adımlar (T4)', s.t4?.adimlar),
    ['Veri gizliliği', 'Otomatik dış aktarım yok, silme kullanıcıda', durum('bekliyor', 'Ağ ve silme testi yapılmadı')],
  ].map(([a, o, r]) => h`<tr><td>${a}</td><td>${o}</td><td>${r}</td></tr>`)}</tbody></table></div>
  <p class="yardim">T1–T3 bu sayfa açılırken tarayıcınızda çalıştı; T4 kayıtlı sonuçtur. <a href="#testler">Bütün test ayrıntıları</a></p>
  <h3>Doğru yayın bölümünü bulma</h3><div class="t5-ozet"><p><b>${basarili(l)} / ${l.length}</b>Sözcük eşleşmesi</p><p class="${b ? '' : 'sonuk'}"><b>${b ? `${basarili(b)} / ${b.length}` : 'Yüklü değil'}</b>BİLGE Embedding</p></div>
  <p class="yardim">Küme küçüktür, ekip hazırladı ve ortak sözcüğü az örneklerden kuruldu. Genel başarı oranı olarak yorumlanamaz.</p>`;
}

export const hakkinda = (s) => h`<header class="ekran-bas"><div><h1>Proje hakkında</h1><p>Araştırma projelerini başvurudan önce incelemeye yardımcı olan Türkçe bir web uygulaması. Milli Teknoloji Atölyeleri Ar-Ge Kampı için geliştirilen çalışan prototip.</p></div><button class="birincil" data-is="pusula">Projeyi kendi haritasında aç</button></header>
  <div class="hakkinda">
  <section class="iki"><div><h2>Problem</h2><p>Proje metni, kaynaklar, çağrı koşulları ve bütçe çoğu zaman ayrı dosyalarda durur. Bir hedef değiştiğinde ona bağlı yöntemi, deneyi veya gideri gözden kaçırmak kolaydır. Bütün alanlar dolu olsa bile bir hedefi sınayacak deney eksik kalabilir.</p></div>
    <div><h2>Çözüm</h2><p>Bilimsel İzlenebilirlik Haritası kaynaktan çıktıya bütün bağlantıları tek ekranda gösterir ve kopuk olanı işaretler. BİLGE, aynı sözcükleri kullanmayan bir iddia ile yayın metni arasındaki anlam yakınlığını hesaplar. Kararı araştırmacı verir.</p></div></section>
  <section><h2>Hedefler ve sonuçlar</h2>${hedefler(s)}</section>
  <section><h2>Neden kurallar ve BİLGE birlikte?</h2><p>Üç çözüm altı ölçütle karşılaştırıldı. İşlev kapsamı ve kaynak izlenebilirliği toplam ağırlığın yarısını oluşturur.</p>
    <div class="kaydir"><table class="cozum-tablo"><thead><tr><th>Çözüm</th><th>Değerlendirme</th><th>Ağırlıklı puan / 5</th></tr></thead><tbody>${COZUMLER.map(([a, d, p], i) => h`<tr class="${i === 2 ? 'secili' : ''}"><td>${a}</td><td>${d}</td><td><b>${p}</b></td></tr>`)}</tbody></table></div>
    <p class="yardim">Puanlar ekibin ön tasarım değerlendirmesidir. Ölçütlere eşit ağırlık verilirse kural tabanlı sistem 4,33 ile öne geçer.</p></section>
  <section class="iki"><div><h2>Bugün çalışanlar</h2><ul class="islev">${ISLEVLER.map((x) => h`<li>${durum('tamam', x)}</li>`)}<li>${V.bilgi || s.bilge.hazir ? durum('tamam', 'BİLGE Embedding, kayıtlı sonuçla') : durum('bekliyor', 'BİLGE Embedding: sonuç yüklü değil')}</li></ul></div>
    <div><h2>Planlanan özellikler</h2><ul class="islev">${['BİLGE dil modeliyle Türkçe geri bildirim', 'Geniş yayın taraması ve özet karşılaştırma', 'Ayrıntılı iş paketi ve gider eşleştirmesi', '10–20 gönüllüyle kullanıcı çalışması'].map((x) => h`<li>${durum('bekliyor', x)}</li>`)}</ul></div></section>
  <section class="metin"><h2>BİLGE’nin rolü</h2>${bilgeKunyesi()}<p>BİLGE, TÜBİTAK BİLGEM’in Türkçe model ailesidir. Bilge-embedding-1B metinleri sayısal vektörlere çevirir, metin yazmaz. Model Google Colab’da çalıştırıldı; bu site kayıtlı vektörleri kullanır, yeni yazılan metin için yeniden hesaplamak gerekir. <a href="#bilge">BİLGE ekranı</a>, <a href="https://www.bilge.gov.tr" target="_blank" rel="noopener noreferrer">bilge.gov.tr</a></p>
  <h2>Verileriniz</h2><p>Projeler yalnızca bu tarayıcıda saklanır. Crossref kontrolünü siz başlatırsanız DOI numaraları Crossref’e gider. Yayımlanmamış taslakları yetkiniz olmadan Colab’a yüklemeyin. Ortak bilgisayarda yedeğinizi alıp projeleri silin.</p><button class="sil" data-is="hepsini-sil">${s.silOnay === 'hepsi' ? 'Bütün projeleri silmeyi onayla' : 'Bütün projeleri sil'}</button>
  <h2>Sınırlar ve sorumluluk</h2><p>Uygulama bilimsel hakemlik yapmaz, özgünlüğü garanti etmez, etik kurul kararı veya resmî değerlendirme vermez ve sizin adınıza başvuru göndermez. Bağımsız bir öğrenci çalışmasıdır; TÜBİTAK veya TÜBİTAK BİLGEM ürünü değildir, resmî ortaklık, destek veya onay yoktur.</p></section></div>`;
