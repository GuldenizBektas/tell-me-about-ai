import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

// Gövdesi henüz yazılmamış (YAKINDA) istasyonlar arama motorlarına kapalı.
// Yazı eklenip push edilince bu etiket kendiliğinden kalkar.
export const onRequest = defineRouteMiddleware((context) => {
  const { entry, head } = context.locals.starlightRoute;
  if (entry.data.code && !(entry.body ?? '').trim()) {
    head.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex' } });
  }
});
