// BILGE_Colab.ipynb dosyasını üretir: npm run bilge:defter
import { writeFileSync } from 'node:fs';
import { T5 } from '../testler/t5-veri.js';
import { ornekProje } from '../src/veri/ornek-proje.js';
import { pusulaProjesi } from '../src/veri/pusula-projesi.js';
import { isMetinleri } from '../src/motor/adaptor.js';

const md = (s) => ({ cell_type: 'markdown', metadata: {}, source: s.trim().split(/(?<=\n)/) });
const kod = (s) => ({ cell_type: 'code', execution_count: null, metadata: {}, outputs: [], source: s.trim().split(/(?<=\n)/) });
// Siteyle gelen iki projenin metinleri tek iş dosyasında birleşir.
const hazir = [pusulaProjesi(), ornekProje()], metinler = hazir.map(isMetinleri);
const is = { tur: 'bilge-is', surum: 1, proje: hazir.map((p) => p.ad).join(' + '), zaman: null, metinler: Object.fromEntries(['sorgu', 'belge', 'sts'].map((r) => [r, [...new Set(metinler.flatMap((m) => m[r]))]])) };
const gom = (v) => `json.loads(r'''${JSON.stringify(v).replace(/'''/g, "\\u0027\\u0027\\u0027")}''')`;

