// "Nereden binmeliyim?" bilet otomatının soruları ve yönlendirme mantığı.
// Kaynak: design-handoff/design/home.dc.html → QS, ROUTE, MATH.

export const QUESTIONS = [
  'Python ile kod yazabiliyor musun?',
  'Vektör, matris, gradient sana tanıdık mı?',
  'Transformer’ın nasıl çalıştığını birine anlatabilir misin?',
  'Bir LLM’i API ile bir uygulamaya bağladın mı?',
];

export const MATH_NOTE = ' Matematik eksiğini Hazırlık bölümünde yan yana yürüt; seni durdurmasın.';

export interface Ticket {
  /** Haritadaki istasyon id'si (ll_1). null → Hazırlık (haritada yok). */
  sid: string | null;
  code: string;
  name: string;
  line: string;
  lid: string | null;
  transfer: string;
  why: string;
}

export const ROUTES: Record<'PREP' | 'LL01' | 'PR01' | 'RG01', Ticket> = {
  PREP: { sid: null, code: 'HZ', name: 'Hazırlık: Python', line: 'Haritada yok', lid: null, transfer: 'Sonra LL-01', why: 'Önce Python. Python for Everybody ile “okuduğumu anlıyorum” seviyesine gel, sonra LL-01’den bin. İstersen ikisini paralel yürüt.' },
  LL01: { sid: 'll_1', code: 'LL-01', name: 'LLM nedir', line: 'Model Hattı', lid: 'll', transfer: '—', why: 'Kod tamam ama modelin içi kapalı kutu. Baştan bin: token, embedding, attention. Ürün tarafındaysan LL-12’ye kadar oku, sonra PR’a geç.' },
  PR01: { sid: 'pr_1', code: 'PR-01', name: 'Prompt anatomisi', line: 'Prompt & Context Hattı', lid: 'pr', transfer: 'LL-10, LL-11', why: 'Modeli anlıyorsun ama henüz bir uygulamaya bağlamadın. Prompt & Context hattından bin; LL’deki eksiklerini aktarma istasyonlarından tamamlarsın.' },
  RG01: { sid: 'rg_1', code: 'RG-01', name: 'Neden RAG', line: 'RAG Hattı', lid: 'rg', transfer: 'ya da AG-01', why: 'Zaten LLM’le uygulama yapıyorsun. RAG ya da Agent hattından bin; ikisi RG-23’te kesişiyor. LL’deki boşlukları aktarma istasyonlarından doldur.' },
};

/** Cevaplar: 0 = Evet, 1 = Hayır, null = boş. */
export function route(a: (0 | 1 | null)[]): Ticket | null {
  if (a[0] === 1) return ROUTES.PREP;
  if (a.some((x) => x === null)) return null;
  const r = a[2] === 1 ? ROUTES.LL01 : a[3] === 1 ? ROUTES.PR01 : ROUTES.RG01;
  return a[1] === 1 ? { ...r, why: r.why + MATH_NOTE } : r;
}
