// AR-GE Pusulası yerel sunucusu. Bağımlılığı yoktur; yalnızca bu bilgisayardan erişilir.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bilgeKoprusu } from './bilge-koprusu.mjs';

const KOK = fileURLToPath(new URL('..', import.meta.url));
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain' };
const ACIK = ['index.html', 'src', 'vendor', 'varlik', 'testler', 'bilge'];
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://api.crossref.org; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";

export function sunucu(ortam = process.env) {
  const kopru = bilgeKoprusu(ortam);
  return createServer(async (i, y) => {
    const json = (kod, v) => { y.writeHead(kod, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); y.end(JSON.stringify(v)); };
    try {
      // DNS yeniden bağlama saldırısına karşı: yalnızca yerel ad kabul edilir.
      if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(i.headers.host || '')) return json(403, { hata: 'Yalnızca yerel erişim.' });
      const yol = decodeURIComponent(new URL(i.url, 'http://x').pathname);
      if (yol === '/api/bilge/durum' && i.method === 'GET') return json(200, await kopru.durum());
      if (yol === '/api/bilge/vektor' && i.method === 'POST') {
        if (!i.headers['content-type']?.startsWith('application/json')) return json(415, { hata: 'JSON bekleniyor.' });
        let g = ''; for await (const p of i) { g += p; if (g.length > 1e6) return json(413, { hata: 'İstek çok büyük.' }); }
        return json(200, await kopru.vektor(JSON.parse(g)));
      }
      if (i.method !== 'GET' && i.method !== 'HEAD') return json(405, { hata: 'Desteklenmeyen yöntem.' });
      const goreli = normalize(yol === '/' ? 'index.html' : yol.slice(1));
      if (!ACIK.includes(goreli.split(sep)[0])) return json(404, { hata: 'Bulunamadı.' });
      const veri = await readFile(join(KOK, goreli));
      y.writeHead(200, { 'Content-Type': `${TUR[extname(goreli)] || 'application/octet-stream'}; charset=utf-8`, 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-cache' });
      y.end(veri);
    } catch (e) {
      if (e.code === 'ENOENT' || e.code === 'EISDIR') return json(404, { hata: 'Bulunamadı.' });
      json(e.kod || 400, { hata: e.kod ? e.message : 'İstek işlenemedi.' });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const kapi = Number(process.env.PORT) || 5173;
  const s = sunucu();
  s.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `${kapi} numaralı kapı kullanımda. Başka kapı için: PORT=8080 npm start` : e.message); process.exit(1); });
  s.listen(kapi, '127.0.0.1', () => console.log(`AR-GE Pusulası hazır: http://localhost:${kapi}\nDurdurmak için Ctrl+C`));
}
