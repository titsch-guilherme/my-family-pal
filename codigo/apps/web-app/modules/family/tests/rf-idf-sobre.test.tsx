// @vitest-environment jsdom
// About the app (RF-IDF-SOBRE-001 to -006; prototype identidade-e-familia/SobreApp) in the web-app.
import { onlineManager } from '@tanstack/react-query';
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createFakeLicenseSource } from '../src/adapters/outbound/fake-license-source.ts';
import { createFakeFamilyGateway, createFakeStateFor } from '../src/adapters/outbound/fake-family-gateway.ts';
import { NOW, renderFamily } from './harness.tsx';

const setOnline = (online: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: online });
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  });
  // TanStack Query stops listening when the last client unmounts, so a test that ends offline would leave it paused.
  onlineManager.setOnline(online);
};
const setWidth = (width: number) => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  act(() => {
    window.dispatchEvent(new Event('resize'));
  });
};
const link = (name: string | RegExp) => screen.findByRole('link', { name });
const build = globalThis as { __mfpWebAppBuild?: { version: string; build: string } };

beforeEach(() => {
  setOnline(true);
  setWidth(390);
  document.documentElement.lang = 'pt-BR';
  build.__mfpWebAppBuild = { version: '0.1.0', build: '42' };
});
afterEach(() => {
  cleanup();
  delete build.__mfpWebAppBuild;
});

describe('RF-IDF-SOBRE-001 Link "Sobre o app" na tela Família', () => {
  it('[RF-IDF-SOBRE-001] C01 Link visto por qualquer membro: admin, adult member and linked dependent see it after the list', async () => {
    for (const as of [undefined, 'u-marina']) {
      await renderFamily('/family', as ? { as } : {});
      const list = await screen.findByRole('list', { name: 'Membros da família' });
      const entry = await link(/Sobre o app/);
      expect(entry.textContent).toContain('Perguntas frequentes, termos e licenças');
      expect(list.compareDocumentPosition(entry) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      cleanup();
    }
    await renderFamily('/family', { state: createFakeStateFor('dependente', () => NOW) });
    expect((await link(/Sobre o app/)).getAttribute('href')).toBe('/family/about');
  });

  it('[RF-IDF-SOBRE-001] C02 Abrir a tela Sobre o app: the item opens it and back returns to Family', async () => {
    await renderFamily('/family');
    fireEvent.click(await link(/Sobre o app/));
    expect(await screen.findByRole('heading', { name: 'Sobre o app', level: 1 })).toBeTruthy();
    fireEvent.click(await link('Voltar'));
    expect(await screen.findByRole('list', { name: 'Membros da família' })).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-001] C03 Telas grandes: the item closes the list column and About fills the detail with the list visible', async () => {
    setWidth(1280);
    await renderFamily('/family');
    fireEvent.click(await link(/Sobre o app/));
    expect(await screen.findByRole('heading', { name: 'Sobre o app', level: 1 })).toBeTruthy();
    const list = screen.getByRole('list', { name: 'Membros da família' });
    expect(list.closest('.mfp-list-detail__list')?.querySelector('.mfp-about-entry')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Sobre o app', level: 1 }).closest('.mfp-list-detail__detail')).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-001] C04 Carregando ou sem conexão: the item stays visible and works', async () => {
    await renderFamily('/family', { gateway: { listMembers: () => new Promise(() => undefined) } });
    expect(await link(/Sobre o app/)).toBeTruthy();
    cleanup();
    await renderFamily('/family');
    await screen.findByRole('list', { name: 'Membros da família' });
    setOnline(false);
    fireEvent.click(await link(/Sobre o app/));
    expect(await screen.findByRole('heading', { name: 'Sobre o app', level: 1 })).toBeTruthy();
  });
});

describe('RF-IDF-SOBRE-002 Tela Sobre o app', () => {
  it('[RF-IDF-SOBRE-002] C01 Conteúdo da tela: title, name, version and the four items in order', async () => {
    await renderFamily('/family/about');
    expect(await screen.findByRole('heading', { name: 'Sobre o app', level: 1 })).toBeTruthy();
    expect(screen.getByText('My Family Pal')).toBeTruthy();
    expect(screen.getByText('Versão 0.1.0 (42)')).toBeTruthy();
    const items = within(screen.getByRole('list', { name: 'Sobre o app' })).getAllByRole('listitem').map((li) => li.querySelector('.mfp-list-item__title')?.textContent);
    expect(items).toEqual(['Perguntas frequentes', 'Termos de Uso', 'Política de Privacidade', 'Licenças e atribuições']);
  });

  it('[RF-IDF-SOBRE-002] C02 Versão no web-app: the version is the published shell build', async () => {
    build.__mfpWebAppBuild = { version: '1.4.2', build: '317' };
    await renderFamily('/family/about');
    expect(await screen.findByText('Versão 1.4.2 (317)')).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-002] C03 Idioma: every text follows the app language (en-US)', async () => {
    document.documentElement.lang = 'en-US';
    await renderFamily('/family/about');
    expect(await screen.findByRole('heading', { name: 'About the app', level: 1 })).toBeTruthy();
    expect(screen.getByText('Version 0.1.0 (42)')).toBeTruthy();
    expect(screen.getByText('Frequently asked questions')).toBeTruthy();
    expect(screen.getByText('Licenses and attributions')).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-002] C04 Sem conexão: the screen, the FAQ and the licenses open offline', async () => {
    setOnline(false);
    await renderFamily('/family/about');
    fireEvent.click(await link(/Perguntas frequentes/));
    expect(await screen.findByText('Como convido alguém para a família?')).toBeTruthy();
    fireEvent.click(await link('Voltar'));
    fireEvent.click(await link(/Licenças e atribuições/));
    expect(await link(/Lucide/)).toBeTruthy();
  });
});

