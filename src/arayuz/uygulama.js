// Uygulama durumu, yönlendirme ve olaylar.
import * as M from '../cekirdek/model.js';
import { eksikAlanlar, para, bosMu, alanAdi } from '../cekirdek/metin.js';
import { doiKontrol, crossrefSorgula } from '../cekirdek/doi.js';
import { izlenebilirlik } from '../cekirdek/izlenebilirlik.js';
import { analizEt, yapilacaklar } from '../cekirdek/moduller.js';
import { belgeAyikla, dosyaOku } from '../cekirdek/belge.js';
import { pasajla } from '../cekirdek/arama.js';
import { PROGRAMLAR } from '../cekirdek/programlar.js';
import { MOTORLAR, isDosyasi } from '../motor/adaptor.js';
import * as V from '../motor/vektor.js';
import * as depo from '../veri/depo.js';
import { ornekProje } from '../veri/ornek-proje.js';
import { pusulaProjesi } from '../veri/pusula-projesi.js';
import { calistir } from '../../testler/senaryolar.js';
import { h, MARKA, simge } from './yardimci.js';
import { duzeltPaneli } from './duzelt.js';
import { panel } from './ekranlar/panel.js';
import { proje } from './ekranlar/proje.js';
import { analiz } from './ekranlar/analiz.js';
import { harita, haritaAlani, haritaOzeti, detay } from './ekranlar/harita-ekrani.js';
import { kaynaklar, doiDurumu } from './ekranlar/kaynaklar.js';
import { rapor, raporGovdesi } from './ekranlar/rapor.js';
import { bilge } from './ekranlar/bilge.js';
import { testler } from './ekranlar/testler.js';
import { hakkinda } from './ekranlar/hakkinda.js';

const $ = (s, k = document) => k.querySelector(s);
const EKRANLAR = { panel: ['Genel bakış', panel], proje: ['Proje bilgileri', proje], kaynaklar: ['Kaynaklar', kaynaklar], harita: ['İzlenebilirlik haritası', harita], analiz: ['Analiz', analiz], rapor: ['Rapor', rapor], bilge: ['BİLGE', bilge], testler: ['Test sonuçları', testler], hakkinda: ['Proje hakkında', hakkinda] };
const PROJESIZ = ['panel', 'bilge', 'testler', 'hakkinda'];
const SEKME = { hedef: 'hedefler', iddia: 'hedefler', yontem: 'yontemler', deney: 'yontemler', paket: 'paketler', cikti: 'paketler' };

V.geriYukle();
// Yavaş bağlantıda sayfa bekletilmez; sonuç sonradan gelirse BİLGE modu o zaman açılır (gecBilge).
const hazirSonuc = V.ornekYukle();
await Promise.race([hazirSonuc, new Promise((r) => setTimeout(r, 2500))]);
const kayit = depo.oku();
const s = {
  projeler: kayit.projeler, aktif: kayit.aktif, ekran: 'panel', sekme: 'temel', modul: 'literatur', secili: null, seciliBag: null, sadeceEksik: false, genis: false,
  kuralSecildi: kayit.motor === 'kural-secildi', // yalnızca kullanıcının kendi seçimi kaydedilir
  motor: V.bilgi && kayit.motor !== 'kural-secildi' ? 'bilge' : 'kural', bilge: { hazir: false, kaynak: null, aciklama: 'BİLGE durumu kontrol ediliyor' }, bilgeHata: '',
  isler: [], is: null, isSira: 0, duzeltAcik: false, belge: null, belgeMetni: '', belgeHata: '', yayinHata: null, acikKanit: null, kalici: depo.kalici,
  gomulu: typeof window.claude?.use === 'function', test: null, t4: null, silOnay: null, crossrefCalisiyor: false, crossrefIleti: null, analizHata: '',
  get proje() { return this.projeler.find((p) => p.id === this.aktif) ?? null; },
};

// ---- Kayıt, geri alma, canlı analiz ----
let zamanlayici, tazeZ, geri = [], ileri = [], anlik = '', sonAlan = '', sonZaman = 0;
const goruntu = () => { const { analiz: _, ...p } = s.proje ?? {}; return JSON.stringify(p); };
const gecmisSifirla = () => { geri = []; ileri = []; sonAlan = ''; anlik = s.proje ? goruntu() : ''; };
function kaydet() { clearTimeout(zamanlayici); s.kalici = depo.yaz({ projeler: s.projeler, aktif: s.aktif, motor: s.kuralSecildi ? 'kural-secildi' : 'bilge' }); const e = $('#kayit'); if (e) e.textContent = s.kalici ? 'Kaydedildi' : 'Kaydedilemedi'; }
/** Her değişiklikten sonra çağrılır. alan verilirse aynı alandaki art arda yazımlar tek adım sayılır. */
function degisti(alan = '') {
  const p = s.proje, t = Date.now();
  p.guncelleme = new Date().toISOString();
  if (!alan || alan !== sonAlan || t - sonZaman > 1500) { geri.push(anlik); if (geri.length > 80) geri.shift(); ileri = []; }
  sonAlan = alan; sonZaman = t; anlik = goruntu();
  clearTimeout(zamanlayici); zamanlayici = setTimeout(kaydet, 250);
  clearTimeout(tazeZ);
  if (alan) tazeZ = setTimeout(() => { tazele(); cubukCiz(); yanCiz(); isDurumu(); }, 250); else tazele();
}
function tazele() {
  const p = s.proje;
  if (p?.analiz) p.analiz = { ...p.analiz, ...analizEt(p), zaman: new Date().toISOString() };
  s.isler = p?.analiz ? yapilacaklar(p.analiz, p) : [];
}
function zamandaGit(kaynak, hedef) {
  if (!kaynak.length) return;
  hedef.push(anlik); anlik = kaynak.pop(); sonAlan = '';
  Object.assign(s.proje, JSON.parse(anlik));
  if (s.secili && !M.ogeBul(s.proje, s.secili)) s.secili = null;
  s.seciliBag = null; tazele(); kaydet(); hepsi();
}
addEventListener('pagehide', kaydet);

