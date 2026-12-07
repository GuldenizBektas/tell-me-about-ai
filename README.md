# Tell me about AI

**[tell-me-about-ai.vercel.app](https://tell-me-about-ai.vercel.app)** · by deniz ([@askdenizastra](https://www.instagram.com/askdenizastra/))

AI öğrenmek isteyen herkesin bir noktada sorduğu soru şu: "Nereden başlamalıyım?" İnternette cevap çok. Bir sürü kurs, binlerce video, her hafta yeni bir model var. Sorun kaynak eksikliği değil, sıra eksikliği. Neyi önce, neyi sonra öğreneceğini bilmeyince ya her şeye aynı anda dalıyorsun ya da hiçbirine başlamıyorsun.

Tell me about AI bu yüzden var. Benim 5 yıldır AI/ML Engineer olarak production'da öğrendiklerimi Türkçe, sıralı ve ücretsiz bir şekilde bir araya getirdiğim yer. İlk bölümü **LLM Hattı**.

![LLM Hattı metro haritası](.github/readme/harita.png)

## LLM Hattı

LLM Hattı bir yol haritası ama liste değil, metro haritası. Çünkü öğrenme düz bir çizgi değil. Bazı konular birbirine bağlanıyor, bazı yerlerde yolun ayrılıyor, bazı istasyonlarda başka bir hatta aktarma yapıyorsun.

- **6 hat:** Model, Prompt & Context, RAG, Agent, MCP ve Production. Günün sonunda hepsi LLM'lerle ilgili, o yüzden hepsi aynı hattın parçası.
- **128 istasyon:** Her istasyon tek bir konu. Kısa bir anlatım, kendin deneyebileceğin bir şey, kendini yokladığın birkaç soru ve daha derine inmek istersen kaynaklar.
- **Aktarma istasyonları:** İki hattın kesiştiği konular. Mesela context window hem Model hem Prompt hattında var; birini okuduğunda öbürüne nereden bağlandığını görüyorsun.
- **Kapılar:** Her hattın sonunda bir mini proje var. Hattı bitirdin mi bitirmedin mi, ona göre karar veriyorsun.

Her hafta bir hat daha açılıyor. Henüz yazılmamış istasyonlar haritada duruyor ama "YAKINDA" olarak işaretli, yani rotayı şimdiden görebiliyorsun.

![LL-02 istasyonu: Token ve tokenization](.github/readme/istasyon.png)

### Okurken kendin dene

İstasyonlar sadece okunacak metin değil. Mesela LL-02'de aynı cümlenin Türkçe ve İngilizce hallerinin kaç token'a bölündüğünü yan yana görüyorsun. Türkçe yazıyorsan neden daha çok ödediğini burada anlıyorsun.

![Aynı cümle, iki dil: token bölünmesi](.github/readme/token-demo.png)

### Nereden binmeliyim?

Herkese "önce matematik" demek istemiyorum. Bilet otomatı 4 evet/hayır sorusuyla sana uyan istasyonu öneriyor. Python biliyor musun, modelin içini merak ediyor musun, yoksa zaten LLM'le uygulama mı yapıyorsun? Ona göre biletin basılıyor ve haritada nerede olduğunu görüyorsun.

![Bilet otomatı](.github/readme/bilet.png)

### Shion

Sitede yalnız değilsin. Shion başlığın arkasında saklanıyor; bir istasyonu bitirdiğinde ya da biletin basıldığında çıkıp el sallıyor. Tıklarsan küçük bir ipucu veriyor.

![Shion el sallıyor](.github/readme/shion.png)

İlerlemen tarayıcında tutuluyor. Hesap açman, giriş yapman gerekmiyor.

<img src=".github/readme/mobil.png" alt="Telefonda LLM Hattı" width="280" />

## Neden açık kaynak?

Bu harita bir şirketin değil, AI'ı production'a çıkarmış tek bir kişinin fikirli rotası. Yani her istasyona katılmak zorunda değilsin. Bir konunun yeri yanlışsa, eksik bir kaynak varsa ya da bir anlatım kafanı karıştırdıysa issue aç ya da PR gönder, tartışalım.

## Takip et

Yeni hatlar ve istasyonlar açıldıkça buralarda paylaşıyorum:

- Instagram: [@askdenizastra](https://www.instagram.com/askdenizastra/)
- LinkedIn: [guldenizbektas](https://www.linkedin.com/in/guldenizbektas/)
- Substack: [givingyouvision](https://substack.com/@givingyouvision)
- Podcast: [Spotify](https://open.spotify.com/show/6Sc5K6nElR6BF4d1CapeAK)

Sen nereden binmeye karar verdin?

---

<details>
<summary><strong>Geliştirici notları</strong>: yerelde çalıştırma, istasyon yazma, yayın</summary>

### Çalıştırma

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/
npm run check    # tip kontrolü
```

Node 22.23+ gerekli (`.nvmrc`: 24). Astro 7 + Starlight, Vercel'de statik site. LLM Hattı `/llm-hatti/` altında; kök adres şimdilik oraya yönleniyor.

### Nerede ne var

| Yol | Ne |
|---|---|
| `src/content/lines/*.yaml` | Hatlar: ad, renk, durum (`open` / `next` / `soon`), hafta, kaynaklar, mini proje, geçiş kriterleri |
| `src/content/docs/llm-hatti/<hat>/<kod>.mdx` | İstasyonlar: frontmatter + konu anlatımı |
| `src/content/prep/hazirlik.yaml` | Hazırlık bölümü |
| `src/data/metro-map.json` | Harita geometrisi (koordinatlar, etiket yönleri, zoom kutuları) |
| `src/data/ticket.ts` | Bilet otomatının soruları ve yönlendirmesi |
| `src/config.ts` | Site adı, bölüm adı/adresi, repo adresi, sosyal linkler, baskı satırı, servis duyurusu |
| `src/components/site/Shion.astro` | Maskot: başlığın arkasından bakar, ilerleme ve bilet sonucunda el sallar |

### Yeni istasyon yazısı

1. `src/content/docs/llm-hatti/ll/ll-03.mdx` dosyasını aç. Frontmatter hazır, gövde boş.
2. Frontmatter'ın altına yazıyı ekle. Örnek: `src/content/docs/llm-hatti/ll/ll-02.mdx`.
3. `main`'e push'la, Vercel yayına alır.

Gövdesi boş istasyon otomatik olarak YAKINDA görünür, `noindex` alır ve sitemap'e girmez. Yazı eklendiğinde istasyon kendiliğinden yayına girer.

MDX bileşenleri (`src/components/mdx`): `Figure`, `TokenDemo`, `Steps`, `PullQuote`, `Callout type="hata"`, `KeyList`, `SelfCheck`, `Resources`. Kod bloğu için başlıklı fence: ` ```python title="dosya.py" `. Frontmatter'daki `resources` ve `papers` sayfa sonunda "Daha derine" olarak çıkar.

### Hat açmak

`src/content/lines/pr.yaml` → `status: open`. Haritadaki kesikli çizgi kalkar, tarife SEFERDE olur.

### Yeni durak

`src/data/metro-map.json`'u güncelle, sonra `npm run scaffold` eksik istasyonların MDX'ini açar (var olan dosyalara dokunmaz). Build her durağın sayfası olduğunu, `transfer` / `seeAlso` kodlarının gerçek olduğunu ve hat sırasının boşluksuz olduğunu kontrol eder; biri tutmazsa hata verir.

### İlerleme

"Bu istasyonu bitirdim" ve geçiş kriterleri tarayıcının localStorage'ında tutulur (`air:progress:v1`, `air:criteria:v1`).

### İki dil (TR / EN)

Türkçe kök adreste (`/llm-hatti/…`), İngilizce `/en/llm-hatti/…` altında. Künyedeki `TR · EN` düğmesi aynı sayfanın diğer diline gider.

- **Arayüz metinleri:** `src/i18n/index.ts`. Yeni bir metin eklerken iki dile de ekle; TypeScript eksik anahtarı yakalar. Bileşenler dili adresten okur: `const { lang, t, r } = i18n(Astro.url)`.
- **İstasyonlar:** İngilizcesi aynı yolda `src/content/docs/en/llm-hatti/<hat>/<kod>.mdx`. Sıra, aktarma, kapı gibi yapı her zaman Türkçe dosyadan gelir; İngilizce dosyada sadece metinler (başlık, `why`, gövde…) değişir. İngilizcesi olmayan istasyon Türkçe haliyle görünür.
- **Hatlar ve Hazırlık:** `src/content/lines/en/*.yaml`, `src/content/prep/en/hazirlik.yaml`.
- **Bilet otomatı:** `src/data/ticket.ts` → `TICKET.tr` / `TICKET.en`.

Bir istasyonu Türkçe yazıp yayınladığında İngilizce dosyasının gövdesini de doldurmayı unutma; yoksa İngilizce sayfada "yakında" kartı çıkar.

### Yayın

`main`'e her push Vercel'de production'ı günceller; başka bir branch önizleme linki verir. Özel domain alınca Vercel'de `SITE_URL=https://alanadi.com` ortam değişkenini ekle.

</details>
