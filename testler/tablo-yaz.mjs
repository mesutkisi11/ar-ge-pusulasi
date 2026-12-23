// Kaydedilmiş gerçek sonuçlardan belgeler/TEST-SONUCLARI.md dosyasını üretir. Elle sonuç yazılmaz.
import { readFileSync, writeFileSync } from 'node:fs';
const oku = (y) => JSON.parse(readFileSync(new URL(`./sonuclar/${y}`, import.meta.url)));
const b = oku('birim.json'), t4 = oku('t4.json'), c = oku('crossref-canli.json'), t5 = oku('t5-sozcuk.json'), bilge = oku('../../bilge/ornek-sonuc.json');
const z = (i) => new Date(i).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', dateStyle: 'long', timeStyle: 'short' });
const h = (s) => String(s).replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/\n/g, ' ');
const yaz = (v) => (typeof v === 'string' ? v : Array.isArray(v) ? v.join(', ') || 'eksik yok' : `${v.iliski} ilişki; eksik: ${v.eksik.join(', ') || 'yok'}; çıktıya ulaşan: ${v.ciktiyaUlasan.join(', ') || 'yok'}`);
const satir = (...x) => `| ${x.map(h).join(' | ')} |`, bas = (...x) => `${satir(...x)}\n|${x.map(() => '---').join('|')}|`;
const oz = (l) => `${l.filter((v) => v.basarili).length}/${l.length}`;
let m = `# Test sonuçları\n\nBu dosya \`npm run test:tablo\` ile kayıtlı sonuçlardan üretilir. T5'in BİLGE sonucu Colab'da gerçek modelle bir kez ölçüldü. Küme 15 soruluktur, proje ekibi hazırladı ve sözcük aramasını bilerek zorlar; genel model başarımı değildir. T4'te dosya yükleme adımı yapay vektör kullanır ve yalnızca kodu sınar.\n\n${bas('Test', 'Hedef', 'Sonuç')}\n`;
for (const t of b.sonuc) m += `${satir(`${t.kod} ${t.ad}`, t.hedef, `${oz(t.vakalar)} başarılı`)}\n`;
m += `${satir('T4 Kullanıcı iş akışı', 'Bütün adımlar', `${oz(t4.adimlar)} başarılı`)}\n${satir('T5 İddiaya doğru pasajı bulma, sözcük eşleşmesi', 'Karşılaştırma tabanı', oz(t5.sonuc))}\n${satir('T5 İddiaya doğru pasajı bulma, BİLGE', 'Tabandan yüksek', oz(bilge.t5))}\n${satir('Crossref canlı sorgu', '3 gerçek DOI', `${c.sonuc.filter((x) => x.durum === 'bulundu').length}/${c.sonuc.length} kayıt bulundu`)}\n`;
for (const t of b.sonuc) m += `\n## ${t.kod}: ${t.ad}\n\nÇalıştırma: ${z(b.zaman)}, ${b.ortam}. Girdilerin tamamı \`testler/senaryolar.js\` içinde.\n\n${bas('Girdi', 'Beklenen', 'Gerçekleşen', 'Durum', 'Hata')}\n${t.vakalar.map((v) => satir(t.kod === 'T2' ? `${v.ad}: ${v.girdi}` : v.ad, yaz(v.beklenen), v.hata ? '' : yaz(v.gerceklesen), v.basarili ? 'Başarılı' : 'Başarısız', v.hata || 'Yok')).join('\n')}\n`;
m += `\n## T4: Kullanıcı iş akışı\n\nÇalıştırma: ${z(t4.zaman)}, ${t4.ortam}. Dış ağ kapalı.\n\n${bas('Adım', 'Beklenen', 'Gerçekleşen', 'Durum')}\n${t4.adimlar.map((a) => satir(a.ad, a.beklenen, a.gerceklesen, a.basarili ? 'Başarılı' : 'Başarısız')).join('\n')}\n`;
m += `\n## T5: BİLGE sonucu\n\n${z(bilge.zaman)}. ${bilge.model}, sürüm ${bilge.surum}. ${bilge.ortam}.\n\n${bas('Soru', 'Beklenen', 'Seçilen', 'Kosinüs', 'Durum')}\n${bilge.t5.map((x) => satir(x.soru, x.beklenen.join(' veya '), x.secilen, x.puan.toFixed(3), x.basarili ? 'Doğru' : 'Yanlış')).join('\n')}\n`;
m += `\n## Crossref canlı sorgu\n\n${z(c.zaman)}. ${c.ortam}.\n\n${bas('DOI', 'Sonuç', 'Kayıttaki başlık', 'Yıl')}\n${c.sonuc.map((x) => satir(x.doi, x.durum, x.baslik, x.yil)).join('\n')}\n`;
m += `
## Geliştirme sırasında bulunan hatalar

İlk sürümde T4 ilk çalıştırmada 16/20 sonuç verdi. Beklenen işlev sonuçları değiştirilmedi; hatalar aşağıdaki gibi giderildi.

| Bulunan sorun | Türü | Yapılan |
|---|---|---|
| İndirilen dosya adında Türkçe harfler bozuluyordu | Uygulama hatası | Harf dönüşümü düzeltildi; ad uzunluğu sınırı 60'tan 80 karaktere çıkarıldı |
| Panel 390 px genişlikte yana taşıyordu | Uygulama hatası | Tablo kapsayıcısı düzeltildi |
| PDF çıktısında haritanın sağ tarafı kesiliyordu | Uygulama hatası | Yazdırma biçimi ekran biçiminden ayrıldı |
| Mod düğmesi, liste ve harita düğümlerinde erişilebilirlik ihlalleri | Uygulama hatası | Etiketler ve yapı düzeltildi; tarama 0 ihlal |
| İki adım sayfa geçişini beklemiyordu | Test hatası | Teste bekleme eklendi |
| Tarayıcı testi eski T4 kayıtlarını da sayıyordu | Test hatası | Sayım T1–T3 tablolarıyla sınırlandı |
| Düzeltme paneli açıkken harita sağdan kesiliyordu | Uygulama hatası (ikinci sürüm) | Harita alana sığdırıldı, teste taşma kontrolü eklendi |

## Test edilmeyenler ve öneriler

- **BİLGE modeli:** T5 yalnızca 15 soruyla ve bir kez ölçüldü. Kümeyi alan uzmanlarıyla büyütün. Canlı sunucu köprüsü gerçek modelle denenmedi.
- **Kuralların bilimsel yararı:** Testler kuralların doğru çalıştığını gösterir, projeyi iyileştirdiğini göstermez. Gerçek öğrenciler ve danışmanlarla kullanıcı çalışması yapın.
- **Tarayıcılar:** Yalnızca Chrome'da sınandı. Firefox ve Safari denenmedi.
- **Ekran okuyucu:** Otomatik tarama yapıldı, gerçek ekran okuyucuyla denenmedi.
- **Taranmış PDF:** Görüntüden metin okuma yok; uygulama bunu kullanıcıya bildirir.
`;
writeFileSync(new URL('../belgeler/TEST-SONUCLARI.md', import.meta.url), m);
