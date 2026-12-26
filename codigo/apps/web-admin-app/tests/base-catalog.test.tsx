// @vitest-environment jsdom
// Catálogo: the management API is the only simulated part.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OperatorRole } from '../src/modules/operator-access/index.ts';
import { expectAccessible, open, operator, problem } from './support.tsx';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

type Dto = Record<string, unknown>;
const YOGURT = {
  baseFoodId: 'ali_1',
  name: 'Iogurte natural integral',
  brand: 'Marca Boa',
  barcode: '0012345678905',
  category: 'dairy',
  origin: 'open-food-facts',
  status: 'active',
  verified: true,
  version: 4,
  updatedAt: '2026-12-10T15:00:00',
  state: 'solid',
  basis: { kind: 'per100' },
  values: { kcal: 61, proteinG: 3.5, carbsG: 4.7, fatG: 3.3 },
  measures: [{ kind: 'custom', name: 'pote', baseAmount: 170 }],
};
const summary = ({ values, ...item }: typeof YOGURT, over: Dto = {}): Dto => ({ ...item, energyKcalPer100: values.kcal, ...over });
const HISTORY: readonly Dto[] = [
  { version: 4, at: '2026-12-10T15:00:00', by: 'Caio', channel: 'api', batchId: 'L-0042', reason: 'Conferência', changes: [{ field: 'verified', before: false, after: true }] },
  { version: 3, at: '2026-12-10T14:20:00', by: 'Caio', channel: 'web', batchId: null, reason: 'Medida que faltava', changes: [{ field: 'measures', before: [], after: [{ kind: 'custom', name: 'pote', baseAmount: 170 }] }] },
  { version: 2, at: '2026-12-09T09:00:00', by: 'Rafa', channel: 'web', batchId: null, reason: 'Troca', changes: [{ field: 'category', before: 'other', after: 'fruits' }, { field: 'nutrients.fiber', before: null, after: 1.5 }] },
  { version: 1, at: '2026-12-01T09:00:00', by: 'system', channel: 'system', batchId: null, reason: null, changes: [] },
];
const SUGGESTIONS: readonly Dto[] = [
  { suggestionId: 's1', barcode: '0078000000017', name: 'Granola', energyKcalPer100: 410, proteinGPer100: 9, carbsGPer100: 64, fatGPer100: 13, state: 'solid', familiesCount: 3, firstSeenAt: '2026-12-11T10:00:00', possibleDuplicateOf: null },
  { suggestionId: 's2', barcode: '7896066301365', name: 'Pão integral', state: 'solid', familiesCount: 1, firstSeenAt: '2026-12-12T10:00:00', possibleDuplicateOf: 'ali_9' },
];

interface Call {
  readonly name: string;
  readonly body: Dto;
  readonly key: string | null;
}
const headerParams = (init: RequestInit | undefined): Dto => {
  const value = new Headers(init?.headers).get('x-mfp-admin-params');
  return value ? (JSON.parse(Buffer.from(value, 'base64url').toString('utf8')) as Dto) : {};
};

/** `refuse` answers a step of a command instead of doing it. */
function api(over: { readonly roles?: readonly OperatorRole[]; readonly total?: number; readonly items?: readonly Dto[]; readonly search?: () => Response | undefined; readonly refuse?: (call: Call) => Response | undefined } = {}) {
  const state = { item: YOGURT, history: HISTORY, suggestions: SUGGESTIONS };
  const calls: Call[] = [];
  const searches: Dto[] = [];
  const answer = (url: string, init?: RequestInit): Response => {
    const { pathname, searchParams } = new URL(url, 'http://localhost');
    const name = pathname.split('/').pop()!;
    if (name === 'AdminGetMyOperator') return operator(over.roles ?? ['catalog-curator'], { name: 'Caio' });
    if (name === 'AdminSearchBaseFoods') {
      const asked = { ...Object.fromEntries(searchParams), ...headerParams(init) };
      if (asked['limit'] === '1') return Response.json({ items: [], total: 8412, nextCursor: null });
      searches.push(asked);
      const { cursor } = asked;
      return (
        over.search?.() ??
        Response.json({ items: over.items ?? [cursor ? summary(state.item, { baseFoodId: 'ali_2', name: 'Iogurte da página 2' }) : summary(state.item)], total: over.total ?? 1, nextCursor: (over.total ?? 1) > 50 && !cursor ? 'c2' : null })
      );
    }
    if (name === 'AdminGetBaseFood') return Response.json({ item: { ...state.item, baseFoodId: searchParams.get('baseFoodId') }, history: state.history });
    if (name === 'AdminListFoodSuggestions') return Response.json({ items: state.suggestions, nextCursor: null });
    const call = { name, body: JSON.parse(String(init?.body)) as Dto, key: new Headers(init?.headers).get('idempotency-key') };
    calls.push(call);
    const refusal = over.refuse?.(call);
    if (refusal) return refusal;
    if (name === 'AdminExportBaseFoods') return Response.json({ result: { items: 7, download: { url: 'https://files.example/export.csv', fileName: 'catalogo.csv', expiresAt: '2026-12-13T10:00:00Z' } } });
    if (call.body['dryRun']) return Response.json({ result: { confirmationId: `conf-${calls.length}`, expiresAt: new Date(Date.now() + 300_000).toISOString(), recentPasskeyRequired: false } });
    if (name === 'AdminUpdateBaseFood') {
      const { changes, labelChecked } = call.body as { changes: Partial<typeof YOGURT>; labelChecked: boolean };
      state.item = { ...state.item, ...changes, verified: labelChecked || (state.item.verified && !changes.values), version: state.item.version + 1 };
      return Response.json({ result: { version: state.item.version, verified: state.item.verified } });
    }
    const [{ suggestionId }] = call.body['decisions'] as [{ suggestionId: string }];
    state.suggestions = state.suggestions.filter((s) => s['suggestionId'] !== suggestionId);
    return Response.json({ result: { approved: 1, rejected: 0, merged: 0, batchId: null } });
  };
  return { answer, calls, searches, state };
}

