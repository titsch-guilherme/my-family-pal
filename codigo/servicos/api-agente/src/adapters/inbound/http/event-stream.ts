import { PassThrough } from 'node:stream';
import type { FastifyReply } from 'fastify';
import type { Answer } from '../../../application/send-message.ts';
import type { TurnLog } from '../../../ports/turn-log.ts';

/** Only the type and the frames of an error: its message may carry text of the conversation. */
const describe = (error: unknown) =>
  error instanceof Error
    ? { error_type: error.name, stack: (error.stack ?? '').split('\n').filter((line) => /^\s+at /.test(line)).join('\n') }
    : { error_type: typeof error };

const turnLogOf = ({ request: { log } }: FastifyReply): TurnLog => ({
  record: (event, fields) => log.info({ event, ...fields }, event),
  error: (error) => log.error({ event: 'turn.error', ...describe(error) }, 'turn error'),
});

/** Server-sent events, one `data:` line each. When the person leaves, the answer goes on without a listener (RN-IA-CONVERSA-017). */
export const eventStream = (reply: FastifyReply, answer: Answer): FastifyReply => {
  const body = new PassThrough();
  const log = turnLogOf(reply);
  void answer((event) => {
    if (!body.destroyed) body.write(`data: ${JSON.stringify(event)}\n\n`);
  }, log)
    .catch(log.error)
    .finally(() => body.end());
  return reply.header('content-type', 'text/event-stream; charset=utf-8').header('cache-control', 'no-store').send(body);
};
