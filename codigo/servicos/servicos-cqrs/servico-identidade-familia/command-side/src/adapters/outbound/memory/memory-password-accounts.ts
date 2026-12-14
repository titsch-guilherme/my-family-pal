// In-memory user pool for local runs and tests of e-mail and password sign-in (ADR-0067: never in a Lambda bundle).
import { DomainError } from '@mfp/service-kit/errors';
import type { AccountNotices, CodeRequestCounter, NewPasswordAccount, PasswordAccounts, PurgeResult } from '../../../ports/password-accounts.ts';

interface Account {
  password: string;
  readonly account: NewPasswordAccount;
  resetCode?: string;
  signedOut: number;
}

export class MemoryPasswordAccounts implements PasswordAccounts {
  readonly accounts = new Map<string, Account>();
  /** Access token -> e-mail of a signed-in password session. */
  readonly sessions = new Map<string, string>();
  readonly signUps: NewPasswordAccount[] = [];
  /** E-mail -> creation of the accounts still waiting for their code (tests seed it). */
  readonly unconfirmed = new Map<string, Date>();
  /** Code e-mails asked for, with the metadata the trigger would check. */
  readonly codeRequests: { kind: 'resend' | 'reset'; email: string; clientMetadata: Readonly<Record<string, string>> }[] = [];

  async signUp(account: NewPasswordAccount): Promise<'created' | 'exists' | 'pending'> {
    this.signUps.push(account);
    if (this.accounts.has(account.email)) return 'exists';
    this.accounts.set(account.email, { password: account.password, account, signedOut: 0 });
    return 'created';
  }

  async purgeUnconfirmed(createdBefore: Date): Promise<PurgeResult> {
    let deleted = 0;
    const listed = this.unconfirmed.size;
    for (const [email, created] of this.unconfirmed) {
      if (created.getTime() >= createdBefore.getTime()) continue;
      this.unconfirmed.delete(email);
      this.accounts.delete(email);
      deleted += 1;
    }
    return { listed, deleted, failed: 0 };
  }

  async resendSignUpCode(email: string, clientMetadata: Readonly<Record<string, string>>): Promise<void> {
    this.codeRequests.push({ kind: 'resend', email, clientMetadata });
  }

  async requestPasswordCode(email: string, clientMetadata: Readonly<Record<string, string>>): Promise<void> {
    this.codeRequests.push({ kind: 'reset', email, clientMetadata });
  }

  async confirmReset(email: string, code: string, password: string): Promise<void> {
    const entry = this.accounts.get(email);
    if (!entry?.resetCode || entry.resetCode !== code) throw new DomainError('code-mismatch', 'The code is not correct.', 400);
    entry.password = password;
    delete entry.resetCode;
  }

  async changePassword(accessToken: string, currentPassword: string, newPassword: string): Promise<void> {
    const email = this.sessions.get(accessToken);
    const entry = email ? this.accounts.get(email) : undefined;
    if (!entry || entry.password !== currentPassword) throw new DomainError('current-password-incorrect', 'The current password is not correct.', 400);
    entry.password = newPassword;
  }

  async signOutEverywhere(email: string): Promise<void> {
    const entry = this.accounts.get(email);
    if (entry) entry.signedOut += 1;
  }

  async signOutWithToken(accessToken: string): Promise<void> {
    const email = this.sessions.get(accessToken);
    if (email) await this.signOutEverywhere(email);
  }
}

export class MemoryCodeRequestCounter implements CodeRequestCounter {
  readonly hits = new Map<string, number>();

  async hit(key: string, windowStart: Date): Promise<number> {
    const id = `${key}#${windowStart.getTime()}`;
    const next = (this.hits.get(id) ?? 0) + 1;
    this.hits.set(id, next);
    return next;
  }

  async count(key: string, windowStart: Date): Promise<number> {
    return this.hits.get(`${key}#${windowStart.getTime()}`) ?? 0;
  }
}

export class MemoryAccountNotices implements AccountNotices {
  readonly sent: { email: string; locale: string }[] = [];

  async accountExists(email: string, locale: string): Promise<void> {
    this.sent.push({ email, locale });
  }
}
