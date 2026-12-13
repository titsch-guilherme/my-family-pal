import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import type { Mailer, OutgoingEmail } from '../../../ports/waitlist.ts';

export interface SesMailerOptions {
  /** `My Family Pal <no-reply@my-family-pal.com>` (identity verified with DKIM by the IaC). */
  readonly from: string;
  /** Configuration set that publishes bounces and complaints (ADR-0037 §2). */
  readonly configurationSet: string;
  readonly client?: { send(command: unknown): Promise<unknown> };
}

/** Amazon SES v2 (us-east-1). The address goes to SES only; it is never logged here. */
export const createSesMailer = (options: SesMailerOptions): Mailer => {
  const client = options.client ?? new SESv2Client({});
  return {
    async send(email: OutgoingEmail) {
      await client.send(
        new SendEmailCommand({
          FromEmailAddress: options.from,
          Destination: { ToAddresses: [email.to] },
          ConfigurationSetName: options.configurationSet,
          Content: {
            Simple: {
              Subject: { Data: email.subject, Charset: 'UTF-8' },
              Body: { Text: { Data: email.text, Charset: 'UTF-8' }, Html: { Data: email.html, Charset: 'UTF-8' } },
              // RFC 8058: one-click unsubscribe, handled by POST /api/waitlist/v1/unsubscribe.
              Headers: [
                { Name: 'List-Unsubscribe', Value: `<${email.unsubscribeUrl}>` },
                { Name: 'List-Unsubscribe-Post', Value: 'List-Unsubscribe=One-Click' },
              ],
            },
          },
        }),
      );
    },
  };
};
