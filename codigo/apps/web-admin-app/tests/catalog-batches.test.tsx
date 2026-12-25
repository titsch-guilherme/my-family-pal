// @vitest-environment jsdom
// Lotes: the management API and the bucket of the files are the only simulated parts.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { templateFile, TEMPLATES } from '../src/modules/catalog/domain/batch-template.ts';
import type { OperatorRole } from '../src/modules/operator-access/index.ts';
import { expectAccessible, open, operator, problem } from './support.tsx';

type Dto = Record<string, unknown>;
const NOW = new Date(2026, 11, 13, 11, 30);
const at = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes).toISOString();
const BUCKET = 'https://files.example/uploads/up_1?signature=abc';

const batch = (over: Dto = {}): Dto => ({
  batchId: 'L-0043', kind: 'change', operations: ['update'], reason: 'Tabela TACO', fileName: 'taco.csv', submittedBy: 'Caio', submittedAt: at(13, 10, 5), channel: 'web',
  state: 'preview-ready', progress: { done: 1200, total: 1200 },
  counts: { lines: 1200, valid: 1198, invalid: 2, created: 0, updated: 1198, unchanged: 0, applied: 0, skipped: 0 },
  failure: null, previewExpiresAt: at(14, 10, 5), undoUntil: null, undoOf: null, undoneBy: null, report: { url: 'https://files.example/report.csv', fileName: 'L-0043-previa.csv', expiresAt: at(13, 11, 35) }, ...over,
});
const COUNTS = batch()['counts'] as Dto;
const APPLIED = { state: 'applied', counts: { ...COUNTS, applied: 1198 }, previewExpiresAt: null, undoUntil: new Date(2027, 0, 12, 10, 31).toISOString() };
const LINES: readonly Dto[] = [
  { line: 3, baseFoodId: 'ali_2', name: 'Feijão', op: 'update', result: 'invalid', errors: [{ code: 'negative', field: 'values.kcal' }], changes: [] },
  { line: 918, baseFoodId: 'ali_99999', name: null, op: 'update', result: 'invalid', errors: [{ code: 'not-found', field: null }], changes: [] },
  {
    line: 2, baseFoodId: 'ali_1', name: 'Arroz', op: 'update', result: 'valid', errors: [{ code: 'same-name', field: 'name' }],
    changes: [{ field: 'values.proteinG', before: 2.5, after: 2.7 }, { field: 'nutrients.fiber', before: null, after: 1.5 }, { field: 'verified', before: true, after: false }],
  },
];

interface Call {
  readonly name: string;
  readonly body: Dto;
}

function api(over: { readonly roles?: readonly OperatorRole[]; readonly batches?: readonly Dto[]; readonly refuse?: (name: string) => Response | undefined } = {}) {
  const state = { batches: new Map((over.batches ?? [batch()]).map((b) => [b['batchId'] as string, b])), lines: LINES, next: null as string | null };
  const calls: Call[] = [];
  const looks: Dto[] = [];
  const answer = (url: string, init?: RequestInit): Response => {
    const { pathname, searchParams } = new URL(url, 'http://localhost');
    const name = pathname.split('/').pop()!;
    if (name === 'AdminGetMyOperator') return operator(over.roles ?? ['catalog-curator'], { name: 'Caio' });
    if (name === 'AdminListCatalogBatches') return Response.json({ items: searchParams.has('cursor') ? [] : [...state.batches.values()], nextCursor: null });
    if (name === 'AdminGetCatalogBatch') {
      const params = Object.fromEntries(searchParams);
      looks.push(params);
      const found = state.batches.get(params['batchId']!);
      if (!found) return problem(404, 'batch_not_found');
      const lines = params['lines'] === 'invalid' ? state.lines.filter((l) => l['result'] === 'invalid') : params['lines'] === 'none' ? [] : state.lines;
      return Response.json({ batch: found, lines, nextCursor: params['cursor'] ? null : state.next });
    }
    const body = JSON.parse(String(init?.body)) as Dto;
    calls.push({ name, body });
    const refusal = over.refuse?.(name);
    if (refusal) return refusal;
    const change = (id: string, to: Dto) => state.batches.set(id, { ...state.batches.get(id), ...to });
    switch (name) {
      case 'AdminCreateCatalogBatchUpload':
        return Response.json({ result: { uploadId: 'up_1', uploadUrl: BUCKET, expiresAt: at(13, 11, 45) } });
      case 'AdminSubmitCatalogBatch':
        state.batches.set('L-0046', batch({ batchId: 'L-0046', state: 'validating', progress: { done: 420, total: 1200 }, report: null }));
        return Response.json({ result: { batchId: 'L-0046', state: 'validating' } });
      case 'AdminApplyCatalogBatch':
        change(body['batchId'] as string, { state: 'applying', progress: { done: 767, total: 1198 }, report: null });
        return Response.json({ result: { batchId: body['batchId'], state: 'applying' } });
      default:
        state.batches.set('L-0047', batch({ batchId: 'L-0047', kind: 'undo', undoOf: body['batchId'], fileName: null }));
        return Response.json({ result: { undoBatchId: 'L-0047', state: 'validating' } });
    }
  };
  return { answer, calls, looks, state };
}

