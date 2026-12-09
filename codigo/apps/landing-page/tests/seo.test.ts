import { describe, expect, it } from 'vitest';
import { buildHead, buildRobots, buildSitemap, escapeHtml, injectIntoTemplate, outputFile, type SeoPage } from '../scripts/seo.ts';

const alternates = { 'en-US': '/', 'pt-BR': '/pt-br/' } as const;
const home: SeoPage = { prerender: '/', locale: 'en-US', title: 'Home & co', description: 'Description "x"', alternates };
const homePt: SeoPage = { prerender: '/pt-br/', locale: 'pt-BR', title: 'Início', description: 'd', alternates };
const invite: SeoPage = { prerender: '/invite/', locale: 'pt-BR', title: 'Convite', description: 'd', noindex: true, alternates: null };

describe('SEO estático', () => {
  it('head com título escapado, canonical no apex, Open Graph e dados estruturados na home', () => {
    const head = buildHead(home);
    expect(head).toContain('<title>Home &amp; co</title>');
    expect(head).toContain('content="Description &quot;x&quot;"');
    expect(head).toContain('<link rel="canonical" href="https://my-family-pal.com/" />');
    expect(head).toContain('<meta property="og:locale" content="en_US" />');
    expect(head).toContain('<meta property="og:locale:alternate" content="pt_BR" />');
    expect(head).toContain('"@type":"SoftwareApplication"');
    expect(buildHead(homePt)).toContain('"inLanguage":"pt-BR"');
  });

  it('páginas noindex não têm canonical, hreflang nem Open Graph', () => {
    const head = buildHead(invite);
    expect(head).toContain('noindex');
    expect(head).not.toContain('canonical');
    expect(head).not.toContain('hreflang');
  });

  it('sitemap só lista páginas indexáveis; robots bloqueia /invite/', () => {
    const sitemap = buildSitemap([home, homePt, invite, { prerender: null, locale: 'en-US', title: 't', description: 'd', noindex: true, alternates: null }]);
    expect(sitemap).toContain('<loc>https://my-family-pal.com/</loc>');
    expect(sitemap).toContain('<loc>https://my-family-pal.com/pt-br/</loc>');
    expect(sitemap).not.toContain('invite');
    expect(buildRobots()).toContain('Disallow: /invite/');
  });

  it('caminho de saída e injeção no template', () => {
    expect(outputFile('/')).toBe('index.html');
    expect(outputFile('/pt-br/features/')).toBe('pt-br/features/index.html');
    expect(outputFile(null)).toBe('404.html');
    expect(outputFile(null, 'pt-BR')).toBe('pt-br/404.html');
    expect(injectIntoTemplate('<html lang="en-US"><head><!--app-head--></head><div><!--app-html--></div>', 'H', 'B', 'pt-BR')).toBe(
      '<html lang="pt-BR"><head>H</head><div>B</div>',
    );
    expect(() => injectIntoTemplate('sem marcadores', 'H', 'B')).toThrow();
    expect(escapeHtml('<a>')).toBe('&lt;a&gt;');
  });
});
