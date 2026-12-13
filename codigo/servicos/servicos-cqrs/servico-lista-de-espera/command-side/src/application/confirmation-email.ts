// Reaction to EVT-WaitlistSignupRequested (ADR-0037 §2): reads the entry by id and sends the confirmation email in the
// language of the signup. Every email carries "leave the list" (RN-LND-ESPERA-007) and the one-click unsubscribe.
import type { Locale, WaitlistEntry } from '../domain/waitlist-entry.ts';
import type { Mailer, OutgoingEmail, TokenKeys, WaitlistRepository } from '../ports/waitlist.ts';

export interface ConfirmationEmailDeps {
  readonly entries: WaitlistRepository;
  readonly keys: TokenKeys;
  readonly mailer: Mailer;
  /** Public origin of the environment's landing (`https://my-family-pal.com`). */
  readonly origin: string;
}

export type SendOutcome = 'sent' | 'skipped';

interface Texts {
  readonly subject: string;
  readonly heading: string;
  readonly intro: string;
  readonly button: string;
  readonly expiry: string;
  readonly ignore: string;
  readonly leave: string;
}

// Proposed copy (PQ-261): the requirements fix only what the email must have (link valid for 7 days, the single use of
// the address, "leave the list").
const TEXTS: Readonly<Record<Locale, Texts>> = {
  'en-US': {
    subject: 'Confirm your email for the My Family Pal waitlist',
    heading: 'One more step',
    intro: 'Confirm your email and we will let you know when the My Family Pal app launches. We use this address for that notice only.',
    button: 'Confirm my email',
    expiry: 'The link is valid for 7 days.',
    ignore: 'If you did not sign up, ignore this email: without confirmation, the address is deleted in 7 days.',
    leave: 'Leave the list',
  },
  'pt-BR': {
    subject: 'Confirme seu e-mail na lista de espera do My Family Pal',
    heading: 'Falta só um passo',
    intro: 'Confirme seu e-mail e avisaremos você quando o app My Family Pal for lançado. Usamos este endereço só para esse aviso.',
    button: 'Confirmar meu e-mail',
    expiry: 'O link vale por 7 dias.',
    ignore: 'Se você não se inscreveu, ignore este e-mail: sem confirmação, o endereço é apagado em 7 dias.',
    leave: 'Sair da lista',
  },
};

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Landing pages in the signup language (`/pt-br` prefix, RNF-I18N-010); the token goes in the fragment (ADR-0037 §7). */
export const pageUrl = (origin: string, locale: Locale, page: 'confirm' | 'leave', token: string): string =>
  `${origin}${locale === 'pt-BR' ? '/pt-br' : ''}/waitlist/${page}/#t=${token}`;

export const composeConfirmationEmail = (entry: WaitlistEntry, keys: TokenKeys, origin: string): OutgoingEmail => {
  const t = TEXTS[entry.locale];
  const confirmUrl = pageUrl(origin, entry.locale, 'confirm', keys.confirmToken(entry.entryId, entry.confirmNonce));
  const leaveToken = keys.leaveToken(entry.entryId, entry.leaveNonce);
  const leaveUrl = pageUrl(origin, entry.locale, 'leave', leaveToken);
  const text = [t.heading, '', t.intro, '', `${t.button}: ${confirmUrl}`, t.expiry, '', t.ignore, '', `${t.leave}: ${leaveUrl}`, ''].join('\n');
  const html = `<!DOCTYPE html><html lang="${entry.locale}"><body style="font-family:Arial,Helvetica,sans-serif;color:#1f2933;max-width:560px;margin:0 auto;padding:24px">
<h1 style="font-size:22px">${escape(t.heading)}</h1>
<p>${escape(t.intro)}</p>
<p><a href="${escape(confirmUrl)}" style="display:inline-block;background:#2f6f4e;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none">${escape(t.button)}</a></p>
<p style="color:#52606d">${escape(t.expiry)}</p>
<p style="color:#52606d">${escape(t.ignore)}</p>
<p style="font-size:13px"><a href="${escape(leaveUrl)}">${escape(t.leave)}</a></p>
</body></html>`;
  return {
    to: entry.email,
    subject: t.subject,
    text,
    html,
    unsubscribeUrl: `${origin}/api/waitlist/v1/unsubscribe?t=${leaveToken}`,
  };
};

export const sendConfirmationEmail =
  (deps: ConfirmationEmailDeps) =>
  async (event: { readonly entryId: string }): Promise<SendOutcome> => {
    const entry = await deps.entries.findById(event.entryId);
    // Confirmed or deleted in the meantime: nothing to send. A retry of an event already sent sends the current link.
    if (!entry || entry.status !== 'pending') return 'skipped';
    await deps.mailer.send(composeConfirmationEmail(entry, deps.keys, deps.origin));
    return 'sent';
  };
