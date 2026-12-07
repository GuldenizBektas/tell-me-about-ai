// Roadmap veri katmanı: hat koleksiyonu + istasyon (docs) koleksiyonu + harita geometrisi tek yerde birleşir.
// Sayfalar istasyon sırasını, aktarmaları ve durumları buradan alır; hiçbir sayfada elle tekrar yazılmaz.
import { getCollection, type CollectionEntry } from 'astro:content';
import { mapData, type MapStation } from '../data/map';
import { routeFor, prefix, formatDate, ui, DEFAULT_LANG, type Lang } from '../i18n';

export type LineCode = 'll' | 'pr' | 'rg' | 'ag' | 'mc' | 'pd';
export type LineStatus = 'open' | 'next' | 'soon';
export type DocEntry = CollectionEntry<'docs'>;
export type LineEntry = CollectionEntry<'lines'>;

/** Türkçe durum etiketleri; dile göre olanı için ui[lang].status. */
export const STATUS: Record<LineStatus, { label: string; short: string }> = ui.tr.status;

export interface Station {
  id: string; // docs id: hat/ll/ll-02
  code: string; // LL-02
  line: LineCode;
  order: number;
  title: string;
  shortName: string;
  subtitle?: string;
  why?: string;
  transfer: string[];
  isGate: boolean;
  branch?: string;
  branchesHere: boolean;
  /** Gövdesi yazılmış mı? Yazılmamışsa YAKINDA. */
  written: boolean;
  href: string;
  /** Haritadaki id (ll_2, llg_1). */
  mapId: string;
  x: number;
  y: number;
  entry: DocEntry;
}

export interface Line {
  code: LineCode;
  upper: string; // LL
  data: LineEntry['data'];
  href: string;
  /** Ana hat durakları (şube hariç), sırayla. */
  stations: Station[];
  /** Şube durakları (LL-G1…). */
  branchStations: Station[];
  writtenCount: number;
  first: Station;
  gate?: Station;
}

export interface Roadmap {
  lang: Lang;
  lines: Line[];
  byCode: Map<string, Station>;
  lineByCode: Map<LineCode, Line>;
}

const mapByCode = new Map<string, MapStation & { mapKey: string }>();
for (const [mapKey, l] of Object.entries(mapData.lines)) {
  for (const s of l.stations) mapByCode.set(s.code, { ...s, mapKey });
}

export const isWritten = (entry: DocEntry) => (entry.body ?? '').trim().length > 0;
/** Türkçe docs id'si (llm-hatti/ll/ll-02) → o dildeki adres. */
export const stationHref = (id: string, lang: Lang = DEFAULT_LANG) => `${prefix(lang)}/${id}/`;
export const lineHref = (code: string, lang: Lang = DEFAULT_LANG) => routeFor(lang)(`${code}/`);

/** İçerik id'lerinde dil öneki: Türkçe kökte (ll, llm-hatti/ll/ll-02), İngilizce en/ altında. */
const LANG_DIR = /^en\//;
const isLang = (id: string, lang: Lang) => (lang === 'tr' ? !LANG_DIR.test(id) : id.startsWith(`${lang}/`));
const bareId = (id: string) => id.replace(LANG_DIR, '');

const cache = new Map<Lang, Promise<Roadmap>>();

export function getRoadmap(lang: Lang = DEFAULT_LANG): Promise<Roadmap> {
  if (!cache.has(lang)) cache.set(lang, build(lang));
  return cache.get(lang)!;
}