describe('RF-IDF-SOBRE-003 Termos de Uso e Política de Privacidade a partir do app', () => {
  it('[RF-IDF-SOBRE-003] C01 Versão aceita visível: version and date accepted, in the format of the language', async () => {
    await renderFamily('/family/about');
    await waitFor(async () => expect((await link(/Termos de Uso/)).textContent).toContain('Versão 0.1 · aceita em 08/12/2026'));
    expect((await link(/Política de Privacidade/)).textContent).toContain('Versão 0.1 · aceita em 08/12/2026');
    cleanup();
    document.documentElement.lang = 'en-US';
    await renderFamily('/family/about');
    await waitFor(async () => expect((await link(/Terms of Use/)).textContent).toContain('Version 0.1 · accepted on 12/08/2026'));
  });

  it('[RF-IDF-SOBRE-003] C02 Abrir os Termos de Uso: the landing page in pt-BR, in a new tab', async () => {
    await renderFamily('/family/about');
    const terms = await link(/Termos de Uso/);
    expect(terms.getAttribute('href')).toBe('/pt-br/terms/');
    expect(terms.getAttribute('target')).toBe('_blank');
    expect(screen.getByText('Abre no navegador').id).toBe(terms.getAttribute('aria-describedby'));
  });

  it('[RF-IDF-SOBRE-003] C03 Abrir a Política de Privacidade no idioma primário: /privacy/ without prefix', async () => {
    document.documentElement.lang = 'en-US';
    await renderFamily('/family/about');
    expect((await link(/Privacy Policy/)).getAttribute('href')).toBe('/privacy/');
  });

  it('[RF-IDF-SOBRE-003] C04 Mesmo ambiente: the links are paths of the origin the web-app runs on, never another host', async () => {
    await renderFamily('/family/about');
    for (const name of [/Termos de Uso/, /Política de Privacidade/]) {
      const href = (await link(name)).getAttribute('href')!;
      expect(href.startsWith('/')).toBe(true);
      expect(new URL(href, 'https://dev.my-family-pal.com/app/family/about').host).toBe('dev.my-family-pal.com');
    }
  });

  it('[RF-IDF-SOBRE-003] C05 Sem conexão: nothing opens and the offline notice shows', async () => {
    await renderFamily('/family/about');
    setOnline(false);
    const terms = await link(/Termos de Uso/);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    terms.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(await screen.findByText('Sem conexão. Esta página abre quando a internet voltar.')).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-003] C06 Nova versão ainda não aceita: the screen shows only the version the person accepted', async () => {
    const state = createFakeStateFor('admin', () => NOW);
    const base = createFakeFamilyGateway(state);
    await renderFamily('/family/about', {
      state,
      gateway: { getMyContext: async (call) => ({ ...(await base.getMyContext(call)), termsAcceptedVersion: 'terms-0.0+privacy-0.0', termsAcceptedAt: '2026-12-01T12:00:00Z' }) },
    });
    await waitFor(async () => expect((await link(/Termos de Uso/)).textContent).toContain('Versão 0.0 · aceita em 01/12/2026'));
  });
});

