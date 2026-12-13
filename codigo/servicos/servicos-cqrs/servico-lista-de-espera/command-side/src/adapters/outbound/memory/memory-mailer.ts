import type { Mailer, OutgoingEmail } from '../../../ports/waitlist.ts';

/** Keeps the emails in memory (tests and local runs: `GET /local/outbox` is not exposed; read `sent` in tests). */
export class MemoryMailer implements Mailer {
  readonly sent: OutgoingEmail[] = [];

  send(email: OutgoingEmail): Promise<void> {
    this.sent.push(email);
    return Promise.resolve();
  }
}
