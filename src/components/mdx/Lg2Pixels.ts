// LL-G2 (Diffusion) figürlerinin ortak yardımcıları: küçük, prosedürel çizilmiş bir piksel resim
// (gökyüzü, güneş, tepe, ev), tohumlu Gauss gürültüsü, DDPM gürültü takvimleri ve canvas'a çizim.
// Değerler diffusion modellerindeki gibi [-1, 1] aralığında tutulur.

export const SIZE = 48;
export const T = 1000;

type RGB = [number, number, number];

function pixel(x: number, y: number): RGB {
  // gökyüzü: yukarıdan aşağı açılan mavi
  const k = Math.min(1, y / 15);
  let c: RGB = [0.42 + 0.4 * k, 0.62 + 0.26 * k, 0.95 + 0.04 * k];
  // güneş
  const dx = x - 18, dy = y - 5;
  if (dx * dx + dy * dy <= 9.5) c = [1.0, 0.8, 0.18];
  // tepe
  if (y >= 16 + 1.6 * Math.sin(x / 4.2)) c = [0.3 + 0.04 * (y % 2), 0.62, 0.28];
  // ev gövdesi
  if (x >= 4 && x <= 11 && y >= 12 && y <= 19) c = [0.86, 0.32, 0.24];
  // çatı (üçgen)
  if (y >= 7 && y <= 11 && Math.abs(x - 7.5) <= (y - 6) * 1.05) c = [0.42, 0.18, 0.22];
  // pencere ve kapı
  if (x >= 9 && x <= 10 && y >= 13 && y <= 14) c = [0.98, 0.92, 0.55];
  if (x >= 6 && x <= 7 && y >= 16 && y <= 19) c = [0.33, 0.2, 0.12];
  return c;
}

/** SIZE×SIZE RGB resim (24'lük bir ızgarada tanımlı sahne), değerler [-1, 1]. */
export function baseImage(): Float32Array {
  const out = new Float32Array(SIZE * SIZE * 3);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const c = pixel((x + 0.5) * (24 / SIZE) - 0.5, (y + 0.5) * (24 / SIZE) - 0.5);
      for (let ch = 0; ch < 3; ch++) out[(y * SIZE + x) * 3 + ch] = c[ch] * 2 - 1;
    }
  return out;
}

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tohumlu standart normal gürültü (ortalama 0, varyans 1). */
export function gaussian(n: number, seed = 7): Float32Array {
  const r = mulberry32(seed);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i += 2) {
    const u = Math.max(r(), 1e-9), v = r();
    const m = Math.sqrt(-2 * Math.log(u));
    out[i] = m * Math.cos(2 * Math.PI * v);
    if (i + 1 < n) out[i + 1] = m * Math.sin(2 * Math.PI * v);
  }
  return out;
}

/** DDPM'in doğrusal takvimi (β: 1e-4 → 0.02, T = 1000). ab[t] = ᾱ_t, ab[0] = 1. */
export function alphaBarLinear(): Float64Array {
  const ab = new Float64Array(T + 1);
  ab[0] = 1;
  let p = 1;
  for (let i = 1; i <= T; i++) {
    const beta = 1e-4 + ((0.02 - 1e-4) * (i - 1)) / (T - 1);
    p *= 1 - beta;
    ab[i] = p;
  }
  return ab;
}

/** Nichol & Dhariwal (2021) kosinüs takvimi, s = 0.008. */
export function alphaBarCosine(): Float64Array {
  const s = 0.008;
  const f = (t: number) => Math.cos(((t / T + s) / (1 + s)) * (Math.PI / 2)) ** 2;
  const ab = new Float64Array(T + 1);
  for (let t = 0; t <= T; t++) ab[t] = Math.max(0, f(t) / f(0));
  return ab;
}

/** x_t = √ᾱ·x0 + √(1−ᾱ)·ε */
export function noisy(x0: Float32Array, eps: Float32Array, ab: number, out = new Float32Array(x0.length)) {
  const a = Math.sqrt(ab), b = Math.sqrt(1 - ab);
  for (let i = 0; i < x0.length; i++) out[i] = a * x0[i] + b * eps[i];
  return out;
}

/** Kutu bulanıklaştırma (kanal kanal), r yarıçap, k tekrar. */
export function blur(img: Float32Array, r = 2, k = 2, size = SIZE): Float32Array {
  let src = img;
  for (let pass = 0; pass < k; pass++) {
    const dst = new Float32Array(src.length);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++)
        for (let ch = 0; ch < 3; ch++) {
          let s = 0, c = 0;
          for (let j = -r; j <= r; j++)
            for (let i = -r; i <= r; i++) {
              const xx = x + i, yy = y + j;
              if (xx < 0 || yy < 0 || xx >= size || yy >= size) continue;
              s += src[(yy * size + xx) * 3 + ch]; c++;
            }
          dst[(y * size + x) * 3 + ch] = s / c;
        }
    src = dst;
  }
  return src;
}

/** Bütün resmin ortalama rengiyle doldurulmuş resim. */
export function meanImage(img: Float32Array): Float32Array {
  const m = [0, 0, 0];
  const n = img.length / 3;
  for (let i = 0; i < n; i++) for (let ch = 0; ch < 3; ch++) m[ch] += img[i * 3 + ch] / n;
  const out = new Float32Array(img.length);
  for (let i = 0; i < n; i++) for (let ch = 0; ch < 3; ch++) out[i * 3 + ch] = m[ch];
  return out;
}

export function lerp(a: Float32Array, b: Float32Array, t: number, out = new Float32Array(a.length)) {
  for (let i = 0; i < a.length; i++) out[i] = a[i] + (b[i] - a[i]) * t;
  return out;
}

/** [-1, 1] RGB resmi canvas'a çizer (canvas.width = size). */
export function paint(canvas: HTMLCanvasElement, img: Float32Array, size = SIZE) {
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const id = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    for (let ch = 0; ch < 3; ch++) {
      const v = Math.max(-1, Math.min(1, img[i * 3 + ch]));
      id.data[i * 4 + ch] = Math.round(((v + 1) / 2) * 255);
    }
    id.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(id, 0, 0);
}

/** Tek kanallı [-1, 1] haritayı gri tonlu çizer. */
export function paintGray(canvas: HTMLCanvasElement, map: Float32Array, size: number) {
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const id = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = Math.round(((Math.max(-1, Math.min(1, map[i])) + 1) / 2) * 255);
    id.data[i * 4] = v; id.data[i * 4 + 1] = v; id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(id, 0, 0);
}

export function fmt(v: number, d = 2) {
  return v.toLocaleString(document.documentElement.lang || 'tr', { minimumFractionDigits: d, maximumFractionDigits: d });
}
