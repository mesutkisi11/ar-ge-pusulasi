// Yapıştırılan ya da yüklenen metinden bölümleri ayıklar. Başlık kurallarıyla çalışır.
import { doiKontrol } from './doi.js';

const BASLIKLAR = [
  ['ad', /^(?:proje(?:nin)?\s+(?:adı|başlığı)|başlık)/], ['ozet', /^(?:proje\s+)?özet/],
  ['problem', /^(?:problem(?:in)?(?:\s+tanımı)?|konunun\s+önemi)/], ['ozgunDeger', /^(?:özgün\s+değer|projenin\s+özgün)/],
  ['amac', /^(?:proje(?:nin)?\s+amacı|amaç)/], ['hedefKitle', /^hedef\s+kitle/],
  ['hedef', /^hedefler/], ['yontem', /^(?:araştırma\s+)?yöntem/], ['cikti', /^(?:beklenen\s+)?çıktılar/],
  ['paket', /^iş\s+paketleri/], ['kaynak', /^(?:kaynaklar|kaynakça|referanslar)/],
];
const LISTE = new Set(['hedef', 'cikti', 'paket', 'kaynak']);

export function belgeAyikla(metin) {
  const alanlar = {}, listeler = { hedef: [], cikti: [], paket: [], kaynak: [] };
  let simdi = null, tanimsiz = [];
  for (const ham of String(metin).replace(/\r/g, '').split('\n')) {
    const s = ham.trim(), sade = s.replace(/^[\d.)\s#*•-]+/, '').toLocaleLowerCase('tr');
    const b = s.length < 160 && BASLIKLAR.find(([, r]) => { const m = sade.match(r); return m && /^(?:\s*(?:ve\s+\S+)?\s*(?::|$)|\s*\()/.test(sade.slice(m[0].length)); });
    if (b) {
      simdi = b[0];
      const i = s.indexOf(':'), kalan = i >= 0 ? s.slice(i + 1).trim() : '';
      if (kalan) yaz(kalan);
    } else if (s) simdi ? yaz(s) : tanimsiz.push(s);
  }
  function yaz(s) {
    if (LISTE.has(simdi)) listeler[simdi].push(s.replace(/^\s*(?:\[\d+\]|\d+[.)]|[-•*])\s*/, ''));
    else alanlar[simdi] = (alanlar[simdi] ? alanlar[simdi] + '\n' : '') + s;
  }
  const kaynaklar = listeler.kaynak.map((s) => {
    const d = s.match(/10\.\d{4,9}\/\S+/)?.[0];
    return { baslik: s.replace(/(?:https?:\/\/)?(?:dx\.)?(?:doi\.org\/|doi:\s*)?10\.\d{4,9}\/\S+/i, '').trim().replace(/[\s,;]+$/, ''), doi: d ? doiKontrol(d).doi : '', yil: s.match(/\b(?:19|20)\d{2}\b/)?.[0] ?? '' };
  });
  return { alanlar, hedefler: listeler.hedef, ciktilar: listeler.cikti, paketler: listeler.paket, kaynaklar, tanimsiz: tanimsiz.join('\n') };
}

/** TXT ve PDF okur. Taranmış (görüntü) PDF'lerde metin bulunmaz; bu durum hata olarak bildirilir. */
export async function dosyaOku(dosya) {
  if (/\.(txt|md)$/i.test(dosya.name) || dosya.type.startsWith('text/')) return dosya.text();
  if (!/\.pdf$/i.test(dosya.name) && dosya.type !== 'application/pdf') throw new Error('Yalnızca PDF ve TXT dosyaları okunabiliyor.');
  const pdfjs = await import('../../vendor/pdf.min.js');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('../../vendor/pdf.worker.min.js', import.meta.url).href;
  const belge = await pdfjs.getDocument({ data: new Uint8Array(await dosya.arrayBuffer()) }).promise;
  const sayfalar = [];
  for (let i = 1; i <= belge.numPages; i++) {
    const icerik = await (await belge.getPage(i)).getTextContent();
    sayfalar.push(icerik.items.map((x) => x.str + (x.hasEOL ? '\n' : '')).join(''));
  }
  const metin = sayfalar.join('\n').trim();
  if (!metin) throw new Error('PDF içinde seçilebilir metin yok; belge taranmış olabilir. Metni kopyalayıp aşağıdaki kutuya yapıştırın.');
  return metin;
}
