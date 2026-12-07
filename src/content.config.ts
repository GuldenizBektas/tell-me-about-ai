import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const LINE_CODES = ['ll', 'pr', 'rg', 'ag', 'mc', 'pd'] as const;
const lineCode = z.enum(LINE_CODES);

/** İstasyon kodu: LL-02, RG-24, LL-G1 */
const stationCode = z.string().regex(/^(LL|PR|RG|AG|MC|PD)-(\d{2}|G\d)$/, 'İstasyon kodu LL-02 ya da LL-G1 biçiminde olmalı');

const resource = z.object({
  kind: z.string().default('KAYNAK'), // VİDEO, REPO, MAKALE, KURS, BLOG, DOCS…
  title: z.string(),
  source: z.string(),
  url: z.url().optional(),
  free: z.boolean().default(true),
  note: z.string().optional(),
});

const paper = z.object({
  title: z.string(),
  authors: z.string(),
  year: z.number().int(),
  note: z.string().optional(),
  url: z.url().optional(),
});

/** Hatlar: src/content/lines/*.yaml (Türkçe), src/content/lines/en/*.yaml (İngilizce) */
const lines = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/lines' }),
  schema: z.object({
    code: lineCode,
    name: z.string(), // "LLM Hattı"
    shortName: z.string(), // "LLM Hattı" / "Prompt & Context"
    order: z.number().int().min(1).max(6),
    color: z.string(),
    ink: z.string(),
    status: z.enum(['open', 'next', 'soon']),
    week: z.number().int(),
    blurb: z.string(),
    /** Hat sayfasındaki büyük giriş cümlesi. *kelime* = Literata italik vurgu. */
    lead: z.string().optional(),
    intro: z.string().optional(),
    transfers: z.array(lineCode).default([]),
    resources: z.array(resource).default([]),
    branch: z
      .object({ code: z.string(), name: z.string(), from: stationCode, blurb: z.string() })
      .optional(),
    miniProject: z
      .object({ title: z.string(), body: z.string(), duration: z.string().optional() })
      .optional(),
    passCriteria: z.array(z.string()).default([]),
    next: lineCode.optional(),
  }),
});

/** Hazırlık bölümü: src/content/prep/hazirlik.yaml, İngilizcesi prep/en/hazirlik.yaml */
const prep = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/prep' }),
  schema: z.object({
    groups: z.array(
      z.object({ title: z.string(), items: z.array(z.object({ name: z.string(), url: z.url() })) }),
    ),
  }),
});

/**
 * İstasyonlar: Starlight'ın docs koleksiyonu (src/content/docs/llm-hatti/<hat>/<kod>.mdx).
 * İngilizcesi aynı yolda en/ altında (src/content/docs/en/llm-hatti/<hat>/<kod>.mdx).
 * Gövdesi boş olan istasyon otomatik olarak YAKINDA sayılır (src/lib/roadmap.ts → isWritten).
 */
const docs = defineCollection({
  loader: docsLoader(),
  schema: docsSchema({
    extend: z.object({
      code: stationCode.optional(), // 404 gibi istasyon olmayan sayfalar için opsiyonel
      line: lineCode.optional(),
      order: z.number().int().optional(),
      /** Haritadaki kısa ad ("Tokenization"). */
      shortName: z.string().optional(),
      subtitle: z.string().optional(),
      why: z.string().optional(),
      quip: z.string().optional(),
      readingMinutes: z.number().int().optional(),
      practiceMinutes: z.number().int().optional(),
      transfer: z.array(stationCode).default([]),
      isGate: z.boolean().default(false),
      /** Şube istasyonuysa şubenin kodu (LL-G). */
      branch: z.string().optional(),
      /** Bu istasyondan bir şube ayrılıyorsa true (LL-07). */
      branchesHere: z.boolean().default(false),
      /** Hat sayfasında "Temelin eksikse önce Hazırlık" linki. */
      prepHint: z.boolean().default(false),
      resources: z.array(resource).default([]),
      papers: z.array(paper).default([]),
      reel: z.object({ title: z.string(), duration: z.string(), url: z.url().optional() }).optional(),
      sideNote: z.string().optional(),
      seeAlso: z.array(stationCode).default([]),
      updated: z.coerce.date().optional(),
    }),
  }),
});

/** Starlight'ın kendi arayüz metinleri (src/content/i18n/*.json). Sitenin metinleri src/i18n/index.ts'te. */
const i18n = defineCollection({ loader: i18nLoader(), schema: i18nSchema() });

export const collections = { docs, lines, prep, i18n };
