// Yerel sunucu ve BİLGE köprüsünün sözleşme testleri. Gerçek model ÇALIŞTIRILMAZ; model başarımı ölçülmez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sunucu } from '../server/sunucu.mjs';
import { bilgeKoprusu } from '../server/bilge-koprusu.mjs';
import { request } from 'node:http';

const ac = (s) => new Promise((r) => s.listen(0, '127.0.0.1', () => r(s.address().port)));
const ham = (port, path, headers = {}) => new Promise((r, x) => request({ port, host: '127.0.0.1', path, headers }, (y) => { y.resume(); r(y.statusCode); }).on('error', x).end());

test('Sunucu: sayfa açılır, proje dışı dosya ve yabancı Host reddedilir', async () => {
  const s = sunucu({}), k = await ac(s);
  try {
    assert.equal(await ham(k, '/'), 200);
    assert.equal(await ham(k, '/package.json'), 404);
    assert.equal(await ham(k, '/src/../server/sunucu.mjs'), 404);
    assert.equal(await ham(k, '/%2e%2e/%2e%2e/etc/passwd'), 404);
    assert.equal(await ham(k, '/', { Host: 'kotu.example' }), 403);
    const d = await (await fetch(`http://127.0.0.1:${k}/api/bilge/durum`)).json();
    assert.equal(d.hazir, false);
  } finally { s.close(); }
});
test('Köprü: dış adrese varsayılan olarak bağlanmaz', async () => {
  let cagri = 0; const k = bilgeKoprusu({ BILGE_EMBEDDING_URL: 'https://model.example.com' }, async () => { cagri++; });
  assert.equal((await k.durum()).hazir, false);
  await assert.rejects(k.vektor({ rol: 'belge', metinler: ['b'] }));
  assert.equal(cagri, 0);
});
test('Köprü sözleşmesi: sahte sunucuyla istem öneki, sıra ve vektör biçimi (model değil)', async () => {
  let govde; const sahte = async (u, o) => u.endsWith('/v1/models')
    ? Response.json({ data: [{ id: 'BILGEM-AI/Bilge-embedding-1B' }] })
    : (govde = JSON.parse(o.body), Response.json({ data: [{ index: 1, embedding: [0, 2] }, { index: 0, embedding: [4, -2] }] }));
  const k = bilgeKoprusu({ BILGE_EMBEDDING_URL: 'http://localhost:8000/' }, sahte);
  assert.equal((await k.durum()).hazir, true);
  const { vektorler } = await k.vektor({ rol: 'sorgu', metinler: ['soru', 'iki'] }), c = (b) => [...new Int16Array(new Uint8Array(Buffer.from(b, 'base64')).buffer)];
  assert.deepEqual(vektorler.map(c), [[32767, -16383], [0, 32767]]);
  assert.match(govde.input[0], /^Yönerge: Bir soru.*\nSorgu: soru$/s);
  await k.vektor({ rol: 'belge', metinler: ['x', 'y'] }); assert.equal(govde.input[0], 'x');
  await assert.rejects(k.vektor({ rol: 'yok', metinler: ['x'] }));
});
test('Köprü: başka bir model yüklüyse hazır sayılmaz', async () => {
  const k = bilgeKoprusu({ BILGE_EMBEDDING_URL: 'http://localhost:8000' }, async () => Response.json({ data: [{ id: 'baska/model' }] }));
  assert.equal((await k.durum()).hazir, false);
});
