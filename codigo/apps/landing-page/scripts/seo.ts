// SEO estático da landing: <head> por página, sitemap.xml e robots.txt. Funções puras (testadas em tests/seo.test.ts).

export type SeoLocale = 'en-US' | 'pt-BR';

export interface SeoPage {
  readonly prerender: string | null;
  readonly locale: SeoLocale;
  readonly title: string;
  readonly description: string;
  readonly noindex?: boolean;
  /** Same page in each language (RN-LND-IDIOMA-003); `null` on reserved addresses. */
  readonly alternates: Readonly<Record<SeoLocale, string>> | null;
}

const OG_LOCALE: Readonly<Record<SeoLocale, string>> = { 'en-US': 'en_US', 'pt-BR': 'pt_BR' };
const LOCALES: readonly SeoLocale[] = ['en-US', 'pt-BR'];

/** Origem canônica (apex, ADR-0003). Ambientes não-prod continuam gerando o mesmo build; `noindex` vem do cabeçalho X-Robots-Tag da CDN. */
export const DEFAULT_SITE_ORIGIN = 'https://my-family-pal.com';

export const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildHead(page: SeoPage, origin: string = DEFAULT_SITE_ORIGIN): string {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const lines = [`<title>${title}</title>`, `<meta name="description" content="${description}" />`];
  if (page.noindex) {
    lines.push('<meta name="robots" content="noindex, nofollow" />');
  } else if (page.prerender !== null) {
    const url = `${origin}${page.prerender}`;
    lines.push(`<link rel="canonical" href="${url}" />`);
    if (page.alternates) {
      for (const locale of LOCALES) lines.push(`<link rel="alternate" hreflang="${locale}" href="${origin}${page.alternates[locale]}" />`);
      lines.push(`<link rel="alternate" hreflang="x-default" href="${origin}${page.alternates['en-US']}" />`);
    }
    lines.push(
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="My Family Pal" />`,
      `<meta property="og:locale" content="${OG_LOCALE[page.locale]}" />`,
      ...LOCALES.filter((locale) => locale !== page.locale && page.alternates).map((locale) => `<meta property="og:locale:alternate" content="${OG_LOCALE[locale]}" />`),
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="${description}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta name="twitter:card" content="summary" />`,
    );
    if (page.prerender === '/' || page.prerender === '/pt-br/') {
      const structured = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'My Family Pal',
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'Android, iOS, Web',
        url: url,
        inLanguage: page.locale,
        description: page.description,
      };
      lines.push(`<script type="application/ld+json">${JSON.stringify(structured).replace(/</g, '\\u003c')}</script>`);
    }
  }
  return lines.join('\n    ');
}

export function buildSitemap(pages: readonly SeoPage[], origin: string = DEFAULT_SITE_ORIGIN): string {
  const urls = pages
    .filter((page) => page.prerender !== null && !page.noindex)
    .map((page) => {
      const links = page.alternates
        ? [...LOCALES.map((locale) => [locale, page.alternates![locale]] as const), ['x-default', page.alternates['en-US']] as const].map(
            ([lang, href]) => `\n    <xhtml:link rel="alternate" hreflang="${lang}" href="${origin}${href}" />`,
          )
        : [];
      return `  <url>\n    <loc>${origin}${page.prerender}</loc>${links.join('')}\n  </url>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

/** robots.txt de produção. Ambientes não-prod recebem um `Disallow: /` gerado pelo IaC (ver runbook). */
export function buildRobots(origin: string = DEFAULT_SITE_ORIGIN): string {
  return `User-agent: *\nAllow: /\nDisallow: /invite/\nDisallow: /app/\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`;
}

/** Output file: `/features/` → `features/index.html`; `/` → `index.html`; 404 → `404.html` or `pt-br/404.html`. */
export function outputFile(prerender: string | null, locale: SeoLocale = 'en-US'): string {
  if (prerender === null) return locale === 'pt-BR' ? 'pt-br/404.html' : '404.html';
  return `${prerender.replace(/^\/+/, '')}index.html`;
}

export function injectIntoTemplate(template: string, head: string, html: string, lang: SeoLocale = 'en-US'): string {
  if (!template.includes('<!--app-head-->') || !template.includes('<!--app-html-->')) throw new Error('template sem marcadores');
  return template
    .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
    .replace('<!--app-head-->', () => head)
    .replace('<!--app-html-->', () => html);
}
