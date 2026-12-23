// Pasaj bölme, sözcük araması ve BİLGE vektör dosyası. Vektörler yapaydır; model başarımı ölçülmez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { pasajla, sozcukPuanla } from '../src/cekirdek/arama.js';
import * as V from '../src/motor/vektor.js';
import { isMetinleri, eksikVektor } from '../src/motor/adaptor.js';
import { ornekProje } from '../src/veri/ornek-proje.js';
import { pusulaProjesi } from '../src/veri/pusula-projesi.js';
import { T5, t5Hesapla } from './t5-veri.js';

const yapay = (...ilk) => { const d = new Int16Array(V.BOYUT); ilk.forEach((x, i) => { d[i] = x; }); return Buffer.from(d.buffer).toString('base64'); };
const dosya = (ek = {}) => ({ tur: 'bilge-sonuc', model: V.MODEL, boyut: V.BOYUT, zaman: '2026-01-01T00:00:00Z', vektorler: [{ rol: 'sorgu', metin: 'a', v: yapay(100, 0) }, { rol: 'belge', metin: 'b', v: yapay(0, 50) }, { rol: 'belge', metin: 'c', v: yapay(70, 0) }], ...ek });

test('T5 verisi tutarlı: her sorunun doğru pasajı var', () => {
  assert.equal(T5.sorular.length, 15);
  for (const s of T5.sorular) assert.ok(T5.pasajlar.some((p) => p.id === s.dogru), s.metin);
});
test('T5 sözcük eşleşmesi çalıştırılır ve gerçek sonucu kaydedilir', () => {
  const r = t5Hesapla(sozcukPuanla);
  writeFileSync(new URL('./sonuclar/t5-sozcuk.json', import.meta.url), JSON.stringify({ zaman: new Date().toISOString(), yontem: 'Sözcük eşleşmesi (BM25)', sonuc: r }, null, 1));
  assert.equal(r.length, 15);
});
test('Pasajlar metni kaybetmez ve cümlede biter', () => {
  const c = Array.from({ length: 40 }, (_, i) => `Bu ${i}. cümle on kadar sözcük içeren sıradan bir deneme cümlesidir işte.`).join(' ');
  const { pasajlar } = pasajla(c);
  assert.equal(pasajlar.join(' '), c); assert.ok(pasajlar.length > 2 && pasajlar.every((x) => x.endsWith('.')));
});
test('BİLGE dosyası: kosinüs doğru, eksik vektörde null, rol ayrımı var', () => {
  V.yukle(dosya(), { sakla: false });
  assert.equal(V.yakinlik('sorgu', 'a', 'belge', 'c'), 1); assert.equal(V.yakinlik('sorgu', 'a', 'belge', 'b'), 0);
  assert.equal(V.yakinlik('sorgu', 'a', 'belge', 'yok'), null); assert.equal(V.yakinlik('belge', 'a', 'belge', 'b'), null);
});
test('Başka modelin veya bozuk dosyanın yüklenmesi reddedilir, eldeki sonuç korunur', () => {
  V.yukle(dosya(), { sakla: false });
  assert.throws(() => V.yukle(dosya({ model: 'baska/model' }))); assert.throws(() => V.yukle({ a: 1 })); assert.throws(() => V.yukle(dosya({ boyut: 768 })));
  assert.throws(() => V.yukle(dosya({ vektorler: [{ rol: 'sorgu', metin: 'x', v: 'AAAA' }] })));
  assert.equal(V.yakinlik('sorgu', 'a', 'belge', 'c'), 1);
});
test('İş metinleri role göre ayrılır; metin değişince vektör eksik sayılır', () => {
  const p = ornekProje(), m = isMetinleri(p);
  assert.equal(m.sorgu.length, 7); assert.equal(m.belge.length, 3); assert.equal(eksikVektor(p).length, m.sorgu.length + m.belge.length + m.sts.length);
});
test('Siteyle gelen BİLGE sonucu iki hazır projenin bütün metinlerini kapsar', () => {
  V.yukle(JSON.parse(readFileSync(new URL('../bilge/ornek-sonuc.json', import.meta.url))), { sakla: false });
  assert.equal(eksikVektor(ornekProje()).length, 0); assert.equal(eksikVektor(pusulaProjesi()).length, 0);
});