async function build(lang: Lang): Promise<Roadmap> {
  const [allLines, allDocs] = await Promise.all([getCollection('lines'), getCollection('docs')]);
  // Yapı (sıra, aktarma, kapı) Türkçe dosyalardan gelir. Çevirisi olan istasyon/hat, metnini çeviriden alır;
  // çevirisi henüz olmayan Türkçe haliyle görünür (Starlight o adreste Türkçe içeriği gösterir).
  const trDocs = allDocs.filter((e) => isLang(e.id, 'tr'));
  const tDocs = new Map(allDocs.filter((e) => lang !== 'tr' && isLang(e.id, lang)).map((e) => [bareId(e.id), e]));
  const tLines = new Map(allLines.filter((e) => lang !== 'tr' && isLang(e.id, lang)).map((e) => [bareId(e.id), e]));
  const lineEntries = allLines.filter((e) => isLang(e.id, 'tr')).map((e) => tLines.get(e.id) ?? e);
  const byCode = new Map<string, Station>();

  for (const base of trDocs) {
    const b = base.data;
    if (!b.code || !b.line) continue;
    const entry = tDocs.get(base.id) ?? base;
    const d = { ...entry.data, code: b.code, line: b.line, order: b.order, transfer: b.transfer, isGate: b.isGate, branch: b.branch, branchesHere: b.branchesHere };
    const m = mapByCode.get(d.code);
    if (!m) throw new Error(`[roadmap] ${d.code} (${entry.id}) haritada yok: src/data/metro-map.json`);
    if (byCode.has(d.code)) throw new Error(`[roadmap] ${d.code} iki kez tanımlı`);
    byCode.set(d.code, {
      id: base.id,
      code: d.code,
      line: d.line,
      order: d.order ?? 0,
      title: d.title,
      shortName: d.shortName ?? m.name,
      subtitle: d.subtitle,
      why: d.why,
      transfer: d.transfer,
      isGate: d.isGate,
      branch: d.branch,
      branchesHere: d.branchesHere,
      written: isWritten(entry),
      href: stationHref(base.id, lang),
      mapId: m.id,
      x: m.x,
      y: m.y,
      entry,
    });
  }

  // Bütünlük: haritadaki her durağın bir sayfası olmalı; aktarma ve seeAlso kodları gerçek olmalı.
  for (const code of mapByCode.keys()) {
    if (!byCode.has(code)) throw new Error(`[roadmap] Haritadaki ${code} için MDX yok. "npm run scaffold" çalıştır.`);
  }
  for (const s of byCode.values()) {
    for (const c of [...s.transfer, ...s.entry.data.seeAlso]) {
      if (!byCode.has(c)) throw new Error(`[roadmap] ${s.code} içinde bilinmeyen istasyon kodu: ${c}`);
    }
  }

  const lines: Line[] = lineEntries
    .map((e) => {
      const code = e.data.code;
      const all = [...byCode.values()].filter((s) => s.line === code);
      const stations = all.filter((s) => !s.branch).sort((a, b) => a.order - b.order);
      const branchStations = all.filter((s) => s.branch).sort((a, b) => a.order - b.order);
      stations.forEach((s, i) => {
        if (s.order !== i + 1) throw new Error(`[roadmap] ${code.toUpperCase()} hattında sıra boşluğu: ${s.code} order=${s.order}, beklenen ${i + 1}`);
      });
      return {
        code,
        upper: code.toUpperCase(),
        data: e.data,
        href: lineHref(code, lang),
        stations,
        branchStations,
        writtenCount: [...stations, ...branchStations].filter((s) => s.written).length,
        first: stations[0],
        gate: stations.find((s) => s.isGate),
      } satisfies Line;
    })
    .sort((a, b) => a.data.order - b.data.order);

  for (const l of lines) {
    if (l.data.next && !lines.some((x) => x.code === l.data.next)) throw new Error(`[roadmap] ${l.upper}.next bilinmeyen hat: ${l.data.next}`);
  }

  return { lang, lines, byCode, lineByCode: new Map(lines.map((l) => [l.code, l])) };
}

/** Hat boyunca önceki/sonraki durak. Şube LL-07'den ayrılır, LL-08'e geri bağlanır; kapıdan sonra sıradaki hattın ilk durağı gelir. */
export function neighbours(rm: Roadmap, s: Station): { prev?: Station; next?: Station; nextIsTransferLine?: Line } {
  const line = rm.lineByCode.get(s.line)!;
  if (s.branch) {
    const list = line.branchStations;
    const i = list.indexOf(s);
    const from = line.data.branch ? rm.byCode.get(line.data.branch.from) : undefined;
    const prev = i > 0 ? list[i - 1] : from;
    const next = i < list.length - 1 ? list[i + 1] : from ? line.stations[from.order] : undefined;
    return { prev, next };
  }
  const i = line.stations.indexOf(s);
  const prev = i > 0 ? line.stations[i - 1] : undefined;
  if (i < line.stations.length - 1) return { prev, next: line.stations[i + 1] };
  const nextLine = line.data.next ? rm.lineByCode.get(line.data.next) : undefined;
  return { prev, next: nextLine?.first, nextIsTransferLine: nextLine };
}

/** Bir istasyonun aktarma yaptığı hatlar (RG-02 → RG Hattı). */
export function transferLines(rm: Roadmap, s: Station): { station: Station; line: Line }[] {
  return s.transfer.map((c) => {
    const station = rm.byCode.get(c)!;
    return { station, line: rm.lineByCode.get(station.line)! };
  });
}

/** "LL-01 → LL-22" */
export const lineRange = (l: Line) => `${l.first.code} → ${l.stations[l.stations.length - 1].code}`;

/** "22 + 4" ya da "21" */
export const stationCount = (l: Line) =>
  l.branchStations.length ? `${l.stations.length} + ${l.branchStations.length}` : `${l.stations.length}`;

/** Basit vurgu: *kelime* → Literata italik span. Metin HTML olarak kaçışlanır. */
export function emphasize(text: string): string {
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc.replace(/\*([^*]+)\*/g, '<span class="em">$1</span>');
}

/** Hat renklerini CSS değişkeni olarak ver: style={lineVars(line)} */
export const lineVars = (l: { data: { color: string; ink: string } }) => `--line:${l.data.color};--line-ink:${l.data.ink};`;

export const trDate = (d: Date, lang: Lang = DEFAULT_LANG) => formatDate(d, lang);
