import { describe, expect, it } from 'vitest';
import { PAGES, renderPage } from '../src/entry-server.tsx';

describe('renderização estática das páginas', () => {
  it('cada página tem conteúdo no HTML (h1) sem executar JS', () => {
    const expected: Record<string, string> = {
      '/': 'A rotina da família, num só lugar.',
      '/recursos/': 'Recursos',
      '/privacidade/': 'Política de privacidade',
      '/termos/': 'Termos de uso',
      '/invite/': 'Convite para o My Family Pal',
    };
    for (const page of PAGES) {
      const html = renderPage(page);
      if (page.prerender === null) expect(html).toContain('Página não encontrada');
      else expect(html).toContain(expected[page.prerender]);
    }
  });

  it('o shell do convite é o estado de carregamento, sem token nem chamada à API', () => {
    const invite = PAGES.find((page) => page.prerender === '/invite/');
    const html = renderPage(invite!);
    expect(html).toContain('Verificando o convite');
    expect(html).not.toMatch(/Instalar no/);
  });

  it('títulos e prerender únicos por página', () => {
    expect(new Set(PAGES.map((p) => p.title)).size).toBe(PAGES.length);
    expect(new Set(PAGES.map((p) => p.prerender)).size).toBe(PAGES.length);
  });
});