// ---- Çizim ----
const gecerliEkran = () => (!s.proje && !PROJESIZ.includes(s.ekran) ? 'panel' : s.ekran);
function yanCiz() {
  const ekran = gecerliEkran(), p = s.proje, izl = p && izlenebilirlik(p), kay = p ? M.ogeleri(p, 'kaynak').filter((k) => k.doi && !doiKontrol(k.doi).gecerli).length : 0;
  const sayi = p ? { proje: eksikAlanlar(p).length, kaynaklar: kay, harita: izl.eksik.length, analiz: p.analiz ? p.analiz.toplam.eksik : 0 } : {};
  const bag = (id) => h`<a href="#${id}" ${id === ekran ? h`aria-current="page"` : ''} ${!p && !PROJESIZ.includes(id) ? h`aria-disabled="true"` : ''}><span>${EKRANLAR[id][0]}</span>${sayi[id] ? h`<span class="sayi" aria-label="${sayi[id]} eksik">${sayi[id]}</span>` : ''}</a>`;
  $('#yan').innerHTML = h`<a class="marka" href="#panel">${MARKA}<span>AR-GE Pusulası</span></a>
    <div class="proje-sec"><label class="gizli" for="proje-sec">Açık proje</label><select id="proje-sec" ${p ? '' : h`disabled`}>${p ? s.projeler.map((x) => h`<option value="${x.id}" ${x.id === p.id ? h`selected` : ''}>${x.ad || 'Adsız proje'}</option>`) : h`<option>Proje açılmadı</option>`}</select><button data-is="yeni" aria-label="Yeni proje oluştur">+</button></div>
    <nav aria-label="Ana menü">${['panel', 'proje', 'kaynaklar', 'harita', 'analiz', 'rapor'].map(bag)}<hr>${['bilge', 'testler', 'hakkinda'].map(bag)}</nav>
    <div class="yan-mod"><b>${s.motor === 'bilge' ? 'BİLGE modu' : 'Temel MVP modu'}</b><span>${s.motor === 'bilge' ? (s.bilge.kaynak === 'canli' ? 'Kurallar ve canlı BİLGE' : 'Kurallar ve kayıtlı BİLGE sonucu') : 'Kural tabanlı, yapay zekâ yok'}</span></div>`;
  const n = $('#yan nav'), et = $('[aria-current]', n); if (et && n.scrollWidth > n.clientWidth) n.scrollLeft = et.offsetLeft - 60;
}
function cubukCiz() {
  const p = s.proje, c = $('#cubuk'); c.hidden = !p; if (!p) return;
  const ilk = s.isler[0], e = p.analiz?.toplam.eksik ?? 0;
  c.innerHTML = h`<div class="c-is">${!p.analiz ? h`<span>${simge('bekliyor')} Analiz henüz yapılmadı</span><button class="birincil" data-is="analiz">Analizi başlat</button>`
    : ilk ? h`<span>${simge(ilk.sonuc)} <b>${e ? `${e} eksik` : `${s.isler.length} öneri`}</b><span class="c-siradaki">Sıradaki: ${ilk.ad}</span></span><button class="${s.duzeltAcik ? '' : 'birincil'}" data-is="${s.duzeltAcik ? 'duzelt-kapat' : 'duzelt'}">${s.duzeltAcik ? 'Paneli kapat' : 'Sırayla düzelt'}</button>` : h`<span>${simge('tamam')} Kurallar giderilecek bir şey bulmadı</span>`}</div>
    <div class="c-arac"><span id="kayit" class="yardim">${s.kalici ? 'Kaydedildi' : 'Kaydedilemedi'}</span><button class="simgeli" data-is="geri" ${geri.length ? '' : h`disabled`} aria-label="Geri al" title="Geri al (Ctrl+Z)"><svg viewBox="0 0 20 20"><path d="M7 5 3 9l4 4M3.5 9H12a4.5 4.5 0 0 1 0 9H9"/></svg></button><button class="simgeli" data-is="ileri" ${ileri.length ? '' : h`disabled`} aria-label="Yinele" title="Yinele (Ctrl+Y)"><svg viewBox="0 0 20 20"><path d="m13 5 4 4-4 4M16.5 9H8a4.5 4.5 0 0 0 0 9h3"/></svg></button></div>`;
}
function duzeltCiz({ odakla = false } = {}) {
  const d = $('#duzelt'); d.hidden = !(s.duzeltAcik && s.proje); document.body.classList.toggle('duzelt-acik', !d.hidden);
  if (d.hidden) { d.innerHTML = ''; return; }
  d.innerHTML = duzeltPaneli(s);
  if (odakla) ($('.d-govde input, .d-govde textarea, .d-govde select', d) ?? $('#d-sonraki', d) ?? $('button', d))?.focus({ preventScroll: true });
}
/** Yazarken paneli bozmadan yalnızca durum satırını yeniler. */
function isDurumu() {
  if (!s.duzeltAcik || !s.is) return;
  const cozuldu = !s.isler.some((x) => x.anahtar === s.is.anahtar), d = $('#d-durum'), b = $('#d-sonraki'); if (!d) return;
  d.innerHTML = h`<span class="durum d-${cozuldu ? 'tamam' : s.is.sonuc}">${simge(cozuldu ? 'tamam' : s.is.sonuc)}${cozuldu ? 'Giderildi' : { eksik: 'Eksik', uyari: 'Gözden geçir', bekliyor: 'Yapılmadı' }[s.is.sonuc]}</span>`;
  b.textContent = cozuldu ? 'Sıradaki iş' : 'Bunu atla'; b.classList.toggle('birincil', cozuldu); b.disabled = s.isler.length < (cozuldu ? 1 : 2);
  $('.d-bas .yardim').textContent = `${s.isler.length} iş kaldı`;
}
function ciz({ odak, basa } = {}) {
  const ekran = gecerliEkran();
  document.title = `${EKRANLAR[ekran][0]} | AR-GE Pusulası`;
  document.body.classList.toggle('genis', s.genis && ekran === 'harita');
  yanCiz(); cubukCiz();
  $('#ana').innerHTML = EKRANLAR[ekran][1](s);
  $('#ana').dataset.ekran = ekran;
  if (ekran === 'harita') haritaCiz();
  if (basa) scrollTo(0, 0);
  if (odak) $(odak)?.focus();
}
const hepsi = (o) => { ciz(o); duzeltCiz(); };
function haritaCiz() { const a = $('#harita-alan'); if (!a) return; const sol = a.scrollLeft; a.innerHTML = haritaAlani(s, Math.max(620, a.clientWidth - 2)); a.scrollLeft = sol;
  // Az taşan harita kaydırma yerine küçültülerek sığdırılır.
  const g = $('svg', a), w = g.viewBox.baseVal.width; if (a.clientWidth > 600 && w > a.clientWidth && w < a.clientWidth * 1.2) { g.style.width = '100%'; g.style.height = 'auto'; } }