const card = async () => (await screen.findByRole('heading', { name: YOGURT.name })).closest('section')!;
const text = (what: string | RegExp) => screen.findByText(what);
const button = (name: string) => screen.getByRole('button', { name });
const field = (name: string) => screen.getByRole<HTMLInputElement>('textbox', { name });
const retype = async (name: string, value: string) => {
  await userEvent.clear(field(name));
  if (value) await userEvent.type(field(name), value);
};
const correct = async () => {
  await card();
  await userEvent.click(button('Corrigir'));
};

describe('consulting the base catalog', () => {
  it('[RF-BKO-CATBASE-001] C01 Busca por código de barras: finds the item and shows it, with the term out of the URL', async () => {
    const { answer, searches } = api();
    const { requests } = await open('/catalog', answer);
    await userEvent.type(await screen.findByRole('searchbox', { name: 'Nome, marca, código de barras ou id' }), '0012345678905{Enter}');
    expect(await text('1 itens para "0012345678905"')).toBeTruthy();
    expect(searches.at(-1)).toMatchObject({ term: '0012345678905', status: 'active', limit: '50' });
    expect(requests.some((url) => url.includes('0012345678905'))).toBe(false);

    const facts = (await card()).textContent;
    for (const fact of ['Marca Boa', '0012345678905', '61 kcal / 100 g', '3,5 g', '4,7 g', '3,3 g', '1 pote (170 g)', '10/12/2026, 15:00', 'Verificado', 'ali_1 · Open Food Facts · versão 4']) expect(facts).toContain(fact);
    expect(screen.getByRole('row', { name: /Iogurte/ }).textContent).toContain('Open Food Facts61Verificado');
    expect(await text('Catálogo base de alimentos · 8.412 itens')).toBeTruthy();
    await expectAccessible();
  });

  it('[RF-BKO-CATBASE-001] C02 Filtros: the three filters go together, 50 per page', async () => {
    const { answer, searches } = api({ total: 124 });
    await open('/catalog', answer);
    await card();
    await userEvent.click(button('Origem: Open Food Facts'));
    await userEvent.click(button('Sem selo'));
    await waitFor(() => expect(searches.at(-1)).toEqual({ status: 'active', verified: 'false', origin: 'open-food-facts', limit: '50' }));
    // One value per field.
    await userEvent.click(button('Verificados'));
    expect(button('Sem selo').getAttribute('aria-pressed')).toBe('false');

    expect(await text('Página 1 de 3 · 50 por página')).toBeTruthy();
    await waitFor(() => expect((button('Próxima página') as HTMLButtonElement).disabled).toBe(false));
    await userEvent.click(button('Próxima página'));
    expect(await screen.findByRole('button', { name: 'Iogurte da página 2' })).toBeTruthy();
    expect(searches.at(-1)).toMatchObject({ cursor: 'c2', verified: 'true' });
    expect(screen.getByText('Página 2 de 3 · 50 por página')).toBeTruthy();
    // Another filter starts again.
    await userEvent.click(button('Ativos'));
    expect(await text('Página 1 de 3 · 50 por página')).toBeTruthy();
    expect(searches.at(-1)).not.toHaveProperty('cursor');
  });

  it('[RF-BKO-CATBASE-001] C03 Exportar o resultado: downloads the file of the current filters', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.href).toBe('https://files.example/export.csv');
    });
    const { answer, calls } = api({ roles: ['read-only'] });
    await open('/catalog', answer);
    await card();
    await userEvent.click(button('Exportar resultado'));
    expect(await text('Arquivo pronto: 7 itens.')).toBeTruthy();
    expect(click).toHaveBeenCalledOnce();
    expect(calls).toMatchObject([{ name: 'AdminExportBaseFoods', body: { status: 'active' } }]);
  });

  it('searches by itself after the typing stops, and never with a single letter', async () => {
    const { answer, searches } = api();
    await open('/catalog', answer);
    await card();
    await userEvent.type(screen.getByRole('searchbox'), 'i{Enter}');
    expect(searches).toHaveLength(1);
    await userEvent.type(screen.getByRole('searchbox'), 'og');
    expect(await text('1 itens para "iog"')).toBeTruthy();
    expect(searches.map((s) => s['term'])).toEqual([undefined, 'iog']);
  });

  it('keeps a filter chosen while the term was still waiting', async () => {
    const { answer, searches } = api();
    await open('/catalog', answer);
    await card();
    await userEvent.type(screen.getByRole('searchbox'), 'iog');
    await userEvent.click(button('Verificados'));
    expect(await text('1 itens para "iog"')).toBeTruthy();
    expect(searches.at(-1)).toEqual({ term: 'iog', status: 'active', verified: 'true', limit: '50' });
  });

  it('says that nothing was found, and lets the operator try a failed search again', async () => {
    let failing = true;
    const { answer } = api({ items: [], total: 0, search: () => (failing ? problem(400, 'bad_request') : undefined) });
    await open('/catalog', answer);
    expect(await text('Não foi possível carregar. Tente de novo.')).toBeTruthy();
    failing = false;
    await userEvent.click(button('Tentar de novo'));
    expect(await text('Nenhum item encontrado')).toBeTruthy();
  });

  it.each([['read-only'], ['support']] as const)('RN-BKO-CATBASE-001: %s only consults', async (role) => {
    const { answer } = api({ roles: [role] });
    const { requests } = await open('/catalog', answer);
    await card();
    expect(screen.queryByRole('button', { name: 'Corrigir' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Desativar' })).toBeNull();
    expect(screen.queryByRole('tab', { name: /Sugestões/ })).toBeNull();
    expect(requests.some((url) => url.includes('AdminListFoodSuggestions'))).toBe(false);
  });

  it('[RF-BKO-CATBASE-008] C01 Histórico do item: who, when, channel, batch, what changed and why', async () => {
    const { answer } = api();
    await open('/catalog', answer);
    const rows = within((await screen.findByRole('heading', { name: 'Histórico do item' })).closest('section')!).getAllByRole('row').slice(1);
    const cells = rows.map((row) => [...row.querySelectorAll('td')].map((cell) => cell.textContent));
    const year = new Date().getFullYear() === 2026 ? '' : '/2026';
    expect(cells).toEqual([
      ['4', 'Selo "Verificado"Conferência', `Caio10/12${year}, 15:00 · API · lote L-0042`],
      ['3', 'Porção "pote"Medida que faltava', `Caio10/12${year}, 14:20 · web`],
      ['2', 'Categoria Outros → FrutasFibras — → 1,5Troca', `Rafa09/12${year}, 09:00 · web`],
      ['1', 'Importado do Open Food Facts', `sistema01/12${year}, 09:00`],
    ]);
  });
});

describe('correcting an item', () => {
  it('[RF-BKO-CATBASE-005] C01 Corrigir: sends only what changed, in two steps, and shows the new version', async () => {
    const { answer, calls } = api();
    await open('/catalog', answer);
    await correct();
    expect(field('Gordura').value).toBe('3,3');
    await retype('Gordura', '3,0');
    expect(screen.getByText('Antes: 3,3 g')).toBeTruthy();
    await userEvent.type(field('Motivo'), 'Rótulo novo');
    await expectAccessible();
    await userEvent.click(button('Salvar versão 5'));
    expect(await text('Iogurte natural integral: versão 5 salva.')).toBeTruthy();
    await waitFor(async () => expect((await card()).textContent).toContain('Gordura3 g'));
    const body = { baseFoodId: 'ali_1', expectedVersion: 4, changes: { values: { kcal: 61, proteinG: 3.5, carbsG: 4.7, fatG: 3 } }, labelChecked: false, reason: { category: 'data-correction', text: 'Rótulo novo' } };
    expect(calls.map((c) => c.body)).toEqual([{ ...body, dryRun: true }, { ...body, confirmationId: 'conf-1' }]);
    expect(calls[1]!.key).toBe('conf-1');
  });

  it('[RF-BKO-CATBASE-005] C02 Alimento já copiado pela família: the form says that it does not change', async () => {
    const { answer } = api();
    await open('/catalog', answer);
    await correct();
    expect(screen.getByText('As receitas que usam este item são recalculadas. Os alimentos que as famílias já copiaram e o diário não mudam.')).toBeTruthy();
  });

  it('[RF-BKO-CATBASE-005] C03 Selo cai ao editar valores: unless the label was checked; undoing brings value and seal back', async () => {
    const { answer, calls } = api();
    await open('/catalog', answer);
    await correct();
    await retype('Energia', '70');
    await userEvent.type(field('Motivo'), 'Tabela');
    await userEvent.click(button('Salvar versão 5'));
    await waitFor(async () => expect(within(await card()).queryByText('Verificado')).toBeNull());
    await userEvent.click(await screen.findByRole('button', { name: 'Desfazer' }));
    expect(await text('Iogurte natural integral: versão 6 salva.')).toBeTruthy();
    expect(calls.at(-1)!.body).toMatchObject({ expectedVersion: 5, changes: { values: YOGURT.values }, labelChecked: true, reason: { text: 'Desfazer da versão 5' } });
    await waitFor(async () => expect(within(await card()).getByText('Verificado')).toBeTruthy());

    await correct();
    await retype('Energia', '65');
    await userEvent.click(screen.getByRole('checkbox', { name: /Conferido no rótulo/ }));
    await userEvent.type(field('Motivo'), 'Rótulo');
    await userEvent.click(button('Salvar versão 7'));
    await waitFor(async () => expect((await card()).textContent).toContain('versão 7'));
    expect(within(await card()).getByText('Verificado')).toBeTruthy();
  });

  it('asks for what is missing before calling the API, and saves nothing when nothing changed', async () => {
    const { answer, calls } = api();
    await open('/catalog', answer);
    await correct();
    await retype('Nome', '');
    await retype('Proteína', '-1');
    await userEvent.click(button('Salvar versão 5'));
    for (const error of ['Informe o nome.', 'Informe um número a partir de zero.', 'Informe o motivo.']) expect(screen.getByText(error)).toBeTruthy();
    await userEvent.click(button('Cancelar'));
    await correct();
    await userEvent.type(field('Motivo'), 'Nada');
    await userEvent.click(button('Salvar versão 5'));
    expect(await screen.findByRole('button', { name: 'Corrigir' })).toBeTruthy();
    expect(calls).toEqual([]);
  });

  it.each([
    ['version_conflict', 409, 'Outra pessoa mudou este item. Confira a versão atual e corrija de novo.'],
    ['macros-over-100', 422, 'Os valores não combinam: confira energia, proteína, carboidrato e gordura.'],
  ])('explains the refusal %s and keeps what was typed', async (code, status, message) => {
    const { answer } = api({ refuse: () => problem(status, code) });
    await open('/catalog', answer);
    await correct();
    await retype('Proteína', '9');
    await userEvent.type(field('Motivo'), 'Tabela');
    await userEvent.click(button('Salvar versão 5'));
    expect((await text(message)).closest('[role=alert]')).toBeTruthy();
    expect(field('Proteína').value).toBe('9');
  });

  it('does not say that nothing changed when the answer of the second step does not come', async () => {
    const { answer } = api({ refuse: ({ body }) => (body['dryRun'] ? undefined : problem(503, 'unavailable')) });
    await open('/catalog', answer);
    await correct();
    await retype('Proteína', '9');
    await userEvent.type(field('Motivo'), 'Tabela');
    await userEvent.click(button('Salvar versão 5'));
    expect(await screen.findByText('Não deu para confirmar se a mudança foi feita. Confira a lista antes de tentar de novo.', {}, { timeout: 8000 })).toBeTruthy();
  }, 12_000);

  it('RN-BKO-CATBASE-005: takes an item out of the searches with a reason, and back', async () => {
    const { answer, calls } = api();
    await open('/catalog', answer);
    await card();
    await userEvent.click(button('Desativar'));
    const dialog = within(screen.getByRole('alertdialog', { name: 'Desativar Iogurte natural integral?' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Desativar' }));
    expect(dialog.getByText('Informe o motivo.')).toBeTruthy();
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Repetido');
    await userEvent.click(dialog.getByRole('button', { name: 'Desativar' }));
    expect(await text('Iogurte natural integral foi desativado.')).toBeTruthy();
    expect(calls[1]!.body).toMatchObject({ changes: { status: 'inactive' }, reason: { text: 'Repetido' } });
    await userEvent.click(await screen.findByRole('button', { name: 'Reativar' }));
    expect(screen.getByRole('dialog', { name: 'Reativar Iogurte natural integral?' })).toBeTruthy();
  });

  it('says that the item was taken out, and lets the operator undo it, when it leaves the list', async () => {
    const other = summary(YOGURT, { baseFoodId: 'ali_2', name: 'Iogurte desnatado' });
    const { answer, calls, state } = api({ search: () => Response.json({ items: state.item.status === 'active' ? [summary(state.item), other] : [other], total: 2, nextCursor: null }) });
    await open('/catalog', answer);
    await card();
    await userEvent.click(button('Desativar'));
    const dialog = within(screen.getByRole('alertdialog', { name: 'Desativar Iogurte natural integral?' }));
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Repetido');
    await userEvent.click(dialog.getByRole('button', { name: 'Desativar' }));
    expect(await text('Iogurte natural integral foi desativado.')).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Iogurte natural integral' })).toBeNull());
    await userEvent.click(button('Desfazer'));
    expect(await text('Iogurte natural integral: versão 6 salva.')).toBeTruthy();
    expect(calls.at(-1)!.body).toMatchObject({ baseFoodId: 'ali_1', expectedVersion: 5, changes: { status: 'active' } });
  });
});

describe('suggestions of the families', () => {
  const queue = async (over: Parameters<typeof api>[0] = {}) => {
    const made = api(over);
    await open('/catalog', made.answer);
    await userEvent.click(await screen.findByRole('tab', { name: 'Sugestões das famílias 2' }));
    await text('Granola');
    return made;
  };

  it('[RF-BKO-CATBASE-006] C01 Aprovar: the item is created and the suggestion leaves the queue', async () => {
    const { calls } = await queue();
    expect(screen.getByText('410 kcal · proteína 9 g · carboidrato 64 g · gordura 13 g, por 100 g')).toBeTruthy();
    await expectAccessible();
    await userEvent.click(button('Aprovar no catálogo: Granola'));
    expect(await text('Granola entrou no catálogo.')).toBeTruthy();
    await waitFor(() => expect(screen.queryByText('Granola')).toBeNull());
    expect(calls[1]!.body).toEqual({ decisions: [{ suggestionId: 's1', decision: 'approve' }], reason: { category: 'data-correction', text: 'Sugestão de família aprovada' }, confirmationId: 'conf-1' });
  });

  it('[RF-BKO-CATBASE-006] C02 Duplicata: is merged with the item it looks like', async () => {
    const { calls } = await queue();
    await userEvent.click(button('Juntar com ali_9: Pão integral'));
    expect(await text('Sugestão juntada com ali_9.')).toBeTruthy();
    expect(calls[1]!.body).toMatchObject({ decisions: [{ suggestionId: 's2', decision: 'duplicate', duplicateOf: 'ali_9' }] });
  });

  it('says that the barcode is already in the catalog, and keeps the suggestion', async () => {
    await queue({ refuse: () => problem(409, 'duplicate_barcode') });
    await userEvent.click(button('Aprovar no catálogo: Granola'));
    expect(await text('Já existe um item com este código de barras. Nada mudou.')).toBeTruthy();
    expect(screen.getByText('Granola')).toBeTruthy();
  });

  it('[RF-BKO-CATBASE-006] C03 Sem identificação: says how many families sent it, never which', async () => {
    await queue();
    expect(screen.getByRole('row', { name: /Granola/ }).textContent).toContain('007800000001711/12/20263');
    expect(screen.getByText('O nome da família não aparece: a sugestão chega sem dado pessoal. Recusar pede motivo, que a família não vê.')).toBeTruthy();
  });

  it('declines with a reason that the family does not see', async () => {
    const { calls } = await queue();
    await userEvent.click(button('Recusar: Granola'));
    const dialog = within(screen.getByRole('alertdialog', { name: 'Recusar Granola?' }));
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Valores errados');
    await userEvent.click(dialog.getByRole('button', { name: 'Recusar' }));
    expect(await text('Sugestão recusada.')).toBeTruthy();
    expect(calls[1]!.body).toMatchObject({ decisions: [{ suggestionId: 's1', decision: 'reject' }], reason: { text: 'Valores errados' } });
  });

  it('says when a decision was not made', async () => {
    await queue({ refuse: () => problem(409, 'suggestion_already_reviewed') });
    await userEvent.click(button('Aprovar no catálogo: Granola'));
    expect(await text('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
  });
});
