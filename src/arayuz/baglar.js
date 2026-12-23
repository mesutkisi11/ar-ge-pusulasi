// Bağlantı seçici: kurulu bağlar etiket olarak, yenileri tek açılır listeden. BİLGE sonucu varsa liste yakınlığa göre sıralanır.
import { h } from './yardimci.js';
import { TURLER, ogeleri, kodlar, iliskiTurleri, bagliMi } from '../cekirdek/model.js';
import { ogeYakinligi } from '../motor/adaptor.js';

export const kisalt = (s, n = 46) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
export function adaylar(p, o, tur) {
  const l = ogeleri(p, tur).filter((x) => !bagliMi(p, o.id, x.id)).map((x) => ({ x, puan: ogeYakinligi(o, x) }));
  return l.some((a) => a.puan != null) ? l.sort((a, b) => (b.puan ?? -2) - (a.puan ?? -2)) : l;
}
export const bagSatiri = (p, o, tur, kod = kodlar(p)) => {
  const bagli = ogeleri(p, tur).filter((x) => bagliMi(p, o.id, x.id)), aday = adaylar(p, o, tur), ad = TURLER[tur].ad.toLocaleLowerCase('tr');
  return h`<div class="bag-satir"><span class="bag-tur">${TURLER[tur].cogul}</span><div class="cipler">${bagli.map((x) => h`<span class="cip"><button class="cip-ad" data-is="sec-git" data-v="${x.id}" title="${x.baslik}"><b>${kod[x.id]}</b> ${kisalt(x.baslik || 'Başlıksız', 34)}</button><button class="cip-sil" data-is="bag-kaldir" data-v="${o.id}" data-diger="${x.id}" aria-label="${kod[x.id]} bağlantısını kaldır">×</button></span>`)}
    <select class="bagla" data-bagla="${o.id}" data-tur="${tur}" aria-label="${kod[o.id]} için ${ad} bağla"><option value="">${bagli.length ? '+ Bağla' : `+ ${TURLER[tur].ad} bağla`}</option>${aday.map(({ x, puan }) => h`<option value="${x.id}">${kod[x.id]} ${kisalt(x.baslik || 'Başlıksız', 60)}${puan == null ? '' : ` (BİLGE ${puan.toFixed(2)})`}</option>`)}<option value="yeni">Yeni ${ad} ekle…</option></select></div></div>`;
};
export const bagSecici = (p, o, kod = kodlar(p)) => h`<div class="bag-liste">${iliskiTurleri(o.tur).map((t) => bagSatiri(p, o, t, kod))}</div>`;
