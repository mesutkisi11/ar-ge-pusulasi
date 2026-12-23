// Sırayla düzeltme paneli: her bulguyu olduğu yerde değil, tek panelde giderir.
import { h, durum } from './yardimci.js';
import { TURLER, ogeBul, ogeleri, kodlar, bagliMi } from '../cekirdek/model.js';
import { alanAdi } from '../cekirdek/metin.js';
import { PROGRAMLAR } from '../cekirdek/programlar.js';
import { adaylar, kisalt } from './baglar.js';

export const OZELLIK = { baslik: 'Başlık', olcut: 'Ölçülebilir değer veya kabul ölçütü', yazarlar: 'Yazarlar', yil: 'Yıl', doi: 'DOI', url: 'Bağlantı', basla: 'Başlangıç ayı', bitir: 'Bitiş ayı', katki: 'Başarıya katkı (%)', risk: 'En olası risk', bplani: 'B planı', tutar: 'Tutar (TL)', gerekce: 'Gerekçe', paket: 'İş paketi' };
const SAYI = new Set(['yil', 'basla', 'bitir', 'katki', 'tutar']);
const METIN = ['problem', 'amac', 'hedefKitle', 'ozgunDeger', 'yontem', 'ozet'];
const LISTE = { ciktilar: 'cikti', kaynaklar: 'kaynak', isPaketleri: 'paket' };

const yeniForm = (tur, bag = '') => h`<form class="yeni-oge" data-yeni="${tur}" data-bag="${bag}"><label for="d-yeni-${tur}">Yeni ${TURLER[tur].ad.toLocaleLowerCase('tr')}</label><div><input id="d-yeni-${tur}" name="baslik" autocomplete="off" required><button class="birincil">${bag ? 'Ekle ve bağla' : 'Ekle'}</button></div></form>`;

function govde(p, d, kod) {
  if (d.bag) {
    const o = ogeBul(p, d.bag); if (!o) return '';
    const l = adaylar(p, o, d.gerek), bilge = l.some((a) => a.puan != null);
    return h`<p class="d-oge"><b>${kod[o.id]}</b> ${o.baslik}</p>${yeniForm(d.gerek, o.id)}${l.length ? h`<p class="d-ara">veya var olanı bağlayın${bilge ? ' (BİLGE yakınlığına göre sıralı)' : ''}</p><div class="d-aday">${l.map(({ x, puan }) => h`<button data-is="bag-kur" data-v="${o.id}" data-diger="${x.id}"><b>${kod[x.id]}</b><span>${x.baslik || 'Başlıksız'}</span>${puan == null ? '' : h`<i>${puan.toFixed(2)}</i>`}</button>`)}</div>${bilge ? h`<p class="yardim">Yakınlık, bağlantının doğru olduğunu göstermez. Kararı siz verin.</p>` : ''}` : ''}`;
  }
  if (d.oge) return d.oge.map((id) => { const o = ogeBul(p, id); return o ? h`<div class="d-grup"><p class="d-oge"><b>${kod[id]}</b> ${kisalt(o.baslik || 'Başlıksız', 90)}</p>${d.ozellikler.map((a) => h`<div class="alan"><label for="d-${id}-${a}">${OZELLIK[a]}</label><input id="d-${id}-${a}" data-oge="${id}" data-ozellik="${a}" value="${o[a] ?? ''}" ${SAYI.has(a) ? h`type="number" min="0"` : ''}></div>`)}</div>` : ''; });
  if (d.butce) return d.butce.map((id) => { const b = p.butce.find((x) => x.id === id); return b ? h`<div class="d-grup"><p class="d-oge">${b.kalem || 'Adsız kalem'}</p>${d.ozellikler.map((a) => h`<div class="alan"><label for="d-${id}-${a}">${OZELLIK[a]}</label>${a === 'paket' ? h`<select id="d-${id}-${a}" data-butce="${id}" data-ozellik="paket"><option value="">Seçin</option>${ogeleri(p, 'paket').map((o) => h`<option value="${o.id}" ${o.id === b.paket ? h`selected` : ''}>${kod[o.id]} ${o.baslik}</option>`)}</select>` : h`<input id="d-${id}-${a}" data-butce="${id}" data-ozellik="${a}" value="${b[a] ?? ''}" ${SAYI.has(a) ? h`type="number" min="0"` : ''}>`}</div>`)}</div>` : ''; });
  if (d.yeni) return yeniForm(d.yeni);
  if (d.alan) return d.alan.map((a) => a === 'ad' ? h`<div class="alan"><label for="d-ad">Proje adı</label><input id="d-ad" data-kok="ad" value="${p.ad}"></div>`
    : a === 'program' ? h`<div class="alan"><label for="d-program">Başvurulacak program</label><select id="d-program" data-kok="program"><option value="">Seçin</option>${Object.entries(PROGRAMLAR).map(([k, v]) => h`<option value="${k}" ${p.program === k ? h`selected` : ''}>${v.ad}</option>`)}</select></div>`
    : METIN.includes(a) ? h`<div class="alan"><label for="d-${a}">${a === 'ozet' ? 'Özet' : alanAdi(a)}</label><textarea id="d-${a}" rows="6" data-alan="${a}">${p.alanlar[a]}</textarea></div>`
    : LISTE[a] ? yeniForm(LISTE[a]) : h`<p><a href="#proje" data-is="yerine-git">Bütçe kalemlerini girin</a></p>`);
  return h`<button data-is="yerine-git">${d.ekran === 'kaynaklar' ? 'Kaynaklar ekranını aç' : 'İlgili bölümü aç'}</button>`;
}

export function duzeltPaneli(s) {
  const l = s.isler, i = l.findIndex((x) => x.anahtar === s.is?.anahtar), k = i >= 0 ? l[i] : s.is, kod = kodlar(s.proje);
  if (!k) return h`<div class="d-bas"><h2>Sırayla düzelt</h2><button class="baglanti" data-is="duzelt-kapat">Kapat</button></div><p>${l.length ? '' : 'Kurallar giderilecek bir şey bulmadı. Bu, projenin bilimsel olarak doğru olduğunu göstermez.'}</p>`;
  const cozuldu = i < 0;
  return h`<div class="d-bas"><span id="d-durum">${cozuldu ? durum('tamam', 'Giderildi') : durum(k.sonuc)}</span><span class="yardim">${l.length} iş kaldı</span><button class="baglanti" data-is="duzelt-kapat">Kapat</button></div>
  <h2>${k.ad}</h2><p class="d-neden">${k.detay}</p><p class="oneri"><span>Öneri</span> ${k.oneri}</p>
  <div class="d-govde">${cozuldu && k.duzelt.bag ? h`<p>${ogeleri(s.proje, k.duzelt.gerek).filter((x) => bagliMi(s.proje, k.duzelt.bag, x.id)).map((x) => h`<span class="cip"><span class="cip-ad"><b>${kod[x.id]}</b> ${kisalt(x.baslik || 'Başlıksız')}</span></span> `)}bağlandı.</p>` : cozuldu && k.duzelt.yeni ? h`<p>Eklendi.</p>` : govde(s.proje, k.duzelt, kod)}</div>
  <div class="d-alt"><button data-is="is-gec" data-v="-1" ${l.length < 2 ? h`disabled` : ''}>Önceki</button><button class="${cozuldu ? 'birincil' : ''}" id="d-sonraki" data-is="is-gec" data-v="1" ${l.length < (cozuldu ? 1 : 2) ? h`disabled` : ''}>${cozuldu ? 'Sıradaki iş' : 'Bunu atla'}</button></div>`;
}
