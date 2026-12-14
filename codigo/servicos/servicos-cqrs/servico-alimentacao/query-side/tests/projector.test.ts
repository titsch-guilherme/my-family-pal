import { describe, expect, it } from 'vitest';
import { createProjectorHandler } from '../src/adapters/inbound/sqs/projector-handler.ts';
import { MemoryReadModel, MemoryWriteModelSource } from '../src/adapters/outbound/memory/memory-read-model.ts';
import { createProjector } from '../src/application/projector.ts';
import { FAMILY, familyFood, foodEvent } from './helpers.ts';

const setup = () => {
  const views = new MemoryReadModel();
  const source = new MemoryWriteModelSource();
  return { views, source, project: createProjector(source, views) };
};

describe('food projector (mirrors the write table, idempotent)', () => {
  it('applies the current state and skips redelivery', async () => {
    const { views, source, project } = setup();
    const food = familyFood();
    source.put(food);
    expect(await project(foodEvent('FoodCreated', food.foodId))).toBe('applied');
    expect(await project(foodEvent('FoodCreated', food.foodId))).toBe('skipped');
    expect(await views.listFamilyFoods(FAMILY)).toHaveLength(1);
  });

  it('an older event delivered late does not regress the view', async () => {
    const { views, source, project } = setup();
    source.put(familyFood({ name: 'Novo', version: 2 }));
    await project(foodEvent('FoodUpdated', familyFood().foodId, 'E2'));
    await project(foodEvent('FoodCreated', familyFood().foodId, 'E1'));
    expect((await views.getFamilyFood(FAMILY, familyFood().foodId))?.name).toBe('Novo');
  });

  it('deletes when the record is gone, even if FoodUpdated arrives after the delete', async () => {
    const { views, source, project } = setup();
    const food = familyFood();
    source.put(food);
    await project(foodEvent('FoodCreated', food.foodId));
    source.remove(FAMILY, food.foodId);
    expect(await project(foodEvent('FoodUpdated', food.foodId, 'E2'))).toBe('applied');
    expect(await views.getFamilyFood(FAMILY, food.foodId)).toBeUndefined();
  });

  it('ignores unknown types and rejects events without foodId', async () => {
    const { project } = setup();
    expect(await project({ ...foodEvent('FoodCreated', 'x'), type: 'mfp.family.MemberJoined.v1' })).toBe('ignored');
    await expect(project({ ...foodEvent('FoodCreated', 'x'), data: {} })).rejects.toThrow(/foodId/);
  });

  it('SQS adapter reads EventBridge detail and reports only failed messages', async () => {
    const { source, project } = setup();
    source.put(familyFood());
    const handler = createProjectorHandler(project);
    const res = await handler({
      Records: [
        { messageId: 'ok', body: JSON.stringify({ source: 'mfp.nutrition', detail: foodEvent('FoodCreated', familyFood().foodId) }) },
        { messageId: 'lixo', body: 'não é json' },
      ],
    });
    expect(res.batchItemFailures).toEqual([{ itemIdentifier: 'lixo' }]);
  });
});
