// BİLGE köprüsü: tarayıcı ile kendi makinenizde çalışan vLLM sunucusu arasında durur.
// Model kartındaki yöntem: vllm serve BILGEM-AI/Bilge-embedding-1B --runner pooling --max-model-len 8192
// Bu köprü gerçek modelle henüz sınanmadı. Testler yalnızca istek ve yanıt biçimini denetler.

const YEREL = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/;
// Model kartındaki istemler. vLLM bunları kendisi eklemez; metnin başına yazılması gerekir.
const ONEK = {
  sorgu: 'Yönerge: Bir soru verildiğinde, soruyu yanıtlayan pasajları getirin\nSorgu: ',
  belge: '',
  sts: 'Yönerge: Anlamsal olarak benzer metni getirin\nSorgu: ',
};

export function bilgeKoprusu(ortam = process.env, getir = fetch) {
  const adres = (ortam.BILGE_EMBEDDING_URL || '').replace(/\/+$/, '');
  const model = ortam.BILGE_EMBEDDING_MODEL || 'BILGEM-AI/Bilge-embedding-1B';
  const baslik = { 'Content-Type': 'application/json', ...(ortam.BILGE_API_KEY ? { Authorization: `Bearer ${ortam.BILGE_API_KEY}` } : {}) };

  function engel() {
    if (!adres) return 'Bağlı bir BİLGE modeli yok. Kurulum adımları README dosyasında.';
    let u; try { u = new URL(adres); } catch { return 'BILGE_EMBEDDING_URL geçerli bir adres değil.'; }
    if (!YEREL.test(u.hostname) && ortam.BILGE_DIS_SUNUCU !== 'izin-ver') return 'Model adresi yerel ağda değil. Proje verisinin dışarı çıkmaması için bağlantı kurulmadı.';
    return null;
  }
  async function durum() {
    const e = engel();
    if (e) return { hazir: false, aciklama: e };
    try {
      const y = await getir(`${adres}/v1/models`, { headers: baslik, signal: AbortSignal.timeout(4000) });
      if (!y.ok) return { hazir: false, aciklama: `Model sunucusu ${y.status} yanıtı verdi.` };
      const liste = ((await y.json()).data ?? []).map((m) => m.id);
      if (!liste.includes(model)) return { hazir: false, aciklama: `Sunucu çalışıyor ama ${model} yüklü değil.` };
      return { hazir: true, model, aciklama: `${model} yerel sunucuda çalışıyor.` };
    } catch { return { hazir: false, aciklama: 'Model sunucusuna ulaşılamadı.' }; }
  }
  async function vektor({ rol, metinler }) {
    const e = engel();
    if (e) throw Object.assign(new Error(e), { kod: 503 });
    if (!Object.hasOwn(ONEK, rol) || !Array.isArray(metinler) || !metinler.length || metinler.length > 64 || !metinler.every((s) => typeof s === 'string' && s.length <= 20000)) throw Object.assign(new Error('Geçersiz istek.'), { kod: 400 });
    const y = await getir(`${adres}/v1/embeddings`, { method: 'POST', headers: baslik, signal: AbortSignal.timeout(50000), body: JSON.stringify({ model, input: metinler.map((s) => ONEK[rol] + s) }) });
    if (!y.ok) throw Object.assign(new Error(`Model sunucusu ${y.status} yanıtı verdi.`), { kod: 502 });
    return { vektorler: (await y.json()).data.sort((a, b) => a.index - b.index).map((d) => paketle(d.embedding)) };
  }
  return { durum, vektor };
}
/** En büyük bileşene göre ölçekleyip 16 bitlik tamsayıya çevirir; kosinüs değişmez. Colab defteriyle aynı biçim. */
const paketle = (v) => { const n = Math.max(...v.map(Math.abs)) || 1; return Buffer.from(Int16Array.from(v, (x) => Math.round(x / n * 32767)).buffer).toString('base64'); };
