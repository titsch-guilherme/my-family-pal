// How a batch and its lines are written on the Lotes screens.
import type { BadgeTone } from '@mfp/ui';
import { appliedAt, type BatchFailure, type BatchLine, type BatchOperation, type CatalogBatch, type LineFilter, type LineProblem, type LineProblemCode } from '../../../domain/catalog-batch.ts';
import type { Template } from '../../../domain/batch-template.ts';
import { channelName, dayText, numberText, t } from './texts.ts';
import type { Texts } from './texts.generated.ts';

/** A text of the group that takes no parameter. */
type Plain = { [K in keyof Texts['opsBatch']]: Texts['opsBatch'][K] extends string ? K : never }[keyof Texts['opsBatch']];

const OPERATION: Readonly<Record<BatchOperation, Plain>> = { create: 'opCreate', update: 'opNutrientsShort', verify: 'opVerifyShort', deactivate: 'opDeactivate', reactivate: 'opReactivate' };
export const operationName = ({ kind, operations, undoOf }: CatalogBatch): string => {
  if (kind === 'undo') return t.opsBatch.opUndo(undoOf ?? '');
  if (kind === 'suggestions') return t.opsBatch.opSuggestions;
  const [first, ...others] = operations;
  if (!first) return '—';
  return others.length > 0 ? t.opsBatch.opMixed : t.opsBatch[OPERATION[first]];
};

const TEMPLATE: Readonly<Record<Template, Plain>> = { nutrients: 'opNutrients', create: 'opCreate', verify: 'opVerify', activation: 'opActivation' };
export const templateName = (template: Template): string => t.opsBatch[TEMPLATE[template]];

export const situationOf = ({ state, undoneBy, counts }: CatalogBatch): { readonly tone: BadgeTone; readonly text: string } => {
  if (undoneBy) return { tone: 'neutral', text: t.opsBatch.undone };
  switch (state) {
    case 'validating':
      return { tone: 'neutral', text: t.opsBatch.stateValidating };
    case 'preview-ready':
      return { tone: 'info', text: t.opsBatch.previewReady };
    case 'preview-expired':
      return { tone: 'warning', text: t.opsBatch.stateExpired };
    case 'applying':
      return { tone: 'neutral', text: t.opsBatch.stateApplying };
    case 'applied':
      return { tone: 'success', text: t.opsBatch.applied(numberText(counts.applied)) };
    case 'failed':
      return { tone: 'danger', text: t.opsBatch.stateRefused };
  }
};

/** Who sent it and when, with what the time of each stage means. */
export const sourceLine = (batch: CatalogBatch): string => {
  const file = batch.fileName ?? channelName(batch.channel);
  if (batch.state === 'preview-ready' && batch.previewExpiresAt) return t.opsBatch.previewLine(file, batch.by, dayText(batch.previewExpiresAt));
  if (batch.state === 'preview-expired') return t.opsBatch.expiredLine(file, batch.by, dayText(batch.at));
  const applied = appliedAt(batch);
  return applied ? t.opsBatch.appliedLine(file, batch.by, dayText(applied)) : t.opsBatch.refusedLine(file, batch.by, dayText(batch.at));
};

export const failureTitle = ({ code, column }: BatchFailure): string => {
  switch (code) {
    case 'missing-column':
      return t.opsBatch.refusedColumn(column ?? '');
    case 'unknown-column':
      return t.opsBatch.refusedUnknownColumn(column ?? '');
    case 'too-many-lines':
      return t.opsBatch.refusedRows;
    case 'file-too-large':
      return t.opsBatch.refusedSize;
    case 'unreadable-file':
      return t.opsBatch.refusedUnreadable;
    case 'internal':
      return t.opsBatch.refusedInternal;
  }
};

const PROBLEM: Readonly<Record<LineProblemCode, Plain>> = {
  negative: 'errorNegative',
  required: 'errorRequired',
  invalid: 'errorInvalid',
  operation: 'errorOperation',
  state: 'errorState',
  'not-found': 'errorNotFound',
  'repeated-row': 'errorRepeatedRow',
  'duplicate-barcode': 'errorDuplicateBarcode',
  'changed-after-preview': 'errorChangedAfterPreview',
  'changed-after-batch': 'errorChangedAfterBatch',
  'same-name': 'warnSameName',
};
export const isWarning = ({ code }: LineProblem): boolean => code === 'same-name';

/** Of one row of the table: a line with several problems has a row for each. */
export const resultOf = (result: BatchLine['result'], problem: LineProblem | undefined): { readonly tone: BadgeTone; readonly text: string } => {
  const why = problem ? t.opsBatch[PROBLEM[problem.code]] : t.opsBatch.errorInvalid;
  switch (result) {
    case 'valid':
      return { tone: 'success', text: t.opsBatch.validOne };
    case 'applied':
      return { tone: 'success', text: t.opsBatch.appliedRow };
    case 'unchanged':
      return { tone: 'neutral', text: t.opsBatch.unchanged };
    case 'invalid':
      return { tone: 'danger', text: t.opsBatch.rowError(why) };
    case 'rejected':
      return { tone: 'danger', text: t.opsBatch.rejected(why) };
    case 'skipped':
      return { tone: 'warning', text: t.opsBatch.skipped(why) };
  }
};

export const filterName = (filter: LineFilter, withError: number): string => {
  if (filter === 'all') return t.opsBatch.all;
  return filter === 'invalid' ? t.opsBatch.withErrorCount(numberText(withError)) : t.opsBatch.changed;
};
