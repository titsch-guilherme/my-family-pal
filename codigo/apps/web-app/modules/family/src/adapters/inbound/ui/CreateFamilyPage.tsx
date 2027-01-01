// Create your family (RF-IDF-FAMILIA-001/-003, RF-IDF-AUTH-005/-008): for whoever signs in without a family and
// without an invite. The field comes filled with "Família de {primeiro nome}"; empty name disables the button.

import { Avatar, Banner, BannerIcon, BrandLogo, Button, Dialog, EmptyState, EntryScreen, Field, ProgressBar } from '@mfp/ui';
import { useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { forgetFamilyStorage } from '@mfp/web-runtime/device-storage';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useFamilyUseCases } from '../../../di/family-dependencies.tsx';
import { NAME_MAX_LENGTH, firstName, isValidName, normalizeName } from '../../../domain/family.ts';
import { SETTLE_DELAYS_MS, enterFamily, forgetOtherFamilies, leftFamilyName, problemCode, useAction, useMyContext } from './state.ts';
import { useQueryClient } from '@tanstack/react-query';
import { t } from './texts.ts';

/** The link of "Tem um convite?" (CriarFamilia). */
const LINK = 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1';

export function CreateFamilyPage() {
  const context = useMyContext();
  const useCases = useFamilyUseCases();
  const session = useSessionProvider();
  const navigate = useNavigate();
  const client = useQueryClient();
  const left = leftFamilyName(client, context.data);
  // Whoever left the family, or was removed from it, lands here: nothing of it stays in this browser (ADR-0038).
  // Going straight to another family by an invite is in AcceptInvitePage.
  useEffect(() => {
    if (!left) return;
    forgetFamilyStorage();
    forgetOtherFamilies(client, null);
  }, [client, left]);
  const [name, setName] = useState<string | null>(null);
  const create = useAction(useCases.createFamily, (created, client) => enterFamily(client, created, normalizeName(name ?? '')));
  const [signingOut, setSigningOut] = useState(false);
  const submitted = useRef(false);
  const first = firstName(context.data?.displayName ?? '');
  useEffect(() => {
    if (name === null && context.data) setName(t.create.defaultName(first));
  }, [context.data, first, name]);

  // The terms were accepted on this visit and the read model does not have the account yet: sending the person back
  // to the terms left them there, with the account created and no notice (E2E journey 01 against dev, 2026-12-14:
  // the projection took 9.5 s). The read is tried again with the settle waits, the screen loading; after the last
  // one it is a failed load, with "Tentar de novo".
  const accountCreated = (useLocation().state as { accountCreated?: boolean } | null)?.accountCreated === true;
  const noAccount = problemCode(context.error) === 'account-not-registered';
  const [waits, setWaits] = useState(0);
  const refetch = context.refetch;
  useEffect(() => {
    if (!accountCreated || !noAccount || waits >= SETTLE_DELAYS_MS.length) return undefined;
    const timer = setTimeout(() => {
      void refetch().finally(() => setWaits((n) => n + 1));
    }, SETTLE_DELAYS_MS[waits]);
    return () => clearTimeout(timer);
  }, [accountCreated, noAccount, waits, refetch]);
  const waiting = accountCreated && noAccount && (waits < SETTLE_DELAYS_MS.length || context.isFetching);

  if (context.isPending || waiting) {
    return (
      <EntryScreen top={<BrandLogo />}>
        <ProgressBar label={t.common.loading} />
      </EntryScreen>
    );
  }
  // Without the context there is no name to greet or suggest: any other failed read used to open the form empty, with
  // the button off and no notice (DIV-1182). A failed new read keeps the form, with what was already read.
  const loadFailed = !!context.error && !noAccount && !context.data;
  if (loadFailed || (noAccount && accountCreated)) {
    return (
      <EntryScreen top={<BrandLogo />}>
        <EmptyState
          role="alert"
          tone="danger"
          title={loadFailed ? t.common.network : t.create.error}
          actions={
            <Button
              onClick={() => {
                setWaits(0);
                void refetch();
              }}
            >
              {t.common.retry}
            </Button>
          }
        />
      </EntryScreen>
    );
  }
  if (noAccount) return <Navigate to={routes.account.terms()} replace />;
  if (context.data?.family && !submitted.current) return <Navigate to={routes.family.root()} replace />;
  const value = name ?? '';

  const submit = async () => {
    if (!isValidName(value) || create.busy) return;
    submitted.current = true;
    const result = await create.run(value);
    submitted.current = result.ok;
    if (result.ok) navigate(routes.home.root(), { replace: true, state: { familyCreated: true } });
  };

  return (
    <EntryScreen>
      <div className="mfp-entry__brand-row">
        <BrandLogo />
        <Link to={routes.account.profile()} className="mfp-icon-button" aria-label={t.create.profile(first)}>
          <Avatar name={first} size="sm" />
        </Link>
      </div>
      <form
        id="create-family-form"
        className="mfp-stack"
        style={{ ['--mfp-stack-gap' as string]: 'var(--mfp-space-5)' }}
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        {left ? <Banner tone="warning">{t.create.left(left)}</Banner> : null}
        <div>
          <p className="mfp-text-label mfp-text-secondary">{t.create.hello(first)}</p>
          <h1 className="mfp-text-h1" style={{ marginTop: 6 }}>
            {t.create.title}
          </h1>
          <p className="mfp-text-body mfp-text-secondary" style={{ marginTop: 10 }}>
            {t.create.lead}
          </p>
        </div>
        <Field label={t.create.nameLabel} value={value} maxLength={NAME_MAX_LENGTH} onChange={(event) => setName(event.target.value)} help={t.create.nameHelp} enterKeyHint="done" />
        <Banner tone="info" icon={<BannerIcon circle={false} path={LINK} />} title={t.create.inviteTitle}>
          {t.create.inviteBody}
        </Banner>
      </form>
      <div className="mfp-stack">
        {create.error ? (
          <Banner tone="danger" role="alert">
            {problemCode(create.error) === 'invalid-name' ? t.common.nameInvalid : t.create.error}
          </Banner>
        ) : null}
        <Button type="submit" form="create-family-form" size="lg" block disabled={!isValidName(value)} busy={create.busy}>
          {create.busy ? t.create.submitting : t.create.submit}
        </Button>
        <Button variant="text" block onClick={() => setSigningOut(true)}>
          {t.common.signOut}
        </Button>
      </div>
      <Dialog
        open={signingOut}
        title={t.create.signOutTitle}
        body={t.create.signOutBody}
        onClose={() => setSigningOut(false)}
        actions={
          <>
            <Button variant="text" onClick={() => setSigningOut(false)}>
              {t.common.cancel}
            </Button>
            <Button onClick={() => void session.signOut()}>{t.common.signOut}</Button>
          </>
        }
      />
    </EntryScreen>
  );
}