describe('RF-IDF-SOBRE-004 Licenças de código aberto', () => {
  it('[RF-IDF-SOBRE-004] C01 Lista de bibliotecas: section, explanation, name, version and license, alphabetical', async () => {
    await renderFamily('/family/about/licenses');
    expect(await screen.findByRole('heading', { name: 'Bibliotecas de código aberto' })).toBeTruthy();
    expect(screen.getByText('Componentes de terceiros incluídos nesta versão do app, com a licença de cada um.')).toBeTruthy();
    const list = await screen.findByRole('list', { name: 'Bibliotecas de código aberto' });
    const names = within(list).getAllByRole('listitem').map((li) => li.querySelector('.mfp-list-item__title')?.textContent);
    expect(names).toEqual(['@tanstack/react-query', 'DM Sans', 'Fraunces', 'Lucide', 'react']);
    expect(within(list).getByText('0.468.0 · ISC')).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-004] C02 Fontes e ícones empacotados: DM Sans and Fraunces (OFL-1.1) and Lucide (ISC)', async () => {
    await renderFamily('/family/about/licenses');
    const list = await screen.findByRole('list', { name: 'Bibliotecas de código aberto' });
    expect(within(list).getByText('4.004 · OFL-1.1')).toBeTruthy();
    expect(within(list).getByText('1.000 · OFL-1.1')).toBeTruthy();
    expect(within(list).getByText('Lucide')).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-004] C03 Texto completo da licença: the text with the copyright notice, and back to the list', async () => {
    await renderFamily('/family/about/licenses');
    fireEvent.click(await link(/Lucide/));
    expect(await screen.findByRole('heading', { name: 'Licença', level: 1 })).toBeTruthy();
    expect(screen.getByText(/Copyright \(c\) for portions of Lucide are held by Cole Bemis/)).toBeTruthy();
    fireEvent.click(await link('Voltar'));
    expect(await screen.findByRole('list', { name: 'Bibliotecas de código aberto' })).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-004] C04 Lista fiel ao que foi instalado: the screen shows exactly the merged build lists', async () => {
    const source = createFakeLicenseSource([{ name: 'scheduler', version: '0.27.0', spdx: 'MIT', text: 'MIT License' }]);
    await renderFamily('/family/about/licenses', { licenses: source });
    const list = await screen.findByRole('list', { name: 'Bibliotecas de código aberto' });
    expect(within(list).getAllByRole('listitem').map((li) => li.textContent)).toEqual([expect.stringContaining('scheduler')]);
  });

  it('[RF-IDF-SOBRE-004] C05 Sem conexão: the list and the full texts open offline', async () => {
    setOnline(false);
    await renderFamily('/family/about/licenses');
    fireEvent.click(await link(/Fraunces/));
    expect(await screen.findByText(/The Fraunces Project Authors/)).toBeTruthy();
  });
});

describe('RF-IDF-SOBRE-005 Atribuições de dados e conteúdo', () => {
  it('[RF-IDF-SOBRE-005] C01 Seção de dados acima das bibliotecas', async () => {
    await renderFamily('/family/about/licenses');
    const data = await screen.findByRole('heading', { name: 'Dados e conteúdo' });
    const libs = screen.getByRole('heading', { name: 'Bibliotecas de código aberto' });
    expect(data.compareDocumentPosition(libs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-005] C02 Open Food Facts: ODbL and Database Contents License, with source and license links', async () => {
    await renderFamily('/family/about/licenses');
    const card = (await screen.findByText('Open Food Facts')).closest('.mfp-card') as HTMLElement;
    expect(card.textContent).toContain('Open Database License (ODbL)');
    expect(card.textContent).toContain('Database Contents License');
    expect(within(card).getByRole('link', { name: 'Ver a fonte' }).getAttribute('href')).toBe('https://world.openfoodfacts.org/');
    expect(within(card).getByRole('link', { name: 'Ver a licença' }).getAttribute('href')).toBe('https://opendatacommons.org/licenses/odbl/1-0/');
  });

  it('[RF-IDF-SOBRE-005] C03 USDA FoodData Central: public domain (CC0 1.0), with source and license links', async () => {
    await renderFamily('/family/about/licenses');
    const card = (await screen.findByText('USDA FoodData Central')).closest('.mfp-card') as HTMLElement;
    expect(card.textContent).toContain('CC0 1.0');
    expect(within(card).getByRole('link', { name: 'Ver a fonte' }).getAttribute('href')).toBe('https://fdc.nal.usda.gov/');
    expect(within(card).getByRole('link', { name: 'Ver a licença' }).getAttribute('href')).toBe('https://creativecommons.org/publicdomain/zero/1.0/');
  });

  it('[RF-IDF-SOBRE-005] C04 Links externos: new tab; offline, the notice and nothing opens', async () => {
    await renderFamily('/family/about/licenses');
    const source = (await screen.findAllByRole('link', { name: 'Ver a fonte' }))[0]!;
    expect(source.getAttribute('target')).toBe('_blank');
    setOnline(false);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    source.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(await screen.findByText('Sem conexão. Esta página abre quando a internet voltar.')).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-005] C06 Baixar a cópia aberta: only Open Food Facts, one public address; offline, the notice and nothing opens', async () => {
    await renderFamily('/family/about/licenses');
    const card = (await screen.findByText('Open Food Facts')).closest('.mfp-card') as HTMLElement;
    expect(card.textContent).toContain('A cópia que usamos, com as nossas adaptações, está aberta para baixar, sob a mesma licença. É um arquivo grande.');
    const links = screen.getAllByRole('link', { name: 'Baixar os dados' });
    expect(links).toEqual([within(card).getByRole('link', { name: 'Baixar os dados' })]);
    expect(links[0]!.getAttribute('href')).toBe('https://my-family-pal.com/api/nutrition/v1/open-data/open-food-facts');
    expect(links[0]!.getAttribute('target')).toBe('_blank');
    setOnline(false);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    links[0]!.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(await screen.findByText('Sem conexão. Esta página abre quando a internet voltar.')).toBeTruthy();
  });
});

