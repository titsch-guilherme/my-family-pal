// What this service does by itself, without a member asking for it.
import { randomBytes } from 'node:crypto';
import type { DirectoryMember } from '@mfp/servico-tarefas-e-calendario-shared';
import type { EventMetadata } from '../ports/task-repository.ts';

export const SYSTEM: DirectoryMember = { memberId: 'system', kind: 'adult', role: null, userId: null, status: 'active', updatedAt: '' };

export const systemMeta = (id: string): EventMetadata => ({
  correlationId: id,
  causationId: id,
  traceparent: `00-${randomBytes(16).toString('hex')}-${randomBytes(8).toString('hex')}-01`,
  actorType: 'system',
});