function haritaYenile({ panelDe = true } = {}) {
  if (panelDe) $('#detay').innerHTML = detay(s); // önce panel: haritanın genişliği panelin açık olmasına bağlı
  haritaCiz(); $('.harita-ozet').innerHTML = haritaOzeti(s.proje);
  const a = $('#harita-alan'), d = panelDe && $('.dugum.secili', a)?.getBoundingClientRect(), k = a.getBoundingClientRect(); if (d && (d.right > k.right || d.left < k.left)) a.scrollLeft += d.left - k.left - 130;
}
/** Yapısal değişiklikten sonra açık ekranı yeniler. */
function yenile(odak) {
  if (s.ekran === 'harita' && s.proje) { haritaYenile(); yanCiz(); cubukCiz(); duzeltCiz(); if (odak) $(odak)?.focus(); } else hepsi({ odak });
}
let bildirimZ, geriAlIslevi = null;
function bildir(metin, geriAl = null) { const b = $('#bildirim'); geriAlIslevi = geriAl; b.innerHTML = h`<span>${metin}</span>${geriAl ? h`<button data-is="bildirim-geri">Geri al</button>` : ''}`; b.classList.add('acik'); clearTimeout(bildirimZ); bildirimZ = setTimeout(() => b.classList.remove('acik'), geriAl ? 7000 : 3500); }
const geriAlinabilir = (metin) => bildir(metin, () => IS.geri());

// ---- İndirme ----
const dosyaAdi = (p, uz) => `${(p.ad || 'proje').toLocaleLowerCase('tr').normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/[^\w]+/g, '-').slice(0, 80).replace(/^-|-$/g, '')}.${uz}`;
async function indir(ad, veri, tur) {
  if (s.gomulu) {
    const d = await window.claude.use('downloads');
    if (!d) return bildir('Bu görünümde indirme kullanılamıyor.');
    try { await d.save({ filename: ad, data: veri }); bildir('Dosya hazırlandı.'); } catch { bildir('İndirme yapılmadı.'); }
    return;
  }
  const u = URL.createObjectURL(new Blob([veri], { type: tur })), a = document.createElement('a');
  a.href = u; a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
}

