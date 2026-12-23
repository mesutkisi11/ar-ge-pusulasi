// T5: iddia–pasaj eşleştirme ölçümü. Beklenen eşleşmeler model çalıştırılmadan önce yazıldı.
// Metinler bu proje için yazılmış kısa, temsili cümlelerdir; gerçek yayınlardan alınmamıştır.
// Küçük ve proje ekibinin hazırladığı bir kümedir; genel model başarımı olarak sunulmamalıdır.
export const T5 = {
  kod: 'T5', ad: 'İddiaya doğru pasajı bulma', olcut: 'İlk sıradaki pasaj doğru mu?',
  pasajlar: [
    { id: 't1', dil: 'tr', metin: 'Dış ortam yeterince serin olduğunda kompresör devreden çıkar ve salon doğrudan dışarıdan alınan havayla serinletilir.' },
    { id: 't2', dil: 'tr', metin: 'Sunucuların harcadığı elektriğin neredeyse tamamı ısıya dönüşür ve bu ısının ortamdan uzaklaştırılması gerekir.' },
    { id: 't3', dil: 'tr', metin: 'Tesisin çektiği toplam gücün bilişim donanımının kullandığı güce oranı bire yaklaştıkça altyapı kaybı azalır.' },
    { id: 't4', dil: 'tr', metin: 'Yarım saatten uzun ölçüm boşlukları komşu istasyonlardan tamamlanmalı, tamamlanamayan günler hesap dışı bırakılmalıdır.' },
    { id: 't5', dil: 'tr', metin: 'Çözümün ızgara aralığı yarıya indirildiğinde sonuç yüzde birden az değişiyorsa ağ yeterince incedir.' },
    { id: 't6', dil: 'tr', metin: 'Katılımcılara çalışmanın amacı anlatılmalı, istedikleri an ayrılabilecekleri yazılı olarak bildirilmelidir.' },
    { id: 't7', dil: 'tr', metin: 'Sıvı, havaya göre birim hacimde çok daha fazla ısı taşıdığı için yoğun kabinlerde borulu sistemler öne çıkar.' },
    { id: 't8', dil: 'tr', metin: 'Bağıl nem çok düştüğünde statik elektrik birikir, çok yükseldiğinde ise devrelerde yoğuşma görülebilir.' },
    { id: 't9', dil: 'tr', metin: 'Hesaplanan değerler sahadaki sayaç okumalarıyla yan yana konur ve aradaki farkın yüzdesi raporlanır.' },
    { id: 't10', dil: 'tr', metin: 'Atılan sıcak hava yakındaki seraların ve konutların ısıtılmasında değerlendirilebilir.' },
    { id: 'e1', dil: 'en', metin: 'Recovered low-temperature heat can be fed into nearby district networks instead of being rejected to the atmosphere.' },
    { id: 'e2', dil: 'en', metin: 'Raising the inlet air temperature lets chillers run for fewer hours each year without harming the equipment.' },
    { id: 'e3', dil: 'en', metin: 'The dataset offers hourly estimates of near-surface air temperature on a regular global grid.' },
    { id: 'e4', dil: 'en', metin: 'Sensitivity is examined by varying one input at a time while holding the remaining parameters constant.' },
    { id: 'e5', dil: 'en', metin: 'Publishing source code and input files enables independent teams to repeat the experiment.' },
  ],
  sorular: [
    { metin: 'Serbest soğutma soğuk iklimlerde mekanik soğutma ihtiyacını azaltır', dogru: 't1' },
    { metin: 'Bilişim yükü arttıkça soğutma ihtiyacı da artar', dogru: 't2' },
    { metin: 'Enerji kullanım etkinliği (PUE) verimliliği gösteren bir ölçüttür', dogru: 't3' },
    { metin: 'Eksik iklim verileri simülasyondan önce giderilmelidir', dogru: 't4' },
    { metin: 'Sayısal model ağdan bağımsız sonuç vermelidir', dogru: 't5' },
    { metin: 'İnsanlarla yapılan araştırmada aydınlatılmış onam alınmalıdır', dogru: 't6' },
    { metin: 'Suyla soğutma yüksek güç yoğunluğunda havadan üstündür', dogru: 't7' },
    { metin: 'Veri merkezinde nem belirli bir aralıkta tutulmalıdır', dogru: 't8' },
    { metin: 'Simülasyon gerçek ölçümlerle doğrulanmalıdır', dogru: 't9' },
    { metin: 'Veri merkezinin atık ısısı yeniden kullanılabilir', dogru: 't10', ayniAnlam: ['e1'] },
    { metin: 'Atık ısı bölgesel ısıtma şebekesine verilebilir', dogru: 'e1', ayniAnlam: ['t10'] },
    { metin: 'Sunucu giriş sıcaklığını yükseltmek soğutma grubunun çalışma süresini kısaltır', dogru: 'e2' },
    { metin: 'Yeniden analiz verisi saatlik hava sıcaklığı sağlar', dogru: 'e3' },
    { metin: 'Duyarlılık analizinde her seferinde tek değişken değiştirilir', dogru: 'e4' },
    { metin: 'Kod ve verinin açık olması çalışmanın yinelenmesini sağlar', dogru: 'e5' },
  ],
};
/** puanla(soru, pasajMetni[]) -> puan[]; bütün puanlar 0 ise eşleşme yok sayılır. */
export function t5Hesapla(puanla) {
  const metinler = T5.pasajlar.map((p) => p.metin);
  return T5.sorular.map((s) => {
    const puan = puanla(s.metin, metinler), enIyi = Math.max(...puan), secilen = enIyi > 0 ? T5.pasajlar[puan.indexOf(enIyi)].id : null;
    return { soru: s.metin, beklenen: [s.dogru, ...(s.ayniAnlam ?? [])], secilen, puan: enIyi, basarili: [s.dogru, ...(s.ayniAnlam ?? [])].includes(secilen), dil: T5.pasajlar.find((p) => p.id === s.dogru).dil };
  });
}
