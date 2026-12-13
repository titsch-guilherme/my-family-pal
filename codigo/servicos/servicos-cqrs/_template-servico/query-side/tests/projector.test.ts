import { describe, expect, it } from 'vitest';
import { MemoryItemViewRepository } from '../src/adapters/outbound/memory/memory-item-view-repository.ts';
import { createWorker } from '@mfp/service-kit';
import { createProjectorHandler } from '../src/adapters/inbound/sqs/projector-handler.ts';
import { projectItemCreated } from '../src/application/project-item-created.ts';
import { FAMILY, itemCreated } from './helpers.ts';

const setup = () => {
  const items = new MemoryItemViewRepository();
  return { items, project: projectItemCreated(items) };
};

describe('projetor ItemCreated (idempotente)', () => {
  it('aplica o evento e ignora a reentrega (mesmo evento) sem duplicar', async () => {
    const { items, project } = setup();
    expect(await project(itemCreated())).toBe('applied');
    expect(await project(itemCreated())).toBe('skipped');
    expect(await project(itemCreated())).toBe('skipped');
    const page = await items.list(FAMILY, { limit: 10 });
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({ itemId: 'ITEM1', version: 1, lastEventId: 'EVT1' });
  });

  it('não regride a projeção com evento mais antigo (fora de ordem)', async () => {
    const { items, project } = setup();
    expect(await project(itemCreated({ eventId: 'E2', name: 'Novo', version: 2 }))).toBe('applied');
    expect(await project(itemCreated({ eventId: 'E1', name: 'Antigo', version: 1 }))).toBe('skipped');
    expect((await items.get(FAMILY, 'ITEM1'))?.name).toBe('Novo');
  });

  it('ignora tipos desconhecidos e rejeita dados inválidos de tipo conhecido', async () => {
    const { project } = setup();
    expect(await project({ ...itemCreated(), type: 'mfp.template.Outro.v1' })).toBe('ignored');
    await expect(project({ ...itemCreated(), data: { nope: true } })).rejects.toThrow(/invalid data/);
  });
});

describe('adaptador SQS do projetor', () => {
  const eventBridgeBody = (detail: unknown) => JSON.stringify({ source: 'mfp.template', 'detail-type': 'x', detail });

  it('lê o CloudEvent de `detail` (EventBridge) ou cru, e é idempotente na reentrega', async () => {
    const { items, project } = setup();
    const handler = createProjectorHandler(project);
    const event = {
      Records: [
        { messageId: 'm1', body: eventBridgeBody(itemCreated()) },
        { messageId: 'm2', body: JSON.stringify(itemCreated()) },
      ],
    };
    expect(await handler(event)).toEqual({ batchItemFailures: [] });
    expect(await handler(event)).toEqual({ batchItemFailures: [] });
    expect((await items.list(FAMILY, { limit: 10 })).items).toHaveLength(1);
  });

  it('reporta só as mensagens com falha (ReportBatchItemFailures) sem derrubar o lote', async () => {
    const { items, project } = setup();
    const lines: Array<Record<string, unknown>> = [];
    const worker = createWorker({ service: 'servico-template-projector', side: 'query', env: 'test', stream: { write: (l) => void lines.push(JSON.parse(l) as Record<string, unknown>) } });
    const handler = createProjectorHandler(project, worker);
    const res = await handler({
      Records: [
        { messageId: 'ok', body: JSON.stringify(itemCreated()) },
        { messageId: 'lixo', body: 'não é json' },
        { messageId: 'sem-familia', body: JSON.stringify({ specversion: '1.0', id: 'x', type: 'y' }) },
      ],
    });
    expect(res.batchItemFailures).toEqual([{ itemIdentifier: 'lixo' }, { itemIdentifier: 'sem-familia' }]);
    expect(lines.filter((l) => l.message === 'event failed').map((l) => l.message_id)).toEqual(['lixo', 'sem-familia']);
    expect((await items.list(FAMILY, { limit: 10 })).items).toHaveLength(1);
  });
});
