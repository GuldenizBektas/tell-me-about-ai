#!/usr/bin/env node
// İstasyon iskeleti: src/data/metro-map.json'daki her durak için, yoksa, sadece frontmatter'ı dolu bir MDX açar.
// VAR OLAN DOSYAYA DOKUNMAZ. Gövdesi boş istasyon sitede otomatik olarak YAKINDA görünür.
//   npm run scaffold
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const map = JSON.parse(readFileSync(join(root, 'src/data/metro-map.json'), 'utf8'));

// Model Hattı (LL) için tasarım dosyasındaki (design-handoff/design/line-ll.dc.html → STATIONS) içerik.
const LL_SEED = {
  'LL-01': { title: 'LLM nedir', why: 'Bir LLM’in aslında devasa bir “sonraki kelime tahmincisi” olduğunu oturtuyoruz. Geri kalan her şey bunun üstüne kurulu.', prepHint: true },
  'LL-02': { title: 'Token ve tokenization (BPE)' },
  'LL-03': {
    title: 'Embedding ve pozisyon kodlama',
    why: 'Anlamı koordinata, sırayı sinyale çeviriyoruz. Benzer cümleler uzayda yakın durur; RAG’deki “ilgili parçayı bul” adımı tamamen buna dayanıyor.',
    quip: 'Benzerlik bir sezgi değil, bir mesafe.',
    resources: [
      { kind: 'BLOG', title: 'The Illustrated Word2vec', source: 'Jay Alammar · blog', url: 'https://jalammar.github.io/illustrated-word2vec/', free: true },
      { kind: 'DOCS', title: 'Sentence-Transformers dokümantasyonu', source: 'SBERT · docs + örnek kod', url: 'https://www.sbert.net', free: true },
    ],
    papers: [{ title: 'Efficient Estimation of Word Representations in Vector Space', authors: 'Mikolov ve ark.', year: 2013, note: 'Tarihsel; bugünkü embedding modellerinin atası.', url: 'https://arxiv.org/abs/1301.3781' }],
    reel: { title: 'Embedding’i 50 saniyede: anlam = koordinat', duration: '0:49' },
  },
  'LL-04': { title: 'Transformer mimarisi', why: 'Bugünkü bütün modellerin iskeleti. Kutuları tek tek tanıyınca geri kalan makaleler okunur hale geliyor.' },
  'LL-05': { title: 'Attention ve self-attention', why: 'Her token’ın diğerlerine ne kadar “baktığı”. Uzun context’in neden pahalı olduğunu burada görüyorsun.' },
  'LL-06': { title: 'Sonraki token tahmini', why: 'Üretim bir döngü: tahmin et, ekle, tekrar et. Streaming’in nereden geldiği de bu.' },
  'LL-07': { title: 'Foundation modeller ve pre-training', why: 'Model internetten neyi öğrendi, neyi öğrenmedi? Bilgi kesim tarihinin ne demek olduğu burada. Generative AI şubesi bu istasyondan ayrılıyor.', branchesHere: true },
  'LL-08': { title: 'Instruction tuning', why: 'Ham modeli talimat dinleyen bir asistana çeviren adım.' },
  'LL-09': { title: 'RLHF ve DPO', why: 'İnsan tercihleriyle hizalama. Modelin neden bazen fazla temkinli olduğunu açıklıyor.' },
  'LL-10': { title: 'Context window', why: 'Modelin aynı anda görebildiği alan. Prompt hattının son durağı, context engineering, burada bağlanıyor.' },
  'LL-11': { title: 'Temperature, top-k, top-p', why: 'Aynı soruya neden farklı cevap aldığının teknik cevabı.' },
  'LL-12': { title: 'Halüsinasyonlar', why: 'Model neden emin bir şekilde yanlış söylüyor? Kod yazmıyorsan bu istasyondan sonra PR hattına geçebilirsin.' },
  'LL-13': { title: 'Fine-tuning ve LoRA', why: 'Ne zaman gerçekten gerekli, ne zaman prompt + RAG yeter. Çoğu ekip gerekmediği halde fine-tune ediyor.' },
  'LL-14': { title: 'Quantization', why: 'Büyük modeli küçük donanıma sığdırmanın bedeli ve kazancı.' },
  'LL-15': { title: 'KV cache', why: 'Uzun sohbetler neden hızlı kalabiliyor, prompt caching neden ucuz.' },
  'LL-16': { title: 'Inference ve gecikme', why: 'İlk token’a kadar geçen süre, saniyedeki token. Production hattına aktarma noktası.' },
  'LL-17': { title: 'Açık ve kapalı modeller', why: 'Veri, maliyet ve kontrol arasındaki takas.' },
  'LL-18': { title: 'Küçük dil modelleri', why: 'Her işe dev model gerekmez: lokalde, telefonda, ucuza çalışanlar.' },
  'LL-19': { title: 'Reasoning modeller', why: 'Düşünerek cevap veren modeller ne zaman değer, ne zaman sadece yavaş?' },
  'LL-20': { title: 'Benchmark ve eval’lar', why: 'Leaderboard’daki sayıların senin işin için ne anlama geldiği. Çoğu zaman sandığından az.' },
  'LL-21': { title: 'Sorumlu AI ve güvenlik', why: 'Önyargı, güvenlik, kötüye kullanım. Kurumsal bir projede ilk sorulacak sorular.' },
  'LL-22': { title: 'Mini proje: Aynı soru, üç model', subtitle: 'Hattın kapısı. Geçiş kriterleri hat sayfasında.' },
  'LL-G1': { title: 'Üretken ve ayırt edici modeller' },
  'LL-G2': { title: 'Diffusion modeller' },
  'LL-G3': { title: 'GAN ve VAE' },
  'LL-G4': { title: 'Multimodal: metin, görsel, ses, video' },
};

const yaml = (v) => JSON.stringify(v); // JSON, geçerli YAML'dır; tırnak/kaçış derdi yok.

function frontmatter(fm) {
  const out = ['---'];
  for (const [k, v] of Object.entries(fm)) {
    if (v === undefined || (Array.isArray(v) && v.length === 0)) continue;
    out.push(`${k}: ${yaml(v)}`);
  }
  out.push('---', '');
  return out.join('\n');
}

let created = 0;
let skipped = 0;
for (const [key, line] of Object.entries(map.lines)) {
  const lineCode = line.line; // llg → ll
  line.stations.forEach((s, i) => {
    const seed = LL_SEED[s.code] ?? {};
    const file = join(root, 'src/content/docs/llm-hatti', lineCode, `${s.code.toLowerCase()}.mdx`);
    if (existsSync(file)) { skipped++; return; }
    mkdirSync(dirname(file), { recursive: true });
    const fm = {
      title: seed.title ?? s.name,
      code: s.code,
      line: lineCode,
      order: i + 1,
      shortName: s.name,
      subtitle: seed.subtitle,
      why: seed.why,
      quip: seed.quip,
      transfer: s.interchange ? s.interchange.split('·').map((x) => x.trim()) : [],
      isGate: s.gate || undefined,
      branch: key === 'llg' ? 'LL-G' : undefined,
      branchesHere: seed.branchesHere,
      prepHint: seed.prepHint,
      resources: seed.resources,
      papers: seed.papers,
      reel: seed.reel,
    };
    writeFileSync(file, frontmatter(fm));
    created++;
  });
}
console.log(`İstasyon iskeleti: ${created} yeni dosya, ${skipped} dosya zaten vardı (dokunulmadı).`);
