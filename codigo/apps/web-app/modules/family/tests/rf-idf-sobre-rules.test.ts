// About the app (RF-IDF-SOBRE-002 to -006): unit layer. Rules and texts with no screen drawn and no HTTP stack;
// the screen itself is covered by rf-idf-sobre.test.tsx (mocked layer) and the state captures (screenshot layer).
import { legalHref } from '@mfp/web-navigation';
import { afterEach, describe, expect, it } from 'vitest';
import { webAppBuild } from '../src/adapters/inbound/ui/AboutPage.tsx';
import { EN_US, PT_BR } from '../src/adapters/inbound/ui/texts.generated.ts';
import { DATA_SOURCES, FAQ_TOPICS, visibleFaqTopics } from '../src/domain/about.ts';

const build = globalThis as { __mfpWebAppBuild?: { version: string; build: string } };
afterEach(() => {
  delete build.__mfpWebAppBuild;
});

/** Every leaf of a text group, with its path, so the two languages can be compared key by key. */
const leaves = (node: unknown, path = ''): Array<[string, unknown]> =>
  node && typeof node === 'object' && !Array.isArray(node)
    ? Object.entries(node).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k))
    : [[path, node]];

describe('RF-IDF-SOBRE-002 Tela Sobre o app (unit)', () => {
  it('[RF-IDF-SOBRE-002] C02 Versão no web-app: the version and build are the ones the published shell declares', () => {
    build.__mfpWebAppBuild = { version: '1.4.0', build: 'a1b2c3d' };
    expect(webAppBuild()).toEqual({ version: '1.4.0', build: 'a1b2c3d' });
  });

  it('[RF-IDF-SOBRE-002] C03 Idioma: the about group has the same keys in en-US and pt-BR, none empty', () => {
    const en = leaves(EN_US.about);
    const pt = leaves(PT_BR.about);
    expect(en.map(([k]) => k)).toEqual(pt.map(([k]) => k));
    for (const [key, value] of [...en, ...pt]) {
      const text = typeof value === 'function' ? (value as (...a: string[]) => string)('1', '2') : value;
      expect(text, key).toBeTruthy();
      if (Array.isArray(text)) expect(text.every((s) => typeof s === 'string' && s.length > 0), key).toBe(true);
    }
    expect(EN_US.about.title).not.toBe(PT_BR.about.title);
  });
});

describe('RF-IDF-SOBRE-003 Termos de Uso e Política de Privacidade a partir do app (unit)', () => {
  it('[RF-IDF-SOBRE-003] C03 Abrir a Política de Privacidade no idioma primário: en-US has no prefix, pt-BR has /pt-br', () => {
    expect(legalHref('privacy', 'en-US')).toBe('/privacy/');
    expect(legalHref('privacy', 'pt-BR')).toBe('/pt-br/privacy/');
    expect(new URL(legalHref('privacy', 'en-US'), 'https://dev.my-family-pal.com/app/family/about').href).toBe('https://dev.my-family-pal.com/privacy/');
  });

  it('[RF-IDF-SOBRE-003] C04 Mesmo ambiente: the links are paths, so they resolve on the origin the web-app runs on', () => {
    for (const page of ['terms', 'privacy'] as const) {
      for (const locale of ['en-US', 'pt-BR'] as const) {
        const href = legalHref(page, locale);
        expect(href.startsWith('/')).toBe(true);
        expect(href).not.toMatch(/^\/\//);
        for (const origin of ['https://dev.my-family-pal.com', 'https://my-family-pal.com']) {
          expect(new URL(href, `${origin}/app/family/about`).origin).toBe(origin);
        }
      }
    }
  });
});

describe('RF-IDF-SOBRE-005 Atribuições de dados e conteúdo (unit)', () => {
  it('[RF-IDF-SOBRE-005] C05 Nova fonte de dados: every source of the list has its name and text in both languages and https links', () => {
    const names: Record<string, keyof typeof EN_US.about> = { off: 'offName', usda: 'usdaName' };
    const bodies: Record<string, keyof typeof EN_US.about> = { off: 'offBody', usda: 'usdaBody' };
    expect(DATA_SOURCES.length).toBeGreaterThan(0);
    for (const source of DATA_SOURCES) {
      for (const texts of [EN_US, PT_BR]) {
        expect(texts.about[names[source.id]!], source.id).toBeTruthy();
        expect(texts.about[bodies[source.id]!], source.id).toBeTruthy();
      }
      expect(new URL(source.source).protocol).toBe('https:');
      expect(new URL(source.license).protocol).toBe('https:');
    }
    expect(new Set(DATA_SOURCES.map((s) => s.id)).size).toBe(DATA_SOURCES.length);
  });
});

describe('RF-IDF-SOBRE-006 Perguntas frequentes sobre as funcionalidades (unit)', () => {
  it('[RF-IDF-SOBRE-006] C03 Só o que existe na versão: a topic about a module shows only when one of its modules is available', () => {
    expect(visibleFaqTopics(new Set())).toEqual(['family', 'account']);
    expect(visibleFaqTopics(new Set(['workouts']))).toEqual(['family', 'health', 'account']);
    expect(visibleFaqTopics(new Set(['menu', 'assistant']))).toEqual(['family', 'food', 'assistant', 'account']);
    expect(visibleFaqTopics(new Set(FAQ_TOPICS.flatMap((topic) => [...topic.modules])))).toEqual(FAQ_TOPICS.map((topic) => topic.id));
  });
});
