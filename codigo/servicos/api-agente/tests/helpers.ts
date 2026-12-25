import type { Conversation, Message } from '../src/domain/conversation.ts';
import { MemoryConversationRepository } from '../src/adapters/outbound/memory/memory-conversation-repository.ts';
import { MemoryActionLog } from '../src/adapters/outbound/memory/memory-action-log.ts';
import { buildApp } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import type { Overrides } from '../src/main/container.ts';
import { createLocalContainer } from '../src/main/local.ts';
import type { MemberContext } from '../src/ports/member-context.ts';

export const KEY = '0e5a3f5e-6c1a-4f7e-9a0e-3b1f0f1d2c3b';
export const NOW = new Date('2026-12-08T13:30:00.000Z');

export const as = (userId: string) => ({ 'x-dev-actor': JSON.stringify({ userId }), authorization: `Bearer token-of-${userId}` });

export const GUILHERME: MemberContext = { familyId: 'fam-1', familyName: 'Família de Guilherme', memberId: 'guilherme', displayName: 'Guilherme', role: 'admin' };

export const makeApp = async (overrides: Overrides = {}, logStream?: { write(message: string): void }) => {
  const conversations = new MemoryConversationRepository();
  const actions = new MemoryActionLog();
  const config = loadConfig({ SERVICE_ENV: 'test', LOG_LEVEL: logStream ? 'debug' : 'silent', PSEUDONYM_SECRET: 'test-secret' });
  const container = await createLocalContainer(config, {
    conversations,
    actions,
    members: { read: () => Promise.resolve(GUILHERME) },
    clock: { now: () => NOW },
    ...overrides,
  });
  return { app: buildApp(container, logStream ? { logStream } : {}), conversations, actions };
};

export const message = (messageId: string, parts: Message['parts'], role: Message['role'] = 'assistant'): Message => ({
  messageId,
  role,
  createdAt: '2026-12-08T12:00:00.000Z',
  state: 'complete',
  parts,
});

export const conversation = (conversationId: string, updatedAt: string, messages: readonly Message[] = []): Conversation => ({
  conversationId,
  title: `Conversa ${conversationId}`,
  updatedAt,
  messages,
});
