import { h, durum } from '../yardimci.js';
import { t5Tablosu } from './bilge.js';
import { tarih, alanAdi } from '../../cekirdek/metin.js';
const yaz = (v) => (typeof v === 'string' ? v : Array.isArray(v) ? (v.length ? v.map(alanAdi).join(', ') : 'Eksik yok') : v == null ? 'Sonuç yok' : `${v.iliski} ilişki; eksik: ${v.eksik.join(', ') || 'yok'}; çıktıya ulaşan: ${v.ciktiyaUlasan.join(', ') || 'yok'}`);
const girdiYaz = (kod, v) => (kod === 'T2' ? v.girdi : v.ad);
export function testler(s) {
  const t = s.test, t4 = s.t4;
  return h`<header class="ekran-bas"><div><h1>Test sonuçları</h1><p>${t ? `T1, T2 ve T3 bu tarayıcıda çalıştırıldı: ${tarih(t.zaman)}` : 'T1, T2 ve T3 bu oturumda henüz çalıştırılmadı.'}</p></div><button class="birincil" data-is="test">T1–T3 testlerini çalıştır</button></header>
  ${t ? t.sonuc.map((x) => { const g = x.vakalar.filter((v) => v.basarili).length; return h`<section><div class="bolum-bas"><h2>${x.kod}: ${x.ad}</h2>${durum(g === x.vakalar.length ? 'tamam' : 'eksik', `${g}/${x.vakalar.length} başarılı`)}</div><p>Hedef: ${x.hedef}</p><div class="kaydir"><table class="testler"><thead><tr><th>Girdi</th><th>Beklenen</th><th>Gerçekleşen</th><th>Durum</th></tr></thead><tbody>${x.vakalar.map((v) => h`<tr><td>${girdiYaz(x.kod, v)}</td><td>${yaz(v.beklenen)}</td><td>${v.hata || yaz(v.gerceklesen)}</td><td>${v.basarili ? durum('tamam', 'Başarılı') : durum('eksik', 'Başarısız')}</td></tr>`)}</tbody></table></div></section>`; }) : ''}
  <section><div class="bolum-bas"><h2>T4: Kullanıcı iş akışı</h2>${t4 ? durum(t4.adimlar.every((a) => a.basarili) ? 'tamam' : 'eksik', `${t4.adimlar.filter((a) => a.basarili).length}/${t4.adimlar.length} başarılı`) : durum('bekliyor', 'Çalıştırılmadı')}</div>
  ${t4 ? h`<p>Kayıtlı sonuç: ${tarih(t4.zaman)}, ${t4.ortam}. Bu test tarayıcı otomasyonuyla ayrıca çalıştırılır (npm run test:e2e).</p><div class="kaydir"><table class="testler"><thead><tr><th>Adım</th><th>Beklenen</th><th>Gerçekleşen</th><th>Durum</th></tr></thead><tbody>${t4.adimlar.map((a) => h`<tr><td>${a.ad}</td><td>${a.beklenen}</td><td>${a.gerceklesen}</td><td>${a.basarili ? durum('tamam', 'Başarılı') : durum('eksik', 'Başarısız')}</td></tr>`)}</tbody></table></div>` : h`<p>Kayıtlı sonuç bulunamadı. Bilgisayarınızda npm run test:e2e komutuyla çalıştırın.</p>`}</section>
  ${t5Tablosu()}`;
}
