// The report of a batch (RF-BKO-CATBASE-003): every line with its result, for a spreadsheet.
import type { BatchOperation, LineError, LineErrorCode, PreviewedLine } from './catalog-batch.ts';
import { toCsv } from './csv.ts';

const HEADER = ['linha', 'operação', 'id', 'código de barras', 'nome', 'resultado', 'motivo', 'mudanças'];

const OPERATIONS: Readonly<Record<BatchOperation, string>> = {
  create: 'criar',
  update: 'atualizar',
  deactivate: 'desativar',
  reactivate: 'reativar',
  verify: 'verificar',
};

const RESULTS: Readonly<Record<PreviewedLine['result'], string>> = {
  valid: 'válida',
  unchanged: 'sem mudança',
  invalid: 'com erro',
  applied: 'atualizada',
  skipped: 'pulada',
  rejected: 'rejeitada',
};

const REASONS: Readonly<Record<LineErrorCode, string>> = {
  negative: 'valor negativo',
  required: 'campo obrigatório vazio',
  invalid: 'valor inválido',
  operation: 'operação desconhecida',
  state: 'o item já está nesse estado',
  'not-found': 'item não existe',
  'repeated-row': 'item repetido no arquivo',
  'duplicate-barcode': 'já existe um item com este código',
  'changed-after-preview': 'item alterado depois da prévia',
  'changed-after-batch': 'item alterado depois do lote',
  'same-name': 'aviso: já existe um item com este nome e marca',
};

const text = (value: unknown): string => (value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value));
const reason = ({ code, field }: LineError): string => (field === null ? REASONS[code] : `${REASONS[code]} (${field})`);

export const reportOf = (lines: ReadonlyArray<PreviewedLine>): string =>
  toCsv([
    HEADER,
    ...lines.map(({ line, op, baseFoodId, barcode, name, result, errors, changes }) => [
      String(line),
      op === null ? '' : OPERATIONS[op],
      text(baseFoodId),
      text(barcode),
      text(name),
      op === 'create' && result === 'applied' ? 'criada' : RESULTS[result],
      errors.map(reason).join('; '),
      changes.map(({ field, before, after }) => `${field}: ${text(before)} → ${text(after)}`).join('; '),
    ]),
  ]);
