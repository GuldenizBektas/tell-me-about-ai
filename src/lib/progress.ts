// Tarayıcıda tutulan ilerleme. Hesap sistemi yok; her şey bu cihazın localStorage'ında.
// Anahtarlar sürümlü: biçim değişirse v2'ye geçip eskisini taşırız.
const PROGRESS_KEY = 'air:progress:v1'; // { "LL-02": "2026-12-03" }
const CRITERIA_KEY = 'air:criteria:v1'; // { "ll": [0, 2] }

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* gizli sekme ya da dolu depolama: sessizce geç */
  }
}

export const getDone = () => read<Record<string, string>>(PROGRESS_KEY, {});
export const isDone = (code: string) => code in getDone();

export function setDone(code: string, done: boolean) {
  const all = getDone();
  if (done) all[code] = new Date().toISOString().slice(0, 10);
  else delete all[code];
  write(PROGRESS_KEY, all);
  document.dispatchEvent(new CustomEvent('air:progress', { detail: { code, done } }));
}

export const countDone = (codes: string[]) => {
  const all = getDone();
  return codes.filter((c) => c in all).length;
};

export const getCriteria = (line: string) => read<Record<string, number[]>>(CRITERIA_KEY, {})[line] ?? [];
export function setCriterion(line: string, index: number, checked: boolean) {
  const all = read<Record<string, number[]>>(CRITERIA_KEY, {});
  const set = new Set(all[line] ?? []);
  if (checked) set.add(index);
  else set.delete(index);
  all[line] = [...set].sort((a, b) => a - b);
  write(CRITERIA_KEY, all);
}
