// T4: kullanıcı iş akışı. Gerçek tarayıcıda çalışır, her adımın gerçekleşen sonucunu kaydeder.
// Çalıştırma: npm install && npm run test:e2e   (Chrome kurulu olmalı; başka tarayıcı için TARAYICI=/yol)
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync, mkdtempSync, statSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sunucu } from '../server/sunucu.mjs';

const kok = fileURLToPath(new URL('..', import.meta.url)), gorsel = join(kok, 'belgeler/ekran-goruntuleri');
mkdirSync(gorsel, { recursive: true });
const gecici = mkdtempSync(join(tmpdir(), 'pusula-'));
const srv = sunucu({}); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const adres = `http://localhost:${srv.address().port}/`;
const t = await chromium.launch(process.env.TARAYICI ? { executablePath: process.env.TARAYICI } : { channel: 'chrome' });
const ortam = { viewport: { width: 1440, height: 900 }, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' };
const baglam = await t.newContext(ortam), s = await baglam.newPage(), hatalar = [];
s.on('pageerror', (e) => hatalar.push(e.message));
// Dış ağ kapalı: testler internetten bağımsızdır.
await baglam.route((u) => u.hostname !== 'localhost', (r) => r.abort());

const adimlar = [];
async function adim(ad, beklenen, f) {
  let gerceklesen, basarili = false;
  try { gerceklesen = await f(); basarili = gerceklesen === beklenen; } catch (e) { gerceklesen = `Hata: ${e.message.split('\n')[0]}`; }
  adimlar.push({ ad, beklenen, gerceklesen: String(gerceklesen), basarili });
  console.log(basarili ? 'BAŞARILI ' : 'BAŞARISIZ', ad, '→', gerceklesen);
}
const cek = async (ad, ek) => { await s.waitForTimeout(150); await s.evaluate(() => document.querySelector('#bildirim').classList.remove('acik')); await s.waitForTimeout(250); await s.screenshot({ path: join(gorsel, ad), ...ek }); };
const git = async (e) => { await s.click(`#yan nav a[href="#${e}"]`); await s.waitForSelector(`#ana[data-ekran=${e}]`); };
const eksik = () => s.locator('.harita-ozet span').nth(1).innerText().then((x) => x.replace(/\s+/g, ' ').trim());

await s.goto(adres); await s.evaluate(() => document.fonts.ready); await cek('01-karsilama.png');

const bas = (sec) => s.locator(sec).first().innerText().then((x) => x.replace(/\s+/g, ' ').trim());
const ornekVeAnaliz = async () => { await git('panel'); await s.click('.dizi [data-is=ornek]'); await s.click('#cubuk [data-is=analiz]'); await s.waitForSelector('.moduller'); };
await adim('Yeni proje oluşturma ve kalıcı kayıt', 'Deneme projesi; 1 kurulu ilişki', async () => {
  await s.click('.karsilama [data-is=yeni]'); await s.fill('#y-ad', 'Deneme projesi'); await s.selectOption('#y-program', 'genel'); await s.click('[data-is=yeni-olustur][data-v=hedefler]');
  await s.fill('#f-problem', 'Bir problem.');
  await s.click('[data-is=sekme][data-v=hedefler]'); await s.click('[data-is=oge-ekle][data-v=hedef]'); await s.keyboard.type('Hatayı %5 altına indirmek');
  await s.click('[data-is=sekme][data-v=yontemler]'); await s.click('[data-is=oge-ekle][data-v=yontem]'); await s.keyboard.type('Simülasyon');
  await s.locator('.oge select[data-tur=hedef]').first().selectOption({ index: 1 });
  await s.waitForTimeout(400); await s.reload(); await git('harita'); const iliski = await bas('.harita-ozet span');
  await git('panel'); return `${await s.locator('h1').innerText()}; ${iliski}`;
});
await adim('Paylaşılan bağlantı AR-GE Pusulası projesini analiz edilmiş ve BİLGE modunda açar', 'AR-GE Pusulası: Bilimsel İzlenebilirlik Haritası; BİLGE modu; 1 eksik ilişki', async () => {
  const b2 = await t.newContext(ortam), q = await b2.newPage(); q.on('pageerror', (e) => hatalar.push(e.message));
  try { await q.goto(`${adres}?proje=pusula`); await q.waitForSelector('#ana h1'); const m = async (x, i = 0) => (await q.locator(x).nth(i).innerText()).replace(/\s+/g, ' ').trim(), ad = await m('#ana h1'), mod = await m('.yan-mod b'); await q.click('#yan nav a[href="#harita"]'); await q.waitForSelector('.harita-ozet'); return `${ad}; ${mod}; ${await m('.harita-ozet span', 1)}`; } finally { await b2.close(); }
});
await git('bilge'); await s.click('[data-is=motor][data-v=kural]'); await git('panel'); // sonraki adımlar kural modunu sınar
await adim('Örnek projeyi tek tıkla yükleme', 'Karasal Veri Merkezleri İçin İklim Temelli Soğutma Simülasyonu', async () => { await s.click('.dizi [data-is=ornek]'); return s.locator('h1').innerText(); });
await adim('Analizi başlatma', '7 modül; H3: doğrulama deneyi yok', async () => {
  await s.click('#cubuk [data-is=analiz]'); await s.waitForSelector('.moduller'); const n = await s.locator('.moduller button').count();
  await cek('03-analiz.png'); await git('panel'); await cek('02-genel-bakis.png'); await git('analiz');
  return `${n} modül; ${await bas('.modul .kontroller b')}`;
});
await adim('Haritada planlanan eksikler', '2 eksik ilişki', async () => { await s.click('.harita-cagri'); await s.waitForSelector('.harita'); await cek('04-izlenebilirlik-haritasi.png'); return eksik(); });
await adim('Düğüme tıklayınca ayrıntı', 'H3 Hedef; Eksik ilişki', async () => { await s.click('.dugum.bos[data-dugum=h3]'); await cek('05-eksik-iliski-detayi.png'); return `${await bas('#detay h2')}; ${await bas('#detay .bulgu .durum')}`; });
await adim('Sırayla düzelt: ilk iş giderilir, analiz kendiliğinden güncellenir', 'Giderildi; 4 eksik; sıradaki S3: kaynak yok', async () => {
  await s.click('#cubuk [data-is=duzelt]'); const tasan = await s.evaluate(() => { const a = document.querySelector('#harita-alan'); return a.scrollWidth - a.clientWidth; }); if (tasan > 1) throw new Error(`Harita ${tasan} px taşıyor`); await cek('06-sirayla-duzelt.png'); await s.keyboard.type('Ölçüm verisiyle karşılaştırma'); await s.keyboard.press('Enter');
  const d = await bas('#d-durum'), e = await bas('.c-is b'); await s.click('#d-sonraki'); return `${d}; ${e}; sıradaki ${await bas('#duzelt h2')}`;
});
await adim('Sırayla düzelt: metin alanı yazılırken durum güncellenir', 'P3: B planını yazın; Giderildi', async () => {
  while ((await bas('#duzelt h2')) !== 'P3: B planını yazın') await s.click('#d-sonraki');
  await s.fill('#d-p3-bplani', 'Senaryo sayısı ikiye indirilir'); await s.waitForTimeout(400); const r = `${await bas('#duzelt h2')}; ${await bas('#d-durum')}`; await s.keyboard.press('Escape'); return r;
});
await adim('Haritada sürükleyerek bağlama', '0 eksik ilişki', async () => {
  const a = await s.locator('.dugum[data-dugum=k3]').boundingBox(), b = await s.locator('.dugum[data-dugum=s3]:not(.bos)').boundingBox();
  await s.mouse.move(a.x + 60, a.y + 25); await s.mouse.down(); await s.mouse.move(a.x + 60, a.y + 70, { steps: 4 }); await s.mouse.move(b.x + 60, b.y + 25, { steps: 5 }); await cek('07-surukleyerek-baglama.png'); await s.mouse.up(); return eksik();
});
await adim('Uygun olmayan bağlantı reddedilir', 'Bağlanmadı; ilişki sayısı aynı', async () => {
  const once = await bas('.harita-ozet span'), a = await s.locator('.dugum[data-dugum=k1]').boundingBox(), b = await s.locator('.dugum[data-dugum=p1]').boundingBox();
  await s.mouse.move(a.x + 60, a.y + 25); await s.mouse.down(); await s.mouse.move(a.x + 60, a.y + 70, { steps: 4 }); await s.mouse.move(b.x + 60, b.y + 25, { steps: 5 }); await s.mouse.up();
  return `${(await bas('#bildirim')).includes('doğrudan bağlanmaz') ? 'Bağlanmadı' : 'Uyarı yok'}; ilişki sayısı ${(await bas('.harita-ozet span')) === once ? 'aynı' : 'değişti'}`;
});
await adim('Geri al ve yinele', '1 eksik ilişki; 0 eksik ilişki', async () => { await s.click('[data-is=geri]'); const a = await eksik(); await s.click('[data-is=ileri]'); return `${a}; ${await eksik()}`; });
await adim('Çizgiyi seçip bağlantıyı kaldırma', '1 eksik ilişki', async () => { await s.locator('[data-bagsec="k3|s3"]').dispatchEvent('click'); await s.click('#detay [data-is=bag-kaldir]'); return eksik(); });
await adim('Silinen öğeyi geri alma', 'H1 yok; H1 geri geldi', async () => {
  const sec = '.dugum[data-dugum=h1]'; await s.click(sec); await s.click('#detay [data-is=oge-sil]'); const a = (await s.locator(sec).count()) ? 'H1 duruyor' : 'H1 yok'; await s.click('[data-is=bildirim-geri]'); return `${a}; ${(await s.locator(sec).count()) ? 'H1 geri geldi' : 'H1 gelmedi'}`;
});
await adim('Klavyeyle düğüm seçme', 'H1 Hedef', async () => { await s.focus('.dugum[data-dugum=h1]'); await s.keyboard.press('Enter'); return bas('#detay h2'); });
await adim('Bozuk DOI işaretlenir', 'Biçim geçersiz', async () => { await git('kaynaklar'); return bas('#doi-k3 .durum'); });
await adim('Crossref’e ulaşılamadığında açık bildirim', 'Crossref’e bağlanılamadı; doğrulanmış kayıt: 0', async () => {
  await s.click('[data-is=crossref]'); await s.waitForSelector('.hata');
  return `${(await s.locator('#doi-k1 .durum').nth(1).innerText()).trim()}; doğrulanmış kayıt: ${await s.locator('text=Crossref’te kayıtlı').count()}`;
});
await adim('Crossref yanıtının işlenmesi (kaydedilmiş gerçek yanıtla, canlı değil)', 'Crossref’te kayıtlı', async () => {
  const govde = readFileSync(join(kok, 'testler/veri-crossref-qj3803.json'), 'utf8');
  await baglam.route('https://api.crossref.org/**', (r) => r.fulfill(r.request().url().includes('qj.3803') ? { body: govde, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } } : { status: 404, body: '', headers: { 'access-control-allow-origin': '*' } }));
  await s.click('[data-is=crossref]'); await s.waitForSelector('.bilgi'); const d = (await s.locator('#doi-k2 .durum').nth(1).innerText()).trim();
  await baglam.unroute('https://api.crossref.org/**'); return d;
});
const yayin = `${'Bu bölüm çalışmanın kapsamını ve kullanılan genel terimleri okuyucuya tanıtır. '.repeat(9)}\n${'ERA5 verisi saatlik çözünürlükte sıcaklık alanları sunar ve soğutma yükü hesabında girdi olarak kullanılabilir. '.repeat(6)}\n${'Son bölümde teşekkür ve katkı payları yer alır, ayrıca ek belgeler listelenir. '.repeat(9)}`;
await adim('Yayın metninde sözcük eşleşmesiyle kanıt bulma ve işaretleme', 'Sözcük eşleşmesi; doğru bölüm; 1 bölüm işaretli', async () => {
  const y = join(gecici, 'yayin.txt'); writeFileSync(y, yayin); await s.click('[data-kanit=k2] summary'); await s.setInputFiles('[data-kanit=k2] input[type=file]', y); await s.waitForSelector('[data-kanit=k2] .kanit');
  const yontem = (await bas('[data-kanit=k2] .kanit .yardim')).startsWith('Sözcük') ? 'Sözcük eşleşmesi' : 'Belirsiz', d = (await bas('[data-kanit=k2] .kanit li p')).includes('ERA5 verisi saatlik') ? 'doğru bölüm' : 'yanlış bölüm';
  await s.locator('[data-kanit=k2] [data-is=kanit]').first().click(); return `${yontem}; ${d}; ${(await bas('[data-kanit=k2] summary')).match(/\d+ bölüm işaretli/)?.[0]}`;
});
await adim('Siteyle gelen BİLGE sonucu açılır (Colab’da gerçek modelle hesaplandı)', 'Hazır; 12 / 15', async () => { await git('bilge'); await cek('08-bilge.png'); const r = `${(await s.locator('[data-is=motor][data-v=bilge] .durum').innerText()).trim()}; ${(await s.locator('.t5-ozet b').nth(1).innerText()).trim()}`; await s.click('[data-is=bilge-temizle]'); await s.waitForSelector('.b-sonuc', { state: 'detached' }); await s.click('[data-is=bilge-hazir]'); await s.waitForSelector('.b-sonuc'); await s.click('[data-is=bilge-temizle]'); await s.waitForSelector('.b-sonuc', { state: 'detached' }); return r; });
await adim('BİLGE sonucu yokken mod seçilemez, model başarımı yazılmaz', 'Kapalı; Çalıştırılmadı', async () => { await git('bilge'); const b = s.locator('[data-is=motor][data-v=bilge]'); return `${(await b.isDisabled()) ? (await b.locator('.durum').innerText()).trim() : 'Seçilebiliyor'}; ${await bas('.t5-ozet .sonuk b')}`; });
const isDosya = join(gecici, 'is.json');
await adim('Colab defteri ve iş dosyası indirilir', 'AR-GE-Pusulasi-BILGE.ipynb; bilge-is.json', async () => { const al = async (x) => { const [d] = await Promise.all([s.waitForEvent('download'), s.click(`[data-is=${x}]`)]); if (x === 'is-indir') await d.saveAs(isDosya); return d.suggestedFilename(); }; return `${await al('defter-indir')}; ${await al('is-indir')}`; });
// Yapay vektörler yalnızca dosya okuma ve sıralama kodunu sınar. BİLGE çalıştırılmaz.
const yapay = (model) => { const is = JSON.parse(readFileSync(isDosya, 'utf8')), v = []; for (const [rol, l] of Object.entries(is.metinler)) l.forEach((metin, i) => { const d = new Int16Array(2048); d[0] = 1000; d[1] = metin.includes('ERA5') ? 9000 : 100 * i; v.push({ rol, metin, v: Buffer.from(d.buffer).toString('base64') }); }); return { tur: 'bilge-sonuc', model, boyut: 2048, zaman: new Date().toISOString(), ortam: 'YAPAY TEST VEKTÖRÜ, model değil', surum: 'test', vektorler: v }; };
await adim('Başka modelin sonuç dosyası reddedilir', 'Reddedildi; Kapalı', async () => { const y = join(gecici, 'x.json'); writeFileSync(y, JSON.stringify(yapay('baska/model'))); await s.setInputFiles('[data-dosya=bilge]', y); await s.waitForSelector('.hata'); return `${(await bas('.hata')).includes('üretilmemiş') ? 'Reddedildi' : 'Belirsiz'}; ${await bas('[data-v=bilge] .durum')}`; });
await adim('Sonuç dosyası yüklenince BİLGE modu açılır (yapay vektörlerle, model değil)', 'BİLGE modu; BİLGE Embedding ile anlamca sıralandı.; doğru bölüm', async () => {
  const y = join(gecici, 'b.json'); writeFileSync(y, JSON.stringify(yapay('BILGEM-AI/Bilge-embedding-1B'))); await s.setInputFiles('[data-dosya=bilge]', y); await s.waitForSelector('.b-sonuc'); const m = await bas('.yan-mod b'); await git('kaynaklar'); if (!(await s.locator('[data-kanit=k2]').getAttribute('open') !== null)) await s.click('[data-kanit=k2] summary');
  const r = `${m}; ${await bas('[data-kanit=k2] .kanit .yardim')}; ${(await bas('[data-kanit=k2] .kanit li p')).includes('ERA5 verisi') ? 'doğru bölüm' : 'yanlış bölüm'}`; await git('bilge'); await s.click('[data-is=bilge-temizle]'); await s.waitForSelector('.b-sonuc', { state: 'detached' }); return r;
});
await adim('Raporu görüntüleme', 'Bütün bölümler var; motor: kural tabanlı', async () => {
  await ornekVeAnaliz(); await git('rapor');
  const m = await s.locator('.rapor').innerText(), eks = ['Proje özeti', 'Tamamlanan ve eksik alanlar', 'Kaynak kontrol sonuçları', 'Metodolojik eksiklikler', 'İyileştirme önerileri', 'Bilimsel İzlenebilirlik Haritası', 'Analiz motoru ve sınırlılıklar'].filter((b) => !m.includes(b));
  await cek('09-rapor.png', { fullPage: true });
  return `${eks.length ? `Eksik bölüm: ${eks}` : 'Bütün bölümler var'}; motor: ${m.includes('Temel MVP: kural tabanlı') ? 'kural tabanlı' : 'belirsiz'}`;
});
await adim('Raporu PDF’e yazdırma', 'PDF oluştu', async () => { const y = join(kok, 'belgeler/ornek-rapor.pdf'); await s.pdf({ path: y, preferCSSPageSize: true, printBackground: true }); return statSync(y).size > 20000 ? 'PDF oluştu' : 'PDF boş'; });
await adim('Raporu HTML olarak indirme', 'karasal-veri-merkezleri-icin-iklim-temelli-sogutma-simulasyonu.html', async () => { const [d] = await Promise.all([s.waitForEvent('download'), s.click('[data-is=rapor-indir]')]); await d.saveAs(join(gecici, 'rapor.html')); return d.suggestedFilename(); });
const metin = 'Proje Adı: Belge denemesi\n\nProblem Tanımı\nIğdır ve Şırnak için güneş ölçümü eksik.\n\nHedefler\n- Ölçüm hatasını %5 altına indirmek\n\nKaynaklar\n[1] Hersbach, H. (2020). The ERA5 global reanalysis. https://doi.org/10.1002/qj.3803';
const yukle = async (dosya) => { await s.click('#yan [data-is=yeni]'); await s.click('[data-is=yeni-olustur][data-v=belge]'); await s.setInputFiles('#f-dosya', dosya); await s.waitForSelector('.ayiklanan,.hata'); await s.click('[data-is=belge-aktar]'); return `${await s.inputValue('#f-ad')}; ${await s.inputValue('#f-problem')}`; };
await adim('TXT dosyasından aktarma', 'Belge denemesi; Iğdır ve Şırnak için güneş ölçümü eksik.', async () => { const y = join(gecici, 'a.txt'); writeFileSync(y, metin); return yukle(y); });
await adim('PDF dosyasından aktarma (Türkçe karakterler)', 'Belge denemesi; Iğdır ve Şırnak için güneş ölçümü eksik.', async () => {
  const y = join(gecici, 'a.pdf'), g = await baglam.newPage(); await g.setContent(`<pre style="font:14px Arial;white-space:pre-wrap">${metin}</pre>`); await g.pdf({ path: y }); await g.close(); return yukle(y);
});
await adim('T1–T3 testleri tarayıcıda', '15 başarılı, 0 başarısız', async () => { await git('testler'); await s.click('[data-is=test]'); const b = s.locator('#ana section').filter({ has: s.locator('h2', { hasText: /^T[123]:/ }) }); return `${await b.locator('td .d-tamam').count()} başarılı, ${await b.locator('td .d-eksik').count()} başarısız`; });
await adim('Zararlı metin çalıştırılmaz', 'Kaçışlandı', async () => { await git('proje'); await s.click('[data-is=sekme][data-v=temel]'); await s.fill('#f-ad', '<img src=x onerror="window.xss=1">'); await git('panel'); await s.waitForTimeout(400); return (await s.evaluate(() => window.xss)) ? 'Çalıştı' : (await s.locator('h1').innerText()).startsWith('<img') ? 'Kaçışlandı' : 'Görünmüyor'; });
const EKR = ['panel', 'proje', 'kaynaklar', 'harita', 'analiz', 'rapor', 'bilge', 'testler', 'hakkinda'];
await adim('Otomatik erişilebilirlik taraması (axe-core, WCAG 2.1 A ve AA, 9 ekran ve düzeltme paneli)', '0 ihlal', async () => {
  await ornekVeAnaliz(); await s.evaluate(readFileSync(join(kok, 'node_modules/axe-core/axe.min.js'), 'utf8')); const ihlal = [];
  const tara = async (e) => { for (const v of await s.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }).then((r) => r.violations.map((x) => `${x.id} (${x.nodes.length}) ${x.nodes[0].target}`)))) ihlal.push(`${e}: ${v}`); };
  for (const e of EKR) { await git(e); await s.waitForTimeout(250); await tara(e); }
  await s.click('#cubuk [data-is=duzelt]'); await tara('düzeltme paneli'); await s.keyboard.press('Escape');
  return ihlal.length ? ihlal.join('; ') : '0 ihlal';
});
await adim('Telefon genişliğinde (390 px) yatay taşma yok', 'Taşma yok', async () => {
  await s.setViewportSize({ width: 390, height: 844 }); const tasan = [];
  for (const e of EKR) { await s.evaluate((x) => { location.hash = x; }, e); await s.waitForTimeout(150); if (await s.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) tasan.push(e); if (e === 'panel' || e === 'harita') await cek(`10-mobil-${e}.png`); }
  await s.click('#cubuk [data-is=duzelt]'); await cek('10-mobil-duzelt.png'); if (await s.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) tasan.push('düzeltme paneli');
  return tasan.length ? `Taşan: ${tasan}` : 'Taşma yok';
});
await adim('Sayfa hatası oluşmadı', '0 hata', async () => (hatalar.length ? hatalar.join(' | ') : '0 hata'));

const surum = t.version(); await t.close(); srv.close();
writeFileSync(join(kok, 'testler/sonuclar/t4.json'), JSON.stringify({ zaman: new Date().toISOString(), ortam: `Chrome ${surum}, Node ${process.version}`, adimlar }, null, 1));
const n = adimlar.filter((a) => a.basarili).length; console.log(`\n${n}/${adimlar.length} başarılı`); process.exit(n === adimlar.length ? 0 : 1);
