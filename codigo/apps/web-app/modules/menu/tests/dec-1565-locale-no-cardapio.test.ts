// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { createHttpMenuGateway } from '../src/adapters/outbound/http-menu-gateway.ts';

// DEC-1565: generating the menu sends the app's language, so a marked base food enters it with its name in it.
describe('locale ao gerar o cardápio (DEC-1565)', () => {
  afterEach(() => document.documentElement.removeAttribute('lang'));

  it.each(['pt-BR', 'en-US'])('GenerateWeeklyMenu leva o idioma da interface: %s', async (lang) => {
    document.documentElement.lang = lang;
    const sent: HttpRequest[] = [];
    const http: HttpClient = { request: async <T>(r: HttpRequest) => { sent.push(r); return { data: { result: { menuId: 'm1', warnings: [] } } } as T; } };
    await createHttpMenuGateway(http).generateMenu('F1', '2026-12-21', { replaceExisting: false, includeLateSnack: false });
    expect(sent.find((r) => r.path.endsWith('/commands/GenerateWeeklyMenu'))?.body).toMatchObject({ locale: lang });
  });
});