describe('RF-IDF-SOBRE-006 Perguntas frequentes sobre as funcionalidades', () => {
  it('[RF-IDF-SOBRE-006] C01 Perguntas agrupadas por assunto, todas fechadas', async () => {
    await renderFamily('/family/about/faq');
    const topics = (await screen.findAllByRole('heading', { level: 2 })).map((h) => h.textContent);
    expect(topics).toEqual(['Família e convites', 'Alimentação', 'Saúde e treinos', 'Assistente', 'Conta e privacidade']);
    expect([...document.querySelectorAll('details')].every((d) => !d.open)).toBe(true);
  });

  it('[RF-IDF-SOBRE-006] C02 Abrir uma resposta: below the question, toggles, several open, announced as expanded', async () => {
    await renderFamily('/family/about/faq');
    const first = (await screen.findByText('De onde vêm os dados nutricionais?')).closest('details')!;
    const second = screen.getByText('Como convido alguém para a família?').closest('details')!;
    fireEvent.click(first.querySelector('summary')!);
    fireEvent.click(second.querySelector('summary')!);
    expect(first.open && second.open).toBe(true);
    expect(first.querySelector('.mfp-accordion__panel')?.textContent).toContain('USDA FoodData Central');
    fireEvent.click(first.querySelector('summary')!);
    expect(first.open).toBe(false);
    expect(second.open).toBe(true);
  });

  it('[RF-IDF-SOBRE-006] C03 Só o que existe na versão: a module turned off hides its questions', async () => {
    await renderFamily('/family/about/faq', { modules: ['account', 'workouts', 'goals'] });
    const topics = (await screen.findAllByRole('heading', { level: 2 })).map((h) => h.textContent);
    expect(topics).toEqual(['Família e convites', 'Saúde e treinos', 'Conta e privacidade']);
    expect(screen.queryByRole('link', { name: 'Pergunte ao assistente' })).toBeNull();
  });

  it('[RF-IDF-SOBRE-006] C04 Idioma e sem conexão: questions in the app language, open offline', async () => {
    document.documentElement.lang = 'en-US';
    setOnline(false);
    await renderFamily('/family/about/faq');
    expect(await screen.findByText('How do I invite someone to my family?')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Family and invites' })).toBeTruthy();
  });

  it('[RF-IDF-SOBRE-006] C05 Não encontrou a resposta: ask the assistant and the support e-mail', async () => {
    await renderFamily('/family/about/faq');
    expect(await screen.findByText('Não encontrou o que procurava?')).toBeTruthy();
    expect((await link('Escreva para support@my-family-pal.com')).getAttribute('href')).toBe('mailto:support@my-family-pal.com');
    fireEvent.click(await link('Pergunte ao assistente'));
    // The page has an "Assistente" group too: leaving it is what proves that the button opened the Assistant.
    await waitFor(() => expect(screen.queryByText('Não encontrou o que procurava?')).toBeNull());
    expect(screen.getByText('Assistente')).toBeTruthy();
  });
});
