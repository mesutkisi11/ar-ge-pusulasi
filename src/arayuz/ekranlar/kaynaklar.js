import { h, durum, simge } from '../yardimci.js';
import { ogeleri, ogeBul, kodlar } from '../../cekirdek/model.js';
import { doiKontrol, crossrefGuncelMi, kunyeFarklari } from '../../cekirdek/doi.js';
import { tarih, bosMu } from '../../cekirdek/metin.js';
import { sozcukPuanla } from '../../cekirdek/arama.js';
import { yakinlik } from '../../motor/vektor.js';
import { girdi } from './proje.js';
import { bagSecici, kisalt } from '../baglar.js';

export function doiDurumu(k, calisiyor) {
  if (bosMu(k.doi)) return h`${durum('uyari', 'DOI yok')}`;
  const c = doiKontrol(k.doi);
  if (!c.gecerli) return h`${durum('eksik', 'Biçim geçersiz')}<p>${c.neden}</p>`;
  const b = durum('tamam', 'Biçim uygun');
  if (calisiyor) return h`${b}${durum('bekliyor', 'Crossref sorgulanıyor')}`;
  if (!crossrefGuncelMi(k)) return h`${b}${durum('bekliyor', 'Crossref kontrolü yapılmadı')}`;
  const r = k.crossref;
  if (r.durum === 'bulundu') { const f = kunyeFarklari(k, r.kayit); return h`${b}${f.length ? durum('uyari', 'Kayıt var, künye farklı') : durum('tamam', 'Crossref’te kayıtlı')}<p>${f.length ? f.join('; ') : `${r.kayit.baslik}, ${r.kayit.yayin} (${r.kayit.yil ?? 'yıl yok'})`}</p><p class="yardim">Canlı sorgu: ${tarih(r.zaman)}</p>`; }
  return h`${b}${r.durum === 'bulunamadi' ? durum('eksik', 'Crossref’te bulunamadı') : durum('bekliyor', r.durum === 'baglanti-yok' ? 'Crossref’e bağlanılamadı' : 'Crossref hatası')}<p>${r.ileti}</p>`;
}

/** İddiaya en yakın üç bölüm. BİLGE modunda bütün vektörler varsa anlamca, yoksa sözcük eşleşmesiyle sıralar. */
export function kanitAra(k, iddia, motor) {
  const l = k.pasajlar ?? [], v = motor === 'bilge' ? l.map((x) => yakinlik('sorgu', iddia.baslik, 'belge', x)) : [];
  const bilge = v.length > 0 && v.every((x) => x != null), puan = bilge ? v : sozcukPuanla(iddia.baslik, l);
  return { bilge, eksik: motor === 'bilge' && !bilge, sonuc: l.map((metin, i) => ({ metin, i, puan: puan[i] })).filter((x) => bilge || x.puan > 0).sort((a, b) => b.puan - a.puan).slice(0, 3) };
}
function kanitlar(s, k, kod) {
  const p = s.proje, iddialar = p.baglar.filter((b) => b.includes(k.id)).map((b) => ogeBul(p, b.find((x) => x !== k.id))).filter((o) => o?.tur === 'iddia');
  if (!k.pasajlar?.length) return h`<p>Yayının metnini ekleyin; uygulama bağlı iddialara en yakın bölümleri göstersin.</p><label class="dugme kucuk">PDF veya TXT ekle<input type="file" accept=".pdf,.txt,application/pdf,text/plain" data-dosya="yayin" data-v="${k.id}" hidden></label>${s.yayinHata?.id === k.id ? h`<p class="hata" role="alert">${s.yayinHata.metin}</p>` : ''}`;
  return h`<p>${k.pasajlar.length} bölüm okundu. <button class="baglanti" data-is="yayin-sil" data-v="${k.id}">Metni kaldır</button></p>
  ${iddialar.length ? iddialar.map((o) => { const a = kanitAra(k, o, s.motor); return h`<div class="kanit"><p><b>${kod[o.id]}</b> ${o.baslik}</p><p class="yardim">${a.bilge ? 'BİLGE Embedding ile anlamca sıralandı.' : `Sözcük eşleşmesiyle sıralandı.${a.eksik ? ' Bu metin BİLGE ile hesaplanmadı; BİLGE ekranından iş dosyasını yeniden indirin.' : ''}`}</p>
    ${a.sonuc.length ? h`<ol>${a.sonuc.map((x) => { const sec = (k.kanitlar ?? []).some((y) => y.iddia === o.id && y.metin === x.metin); return h`<li class="${sec ? 'secili' : ''}"><p>${x.metin}</p><button class="kucuk" aria-pressed="${String(sec)}" data-is="kanit" data-v="${k.id}" data-iddia="${o.id}" data-i="${x.i}">${sec ? 'İşareti kaldır' : 'Bu bölüm iddiayı destekliyor'}</button></li>`; })}</ol>` : h`<p>Ortak sözcük bulunamadı.${s.motor === 'bilge' ? '' : ' Yayın başka dildeyse sözcük araması sonuç vermez; BİLGE modu bunun için var.'}</p>`}</div>`; }) : h`<p>Önce bu kaynağı bir iddiaya bağlayın.</p>`}`;
}
export function kaynaklar(s) {
  const p = s.proje, l = ogeleri(p, 'kaynak'), kod = kodlar(p), uygun = l.filter((k) => doiKontrol(k.doi).gecerli).length;
  return h`<header class="ekran-bas"><div><h1>Kaynaklar</h1><p>Geçerli bir DOI, yayının iddianızı desteklediğini tek başına göstermez. Crossref’e yalnızca DOI numarası gönderilir.</p></div><div class="dizi"><button data-is="kaynak-ekle">Kaynak ekle</button><button class="birincil" data-is="crossref" ${uygun && !s.crossrefCalisiyor ? '' : h`disabled`}>${s.crossrefCalisiyor ? 'Sorgulanıyor…' : 'Crossref kontrolünü başlat'}</button></div></header>
  ${s.crossrefIleti ? h`<p class="${s.crossrefIleti.hata ? 'hata' : 'bilgi'}" role="status">${s.crossrefIleti.metin}</p>` : ''}
  ${l.map((k) => h`<article class="oge kaynak" id="oge-${k.id}"><span class="kod">${kod[k.id]}</span><div class="oge-ic">${girdi(k, 'baslik', 'Başlık')}<div class="kunye">${girdi(k, 'yazarlar', 'Yazarlar')}${girdi(k, 'yil', 'Yıl', h`type="number"`)}${girdi(k, 'doi', 'DOI')}${girdi(k, 'url', 'Bağlantı (DOI yoksa)')}</div>${bagSecici(p, k, kod)}<details ${s.acikKanit === k.id ? h`open` : ''} data-kanit="${k.id}"><summary>Yayın metninde kanıt ara${k.kanitlar?.length ? ` (${k.kanitlar.length} bölüm işaretli)` : ''}</summary><div class="kanitlar">${kanitlar(s, k, kod)}</div></details></div>
    <div class="dogrulama" id="doi-${k.id}">${doiDurumu(k, s.crossrefCalisiyor)}</div><button class="baglanti sil" data-is="oge-sil" data-v="${k.id}" aria-label="${kod[k.id]} kaynağını sil">Sil</button></article>`)}
  ${l.length ? '' : h`<p class="bos">Henüz kaynak yok. İlk kaynağınızı ekleyin veya proje belgenizden aktarın.</p>`}`;
}