// ---- İşlemler ----
function projeDegisti() { s.secili = null; s.seciliBag = null; s.is = null; s.duzeltAcik = false; s.belge = null; s.crossrefIleti = null; s.acikKanit = null; gecmisSifirla(); tazele(); kaydet(); }
const ekle = (p) => { s.projeler.unshift(p); s.aktif = p.id; projeDegisti(); };
const pusulaAc = () => { const v = s.projeler.find((p) => p.hazir === 'pusula'); if (v) { s.aktif = v.id; projeDegisti(); } else ekle(pusulaProjesi()); };
const git = (e) => { if (location.hash === `#${e}`) { s.ekran = e; hepsi({ basa: true }); } else location.hash = e; };
function yeniOge(tur, bagli = null, baslik = '') {
  const p = s.proje, o = M.ogeEkle(p, tur, { baslik, ...(tur === 'kaynak' ? { yazarlar: '', yil: '', doi: '', url: '' } : {}) });
  let paket = '';
  if (bagli) {
    M.bagDegistir(p, bagli, o.id, true);
    // Hedefin işleri tek bir pakette yürüyorsa yeni deney ya da yöntem o pakete bağlanır.
    if ((tur === 'deney' || tur === 'yontem') && M.ogeBul(p, bagli).tur === 'hedef') { const i = izlenebilirlik(p), pk = [...new Set(i.komsu[bagli].flatMap((x) => i.komsu[x]))].filter((x) => M.ogeBul(p, x).tur === 'paket'); if (pk.length === 1) { M.bagDegistir(p, o.id, pk[0], true); paket = M.kodlar(p)[pk[0]]; } }
  }
  degisti(); return { o, kod: M.kodlar(p)[o.id], paket };
}
const eklendi = ({ kod, paket }, ek = '') => geriAlinabilir(`${kod} eklendi${paket ? ` ve ${paket} iş paketine bağlandı` : ''}.${ek}`);
function bagKur(a, b, kur) { const k = M.kodlar(s.proje); M.bagDegistir(s.proje, a, b, kur); degisti(); s.seciliBag = null; geriAlinabilir(`${k[a]} ile ${k[b]} ${kur ? 'bağlandı' : 'bağlantısı kaldırıldı'}.`); }

