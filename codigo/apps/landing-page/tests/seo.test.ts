import { describe, expect, it } from 'vitest';
import { buildHead, buildRobots, buildSitemap, escapeHtml, injectIntoTemplate, outputFile } from '../scripts/seo.ts';

const home = { prerender: '/', title: 'Início & cia', description: 'Descrição "x"' };
const invite = { prerender: '/invite/', title: 'Convite', description: 'd', noindex: true };

describe('SEO estático', () => {
  it('head com título escapado, canonical no apex, Open Graph e dados estruturados na home', () => {
    const head = buildHead(home);
    expect(head).toContain('<title>Início &amp; cia</title>');
    expect(head).toContain('content="Descrição &quot;x&quot;"');
    expect(head).toContain('<link rel="canonical" href="https://my-family-pal.com/" />');
    expect(head).toContain('og:title');
    expect(head).toContain('"@type":"SoftwareApplication"');
  });

  it('páginas noindex não têm canonical nem Open Graph', () => {
    const head = buildHead(invite);
    expect(head).toContain('noindex');
    expect(head).not.toContain('canonical');
  });

  it('sitemap só lista páginas indexáveis; robots bloqueia /invite/', () => {
    const sitemap = buildSitemap([home, invite, { prerender: null, title: 't', description: 'd', noindex: true }]);
    expect(sitemap).toContain('<loc>https://my-family-pal.com/</loc>');
    expect(sitemap).not.toContain('invite');
    expect(buildRobots()).toContain('Disallow: /invite/');
  });

  it('caminho de saída e injeção no template', () => {
    expect(outputFile('/')).toBe('index.html');
    expect(outputFile('/recursos/')).toBe('recursos/index.html');
    expect(outputFile(null)).toBe('404.html');
    expect(injectIntoTemplate('<head><!--app-head--></head><div><!--app-html--></div>', 'H', 'B')).toBe('<head>H</head><div>B</div>');
    expect(() => injectIntoTemplate('sem marcadores', 'H', 'B')).toThrow();
    expect(escapeHtml('<a>')).toBe('&lt;a&gt;');
  });
});
