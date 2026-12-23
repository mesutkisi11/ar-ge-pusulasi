import { h, durum, bilgeKunyesi } from '../yardimci.js';
import { tarih } from '../../cekirdek/metin.js';
import { sozcukPuanla } from '../../cekirdek/arama.js';
import { T5, t5Hesapla } from '../../../testler/t5-veri.js';
import * as V from '../../motor/vektor.js';
import { eksikVektor } from '../../motor/adaptor.js';

export function t5Tablosu() {
  const s = t5Hesapla(sozcukPuanla), b = V.bilgi?.t5, say = (l) => l.filter((x) => x.basarili).length, metin = (id) => T5.pasajlar.find((p) => p.id === id)?.metin ?? 'Eşleşme yok';
  return h`<section><div class="bolum-bas"><h2>T5: ${T5.ad}</h2></div>
  <p>Aynı 15 soru iki yöntemle yanıtlanır. Beklenen eşleşmeler model çalıştırılmadan önce yazıldı. Küme küçüktür, proje ekibi hazırladı ve ortak sözcüğü az cümlelerden kuruldu; bu yüzden sözcük aramasını zorlar. Genel model başarımı değildir.</p>
  <div class="t5-ozet"><p><b>${say(s)} / ${s.length}</b>Sözcük eşleşmesi, bu tarayıcıda çalıştı</p><p class="${b ? '' : 'sonuk'}"><b>${b ? `${say(b)} / ${b.length}` : 'Çalıştırılmadı'}</b>BİLGE Embedding${b ? `, ${tarih(V.bilgi.zaman)}` : ''}</p></div>
  <details><summary>Soruların tek tek sonuçları</summary><div class="kaydir"><table class="testler"><thead><tr><th>Soru</th><th>Beklenen pasaj</th><th>Sözcük eşleşmesi</th><th>BİLGE</th></tr></thead><tbody>${s.map((x, i) => h`<tr><td>${x.soru}</td><td>${metin(x.beklenen[0])}</td><td>${x.basarili ? durum('tamam', 'Doğru') : durum('eksik', x.secilen ? 'Yanlış' : 'Eşleşme yok')}</td><td>${b ? (b[i]?.basarili ? durum('tamam', 'Doğru') : durum('eksik', 'Yanlış')) : durum('bekliyor', 'Yapılmadı')}</td></tr>`)}</tbody></table></div></details></section>`;
}

export function bilge(s) {
  const b = s.bilge, p = s.proje, kalan = p ? eksikVektor(p).length : 0;
  return h`<header class="ekran-bas"><div><h1>BİLGE</h1><p>TÜBİTAK BİLGEM’in Türkçe modeli Bilge-embedding-1B, metinlerin anlamca yakınlığını hesaplar. Metin yazmaz.</p></div>${bilgeKunyesi()}</header>
  <section class="motor-sec" role="radiogroup" aria-label="Çalışma modu">
    <button role="radio" aria-checked="${String(s.motor === 'kural')}" data-is="motor" data-v="kural"><b>Temel MVP</b><span>Kural tabanlı, yerel analiz. Yapay zekâ kullanmaz.</span>${durum('tamam', s.motor === 'kural' ? 'Çalışıyor' : 'Hazır')}</button>
    <button role="radio" aria-checked="${String(s.motor === 'bilge')}" data-is="motor" data-v="bilge" ${b.hazir ? '' : h`disabled`}><b>BİLGE modu</b><span>${b.kaynak === 'canli' ? 'Canlı model sunucusu bağlı.' : b.kaynak === 'kayitli' ? `Kayıtlı sonuç: ${tarih(b.zaman)}. Model şu anda çalışmıyor.` : 'Açmak için aşağıdaki üç adımı tamamlayın.'}</span>${b.hazir ? durum('tamam', s.motor === 'bilge' ? 'Çalışıyor' : 'Hazır') : durum('bekliyor', 'Kapalı')}</button></section>
  ${V.bilgi ? h`<section class="b-sonuc"><h2>Yüklü BİLGE sonucu</h2>${V.bilgi.ornek ? h`<p>Bu sonuç siteyle birlikte gelir ve örnek proje ile AR-GE Pusulası projesi için Colab’da hesaplandı. Kendi projeniz için aşağıdaki adımları izleyin.</p>` : ''}<dl><div><dt>Model</dt><dd>${V.bilgi.model}</dd></div><div><dt>Sürüm</dt><dd>${V.bilgi.surum || 'Belirtilmemiş'}</dd></div><div><dt>Çalıştığı ortam</dt><dd>${V.bilgi.ortam}</dd></div><div><dt>Tarih</dt><dd>${tarih(V.bilgi.zaman)}</dd></div><div><dt>Metin sayısı</dt><dd>${V.bilgi.adet}</dd></div></dl>
    ${p ? h`<p>${kalan ? h`Bu projede ${kalan} metin henüz hesaplanmadı. O öğelerde BİLGE yakınlığı gösterilmez; iş dosyasını yeniden indirip hesaplatın.` : 'Bu projedeki bütün metinler hesaplanmış.'}</p>` : ''}<button class="baglanti sil" data-is="bilge-temizle">BİLGE sonucunu kaldır</button></section>` : ''}
  ${V.bilgi?.ornek ? '' : h`<section class="motor"><div><h2>Siteyle gelen hazır sonuç</h2><p>Örnek proje ile AR-GE Pusulası projesinin kayıtlı BİLGE sonucu.${V.bilgi ? ' Yüklü sonucun yerini alır.' : ''}</p></div><button data-is="bilge-hazir">Hazır sonucu geri yükle</button></section>`}
  <section><h2>${V.bilgi ? 'Sonucu yenileme' : 'Bilgisayarınıza model indirmeden çalıştırma'}</h2><p>Model, Google Colab’ın ekran kartında çalışır. Sonuç dosyası bu tarayıcıda saklanır ve sunumda internet olmadan da kullanılır.</p>
    <ol class="adimlar"><li><h3>Dosyaları indirin</h3><p>Defter ikinci adımda doğrudan açılır; indirmek isteğe bağlıdır. İş dosyası projenizdeki başlıkları ve eklediğiniz yayın metinlerini içerir.</p><div class="dizi"><button data-is="defter-indir">Colab defterini indir</button><button data-is="is-indir" ${p ? '' : h`disabled`}>İş dosyasını indir</button></div></li>
    <li><h3>Colab’da çalıştırın</h3><p><a href="https://colab.research.google.com/github/mesutkisi11/ar-ge-pusulasi/blob/main/bilge/BILGE_Colab.ipynb" target="_blank" rel="noopener noreferrer">Defteri Colab’da açın</a> ve içindeki dört hazırlık adımını izleyin. Hugging Face hesabı ve lisans onayı gerekir. Erişim anahtarınızı yalnızca Colab’ın Secrets bölümüne girin.</p></li>
    <li><h3>Sonucu yükleyin</h3><p>Colab’ın indirdiği bilge-sonuc.json dosyasını seçin.</p>${s.bilgeHata ? h`<p class="hata" role="alert">${s.bilgeHata}</p>` : ''}<label class="dugme">Sonuç dosyasını yükle<input type="file" accept=".json,application/json" data-dosya="bilge" hidden></label></li></ol>
    <p class="yardim">Gizli proje metinlerini Colab’a yüklemeden önce kurumunuzun onayını alın. Kurumunuzda model sunucusu varsa README’deki canlı bağlantı yolunu kullanın.</p></section>
  ${t5Tablosu()}`;
}