const IS = {
  yeni() {
    const d = $('#yeni');
    d.innerHTML = h`<form method="dialog"><h2 id="yeni-baslik">Yeni proje</h2><div class="alan"><label for="y-ad">Proje adı</label><input id="y-ad" autocomplete="off"></div><div class="alan"><label for="y-program">Başvurulacak program</label><select id="y-program"><option value="">Sonra seçeceğim</option>${Object.entries(PROGRAMLAR).map(([k, v]) => h`<option value="${k}">${v.ad}</option>`)}</select></div><p class="yardim">Elinizde bir taslak varsa PDF veya TXT’den aktarabilirsiniz.</p><div class="dizi"><button class="birincil" type="button" data-is="yeni-olustur" data-v="hedefler">Boş projeyle başla</button><button type="button" data-is="yeni-olustur" data-v="belge">Belgeden aktar</button><button class="baglanti" value="vazgec">Vazgeç</button></div></form>`;
    d.showModal(); $('#y-ad').focus();
  },
  'yeni-olustur'(v) { const p = M.bosProje($('#y-ad').value.trim()); p.program = $('#y-program').value; $('#yeni').close(); ekle(p); s.sekme = v === 'belge' ? 'belge' : 'temel'; git('proje'); hepsi({ basa: true }); },
  ornek() { ekle(ornekProje()); git('panel'); hepsi({ basa: true }); bildir('Örnek proje yüklendi.'); },
  async pusula() { pusulaAc(); await analizYap(); git('panel'); hepsi({ basa: true }); bildir('AR-GE Pusulası projesi açıldı.'); },
  ac(v) { s.aktif = v; projeDegisti(); hepsi({ basa: true }); },
  'proje-sil'(v) { const i = s.projeler.findIndex((p) => p.id === v), p = s.projeler[i], aktif = s.aktif; s.projeler.splice(i, 1); if (s.aktif === v) s.aktif = s.projeler[0]?.id ?? null; projeDegisti(); hepsi(); bildir(`${p.ad || 'Adsız proje'} silindi.`, () => { s.projeler.splice(i, 0, p); s.aktif = aktif; projeDegisti(); hepsi(); }); },
  'hepsini-sil'() { if (s.silOnay !== 'hepsi') { s.silOnay = 'hepsi'; return ciz(); } s.projeler = []; s.aktif = null; s.silOnay = null; projeDegisti(); depo.sil(); hepsi(); bildir('Bütün projeler silindi.'); },
  geri() { zamandaGit(geri, ileri); }, ileri() { zamandaGit(ileri, geri); },
  'bildirim-geri'() { const f = geriAlIslevi; $('#bildirim').classList.remove('acik'); f?.(); },
  async motor(v) { if (v === 'bilge' && !s.bilge.hazir) return; s.motor = v; s.kuralSecildi = v === 'kural'; if (s.proje?.analiz) await analizYap(); kaydet(); hepsi(); },
  sekme(v) { s.sekme = v; ciz({ odak: `[data-is=sekme][data-v=${v}]` }); },
  modul(v) { s.modul = v; ciz({ odak: `[data-is=modul][data-v=${v}]` }); if (innerWidth < 900) $('.modul').scrollIntoView(); },
  async analiz() { await analizYap(); const once = s.isler[0] && s.proje.analiz.moduller.find((m) => m.ad === s.isler[0].modul); if (once) s.modul = once.id; git('analiz'); },
  async duzelt(v, el) {
    if (!s.proje.analiz) await analizYap();
    const i = v ? s.isler.findIndex((x) => x.anahtar === v || x.anahtar === el?.dataset.ad || JSON.stringify(x.duzelt) === v) : 0;
    s.isSira = Math.max(0, i); s.is = s.isler[s.isSira] ?? null; s.duzeltAcik = true; cubukCiz(); duzeltCiz({ odakla: true }); if (s.ekran === 'harita') haritaCiz();
  },
  'duzelt-kapat'() { s.duzeltAcik = false; hepsi(); },
  'is-gec'(v) {
    const l = s.isler, i = l.findIndex((x) => x.anahtar === s.is?.anahtar);
    s.isSira = !l.length ? 0 : i < 0 ? Math.min(s.isSira, l.length - 1) : (i + Number(v) + l.length) % l.length;
    s.is = l[s.isSira] ?? null; ciz(); duzeltCiz({ odakla: true });
  },
  'yerine-git'() { const d = s.is.duzelt; s.duzeltAcik = false; if (d.sekme || d.alan) s.sekme = d.sekme ?? 'butce'; git(d.ekran ?? 'proje'); duzeltCiz(); },
  haritada(v) { s.secili = v; s.seciliBag = null; s.sadeceEksik = false; git('harita'); },
  sec(v) { s.secili = v || null; s.seciliBag = null; haritaYenile(); $('#detay').scrollTop = 0; if (v && innerWidth <= 1240) $('#detay').scrollIntoView({ block: 'start' }); },
  'sec-git'(v) { s.ekran === 'harita' ? IS.sec(v) : IS.haritada(v); },
  suz(v) { s.sadeceEksik = !!v; s.secili = null; s.seciliBag = null; ciz(); },
  genis() { s.genis = !s.genis; ciz({ odak: '[data-is=genis]' }); },
  'oge-ekle'(v) { const y = yeniOge(v); hepsi({ odak: `#o-${y.o.id}-baslik` }); },
  'kaynak-ekle'() { IS['oge-ekle']('kaynak'); },
  'haritaya-ekle'(v) { const y = yeniOge(v); s.secili = y.o.id; s.seciliBag = null; yenile(`#o-${y.o.id}-baslik`); eklendi(y, ' Başlığını yazın.'); },
  'oge-sil'(v) { const k = M.kodlar(s.proje)[v]; M.ogeSil(s.proje, v); if (s.secili === v) s.secili = null; degisti(); yenile(); geriAlinabilir(`${k} ve bağlantıları silindi.`); },
  'bagli-ekle'(v, el) { const y = yeniOge(el.dataset.tur, v); s.secili = y.o.id; yenile(`#o-${y.o.id}-baslik`); eklendi(y, ' Başlığını yazın.'); },
  'bag-kur'(v, el) { bagKur(v, el.dataset.diger, true); yenile(); $('#d-sonraki')?.focus(); },
  'bag-kaldir'(v, el) { bagKur(v, el.dataset.diger, false); yenile(); },
  'butce-ekle'() { const b = { id: M.kimlik(), kalem: '', tutar: '', gerekce: '', paket: '' }; s.proje.butce.push(b); degisti(); hepsi({ odak: `#b-${b.id}-kalem` }); },
  'butce-sil'(v) { s.proje.butce = s.proje.butce.filter((b) => b.id !== v); degisti(); hepsi(); geriAlinabilir('Bütçe kalemi silindi.'); },
  'belge-ayikla'() {
    const b = belgeAyikla(s.belgeMetni), kisa = (t) => (t.length > 160 ? `${t.slice(0, 160)}…` : t);
    b.satirlar = [...Object.entries(b.alanlar).map(([k, v]) => [k === 'ozet' ? 'Özet' : alanAdi(k), kisa(v)]), ...[['Hedefler', b.hedefler], ['Çıktılar', b.ciktilar], ['İş paketleri', b.paketler], ['Kaynaklar', b.kaynaklar]].filter(([, l]) => l.length).map(([k, l]) => [k, `${l.length} öğe`])];
    b.say = b.satirlar.length; s.belge = b; ciz();
  },
  'belge-aktar'() {
    const p = s.proje, b = s.belge;
    for (const [k, v] of Object.entries(b.alanlar)) { if (k === 'ad') { if (bosMu(p.ad)) p.ad = v; } else if (bosMu(p.alanlar[k])) p.alanlar[k] = v; }
    for (const [tur, l] of [['hedef', b.hedefler], ['cikti', b.ciktilar], ['paket', b.paketler]]) for (const x of l) M.ogeEkle(p, tur, { baslik: x });
    for (const k of b.kaynaklar) M.ogeEkle(p, 'kaynak', { yazarlar: '', url: '', ...k });
    s.belge = null; s.belgeMetni = ''; s.sekme = 'temel'; degisti(); hepsi({ basa: true }); geriAlinabilir('Belge projeye aktarıldı.');
  },
  async crossref() {
    const p = s.proje, l = M.ogeleri(p, 'kaynak').filter((k) => doiKontrol(k.doi).gecerli);
    s.crossrefCalisiyor = true; s.crossrefIleti = null; ciz();
    for (const k of l) { const doi = doiKontrol(k.doi).doi; k.crossref = { doi, ...(await crossrefSorgula(doi)) }; if (k.crossref.durum === 'baglanti-yok') { for (const x of l) if (!x.crossref || x.crossref.durum !== 'bulundu') x.crossref = { ...k.crossref, doi: doiKontrol(x.doi).doi }; break; } }
    s.crossrefCalisiyor = false; if (s.proje === p) degisti();
    const n = l.filter((k) => k.crossref?.durum === 'bulundu').length, kopuk = l.some((k) => k.crossref?.durum === 'baglanti-yok');
    s.crossrefIleti = kopuk ? { hata: true, metin: `Crossref bağlantısı kurulamadı; kayıt kontrolü yapılmadı. DOI biçim kontrolü geçerlidir.${s.gomulu ? ' Paylaşım bağlantısı dış siteye erişime izin vermez; canlı kontrol için uygulamayı bilgisayarınızda çalıştırın.' : ' İnternet bağlantınızı kontrol edip yeniden deneyin.'}` } : { metin: `${l.length} DOI sorgulandı, ${n} kayıt bulundu.` };
    if (s.ekran === 'kaynaklar') hepsi();
  },
  kanit(v, el) {
    const k = M.ogeBul(s.proje, v), metin = k.pasajlar[Number(el.dataset.i)], iddia = el.dataset.iddia, var_ = (k.kanitlar ??= []).some((x) => x.iddia === iddia && x.metin === metin);
    k.kanitlar = var_ ? k.kanitlar.filter((x) => !(x.iddia === iddia && x.metin === metin)) : [...k.kanitlar, { iddia, metin }];
    s.acikKanit = v; degisti(); hepsi({ odak: `[data-is=kanit][data-v="${v}"][data-iddia="${iddia}"][data-i="${el.dataset.i}"]` });
  },
  'yayin-sil'(v) { const k = M.ogeBul(s.proje, v); k.pasajlar = []; k.kanitlar = []; s.acikKanit = v; degisti(); hepsi(); geriAlinabilir('Yayın metni kaldırıldı.'); },
  async 'defter-indir'() { const y = await fetch(new URL('../../bilge/defter.json', import.meta.url)); indir('AR-GE-Pusulasi-BILGE.ipynb', await y.text(), 'application/x-ipynb+json'); },
  'is-indir'() { indir('bilge-is.json', JSON.stringify(isDosyasi(s.proje)), 'application/json'); },
  async 'bilge-hazir'() { V.temizle({ hazirKalsin: true }); await V.ornekYukle(); await bilgeYokla(); await IS.motor('bilge'); bildir(V.bilgi ? 'Hazır BİLGE sonucu geri yüklendi.' : 'Hazır sonuç yüklenemedi. Bağlantınızı kontrol edin.'); },
  async 'bilge-temizle'() { V.temizle(); await bilgeYokla(); hepsi(); bildir('BİLGE sonucu kaldırıldı.'); },
  'json-indir'() { const { analiz: _, ...p } = s.proje; indir(dosyaAdi(p, 'json'), JSON.stringify(p, null, 2), 'application/json'); },
  yazdir() { print(); },
  async 'rapor-indir'() {
    const css = await (await fetch(new URL('./stil.css', import.meta.url))).text();
    indir(dosyaAdi(s.proje, 'html'), `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${h`${s.proje.ad}`} | AR-GE Pusulası raporu</title><style>${css.replace(/@font-face\s*{[^}]*}/g, '')}</style></head><body class="tek-rapor">${raporGovdesi(s.proje)}</body></html>`, 'text/html');
  },
  test() { s.test = { zaman: new Date().toISOString(), sonuc: calistir({ eksikAlanlar, doiKontrol, izlenebilirlik }) }; ciz(); },
};
async function analizYap() {
  const p = s.proje; s.analizHata = '';
  try { p.analiz = await MOTORLAR[s.motor].analiz(p); }
  catch (e) { await bilgeYokla(); p.analiz = await MOTORLAR.kural.analiz(p); s.analizHata = `${e.message} Analiz Temel MVP ile yapıldı.`; }
  tazele(); kaydet();
}