const hucreler = [
  md(`
# AR-GE Pusulası: BİLGE Embedding hesaplama defteri

Bu defter TÜBİTAK BİLGEM'in **Bilge-embedding-1B** modelini Colab'ın ekran kartında çalıştırır ve AR-GE Pusulası'na yüklenecek \`bilge-sonuc.json\` dosyasını üretir. Bilgisayarınıza model inmez.

**Bir kez yapılacaklar**

1. [Model sayfasını](https://huggingface.co/BILGEM-AI/Bilge-embedding-1B) açın, Hugging Face hesabınızla girip lisansı okuyun ve kabul edin.
2. [Hugging Face ayarlarından](https://huggingface.co/settings/tokens) yalnızca **okuma** yetkili bir erişim anahtarı oluşturun.
3. Bu defterde soldaki anahtar simgesine (Secrets) basın, adı \`HF_TOKEN\` olan bir kayıt ekleyip anahtarı oraya yapıştırın ve defter erişimini açın. Anahtarı koda, sohbete veya dosyaya yazmayın.
4. Çalışma zamanı > Çalışma zamanı türünü değiştir > **T4 GPU**.

Sonra Çalışma zamanı > **Tümünü çalıştır**. AR-GE Pusulası TÜBİTAK veya BİLGEM ürünü değildir.
`),
  kod(`%pip install -q "sentence-transformers>=5.0.0" "transformers>=4.57.1"`),
  md(`## 1. Modeli yükle\n\nModel kendi Python kodunu da içerir (\`trust_remote_code\`). Bu yüzden yalnızca resmî BILGEM-AI deposu kullanılır ve sürüm numarası sonuca yazılır.`),
  kod(`
import base64, datetime, json, os, platform, time
import numpy as np, torch
from sentence_transformers import SentenceTransformer

MODEL = os.environ.get("PUSULA_MODEL", "BILGEM-AI/Bilge-embedding-1B")
try:
    from google.colab import userdata
    os.environ["HF_TOKEN"] = userdata.get("HF_TOKEN")
except ImportError:
    pass  # Colab dışında ortamdaki oturum kullanılır

surum = None
if not os.path.isdir(MODEL):
    from huggingface_hub import HfApi
    surum = HfApi().model_info(MODEL).sha

gpu = torch.cuda.is_available()
tur = torch.bfloat16 if gpu and torch.cuda.is_bf16_supported(including_emulation=False) else torch.float32
t0 = time.time()
model = SentenceTransformer(MODEL, revision=surum, trust_remote_code=True, device="cuda" if gpu else "cpu", model_kwargs={"dtype": tur})
model.max_seq_length = 2048
ortam = f"{torch.cuda.get_device_name(0) if gpu else 'CPU'}, {tur}, torch {torch.__version__}"
print(f"Model: {MODEL}\\nSürüm: {surum}\\nOrtam: {ortam}\\nYükleme: {time.time() - t0:.0f} sn")

def vektor(rol, metinler):
    """sorgu ve belge için modelin kendi istemleri, öğeler arası yakınlık için sts istemi kullanılır."""
    ek = dict(batch_size=8, convert_to_numpy=True, normalize_embeddings=True, show_progress_bar=False)
    v = model.encode_query(metinler, **ek) if rol == "sorgu" else model.encode_document(metinler, **ek) if rol == "belge" else model.encode(metinler, prompt_name="sts", **ek)
    return np.asarray(v, dtype=np.float32)
`),
  md(`## 2. T5 ölçümü: iddiaya doğru pasajı bulma\n\nBeklenen eşleşmeler model çalıştırılmadan önce yazıldı. Küme küçüktür (15 soru), proje ekibi tarafından hazırlanmıştır ve ortak sözcüğü az cümlelerden kurulmuştur. Sonucu genel model başarımı olarak sunmayın.`),
  kod(`
T5 = ${gom(T5)}

s = vektor("sorgu", [x["metin"] for x in T5["sorular"]])
b = vektor("belge", [x["metin"] for x in T5["pasajlar"]])
puan = s @ b.T
t5 = []
for i, x in enumerate(T5["sorular"]):
    j = int(puan[i].argmax()); beklenen = [x["dogru"], *x.get("ayniAnlam", [])]; secilen = T5["pasajlar"][j]["id"]
    t5.append({"soru": x["metin"], "beklenen": beklenen, "secilen": secilen, "puan": float(puan[i, j]), "basarili": secilen in beklenen})
    print("BAŞARILI " if t5[-1]["basarili"] else "BAŞARISIZ", f"{puan[i, j]:.3f}", secilen.ljust(4), "beklenen", "/".join(beklenen).ljust(7), x["metin"])
print(f"\\n{MODEL}: {sum(x['basarili'] for x in t5)}/{len(t5)} soruda ilk sıradaki pasaj doğru")
`),
  md(`## 3. Projenizi hesapla\n\nUygulamanın BİLGE ekranından indirdiğiniz \`bilge-is.json\` dosyasını seçin. Dosya seçmeden vazgeçerseniz siteyle gelen iki proje (AR-GE Pusulası ve örnek proje) hesaplanır. Dosyadaki başlıklar ve yayın metinleri bu Colab oturumuna yüklenir; gizli proje için kurum onayı alın.`),
  kod(`
IS = ${gom(is)}
try:
    from google.colab import files
    secilen = files.upload()
    if secilen:
        IS = json.loads(next(iter(secilen.values())).decode("utf-8"))
except ImportError:
    if os.environ.get("PUSULA_IS"):
        IS = json.load(open(os.environ["PUSULA_IS"], encoding="utf-8"))
assert IS.get("tur") == "bilge-is", "Bu dosya AR-GE Pusulası iş dosyası değil."

t0, vektorler = time.time(), []
for rol in ("sorgu", "belge", "sts"):
    metinler = IS["metinler"].get(rol, [])
    if not metinler:
        continue
    v = vektor(rol, metinler)
    v16 = np.rint(v / np.abs(v).max(axis=1, keepdims=True) * 32767).astype("<i2")
    vektorler += [{"rol": rol, "metin": m, "v": base64.b64encode(x.tobytes()).decode()} for m, x in zip(metinler, v16)]
sonuc = {"tur": "bilge-sonuc", "model": MODEL, "surum": surum, "boyut": int(v.shape[1]), "ortam": ortam, "proje": IS.get("proje", ""),
         "zaman": datetime.datetime.now(datetime.timezone.utc).isoformat(), "saniye": round(time.time() - t0, 2), "t5": t5, "vektorler": vektorler}
json.dump(sonuc, open("bilge-sonuc.json", "w", encoding="utf-8"), ensure_ascii=False)
print(f"{IS.get('proje')}: {len(vektorler)} metin, {sonuc['saniye']} sn, {os.path.getsize('bilge-sonuc.json') / 1024:.0f} KB")
try:
    files.download("bilge-sonuc.json")
except NameError:
    pass
`),
  md(`İnen \`bilge-sonuc.json\` dosyasını uygulamadaki BİLGE ekranında **Sonuç dosyasını yükle** ile açın.\n\nBu çalışma Bilge ile geliştirilmiştir. Lisans: https://www.bilge.gov.tr/license`),
];
const defter = JSON.stringify({ nbformat: 4, nbformat_minor: 5, metadata: { accelerator: 'GPU', colab: { gpuType: 'T4', provenance: [] }, kernelspec: { display_name: 'Python 3', name: 'python3' }, language_info: { name: 'python' } }, cells: hucreler.map((c, i) => ({ id: `pusula-${i}`, ...c })) }, null, 1);
writeFileSync(new URL('./BILGE_Colab.ipynb', import.meta.url), defter);
writeFileSync(new URL('./defter.json', import.meta.url), defter); // uygulamanın sunduğu kopya
