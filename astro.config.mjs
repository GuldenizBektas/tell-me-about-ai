// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Site adresi: Vercel'de production adresi otomatik gelir; özel domain alınca SITE_URL ile ezebilirsin.
const site =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:4321');

// Repo adresi src/config.ts'te. Burada ayrıca okumamak için aynı değeri env'den de alabiliyoruz.
const repoUrl = process.env.REPO_URL ?? readRepoUrl();

/** Gövdesi boş (YAKINDA) istasyonların yolları: sitemap'e girmez. */
function unwrittenStationPaths() {
  const base = 'src/content/docs';
  const out = new Set();
  /** @param {string} dir */
  const walk = (dir) => {
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.mdx?$/.test(f.name)) {
        const src = readFileSync(p, 'utf8');
        const body = src.replace(/^---[\s\S]*?\n---\s*/, '');
        if (!body.trim()) out.add('/' + p.slice(base.length + 1).replace(/\.mdx?$/, '') + '/');
      }
    }
  };
  walk(base);
  return out;
}
const unwritten = unwrittenStationPaths();

function readRepoUrl() {
  const m = readFileSync('src/config.ts', 'utf8').match(/repoUrl:\s*'([^']*)'/);
  return m?.[1] ?? '';
}

export default defineConfig({
  site,
  trailingSlash: 'always',
  // Şemsiye sitenin ana sayfası henüz yok; kök adres LLM Hattı'na gider.
  redirects: { '/': '/llm-hatti/', '/en/': '/en/llm-hatti/' },
  integrations: [
    starlight({
      title: { tr: 'LLM Hattı', en: 'LLM Line' },
      description: 'Türkçe, açık kaynak AI yol haritası.',
      // Türkçe kök adreste, İngilizce /en/ altında. Arayüz metinleri: src/i18n/index.ts
      defaultLocale: 'root',
      locales: { root: { label: 'Türkçe', lang: 'tr' }, en: { label: 'English', lang: 'en' } },
      favicon: '/favicon.svg',
      disable404Route: true,
      // Arama arayüzü tasarımda yok; açılınca burayı true yap ve Masthead'e Search ekle.
      pagefind: false,
      editLink: repoUrl ? { baseUrl: `${repoUrl}/edit/main/` } : undefined,
      customCss: ['./src/styles/fonts.css', './src/styles/tokens.css', './src/styles/base.css', './src/styles/station.css'],
      routeMiddleware: './src/route-middleware.ts',
      components: {
        Header: './src/components/starlight/Empty.astro',
        PageTitle: './src/components/starlight/Empty.astro',
        Footer: './src/components/starlight/Empty.astro',
        Banner: './src/components/starlight/Empty.astro',
        ThemeProvider: './src/components/starlight/ThemeProvider.astro',
        PageFrame: './src/components/starlight/PageFrame.astro',
        TwoColumnContent: './src/components/starlight/TwoColumnContent.astro',
        ContentPanel: './src/components/starlight/ContentPanel.astro',
        MarkdownContent: './src/components/starlight/MarkdownContent.astro',
      },
      expressiveCode: {
        themes: ['github-dark'],
        useStarlightUiThemeColors: false,
        styleOverrides: {
          borderRadius: '0',
          borderWidth: '0',
          codeBackground: '#1B1522',
          codeFontFamily: "'Overpass Mono', ui-monospace, monospace",
          codeFontSize: '15px',
          codeLineHeight: '1.7',
          codePaddingBlock: '18px',
          codePaddingInline: '20px',
          uiFontFamily: "'Overpass Mono', ui-monospace, monospace",
          uiFontSize: '12px',
          frames: {
            shadowColor: 'transparent',
            editorBackground: '#1B1522',
            editorTabBarBackground: '#1B1522',
            editorActiveTabBackground: '#1B1522',
            editorActiveTabForeground: '#F4EEE3',
            editorActiveTabIndicatorTopColor: 'transparent',
            editorActiveTabIndicatorBottomColor: 'transparent',
            editorTabBarBorderBottomColor: '#3A3045',
            editorTabBorderRadius: '0',
            terminalBackground: '#1B1522',
            terminalTitlebarBackground: '#1B1522',
            terminalTitlebarBorderBottomColor: '#3A3045',
            terminalTitlebarForeground: '#F4EEE3',
            inlineButtonForeground: '#F4EEE3',
            inlineButtonBorder: '#C9BEE3',
            inlineButtonBorderOpacity: '1',
            tooltipSuccessBackground: '#2C7A51',
          },
        },
      },
    }),
    sitemap({
      filter: (page) => !unwritten.has(new URL(page).pathname),
    }),
  ],
});