// ---- Olaylar ----
let cekildi = false;
document.addEventListener('click', (e) => {
  if (cekildi) { cekildi = false; return; }
  if (e.target.closest('.atla')) { e.preventDefault(); return $('#ana').focus(); }
  const b = e.target.closest('[data-is]');
  if (b) { if (b.tagName === 'A') e.preventDefault(); if (s.silOnay && b.dataset.is !== 'hepsini-sil') s.silOnay = null; return void IS[b.dataset.is]?.(b.dataset.v, b); }
  const g = e.target.closest('[data-dugum],[data-serit],[data-bagsec]');
  if (g) return haritaTik(g);
  if (e.target.closest('[aria-disabled=true]')) { e.preventDefault(); return bildir('Önce bir proje oluşturun veya örnek projeyi yükleyin.'); }
  if (e.target.closest('.harita-alan') && (s.secili || s.seciliBag)) IS.sec('');
});
function haritaTik(g) {
  if (g.dataset.serit) return IS['haritaya-ekle'](g.dataset.serit);
  if (g.dataset.turEkle) return IS['haritaya-ekle'](g.dataset.turEkle);
  if (g.dataset.bagsec) { s.secili = null; s.seciliBag = g.dataset.bagsec.split('|'); haritaYenile(); if (innerWidth <= 1240) $('#detay').scrollIntoView({ block: 'start' }); return; }
  IS.sec(g.dataset.dugum);
}
// Haritada bir kutuyu başka bir kutuya sürükleyerek bağlama
let cek = null;
document.addEventListener('pointerdown', (e) => {
  const d = e.target.closest?.('#harita-alan [data-dugum]:not(.bos)');
  cek = d && e.button === 0 && e.pointerType !== 'touch' ? { id: d.dataset.dugum, x: e.clientX, y: e.clientY, d } : null;
});
document.addEventListener('pointermove', (e) => {
  if (!cek) return;
  const svg = $('#harita-alan svg');
  if (!cek.basladi) {
    if (Math.hypot(e.clientX - cek.x, e.clientY - cek.y) < 7) return;
    cek.basladi = true; svg.classList.add('cekiliyor');
    const uygun = M.iliskiTurleri(M.ogeBul(s.proje, cek.id).tur);
    for (const g of svg.querySelectorAll('[data-dugum]')) { const o = M.ogeBul(s.proje, g.dataset.dugum); g.classList.toggle('uygun', !!o && o.id !== cek.id && uygun.includes(o.tur)); }
    const r = $('rect', cek.d); cek.bx = +r.getAttribute('x') + r.getAttribute('width') / 2; cek.by = +r.getAttribute('y') + r.getAttribute('height') / 2;
  }
  const n = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  $('.cekme', svg).setAttribute('d', `M${cek.bx} ${cek.by}L${n.x} ${n.y}`);
});
function cekBitir(e) {
  const c = cek; cek = null; if (!c?.basladi) return;
  const svg = $('#harita-alan svg'); svg.classList.remove('cekiliyor'); $('.cekme', svg).setAttribute('d', '');
  if (e.type === 'pointercancel') return;
  cekildi = true; setTimeout(() => { cekildi = false; }, 60);
  const h2 = document.elementFromPoint(e.clientX, e.clientY)?.closest('#harita-alan [data-dugum]')?.dataset.dugum;
  if (!h2 || h2 === c.id) return;
  const a = M.ogeBul(s.proje, c.id), b = M.ogeBul(s.proje, h2), k = M.kodlar(s.proje), ad = (t) => M.TURLER[t].ad.toLocaleLowerCase('tr');
  if (!b) return;
  if (!M.iliskiTurleri(a.tur).includes(b.tur)) return bildir(`${k[a.id]} ile ${k[b.id]} doğrudan bağlanmaz. ${M.TURLER[a.tur].ad} şunlara bağlanır: ${M.iliskiTurleri(a.tur).map(ad).join(', ')}.`);
  if (M.bagliMi(s.proje, a.id, b.id)) return bildir(`${k[a.id]} ile ${k[b.id]} zaten bağlı.`);
  bagKur(a.id, b.id, true); yenile();
}
document.addEventListener('pointerup', cekBitir); document.addEventListener('pointercancel', cekBitir);

