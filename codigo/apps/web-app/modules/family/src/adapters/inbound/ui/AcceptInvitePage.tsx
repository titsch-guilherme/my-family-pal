// Aceitar convite no web-app, `/app/invite/:token` (ADR-0023; RF-IDF-CONVITE-004 and -009 to -014). The
// preview is public; after "Entrar com Google e aceitar" the user comes back here with `?accept=1` and the
// invite is accepted without a second click. Expired, used, cancelled and unknown links look the same.

import { Avatar, Banner, BrandLogo, Button, EmptyState, EntryScreen, ProgressBar } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { legalHref, routes, uiLocale } from '@mfp/web-navigation';
import { tellMyFamily } from '@mfp/web-networking';
import { forgetFamilyStorage } from '@mfp/web-runtime/device-storage';
import { usePasswordSignInEnabled } from '@mfp/web-runtime/react';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { useFamilyUseCases } from '../../../di/family-dependencies.tsx';
import { CURRENT_TERMS_VERSION, isOnlyActiveAdult, isOnlyAdmin, viewerOf, type InvitePreview } from '../../../domain/family.ts';
import { ConfirmDialog, type ConfirmSpec } from './dialogs.tsx';
import { CheckIcon, LinkOffIcon, PeopleIcon, WifiOffIcon } from './icons.tsx';
import { familyKeys, forgetOtherFamilies, forgetLeftFamilyName, leftFamilyName, problemCode, termsWithoutAccount, useAction, useFamilySummary, useInvitePreview, useMembers, useMyContext } from './state.ts';
import { t } from './texts.ts';

type Valid = Extract<InvitePreview, { state: 'valid' }>;

/** Entry screen of the invite (AceitarConvite): logo on top, the invite in the middle, actions at the bottom. */
function Frame(props: { readonly children: React.ReactNode; readonly actions?: React.ReactNode }) {
  return (
    <EntryScreen>
      <BrandLogo />
      <div className="mfp-stack" style={{ ['--mfp-stack-gap' as string]: 'var(--mfp-space-5)' }}>
        {props.children}
      </div>
      {props.actions ? <div className="mfp-stack">{props.actions}</div> : <span aria-hidden="true" />}
    </EntryScreen>
  );
}

function Legal() {
  const [before, terms, middle, policy, after] = t.accept.legal;
  return (
    <p className="mfp-text-caption mfp-text-secondary" style={{ textAlign: 'center', lineHeight: 1.5 }}>
      {before}
      <a className="mfp-link" href={legalHref('terms', uiLocale())} target="_blank" rel="noreferrer">
        {terms}
      </a>
      {middle}
      <a className="mfp-link" href={legalHref('privacy', uiLocale())} target="_blank" rel="noreferrer">
        {policy}
      </a>
      {after}
    </p>
  );
}

/** `inFamily`: who is already signed in and in a family is not told to sign in (AceitarConvite `outraFamilia`). */
function Intro({ preview, inFamily = false }: { readonly preview: Valid; readonly inFamily?: boolean }) {
  const link = preview.type === 'link';
  return (
    <div className="mfp-accept-hero">
      <span className="mfp-avatar-stack" aria-hidden="true">
        <Avatar name={preview.inviterFirstName} size="xl" />
        <Avatar name={preview.invitedName} size="xl" placeholder={!link} />
      </span>
      <div>
        <p className="mfp-text-label mfp-text-secondary">{link ? t.accept.linkOverline(preview.inviterFirstName) : t.accept.overline(preview.inviterFirstName)}</p>
        <h1 className="mfp-text-h1" style={{ marginTop: 6, fontSize: 30 }}>
          {link ? t.accept.linkTitle(preview.invitedName) : t.accept.title(preview.inviterFirstName)}
        </h1>
        <p className="mfp-text-body mfp-text-secondary" style={{ marginTop: 12 }}>
          {link ? t.accept.linkLead(preview.inviterFirstName) : t.accept.lead} <strong style={{ color: 'var(--mfp-text-primary)' }}>{preview.invitedName}</strong>
          {inFamily ? '.' : link ? t.accept.linkLeadEnd : t.accept.leadEnd}
        </p>
      </div>
    </div>
  );
}

function Outcome(props: { readonly tone?: 'danger' | 'success'; readonly icon: React.ReactNode; readonly title: string; readonly body: string; readonly actions: React.ReactNode }) {
  return (
    <Frame actions={props.actions}>
      <EmptyState
        {...(props.tone ? { tone: props.tone } : {})}
        illustration={props.icon}
        title={props.title}
        body={props.body}
        role={props.tone === 'danger' ? 'alert' : undefined}
        style={{ padding: 'var(--mfp-space-6) 0' }}
      />
    </Frame>
  );
}

const goToApp = <Link className="mfp-button mfp-button--outline mfp-button--lg mfp-button--block" to={routes.home.root()}>{t.accept.goToApp}</Link>;

