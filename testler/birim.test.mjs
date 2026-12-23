// npm test — Node'un yerleşik test koşucusu; ek paket gerekmez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { calistir } from './senaryolar.js';
import { eksikAlanlar } from '../src/cekirdek/metin.js';
import { doiKontrol, crossrefSorgula, kunyeFarklari } from '../src/cekirdek/doi.js';
import { izlenebilirlik, zincir } from '../src/cekirdek/izlenebilirlik.js';
import { analizEt } from '../src/cekirdek/moduller.js';
import { belgeAyikla } from '../src/cekirdek/belge.js';
import { bagDegistir, ogeEkle, bosProje } from '../src/cekirdek/model.js';
import { ornekProje } from '../src/veri/ornek-proje.js';

const sonuc = calistir({ eksikAlanlar, doiKontrol, izlenebilirlik });
const dizin = new URL('./sonuclar/', import.meta.url);
mkdirSync(dizin, { recursive: true });
writeFileSync(new URL('birim.json', dizin), JSON.stringify({ zaman: new Date().toISOString(), ortam: `Node ${process.version}`, sonuc }, null, 1));
for (const t of sonuc) for (const v of t.vakalar) test(`${t.kod} ${v.ad}`, () => { assert.equal(v.hata, ''); assert.deepEqual(v.gerceklesen, v.beklenen); });

test('Örnek proje: planlanan iki eksik ilişki bulunur, başkası bulunmaz', () => {
  assert.deepEqual(izlenebilirlik(ornekProje()).eksik.map((b) => `${b.kural}:${b.dugum}`), ['H-DENEY:h3', 'I-KAYNAK:s3']);
});
test('Örnek projede deney eklenince H3 eksiği kapanır', () => {
  const p = ornekProje(), d = ogeEkle(p, 'deney', { baslik: 'Ölçümle karşılaştırma' });
  bagDegistir(p, 'h3', d.id, true); bagDegistir(p, d.id, 'p2', true);
  assert.deepEqual(izlenebilirlik(p).eksik.map((b) => b.dugum), ['s3']);
});
test('İzin verilmeyen ve var olmayan bağlar yok sayılır', () => {
  const p = ornekProje(), n = izlenebilirlik(p).baglar.length;
  p.baglar.push(['k1', 'c1'], ['h1', 'yok'], ['h1', 'y1'], ['y1', 'h1']);
  assert.equal(izlenebilirlik(p).baglar.length, n);
});
test('Zincir seçilen hedefin dışına taşmaz', () => {
  const z = zincir(ornekProje(), 'h3');
  assert.deepEqual([...z].sort(), ['c2', 'h3', 'p2', 's4', 'y2']);
});
test('Yedi modül çalışır, boş projede hata vermez ve projeyi değiştirmez', () => {
  for (const p of [ornekProje(), bosProje()]) { const once = JSON.stringify(p); assert.equal(analizEt(p).moduller.length, 7); assert.equal(JSON.stringify(p), once); }
});
test('Analiz deterministiktir (rastgele sonuç yok)', () => {
  const p = ornekProje(), a = analizEt(p).moduller, b = analizEt(p).moduller;
  assert.deepEqual(a, b);
});
test('Boşluklu ve sonu noktalı DOI', () => {
  assert.equal(doiKontrol('10.1002/ qj.3803').gecerli, false);
  assert.equal(doiKontrol('10.1002/qj.3803.').doi, '10.1002/qj.3803');
});
// Aşağıdaki yanıt, 23.12.2026'da api.crossref.org'dan alınan gerçek kaydın kısaltılmış hâlidir. Canlı bağlantı testi değildir.
const kayit = JSON.parse(readFileSync(new URL('./veri-crossref-qj3803.json', import.meta.url)));
test('Crossref yanıtı ayrıştırma (kayıtlı yanıtla)', async () => {
  let adres; const r = await crossrefSorgula('10.1002/qj.3803', { getir: async (u) => { adres = u; return new Response(JSON.stringify(kayit)); } });
  assert.equal(adres, 'https://api.crossref.org/works/10.1002%2Fqj.3803');
  assert.equal(r.durum, 'bulundu'); assert.equal(r.kayit.yil, 2020); assert.equal(r.kayit.yazarlar[0], 'Hans Hersbach');
  assert.deepEqual(kunyeFarklari({ baslik: 'The ERA5 global reanalysis', yil: 2020 }, r.kayit), []);
  assert.equal(kunyeFarklari({ baslik: 'Bambaşka bir yayın', yil: 2011 }, r.kayit).length, 2);
});
test('Crossref: kayıt yok, sunucu hatası ve bağlantı hatası ayrı ayrı bildirilir', async () => {
  const d = async (getir) => (await crossrefSorgula('10.1002/x', { getir })).durum;
  assert.equal(await d(async () => new Response('', { status: 404 })), 'bulunamadi');
  assert.equal(await d(async () => new Response('', { status: 503 })), 'hata');
  assert.equal(await d(async () => { throw new TypeError('ağ yok'); }), 'baglanti-yok');
});
test('Belgeden bölüm ayıklama', () => {
  const b = belgeAyikla('Proje Adı: Deneme\n1. Problem Tanımı\nBirinci satır.\nAmaç ve Hedefler:\nAmaç metni\nHedefler\n- Hedef bir\n- Hedef iki\nKaynaklar\n[1] Hersbach, H. (2020). The ERA5 global reanalysis. https://doi.org/10.1002/qj.3803');
  assert.equal(b.alanlar.ad, 'Deneme'); assert.equal(b.alanlar.problem, 'Birinci satır.'); assert.equal(b.alanlar.amac, 'Amaç metni');
  assert.equal(b.hedefler.length, 2); assert.equal(b.kaynaklar[0].doi, '10.1002/qj.3803'); assert.equal(b.kaynaklar[0].yil, '2020');
});