document.addEventListener('keydown', (e) => {
  const t = e.target, yazi = t.matches?.('input:not([type=checkbox]),textarea,select');
  if ((e.ctrlKey || e.metaKey) && !yazi && s.proje) { const k = e.key.toLowerCase(); if (k === 'z') { e.preventDefault(); return e.shiftKey ? IS.ileri() : IS.geri(); } if (k === 'y') { e.preventDefault(); return IS.ileri(); } }
  const g = t.closest?.('svg [role=button]');
  if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); haritaTik(g); $('#detay textarea')?.focus(); }
  if (e.key === 'Enter' && t.matches?.('textarea.tek')) e.preventDefault();
  if (e.key === 'Escape') { if (s.duzeltAcik) IS['duzelt-kapat'](); else if (s.ekran === 'harita' && (s.secili || s.seciliBag)) IS.sec(''); else if (s.genis) IS.genis(); }
});
document.addEventListener('submit', (e) => {
  const f = e.target; if (f.method === 'dialog') return; e.preventDefault();
  if (f.dataset.yeni) { const b = f.elements.baslik.value.trim(); if (!b) return; const y = yeniOge(f.dataset.yeni, f.dataset.bag || null, b); yenile(); $('#d-sonraki')?.focus(); eklendi(y); }
});
document.addEventListener('input', (e) => {
  const el = e.target, v = el.dataset, p = s.proje;
  if ('belge' in v) { s.belgeMetni = el.value; return; }
  if (!p || el.type === 'file' || v.bagla || el.id === 'proje-sec') return;
  if (v.alan) p.alanlar[v.alan] = el.value;
  else if (v.kok) p[v.kok] = el.value;
  else if (v.oge) { const o = M.ogeBul(p, v.oge); o[v.ozellik] = el.value.replace(/\s*\n\s*/g, ' '); const d = $(`#doi-${o.id}`); if (d) d.innerHTML = h`${doiDurumu(o)}`; }
  else if (v.butce) { p.butce.find((b) => b.id === v.butce)[v.ozellik] = el.value; const t = $('#butce-toplam'); if (t) t.textContent = para(p.butce.reduce((a, b) => a + (Number(b.tutar) || 0), 0)); }
  else return;
  degisti(el.id);
  if ('yenile' in v) ciz({ odak: `#${el.id}` }); else if (s.ekran === 'harita') haritaYenile({ panelDe: false });
});
document.addEventListener('change', async (e) => {
  const el = e.target, v = el.dataset;
  if (el.id === 'proje-sec') return IS.ac(el.value);
  if (v.bagla) {
    if (el.value === 'yeni') { const y = yeniOge(v.tur, v.bagla); eklendi(y, ' Başlığını yazın.'); if (s.ekran === 'harita') { s.secili = y.o.id; return yenile(`#o-${y.o.id}-baslik`); } if (v.tur === 'kaynak') git('kaynaklar'); else { s.sekme = SEKME[v.tur]; git('proje'); } return setTimeout(() => { hepsi({ odak: `#o-${y.o.id}-baslik` }); document.activeElement.scrollIntoView({ block: 'center' }); }); }
    if (el.value) { bagKur(v.bagla, el.value, true); yenile(`[data-bagla="${v.bagla}"][data-tur="${v.tur}"]`); }
  } else if (v.dosya) { const f = el.files[0]; el.value = ''; if (f) ({ json: jsonAc, belge: belgeAc, bilge: bilgeAc, yayin: (x) => yayinAc(x, v.v) })[v.dosya](f); }
  else if (el.closest('#duzelt') && el.id && !$('#duzelt').contains(document.activeElement)) ciz();
});
document.addEventListener('toggle', (e) => { if (e.target.dataset?.kanit) s.acikKanit = e.target.open ? e.target.dataset.kanit : s.acikKanit === e.target.dataset.kanit ? null : s.acikKanit; }, true);
async function jsonAc(f) { try { ekle(depo.projeAl(await f.text(), { ...M })); git('panel'); hepsi({ basa: true }); bildir('Proje açıldı.'); } catch { bildir('Bu dosya bir AR-GE Pusulası projesi değil.'); } }
async function belgeAc(f) {
  s.belgeHata = ''; bildir(`${f.name} okunuyor.`);
  try { s.belgeMetni = await dosyaOku(f); IS['belge-ayikla'](); bildir(`${f.name} okundu.`); } catch (e) { s.belgeHata = `Dosya okunamadı. ${e.message}`; s.belge = null; ciz(); }
}
async function yayinAc(f, id) {
  s.acikKanit = id; s.yayinHata = null; bildir(`${f.name} okunuyor.`);
  try { const { pasajlar, kirpildi } = pasajla(await dosyaOku(f)); if (!pasajlar.length) throw new Error('Okunabilir metin bulunamadı.'); const k = M.ogeBul(s.proje, id); k.pasajlar = pasajlar; k.kanitlar = []; degisti(); if (s.motor === 'bilge') await MOTORLAR.bilge.hazirla(s.proje).catch(() => {}); bildir(`${pasajlar.length} bölüm okundu.${kirpildi ? ' Metin uzun olduğu için ilk 150 bölüm alındı.' : ''}`); }
  catch (e) { s.yayinHata = { id, metin: `Dosya okunamadı. ${e.message}` }; }
  hepsi();
}
async function bilgeAc(f) {
  s.bilgeHata = '';
  try { V.yukle(JSON.parse(await f.text())); await bilgeYokla(); await IS.motor('bilge'); bildir('BİLGE sonucu yüklendi, BİLGE modu açıldı.'); }
  catch (e) { s.bilgeHata = e instanceof SyntaxError ? 'Bu dosya okunabilir bir JSON değil.' : e.message; ciz(); }
}
for (const t of ['dragover', 'drop']) document.addEventListener(t, (e) => { if (!e.target.closest?.('.birak')) return; e.preventDefault(); if (t === 'drop' && e.dataTransfer.files[0]) belgeAc(e.dataTransfer.files[0]); });

