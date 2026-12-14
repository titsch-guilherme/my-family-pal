import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { accountExistsEmail } from '../../../domain/account-exists-email.ts';
import type { AccountNotices } from '../../../ports/password-accounts.ts';

/** Amazon SES v2 with the environment's verified domain (the same sender as the code e-mails). Never logs the address. */
export class SesAccountNotices implements AccountNotices {
  readonly #from: string;
  readonly #client: { send(command: unknown): Promise<unknown> };

  constructor(from: string, client: { send(command: unknown): Promise<unknown> } = new SESv2Client({})) {
    this.#from = from;
    this.#client = client;
  }

  async accountExists(email: string, locale: string): Promise<void> {
    const content = accountExistsEmail(locale);
    await this.#client.send(
      new SendEmailCommand({
        FromEmailAddress: this.#from,
        Destination: { ToAddresses: [email] },
        Content: {
          Simple: {
            Subject: { Data: content.subject, Charset: 'UTF-8' },
            Body: { Text: { Data: content.text, Charset: 'UTF-8' }, Html: { Data: content.html, Charset: 'UTF-8' } },
          },
        },
      }),
    );
  }
}
