// SEO estático da landing: <head> por página, sitemap.xml e robots.txt. Funções puras (testadas em tests/seo.test.ts).

export interface SeoPage {
  readonly prerender: string | null;
  readonly title: string;
  readonly description: string;
  readonly noindex?: boolean;
}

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
    lines.push(
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="My Family Pal" />`,
      `<meta property="og:locale" content="pt_BR" />`,
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="${description}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta name="twitter:card" content="summary" />`,
    );
    if (page.prerender === '/') {
      const structured = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'My Family Pal',
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'Android, iOS, Web',
        url: `${origin}/`,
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
    .map((page) => `  <url><loc>${origin}${page.prerender}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

/** robots.txt de produção. Ambientes não-prod recebem um `Disallow: /` gerado pelo IaC (ver runbook). */
export function buildRobots(origin: string = DEFAULT_SITE_ORIGIN): string {
  return `User-agent: *\nAllow: /\nDisallow: /invite/\nDisallow: /app/\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`;
}

/** Caminho do arquivo de saída: `/recursos/` → `recursos/index.html`; `/` → `index.html`; `null` → `404.html`. */
export function outputFile(prerender: string | null): string {
  if (prerender === null) return '404.html';
  return `${prerender.replace(/^\/+/, '')}index.html`;
}

export function injectIntoTemplate(template: string, head: string, html: string): string {
  if (!template.includes('<!--app-head-->') || !template.includes('<!--app-html-->')) throw new Error('template sem marcadores');
  return template.replace('<!--app-head-->', () => head).replace('<!--app-html-->', () => html);
}
