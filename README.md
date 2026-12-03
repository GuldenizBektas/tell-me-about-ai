# Tell me about AI

Deniz'in (@askdenizastra) AI sitesi. İlk bölümü: **LLM Hattı**. Repo: `tell-me-about-ai`.

## LLM Hattı · by deniz

Türkçe, açık kaynak AI yol haritası. Metro haritası düzeninde 6 hat, 128 istasyon.
Şemsiye sitenin (`SITE.name`) bir bölümü olarak `/llm-hatti/` altında yaşar; kök adres şimdilik buraya yönlenir.
Astro 7 + Starlight, Vercel'de statik site.

## Çalıştırma

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/
npm run check    # tip kontrolü
```

Node 22.23+ gerekli (`.nvmrc`: 24).

## Nerede ne var

| Yol | Ne |
|---|---|
| `src/content/lines/*.yaml` | Hatlar: ad, renk, durum (`open` / `next` / `soon`), hafta, kaynaklar, mini proje, geçiş kriterleri |
| `src/content/docs/llm-hatti/<hat>/<kod>.mdx` | İstasyonlar. Frontmatter + konu anlatımı |
| `src/content/prep/hazirlik.yaml` | Hazırlık bölümü |
| `src/data/metro-map.json` | Harita geometrisi (koordinatlar, etiket yönleri, zoom kutuları) |
| `src/data/ticket.ts` | Bilet otomatının soruları ve yönlendirmesi |
| `src/config.ts` | Şemsiye site adı, bölüm adı/adresi, repo adresi, sosyal linkler, baskı satırı, servis duyurusu |
| `src/components/site/Shion.astro` | Maskot: sağ kenardan bakar, ilerleme ve bilet sonucunda el sallar |
| `design-handoff/` | Tasarım devir paketi: sadece yerelde durur, git'e gitmez (`.gitignore`) |

## Yeni istasyon yazısı

1. `src/content/docs/llm-hatti/ll/ll-03.mdx` dosyasını aç. Frontmatter hazır, gövde boş.
2. Frontmatter'ın altına yazıyı ekle. LL-02 örnek: `src/content/docs/llm-hatti/ll/ll-02.mdx`.
3. Push et.

**Gövdesi boş istasyon otomatik olarak YAKINDA görünür.** Bu sayfalar `noindex` alır ve sitemap'e girmez.
Yazı eklendiğinde istasyon kendiliğinden yayına girer: haritada, hat sayfasında, tarifedeki "YAZILAN" sayısında.

MDX'te kullanılabilen bileşenler (`src/components/mdx`):
`Figure`, `TokenDemo`, `Steps`, `PullQuote`, `Callout type="hata"`, `KeyList`, `SelfCheck`, `Resources`.
Kod bloğu için başlıklı fence: ` ```python title="dosya.py" `.
Frontmatter'daki `resources` ve `papers` sayfa sonunda "Daha derine" olarak çıkar.

## Hat açmak

`src/content/lines/pr.yaml` → `status: open`. Haritadaki kesikli çizgi kalkar, tarife SEFERDE olur.

## Yeni durak / geometri değişikliği

1. Geometriyi `design-handoff/data/map-generator.py` ile üret (yerel tasarım paketinde) ve `src/data/metro-map.json`'u güncelle.
2. `npm run scaffold` eksik istasyonların MDX'ini açar. Var olan dosyalara dokunmaz.

Build sırasında şu kontroller yapılır: haritadaki her durağın sayfası var mı, `transfer` / `seeAlso` kodları gerçek mi, hat sırası boşluksuz mu.
Bunlardan biri tutmazsa build hata verir.

## İlerleme

"Bu istasyonu bitirdim" ve geçiş kriterleri tarayıcının localStorage'ında tutulur
(`air:progress:v1`, `air:criteria:v1`). Hesap sistemi yok.

## Yayın (Vercel)

1. Repoyu GitHub'a gönder, `src/config.ts` → `repoUrl` alanını doldur ("GitHub'da düzenle" linkleri açılır).
2. Vercel → Add New Project → repoyu seç. Preset **Astro** otomatik gelir. Build `npm run build`, çıktı `dist`. Ek ayar gerekmez.
3. Site adresi Vercel'in production adresinden otomatik alınır. Özel domain alınca Vercel'de `SITE_URL=https://alanadi.com` ortam değişkenini ekle.