async function bilgeYokla() { s.bilge = await MOTORLAR.bilge.durum(); if (!s.bilge.hazir && s.motor === 'bilge') { s.motor = 'kural'; if (s.proje?.analiz) await analizYap(); } }
async function gecBilge() {
  if (!V.bilgi || s.motor === 'bilge' || s.kuralSecildi) return;
  await bilgeYokla(); s.motor = 'bilge'; if (s.proje?.analiz) await analizYap();
  if (document.activeElement?.matches('input,textarea,select')) { yanCiz(); cubukCiz(); } else hepsi();
}
function yonlendir() { const e = location.hash.slice(1); s.ekran = EKRANLAR[e] ? e : 'panel'; s.silOnay = null; if (s.ekran !== 'harita') { s.secili = null; s.seciliBag = null; } hepsi({ basa: true }); }
addEventListener('hashchange', yonlendir);
let boyutZ; addEventListener('resize', () => { clearTimeout(boyutZ); boyutZ = setTimeout(() => { if (s.ekran === 'harita') haritaCiz(); }, 120); });

// Paylaşılan bağlantı: ?proje=pusula, AR-GE Pusulası'nın kendi projesini analiz edilmiş olarak açar.
if (new URLSearchParams(location.search).get('proje') === 'pusula') { pusulaAc(); await analizYap(); }
gecmisSifirla(); tazele(); yonlendir();
hazirSonuc.then(gecBilge);
bilgeYokla().then(() => { if (['panel', 'bilge'].includes(gecerliEkran())) ciz(); else yanCiz(); });
document.fonts?.ready.then(() => { if (s.ekran === 'harita') haritaCiz(); else if (s.ekran === 'panel') ciz(); });
fetch('./testler/sonuclar/t4.json').then((y) => (y.ok ? y.json() : null)).then((v) => { s.t4 = v; if (v && ['testler', 'hakkinda'].includes(s.ekran)) ciz(); }).catch(() => {});
