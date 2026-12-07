// "Nereden binmeliyim?" bilet otomatının soruları ve yönlendirme mantığı.
// Kaynak: design-handoff/design/home.dc.html → QS, ROUTE, MATH.
import type { Lang } from '../i18n';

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

type RouteKey = 'PREP' | 'LL01' | 'PR01' | 'RG01';
export interface TicketData {
  questions: string[];
  mathNote: string;
  routes: Record<RouteKey, Ticket>;
}

export const TICKET: Record<Lang, TicketData> = {
  tr: {
    questions: [
      'Python ile kod yazabiliyor musun?',
      'Vektör, matris, gradient sana tanıdık mı?',
      'Transformer’ın nasıl çalıştığını birine anlatabilir misin?',
      'Bir LLM’i API ile bir uygulamaya bağladın mı?',
    ],
    mathNote: ' Matematik eksiğini Hazırlık bölümünde yan yana yürüt; seni durdurmasın.',
    routes: {
      PREP: { sid: null, code: 'HZ', name: 'Hazırlık: Python', line: 'Haritada yok', lid: null, transfer: 'Sonra LL-01', why: 'Önce Python. Python for Everybody ile “okuduğumu anlıyorum” seviyesine gel, sonra LL-01’den bin. İstersen ikisini paralel yürüt.' },
      LL01: { sid: 'll_1', code: 'LL-01', name: 'LLM nedir', line: 'Model Hattı', lid: 'll', transfer: '—', why: 'Kod tamam ama modelin içi kapalı kutu. Baştan bin: token, embedding, attention. Ürün tarafındaysan LL-12’ye kadar oku, sonra PR’a geç.' },
      PR01: { sid: 'pr_1', code: 'PR-01', name: 'Prompt anatomisi', line: 'Prompt & Context Hattı', lid: 'pr', transfer: 'LL-10, LL-11', why: 'Modeli anlıyorsun ama henüz bir uygulamaya bağlamadın. Prompt & Context hattından bin; LL’deki eksiklerini aktarma istasyonlarından tamamlarsın.' },
      RG01: { sid: 'rg_1', code: 'RG-01', name: 'Neden RAG', line: 'RAG Hattı', lid: 'rg', transfer: 'ya da AG-01', why: 'Zaten LLM’le uygulama yapıyorsun. RAG ya da Agent hattından bin; ikisi RG-23’te kesişiyor. LL’deki boşlukları aktarma istasyonlarından doldur.' },
    },
  },
  en: {
    questions: [
      'Can you write code in Python?',
      'Do vectors, matrices and gradients feel familiar?',
      'Could you explain to someone how a transformer works?',
      'Have you connected an LLM to an app through an API?',
    ],
    mathNote: ' Work on the math gaps in the Prep section alongside it; don’t let them stop you.',
    routes: {
      PREP: { sid: null, code: 'PREP', name: 'Prep: Python', line: 'Not on the map', lid: null, transfer: 'Then LL-01', why: 'Python first. Get to the “I can read and follow it” level with Python for Everybody, then board at LL-01. You can also do both in parallel.' },
      LL01: { sid: 'll_1', code: 'LL-01', name: 'What is an LLM', line: 'Model Line', lid: 'll', transfer: '—', why: 'You can code, but the model is still a black box. Board at the start: tokens, embeddings, attention. If you’re on the product side, read up to LL-12, then switch to PR.' },
      PR01: { sid: 'pr_1', code: 'PR-01', name: 'Anatomy of a prompt', line: 'Prompt & Context Line', lid: 'pr', transfer: 'LL-10, LL-11', why: 'You understand the model but haven’t wired it into an app yet. Board the Prompt & Context line; you’ll fill your LL gaps at the interchanges.' },
      RG01: { sid: 'rg_1', code: 'RG-01', name: 'Why RAG', line: 'RAG Line', lid: 'rg', transfer: 'or AG-01', why: 'You already build with LLMs. Board the RAG or Agent line; they meet at RG-23. Fill the gaps in LL through the interchanges.' },
    },
  },
};

/** Türkçe sorular (geriye dönük). */
export const QUESTIONS = TICKET.tr.questions;

/** Cevaplar: 0 = Evet, 1 = Hayır, null = boş. */
export function route(a: (0 | 1 | null)[], data: TicketData = TICKET.tr): Ticket | null {
  const R = data.routes;
  if (a[0] === 1) return R.PREP;
  if (a.some((x) => x === null)) return null;
  const r = a[2] === 1 ? R.LL01 : a[3] === 1 ? R.PR01 : R.RG01;
  return a[1] === 1 ? { ...r, why: r.why + data.mathNote } : r;
}