const text = (what: string | RegExp) => screen.findByText(what);
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const row = (name: RegExp) => screen.getByRole('row', { name });
const picker = () => screen.getByLabelText<HTMLInputElement>(/CSV ou JSON Lines/);
const reason = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Motivo' });
const file = (name = 'taco.csv', content = 'op,barcode\r\nverify,1\r\n') => new File([content], name);

let sent: { url: string; init: RequestInit }[];
let bucket: () => Promise<Response>;
beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
  vi.useFakeTimers({ shouldAdvanceTime: true, now: NOW });
  sent = [];
  bucket = async () => new Response(null);
  vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
    sent.push({ url, init });
    return bucket();
  });
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('list of batches', () => {
  it('[RF-BKO-CATBASE-008] C02 Lista de lotes: shows every batch of 30 days with who, when, the channel and how it stands', async () => {
    const { answer } = api({
      batches: [
        batch({ batchId: 'L-0050', state: 'failed', counts: { lines: 0, valid: 0, invalid: 0 }, failure: { code: 'too-many-lines', field: null } }),
        batch({ batchId: 'L-0049', state: 'validating', operations: [] }),
        batch({ batchId: 'L-0048', state: 'preview-expired', submittedAt: at(12, 9, 10) }),
        batch({ batchId: 'L-0047', state: 'applying', operations: ['create', 'update'] }),
        batch({ batchId: 'L-0044', operations: ['verify'], channel: 'api', submittedAt: at(13, 11, 20) }),
        batch(APPLIED),
        batch({ batchId: 'L-0041', ...APPLIED, kind: 'undo', undoOf: 'L-0040', undoUntil: null, fileName: null, submittedBy: 'Rafa', submittedAt: at(9, 16, 10) }),
        batch({ batchId: 'L-0040', ...APPLIED, operations: ['deactivate'], undoUntil: null, undoneBy: 'L-0041', channel: 'mcp' }),
        batch({ batchId: 'L-0039', ...APPLIED, kind: 'suggestions', operations: ['create'] }),
      ],
    });
    await open('/batches', answer);
    await text('Lotes dos últimos 30 dias');
    expect(row(/L-0050/).textContent).toContain('—Caio · hoje, 10:05webRecusado—');
    expect(row(/L-0049/).textContent).toContain('—1.200Caio · hoje, 10:05webValidando—');
    expect(row(/L-0048/).textContent).toContain('Caio · ontem, 09:10webVencido');
    expect(row(/L-0047/).textContent).toContain('Várias operações1.200Caio · hoje, 10:05webAplicando');
    expect(row(/L-0044/).textContent).toContain('Verificar itens1.200Caio · hoje, 11:20APIPrévia pronta—');
    expect(row(/L-0043/).textContent).toContain('taco.csvCorrigir nutrientes1.200Caio · hoje, 10:05webAplicado (1.198)12/01/2027');
    expect(row(/L-0041/).textContent).toContain('Desfazer L-00401.200Rafa · 09/12, 16:10webAplicado (1.198)—');
    expect(row(/^L-0040/).textContent).toContain('Desativar itens1.200Caio · hoje, 10:05MCPDesfeito—');
    expect(row(/L-0039/).textContent).toContain('Sugestões das famílias');
    await expectAccessible();
  });

  it('says that there are none, and lets the operator try again', async () => {
    const { answer } = api({ batches: [] });
    let failing = true;
    await open('/batches', (url, init) => (failing && url.includes('AdminListCatalogBatches') ? problem(400, 'bad_request') : answer(url, init)));
    await text('Não foi possível carregar. Tente de novo.');
    failing = false;
    await userEvent.click(button('Tentar de novo'));
    await text('Nenhum lote nos últimos 30 dias');
  });

  it('RN-BKO-CATBASE-001: only who changes the catalog has the area', async () => {
    const { answer } = api({ roles: ['support'] });
    const { requests } = await open('/batches', answer);
    await screen.findByRole('navigation', { name: 'Navegação do backoffice' });
    expect(screen.queryByRole('link', { name: 'Lotes' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Enviar lote' })).toBeNull();
    expect(requests.some((url) => url.includes('AdminListCatalogBatches'))).toBe(false);
  });
});

describe('sending a file', () => {
  it('[RF-BKO-CATBASE-002] C01 Prévia: the file goes to the bucket without the session, and the preview starts', async () => {
    const { answer, calls } = api();
    const { requests } = await open('/batches', answer);
    await userEvent.click(await screen.findByRole('link', { name: 'Enviar lote' }));
    await screen.findByRole('heading', { name: 'Novo lote' });
    await expectAccessible();
    const picked = file();
    await userEvent.upload(picker(), picked);
    expect(await text('taco.csv · 1 KB')).toBeTruthy();
    await userEvent.type(reason(), ' Revisão de dezembro ');
    await userEvent.click(button('Enviar e gerar prévia'));

    expect(await screen.findByRole('heading', { name: 'Gerando a prévia do lote L-0046' })).toBeTruthy();
    expect(calls).toEqual([
      { name: 'AdminCreateCatalogBatchUpload', body: { fileName: 'taco.csv', contentType: 'text/csv', sizeBytes: picked.size } },
      { name: 'AdminSubmitCatalogBatch', body: { uploadId: 'up_1', reason: { category: 'data-correction', text: 'Revisão de dezembro' } } },
    ]);
    expect(sent).toEqual([{ url: BUCKET, init: { method: 'PUT', body: picked, headers: { 'content-type': 'text/csv' }, credentials: 'omit', referrerPolicy: 'no-referrer' } }]);
    expect(requests.some((url) => url.includes('Revis'))).toBe(false);
  });

  it('[RF-BKO-CATBASE-002] C03 Nada muda na prévia: only the operator, seeing it, applies the batch', async () => {
    const { answer, calls, state } = api();
    await open('/batches/new', answer);
    await screen.findByRole('heading', { name: 'Novo lote' });
    await userEvent.upload(picker(), file());
    await userEvent.type(reason(), 'x');
    await userEvent.click(button('Enviar e gerar prévia'));
    await screen.findByText('420 de 1.200 linhas conferidas');
    state.batches.set('L-0046', batch({ batchId: 'L-0046' }));
    await vi.advanceTimersByTimeAsync(5000);
    expect(await screen.findByRole('button', { name: /Aplicar/ })).toBeTruthy();
    expect(calls.map(({ name }) => name)).toEqual(['AdminCreateCatalogBatchUpload', 'AdminSubmitCatalogBatch']);
  });

  it('[RF-BKO-CATBASE-003] C05 Aplicar de novo: a batch that stopped halfway goes on from the screen (DEC-1430)', async () => {
    const stopped = batch({ state: 'applying', progress: { done: 500, total: 1198 }, report: null });
    const { answer, calls } = api({ batches: [stopped] });
    await open('/batches/L-0043', answer);
    await screen.findByText('500 de 1.198 itens');
    await vi.advanceTimersByTimeAsync(170_000);
    expect(screen.queryByText('A aplicação parou de avançar')).toBeNull();
    await vi.advanceTimersByTimeAsync(15_000);
    expect(screen.getByText('A aplicação parou de avançar')).toBeTruthy();
    await userEvent.click(button('Continuar a aplicação'));
    await screen.findByText('767 de 1.198 itens');
    expect(screen.queryByText('A aplicação parou de avançar')).toBeNull();
    expect(calls).toEqual([{ name: 'AdminApplyCatalogBatch', body: expect.objectContaining({ batchId: 'L-0043' }) as unknown }]);
  });

  it('takes a file that is dropped, and JSON Lines', async () => {
    const { answer, calls } = api();
    await open('/batches/new', answer);
    await screen.findByRole('heading', { name: 'Novo lote' });
    fireEvent.drop(picker().closest('label')!, { dataTransfer: { files: [file('itens.jsonl', '{}')] } });
    await userEvent.type(reason(), 'x');
    await userEvent.click(button('Enviar e gerar prévia'));
    await screen.findByRole('heading', { name: /L-0046/ });
    expect(calls[0]!.body).toMatchObject({ fileName: 'itens.jsonl', contentType: 'application/x-ndjson' });
  });

  it('asks for the file and the reason, and refuses a file that cannot be read before sending it', async () => {
    const { answer, calls } = api();
    await open('/batches/new', answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Enviar e gerar prévia' }));
    expect(await text('Escolha o arquivo.')).toBeTruthy();
    expect(await text('Informe o motivo.')).toBeTruthy();
    await userEvent.type(reason(), 'x');
    fireEvent.change(picker(), { target: { files: [file('planilha.xlsx')] } });
    expect(await text('Não foi possível ler o arquivo. Use CSV em UTF-8 ou JSON Lines.')).toBeTruthy();
    const big = file();
    Object.defineProperty(big, 'size', { value: 20 * 1024 * 1024 + 1 });
    fireEvent.change(picker(), { target: { files: [big] } });
    expect(await text('Arquivo acima de 20 MB. Divida o arquivo.')).toBeTruthy();
    await userEvent.click(button('Enviar e gerar prévia'));
    expect(calls).toEqual([]);
  });

  it('says so when the bucket does not take the file, and no batch is made', async () => {
    const { answer, calls } = api();
    bucket = async () => new Response(null, { status: 403 });
    await open('/batches/new', answer);
    await screen.findByRole('heading', { name: 'Novo lote' });
    await userEvent.upload(picker(), file());
    await userEvent.type(reason(), 'x');
    await userEvent.click(button('Enviar e gerar prévia'));
    expect(await text('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
    bucket = () => Promise.reject(new TypeError('offline'));
    await userEvent.click(button('Enviar e gerar prévia'));
    expect(await text('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
    expect(calls.map(({ name }) => name)).not.toContain('AdminSubmitCatalogBatch');
  });

  it('[RF-BKO-CATBASE-004] C03 Sem exclusão: gives the model of each operation, and none deletes an item', async () => {
    const { answer } = api();
    const saved: Blob[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    URL.createObjectURL = (blob) => (saved.push(blob as Blob), 'blob:model');
    URL.revokeObjectURL = () => undefined;
    await open('/batches/new', answer);
    await userEvent.selectOptions(await screen.findByRole('combobox', { name: 'Modelo do arquivo' }), 'Desativar ou reativar itens');
    await userEvent.click(button('Baixar este modelo'));
    expect(click).toHaveBeenCalledOnce();
    expect(saved).toHaveLength(1);
    expect(templateFile('activation')).toEqual({ fileName: 'activation.csv', content: 'op,baseFoodId,barcode\r\ndeactivate,,\r\nreactivate,,\r\n' });
    expect(TEMPLATES.map((template) => templateFile(template).content).join('')).not.toMatch(/delete|remove|apagar|excluir/i);
    for (const template of TEMPLATES) {
      const [header, ...rows] = templateFile(template).content.trimEnd().split('\r\n').map((line) => line.split(','));
      expect(rows.every((cells) => cells.length === header!.length && cells[0] !== '')).toBe(true);
    }
  });
});

describe('a batch', () => {
  it('[RF-BKO-CATBASE-002] C02 Antes e depois: the preview shows, line by line, before, after and the errors', async () => {
    const { answer, looks } = api();
    await open('/batches/L-0043', answer);
    expect(await screen.findByRole('heading', { name: 'L-0043 · Corrigir nutrientes' })).toBeTruthy();
    expect(screen.getByText('taco.csv · enviado por Caio · prévia válida até amanhã, 10:05')).toBeTruthy();
    expect([...document.querySelectorAll('.mfp-stat')].map((s) => s.textContent)).toEqual(['Linhas1.200', 'Novas0', 'Atualizações1.198', 'Sem mudança0', 'Com erro2']);
    const [, ...rows] = screen.getAllByRole('row').map((r) => r.textContent);
    expect(rows).toEqual([
      '3FeijãoEnergia (kcal/100 g)——Erro: valor negativo',
      '918ali_99999———Erro: item não existe',
      '2ArrozProteína (g/100 g)2,52,7VálidaJá existe um item com este nome e marca.',
      '2ArrozFibras—1,5Válida',
      '2ArrozVerificado✓—Válida',
    ]);
    expect(screen.getByText('Página 1 de 12 · 100 por página')).toBeTruthy();
    await expectAccessible();

    await userEvent.click(button('Com erro (2)'));
    await waitFor(() => expect(screen.queryByText('Arroz')).toBeNull());
    expect(looks.at(-1)).toEqual({ batchId: 'L-0043', lines: 'invalid' });
    expect(screen.getByText('Página 1 de 1 · 100 por página')).toBeTruthy();
  });

  it('goes through the pages, and another filter starts again', async () => {
    const { answer, looks, state } = api();
    state.next = 'c2';
    await open('/batches/L-0043', answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Próxima página' }));
    await text('Página 2 de 12 · 100 por página');
    await waitFor(() => expect(looks.at(-1)).toEqual({ batchId: 'L-0043', lines: 'all', cursor: 'c2' }));
    await userEvent.click(button('Alteradas'));
    await waitFor(() => expect(looks.at(-1)).toEqual({ batchId: 'L-0043', lines: 'changed' }));
  });

  it('[RF-BKO-CATBASE-003] C01 Aplicar: applies the valid lines, follows them and says until when it can be undone', async () => {
    const { answer, calls, state } = api();
    await open('/batches/L-0043', answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Aplicar 1.198 linhas válidas' }));
    const bar = await screen.findByRole('progressbar', { name: 'Aplicando o lote L-0043' });
    expect(bar.getAttribute('aria-valuenow')).toBe('64');
    expect(screen.getByText('767 de 1.198 itens')).toBeTruthy();
    expect(calls).toEqual([{ name: 'AdminApplyCatalogBatch', body: { batchId: 'L-0043', reason: { category: 'data-correction', text: 'Tabela TACO' } } }]);

    state.batches.set('L-0043', batch(APPLIED));
    state.lines = LINES.map((l) => (l['result'] === 'valid' ? { ...l, result: 'applied' } : l));
    await vi.advanceTimersByTimeAsync(5000);
    expect(await text('Lote L-0043 aplicado: 1.198 itens. Dá para desfazer até 12/01/2027.')).toBeTruthy();
    expect(screen.getByText('taco.csv · enviado por Caio · aplicado hoje, 10:31')).toBeTruthy();
    expect(screen.getAllByText('Aplicada').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /Aplicar/ })).toBeNull();
  });

  it('[RF-BKO-CATBASE-003] C01 Aplicar: a small batch ends before the page looks, and the catalog is read again', async () => {
    const service = api();
    const searches: string[] = [];
    await open('/catalog', (url, init) => {
      if (url.includes('AdminSearchBaseFoods')) {
        searches.push(url);
        return Response.json({ items: [], nextCursor: null, total: 0 });
      }
      const answer = service.answer(url, init);
      if (url.includes('AdminApplyCatalogBatch')) service.state.batches.set('L-0043', batch(APPLIED));
      return answer;
    });
    await text('Nenhum item encontrado');
    const before = searches.length;
    await userEvent.click(screen.getByRole('link', { name: 'Lotes' }));
    await userEvent.click(await screen.findByRole('link', { name: 'L-0043' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Aplicar 1.198 linhas válidas' }));
    expect(await text('Lote L-0043 aplicado: 1.198 itens. Dá para desfazer até 12/01/2027.')).toBeTruthy();
    // Seconds later, still within what the page keeps.
    await userEvent.click(screen.getByRole('link', { name: 'Catálogo' }));
    await waitFor(() => expect(searches.length).toBeGreaterThan(before));
  });

  it('[RF-BKO-CATBASE-003] C03 Prévia vencida: one that expired meanwhile is not applied: the screen says that nothing changed and shows it as it is', async () => {
    const { answer, state } = api({ refuse: () => problem(409, 'batch_preview_expired') });
    await open('/batches/L-0043', answer);
    const apply = await screen.findByRole('button', { name: /Aplicar/ });
    state.batches.set('L-0043', batch({ state: 'preview-expired' }));
    await userEvent.click(apply);
    expect(await text('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
    expect(await text('A prévia venceu')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Aplicar/ })).toBeNull();
    // The operator picks the file again; the reason is still there.
    await userEvent.click(button('Gerar de novo'));
    await screen.findByRole('heading', { name: 'Novo lote' });
    expect(reason().value).toBe('Tabela TACO');
  });

  it.each([
    ['[RF-BKO-CATBASE-003] C04 Catálogo mudou desde a prévia', 'rejected', 'changed-after-preview', 'Rejeitada: item alterado depois da prévia'],
    ['[RF-BKO-CATBASE-007] C02 Item mudou depois do lote', 'skipped', 'changed-after-batch', 'Pulada: item alterado depois do lote'],
  ])('%s: the line is left out, with the reason, among the ones with a problem', async (_, result, code, message) => {
    const { answer, state } = api({ batches: [batch({ ...APPLIED, counts: { lines: 2, valid: 2, invalid: 0, applied: 1, skipped: 1 } })] });
    state.lines = [{ line: 2, baseFoodId: 'ali_1', name: 'Arroz', op: 'update', result, errors: [{ code, field: null }], changes: [] }];
    await open('/batches/L-0043', answer);
    expect(await text(message)).toBeTruthy();
    expect(button('Com erro (1)')).toBeTruthy();
  });

  it.each([
    ['C01 Desativar em lote', 'deactivate', 'Desativar itens', { field: 'status', before: 'active', after: 'inactive' }, 'SituaçãoAtivoDesativadoVálida'],
    ['C02 Verificar em lote', 'verify', 'Verificar itens', { field: 'verified', before: false, after: true }, 'Verificado—✓Válida'],
  ])('[RF-BKO-CATBASE-004] %s: the preview says what happens to each item', async (_, op, name, change, shown) => {
    const { answer, state } = api({ batches: [batch({ operations: [op] })] });
    state.lines = [{ line: 2, baseFoodId: 'ali_1', name: 'Arroz', op, result: 'valid', errors: [], changes: [change] }];
    await open('/batches/L-0043', answer);
    expect(await screen.findByRole('heading', { name: `L-0043 · ${name}` })).toBeTruthy();
    expect(row(/Arroz/).textContent).toBe(`2Arroz${shown}`);
  });

  it('nothing to apply, no button', async () => {
    const { answer } = api({ batches: [batch({ counts: { lines: 1, valid: 0, invalid: 1 } })] });
    await open('/batches/L-0043', answer);
    await screen.findByRole('heading', { name: /L-0043/ });
    expect(screen.queryByRole('button', { name: /Aplicar/ })).toBeNull();
  });

  it.each([
    ['C05 Fora do modelo', 'missing-column', 'barcode', 'O arquivo não segue o modelo: falta a coluna barcode.'],
    ['C05 Fora do modelo', 'unknown-column', 'sal', 'O arquivo não segue o modelo: a coluna sal não existe.'],
    ['C04 Arquivo grande demais', 'too-many-lines', null, 'Lote acima de 10.000 linhas. Divida o arquivo.'],
    ['C05 Fora do modelo', 'unreadable-file', null, 'Não foi possível ler o arquivo. Use CSV em UTF-8 ou JSON Lines.'],
    ['C05 Fora do modelo', 'internal', null, 'O processamento parou por um erro nosso.'],
  ])('[RF-BKO-CATBASE-002] %s: a file refused as a whole says why (%s)', async (_, code, field, message) => {
    const { answer } = api({ batches: [batch({ state: 'failed', failure: { code, field } })] });
    await open('/batches/L-0043', answer);
    expect(await screen.findByRole('heading', { name: 'L-0043 · Arquivo recusado' })).toBeTruthy();
    expect(screen.getByText(message)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Enviar outro arquivo' }).getAttribute('href')).toBe('/batches/new');
    expect(screen.getByRole('link', { name: 'Voltar aos lotes' }).getAttribute('href')).toBe('/batches');
  });

  it('[RF-BKO-CATBASE-003] C02 Relatório: downloads it from an address asked for at that moment', async () => {
    const saved: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      saved.push(this.href);
    });
    const { answer, looks, state } = api();
    await open('/batches/L-0043', answer);
    await screen.findByRole('heading', { name: /L-0043/ });
    state.batches.set('L-0043', batch({ report: { url: 'https://files.example/fresh.csv', fileName: 'r.csv', expiresAt: at(13, 12) } }));
    await userEvent.click(button('Baixar relatório completo'));
    await waitFor(() => expect(saved).toEqual(['https://files.example/fresh.csv']));
    expect(looks.at(-1)).toEqual({ batchId: 'L-0043', lines: 'none' });
  });
});

describe('undoing a batch', () => {
  it('[RF-BKO-CATBASE-007] C01 Desfazer: asks why and opens the inverse batch, with its own preview', async () => {
    const { answer, calls } = api({ batches: [batch(APPLIED)] });
    await open('/batches/L-0043', answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Desfazer lote' }));
    const panel = within(screen.getByRole('dialog', { name: 'Desfazer o lote L-0043?' }));
    await expectAccessible();
    await userEvent.click(panel.getByRole('button', { name: 'Gerar lote inverso' }));
    expect(panel.getByText('Informe o motivo.')).toBeTruthy();
    await userEvent.type(reason(), 'Sódio em mg');
    await userEvent.click(panel.getByRole('button', { name: 'Gerar lote inverso' }));
    expect(await screen.findByRole('heading', { name: 'L-0047 · Desfazer L-0043' })).toBeTruthy();
    expect(screen.getByText('web · enviado por Caio · prévia válida até amanhã, 10:05')).toBeTruthy();
    expect(calls).toEqual([{ name: 'AdminUndoCatalogBatch', body: { batchId: 'L-0043', reason: { category: 'data-correction', text: 'Sódio em mg' } } }]);
  });

  it('closes with Escape, and a refusal stays in the panel', async () => {
    const { answer } = api({ batches: [batch(APPLIED)], refuse: () => problem(409, 'batch_already_undone') });
    await open('/batches/L-0043', answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Desfazer lote' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await userEvent.click(button('Desfazer lote'));
    await userEvent.type(reason(), 'x{Enter}');
    expect(within(await screen.findByRole('dialog')).getByRole('alert').textContent).toContain('Nada mudou');
  });

  it.each([
    ['after the 30 days', null],
    ['when it was undone', 'L-0050'],
  ])('[RF-BKO-CATBASE-007] C03 Prazo: is not offered %s', async (_, undoneBy) => {
    const { answer } = api({ batches: [batch({ ...APPLIED, undoUntil: null, undoneBy })] });
    await open('/batches/L-0043', answer);
    await screen.findByRole('heading', { name: /L-0043/ });
    expect(screen.queryByRole('button', { name: 'Desfazer lote' })).toBeNull();
    expect(screen.queryAllByText('Desfeito')).toHaveLength(undoneBy ? 1 : 0);
  });

  it('an inverse batch whose preview expired is made again, with no file', async () => {
    const { answer, calls } = api({ batches: [batch({ kind: 'undo', undoOf: 'L-0040', fileName: null, state: 'preview-expired' })] });
    await open('/batches/L-0043', answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Gerar de novo' }));
    expect(await screen.findByRole('heading', { name: 'L-0047 · Desfazer L-0040' })).toBeTruthy();
    expect(calls).toEqual([{ name: 'AdminUndoCatalogBatch', body: { batchId: 'L-0040', reason: { category: 'data-correction', text: 'Tabela TACO' } } }]);
  });
});
