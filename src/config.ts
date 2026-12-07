// Sitenin tek yerden değişen ayarları.
// Repo oluşturulunca REPO_URL'i doldur: "GitHub ↗" ve "GitHub'da düzenle" linkleri buradan beslenir.

export const SITE = {
  /** Şemsiye sitenin adı (LLM Hattı bunun altındaki bir bölüm). Kesin ad seçilince değiştir. */
  name: 'Tell me about AI',
  /** Bu bölümün (yol haritasının) adı ve adresi. */
  title: 'LLM Hattı',
  base: '/llm-hatti',
  byline: 'by deniz',
  author: 'deniz',
  handle: '@askdenizastra',
  description:
    'Türkçe, açık kaynak AI yol haritası: LLM, Prompt & Context, RAG, Agent, MCP ve Production hatları. Her istasyon bir konu, her hafta bir hat.',
  /** Masthead'deki baskı satırı. Yeni baskıda güncelle (İngilizcesi: src/i18n/index.ts → en.site). */
  edition: 'BASKI 05 · 3 ARALIK 2026',
  announcement:
    'Model Hattı ve Hazırlık bölümü seferde. Sıradaki hat Prompt & Context; her hafta bir hat daha açılıyor.',
  /** Örn. https://github.com/kullanici/tell-me-about-ai (sonunda / yok). Boşken GitHub linkleri gizlenir. */
  repoUrl: '',
  /** Repo'daki varsayılan dal. */
  repoBranch: 'main',
  /** Takip linkleri (künye, alt bilgi). Boş bırakılan gizlenir. */
  social: {
    instagram: 'https://www.instagram.com/askdenizastra/',
    linkedin: 'https://www.linkedin.com/in/guldenizbektas/',
    substack: 'https://substack.com/@givingyouvision',
    podcast: 'https://open.spotify.com/show/6Sc5K6nElR6BF4d1CapeAK',
    github: 'https://github.com/GuldenizBektas',
    youtube: '',
  },
} as const;

export const editBaseUrl = SITE.repoUrl ? `${SITE.repoUrl}/edit/${SITE.repoBranch}/` : '';

/** Yol haritası içi adres: r('#harita') → /llm-hatti/#harita, r('ll/') → /llm-hatti/ll/ */
export const r = (path = '') => `${SITE.base}/${path}`;
