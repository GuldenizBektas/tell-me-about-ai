import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { i18n } from './i18n';

export const onRequest = defineRouteMiddleware((context) => {
  const { entry, head } = context.locals.starlightRoute;
  // Gövdesi henüz yazılmamış (YAKINDA) istasyonlar arama motorlarına kapalı.
  // Yazı eklenip push edilince bu etiket kendiliğinden kalkar.
  if (entry.data.code && !(entry.body ?? '').trim()) {
    head.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex' } });
  }
  // Starlight'ın varsayılan açıklaması tek dilli; sayfanın kendi açıklaması yoksa dile göre doldur.
  if (!entry.data.description) {
    const { t } = i18n(context.url);
    const content = entry.data.why ?? t.site.description;
    for (const h of head) {
      if (h.tag === 'meta' && (h.attrs?.name === 'description' || h.attrs?.property === 'og:description')) {
        h.attrs = { ...h.attrs, content };
      }
    }
  }
});