export function AcceptInvitePage() {
  const { token = '' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { status } = useSession();
  const session = useSessionProvider();
  const useCases = useFamilyUseCases();
  // RF-IDF-SENHA-003 C07: the same invite, signing in with e-mail and password.
  const passwordSignIn = usePasswordSignInEnabled();
  const preview = useInvitePreview(token);
  const signedIn = status === 'authenticated';
  const context = useMyContext(signedIn);
  const contextReady = signedIn && (context.isSuccess || problemCode(context.error) === 'account-not-registered');
  const registered = signedIn && context.isSuccess;
  /** Who has no account yet accepts the version in force when this screen was read: its links open that text. */
  const newAccountTerms = registered ? undefined : termsWithoutAccount(context.error);
  const current = registered ? viewerOf(context.data) : null;
  const currentSummary = useFamilySummary(current?.familyId);
  const currentMembers = useMembers(current?.familyId);
  const accept = useAction(useCases.acceptInvite);
  const switchFamily = useAction(useCases.switchFamilyAndAccept);
  const [dialog, setDialog] = useState<ConfirmSpec | null>(null);
  const [outcome, setOutcome] = useState<'already' | 'unavailable' | null>(null);
  // The public preview carries no family id: a signed-in member of a family with the same name tries to accept
  // first, and the service answers "already a member" or "already in another family".
  const [mustSwitch, setMustSwitch] = useState(false);
  const autoAccepted = useRef(false);

  const client = useQueryClient();
  const [entering, setEntering] = useState(false);
  const handle = async (result: Awaited<ReturnType<typeof accept.run>>) => {
    if (result.ok) {
      // Another family was left, now or before the invite, without passing by "Criar sua família" (ADR-0038, DIV-2122).
      const left = current !== null || leftFamilyName(client, context.data) !== undefined;
      // The context is read again here, before leaving: the read waits for the version the acceptance wrote (ADR-0078).
      // Started after the screen was left, it was cancelled with the screen, and the cache kept the context of before
      // the acceptance (no family), so Família had no family to read (E2E journey 12 of 03 against dev, 2026-12-20).
      setEntering(true);
      if (left) forgetFamilyStorage();
      // By this page, so the next read of the context finds nothing changed and this screen stays until it leaves.
      tellMyFamily({ familyId: result.value.familyId ?? null });
      // With a family left behind it starts from nothing: a read that fails must not leave the old one in its place.
      const own = { queryKey: familyKeys.context, exact: true };
      await (left ? client.resetQueries(own) : client.refetchQueries(own)).catch(() => undefined);
      if (left) {
        // Only now: this screen was still reading the summary and the members of that family.
        forgetOtherFamilies(client, result.value.familyId ?? null);
        forgetLeftFamilyName(client);
      }
      return navigate(routes.home.root(), { replace: true, state: { joinedFamily: true } });
    }
    const code = problemCode(result.error);
    if (code === 'already-member-of-this-family') setOutcome('already');
    else if (code === 'invite-unavailable' || code === 'invite-already-used') setOutcome('unavailable');
    else if (code === 'already-in-family') setMustSwitch(true);
    // Another version came into force with the screen open: nothing was accepted, and the next click sends the new one.
    else if (code === 'terms-version-outdated') await context.refetch();
    return undefined;
  };
  const accepting = accept.busy || entering;
  const doAccept = async () => (accepting ? undefined : handle(await accept.run(token, { newAccountTerms })));

  const currentName = currentSummary.data?.name ?? context.data?.family?.name;
  const sameName = preview.data?.state === 'valid' && preview.data.familyName === currentName;
  const inOtherFamily = !!current && preview.data?.state === 'valid' && (mustSwitch || !sameName);
  useEffect(() => {
    if (autoAccepted.current || params.get('accept') !== '1' || !contextReady || preview.data?.state !== 'valid' || inOtherFamily) return;
    autoAccepted.current = true;
    // The account may have been started in this invite a day ago (the code of "Criar conta"): a version other than this
    // build's is not accepted for the person, who reads it from here and clicks "Aceitar" (DIV-2765).
    if (newAccountTerms === undefined || newAccountTerms === CURRENT_TERMS_VERSION) void doAccept();
  });

  if (preview.isPending || (signedIn && !contextReady && !context.error)) {
    return (
      <Frame>
        {/* AceitarConvite `carregando`: a thin bar on the top edge of the window. */}
        <ProgressBar label={t.accept.loading} style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 4, borderRadius: 0 }} />
      </Frame>
    );
  }
  if (preview.error) {
    return <Outcome icon={<WifiOffIcon />} title={t.accept.networkTitle} body={t.accept.networkBody} actions={<Button size="lg" block onClick={() => void preview.refetch()}>{t.common.retry}</Button>} />;
  }
  if (outcome === 'already' && signedIn) {
    return (
      <Outcome
        tone="success"
        icon={<CheckIcon />}
        title={t.accept.alreadyTitle}
        body={t.accept.alreadyBody}
        actions={<Link className="mfp-button mfp-button--primary mfp-button--lg mfp-button--block" to={routes.home.root()}>{t.accept.goHome}</Link>}
      />
    );
  }
  if (preview.data.state === 'unavailable' || outcome === 'unavailable') {
    return <Outcome tone="danger" icon={<LinkOffIcon />} title={t.accept.unavailableTitle} body={t.accept.unavailableBody} actions={goToApp} />;
  }
  const valid = preview.data;
  const link = valid.type === 'link';

  if (!signedIn) {
    return (
      <Frame
        actions={
          <>
            <Button
              variant="google"
              size="lg"
              block
              onClick={() => void session.signIn({ returnTo: `${routes.family.acceptInvite(token)}?accept=1` })}
            >
              {link ? t.accept.signInAndLink : t.accept.signInAndAccept}
            </Button>
            {passwordSignIn ? (
              <Link
                className="mfp-button mfp-button--outline mfp-button--lg mfp-button--block"
                to={routes.auth.signIn(`${routes.family.acceptInvite(token)}?accept=1`)}
                state={{ inviter: valid.inviterFirstName }}
              >
                {t.password.inviteAccept}
              </Link>
            ) : null}
            <Legal />
          </>
        }
      >
        <Intro preview={valid} />
      </Frame>
    );
  }

  // Signed in and already in a family.
  if (inOtherFamily && current) {
    const familyName = currentSummary.data?.name ?? context.data?.family?.name ?? '';
    if (link) {
      return (
        <Outcome
          icon={<PeopleIcon />}
          title={t.accept.linkInFamilyTitle}
          body={t.accept.linkInFamilyBody(valid.invitedName)}
          actions={
            <>
              <Button variant="google" size="lg" block onClick={() => void session.signOut({ stayOnPage: true }).then(() => session.signIn({ returnTo: routes.family.acceptInvite(token), chooseAccount: true }))}>
                {t.accept.otherAccount}
              </Button>
              <Link className="mfp-button mfp-button--text mfp-button--block" to={routes.home.root()}>
                {t.accept.goToApp}
              </Link>
            </>
          }
        />
      );
    }
    const members = currentMembers.data ?? [];
    const summary = currentSummary.data;
    const onlyAdult = isOnlyActiveAdult(members, current.memberId);
    const blocked = !!summary && isOnlyAdmin(summary, current.memberId) && !onlyAdult;
    if (blocked) {
      return (
        <Frame
          actions={
            <>
              <Link className="mfp-button mfp-button--secondary mfp-button--lg mfp-button--block" to={routes.family.root()}>
                {t.accept.openMembers}
              </Link>
              <Link className="mfp-button mfp-button--outline mfp-button--lg mfp-button--block" to={routes.home.root()}>
                {t.accept.keep}
              </Link>
            </>
          }
        >
          <Intro preview={valid} inFamily />
          <Banner tone="warning" title={t.accept.blockedTitle}>
            {t.accept.blockedBody(familyName)}
          </Banner>
        </Frame>
      );
    }
    const confirmSwitch = async () => {
      const result = await switchFamily.run(token);
      setDialog(null);
      await handle(result);
    };
    return (
      <Frame
        actions={
          <>
            <Button
              variant="danger"
              size="lg"
              block
              disabled={!summary}
              onClick={() =>
                setDialog(
                  onlyAdult
                    ? { title: t.accept.switchOnlyTitle(familyName), items: t.accept.switchOnlyItems(familyName, valid.inviterFirstName), confirm: t.accept.switchOnlyConfirm(familyName), onConfirm: confirmSwitch }
                    : { title: t.accept.switchTitle(familyName, valid.inviterFirstName), items: t.accept.switchItems(familyName, valid.inviterFirstName, valid.invitedName), confirm: t.accept.switchConfirm, onConfirm: confirmSwitch },
                )
              }
            >
              {t.accept.switch}
            </Button>
            <Link className="mfp-button mfp-button--outline mfp-button--lg mfp-button--block" to={routes.home.root()}>
              {t.accept.keep}
            </Link>
          </>
        }
      >
        <Intro preview={valid} inFamily />
        <Banner tone="warning" title={t.accept.otherTitle(familyName)}>
          {t.accept.otherBody}
        </Banner>
        {switchFamily.error ? <Banner tone="danger" role="alert">{t.common.network}</Banner> : null}
        <ConfirmDialog spec={dialog} onClose={() => setDialog(null)} />
      </Frame>
    );
  }

  return (
    <Frame
      actions={
        <>
          <Button size="lg" block busy={accepting} onClick={() => void doAccept()}>
            {link ? t.accept.link : t.accept.accept}
          </Button>
          {registered ? null : <Legal />}
        </>
      }
    >
      <Intro preview={valid} />
      {accept.error && !outcome ? (
        <Banner tone="danger" role="alert">
          {t.common.network}
        </Banner>
      ) : null}
    </Frame>
  );
}
