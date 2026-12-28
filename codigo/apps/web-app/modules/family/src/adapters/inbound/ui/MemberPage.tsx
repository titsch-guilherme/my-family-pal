// Detail of a member: adult profile (PerfilAdulto), dependent profile (Dependente) or pending member
// (MembroPendente). RF-IDF-FAMILIA-004 to -008, RF-IDF-MEMBRO-002/-006 to -010, RF-IDF-CONVITE-005 to -008/-014,
// RF-IDF-AUTH-008/-010. Actions follow the viewer's role (RN-IDF-MEMBRO-012); the service re-checks each one.

import {
  ActionDock,
  Avatar,
  Badge,
  Banner,
  BannerIcon,
  Button,
  Card,
  DangerZone,
  EmptyState,
  ListItem,
  ListItemContent,
  ListItemIcon,
  listItemClass,
  PasswordDialog,
  ProgressBar,
  Screen,
  avatarToneFor,
  type DangerZoneAction,
  useSnackbar,
  useWindowSizeClass,
} from '@mfp/ui';
import { useOptionalSession, useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { useCanChangePassword, useReauthentication, type PasswordConfirmationProblem } from '@mfp/web-runtime/react';
import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useFamilyUseCases } from '../../../di/family-dependencies.tsx';
import {
  dependents,
  inviteOf,
  isOnlyActiveAdult,
  isOnlyAdmin,
  normalizeName,
  otherActiveAdults,
  viewerOf,
  type FamilySummary,
  type InviteLink,
  type MemberItem,
  type MemberProfile,
  type PendingInvite,
  type Viewer,
} from '../../../domain/family.ts';
import { DataStatusProvider, DataStatusSlot, useDataScreen } from './data-screen.tsx';
import { DetailBar } from './DetailBar.tsx';
import { ConfirmDialog, NameDialog, ShareInviteDialog, type ConfirmSpec } from './dialogs.tsx';
import { DefaultsIcon, FoodIcon, HealthIcon, ShareIcon, WorkoutIcon } from './icons.tsx';
import { forgetFamily, httpStatus, problemCode, useAction, useFamilySummary, useMemberProfile, useMembers, useMyContext, usePendingInvites, writeInvite, writeMemberName, type Outcome } from './state.ts';
import { formatDate, t } from './texts.ts';
import { TrainingDefaultsSheet } from './TrainingDefaultsSheet.tsx';

interface Shared {
  readonly viewer: Viewer;
  readonly family: FamilySummary;
  readonly members: ReadonlyArray<MemberItem>;
  readonly invites: ReadonlyArray<PendingInvite>;
  readonly profile: MemberProfile;
  readonly confirm: (spec: ConfirmSpec) => void;
  readonly closeDialog: () => void;
  readonly share: (name: string, link: { url: string | null; validityDays?: number }, title?: string) => void;
  /** Same link and validity from the service (QRY-GetInviteShareLink, RF-IDF-CONVITE-006); `null` shows "unknown link". */
  readonly shareAgain: (name: string, inviteId: string, title?: string) => Promise<void>;
}

const errorText = (error: unknown): string | undefined => {
  const code = problemCode(error);
  if (!code) return undefined;
  if (code === 'invalid-name') return t.common.nameInvalid;
  return t.common.network;
};

/** Term · value list of the profile cards (`proto-facts`): 16 px below the header in PerfilAdulto, 10 px below a card title. */
function Facts(props: { readonly rows: ReadonlyArray<readonly [string, ReactNode]>; readonly gap?: 10 | 16 }) {
  return (
    <dl className="mfp-facts" style={{ marginTop: props.gap ?? 10 }}>
      {props.rows.map(([key, value]) => (
        <div key={key} style={{ display: 'contents' }}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Profile beside the list from `expanded` (FamiliaAdaptativa); below that the profile is a screen of its own. */
const useWide = (): boolean => {
  const size = useWindowSizeClass();
  return size !== 'compact' && size !== 'medium';
};

/** Profile in the detail pane (FamiliaAdaptativa): h2 title, cards, the actions side by side and the note. */
function WideDetail(props: { readonly title: ReactNode; readonly children: ReactNode; readonly actions: ReadonlyArray<ReactNode>; readonly note?: ReactNode; readonly overlays?: ReactNode }) {
  return (
    <div className="mfp-family-detail">
      <h2 className="mfp-text-h2">{props.title}</h2>
      {props.children}
      {props.actions.length > 0 ? <div className="mfp-cluster">{props.actions}</div> : null}
      {props.note}
      {props.overlays}
    </div>
  );
}

function Header(props: { readonly member: MemberItem; readonly name: string; readonly meta: string; readonly badge: ReactNode; readonly facts?: ReadonlyArray<readonly [string, ReactNode]> | undefined }) {
  return (
    <Card>
      <div className="mfp-card__header">
        <Avatar name={props.member.displayName} size="lg" tone={avatarToneFor(props.member.memberId)} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span className="mfp-text-title" style={{ display: 'block' }}>
            {props.name}
          </span>
          <span className="mfp-text-body-sm mfp-text-secondary" style={{ display: 'block' }}>
            {props.meta}
          </span>
        </span>
        {props.badge}
      </div>
      {props.facts ? <Facts rows={props.facts} gap={16} /> : null}
    </Card>
  );
}

/** Edit-name dialog shared by the three profiles (RF-IDF-MEMBRO-009, RF-IDF-CONVITE-005). */
function useRename(familyId: string, member: MemberItem, title: string, help: (value: string) => string) {
  const { rename } = useFamilyUseCases();
  const action = useAction(rename, undefined, {
    optimistic: (client, familyId: string, memberId: string, name: string) => writeMemberName(client, familyId, memberId, normalizeName(name)),
  });
  const [open, setOpen] = useState(false);
  const dialog = (
    <NameDialog
      open={open}
      title={title}
      initial={member.displayName}
      help={help}
      error={action.error}
      onClose={() => {
        action.reset();
        setOpen(false);
      }}
      onSave={async (name) => (await action.run(familyId, member.memberId, name)).ok}
    />
  );
  return { open: () => setOpen(true), dialog };
}

function AdultProfile({ viewer, family, members, profile, confirm, closeDialog }: Shared) {
  const useCases = useFamilyUseCases();
  const session = useSessionProvider();
  const navigate = useNavigate();
  const location = useLocation();
  const own = profile.memberId === viewer.memberId;
  const hasPassword = useOptionalSession().session?.user.hasPassword === true;
  const wide = useWide();
  const isAdmin = profile.role === 'admin';
  const onlyAdmin = isOnlyAdmin(family, profile.memberId);
  const onlyAdult = isOnlyActiveAdult(members, profile.memberId);
  const roleLabel = isAdmin ? t.badge.admin : t.badge.member;
  const changeRole = useAction(useCases.changeRole);
  const remove = useAction(useCases.removeMember);
  const leave = useAction(useCases.leaveFamily, (_, client) => {
    forgetFamily(client, family.name);
    navigate(routes.family.create(), { replace: true });
  });
  const deleteAccount = useAction(useCases.deleteAccount, undefined, { endsAccount: true });
  const { byPassword, byGoogleToo, confirmPassword } = useReauthentication();
  // Back from Google with another account, or refused: nothing was deleted (RF-IDF-AUTH-010 C08).
  const refused = (location.state as { reauthRefused?: boolean } | null)?.reauthRefused === true;
  const [failure, setFailure] = useState<string | undefined>(own && refused ? t.adult.reauthRefused : undefined);
  const [askingPassword, setAskingPassword] = useState(false);
  const [passwordProblem, setPasswordProblem] = useState<PasswordConfirmationProblem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const rename = useRename(family.familyId, profile, t.adult.editName, () => t.adult.editNameHelp);

  const guard = async (outcome: Promise<Outcome<unknown>>, done: () => void) => {
    const result = await outcome;
    if (result.ok) {
      closeDialog();
      done();
    } else {
      closeDialog();
      setFailure(errorText(result.error));
    }
  };
  const ask = (spec: ConfirmSpec) => {
    setFailure(undefined);
    confirm(spec);
  };

  const leaveFamily = () => {
    if (onlyAdmin && !onlyAdult) {
      return ask({
        title: t.adult.leaveBlockedTitle,
        body: t.adult.leaveBlockedBody,
        cancel: t.adult.leaveBlockedCancel,
        confirm: t.adult.leaveBlockedConfirm,
        onConfirm: () => {
          closeDialog();
          navigate(routes.family.root());
        },
      });
    }
    const done = () => undefined;
    return ask(
      onlyAdult
        ? { title: t.adult.leaveOnlyTitle, items: t.adult.leaveOnlyItems, confirm: t.adult.leaveOnlyConfirm, onConfirm: () => guard(leave.run(family.familyId), done) }
        : { title: t.adult.leaveTitle(family.name), items: t.adult.leaveItems, confirm: t.adult.leave, onConfirm: () => guard(leave.run(family.familyId), done) },
    );
  };

  const deletesFamily = onlyAdmin || onlyAdult;
  const askGoogle = () =>
    ask({
      title: t.adult.reauthTitle,
      body: t.adult.reauthBody,
      confirm: t.adult.reauthConfirm,
      onConfirm: () => session.signIn({ returnTo: location.pathname, reauthenticate: true }),
    });
  const deleteWithPassword = async (password: string) => {
    setDeleting(true);
    const problem = await confirmPassword(password);
    if (problem === 'wrong' || problem === 'too-many') {
      setPasswordProblem(problem);
      setDeleting(false);
      return;
    }
    const result = problem ? null : await deleteAccount.run();
    if (result?.ok) {
      setAskingPassword(false);
      await session.signOut();
      return;
    }
    setDeleting(false);
    setAskingPassword(false);
    setFailure(result ? errorText(result.error) : problem === 'refused' ? t.adult.reauthRefused : t.common.network);
  };
  const passwordDialog = askingPassword ? (
    <PasswordDialog
      title={t.adult.reauthTitle}
      body={t.adult.reauthPasswordBody}
      label={t.password.currentPassword}
      revealLabels={{ show: t.password.showPassword, hide: t.password.hidePassword }}
      error={passwordProblem === 'wrong' ? t.password.currentWrong : undefined}
      locked={passwordProblem === 'too-many' ? t.password.tooMany : undefined}
      links={
        <>
          <Link className="mfp-link" to={routes.auth.forgotPassword(location.pathname)} state={{ recovering: true }} style={{ alignSelf: 'flex-start' }}>
            {t.password.forgot}
          </Link>
          {byGoogleToo ? (
            <Button
              variant="outline"
              block
              disabled={deleting}
              onClick={() => {
                setAskingPassword(false);
                askGoogle();
              }}
            >
              {t.adult.reauthWithGoogle}
            </Button>
          ) : null}
        </>
      }
      cancel={t.common.cancel}
      confirm={deletesFamily ? t.adult.deleteFamilyConfirm : t.adult.deleteConfirm}
      busyLabel={t.adult.reauthDeleting}
      busy={deleting}
      onEdit={() => setPasswordProblem(null)}
      onSubmit={(password) => void deleteWithPassword(password)}
      onClose={() => setAskingPassword(false)}
    />
  ) : null;

  const removeAccount = () => {
    const onConfirm = async () => {
      const result = await deleteAccount.run();
      if (result.ok) {
        closeDialog();
        await session.signOut();
        return;
      }
      if (problemCode(result.error) === 'reauthentication-required') {
        if (!byPassword) return askGoogle();
        closeDialog();
        setPasswordProblem(null);
        return setAskingPassword(true);
      }
      closeDialog();
      setFailure(errorText(result.error));
    };
    const names = (list: ReadonlyArray<MemberItem>) => list.map((m) => m.displayName).join(', ');
    ask(
      deletesFamily
        ? {
            title: t.adult.deleteFamilyTitle,
            items: t.adult.deleteFamilyItems(family.name, names(otherActiveAdults(members, profile.memberId)), names(dependents(members))),
            confirm: t.adult.deleteFamilyConfirm,
            onConfirm,
          }
        : { title: t.adult.deleteTitle, items: t.adult.deleteItems, confirm: t.adult.deleteConfirm, onConfirm },
    );
  };

  const actions: ReactNode[] = [];
  // Zona de perigo (RN-IDF-MEMBRO-014, RF-IDF-MEMBRO-008 C03): the actions that delete data or take access away
  // leave the list and go to the last section of the profile, each with what it deletes.
  const danger: DangerZoneAction[] = [];
  if (own) {
    actions.push(
      <Button key="name" variant="outline" block={!wide} onClick={rename.open}>
        {t.adult.editName}
      </Button>,
    );
    if (isAdmin && !onlyAdmin) {
      actions.push(
        <Button
          key="demote"
          variant="outline"
          block={!wide}
          onClick={() =>
            ask({
              title: t.adult.demoteSelfTitle,
              body: t.adult.demoteSelfBody,
              confirm: t.adult.demoteSelfConfirm,
              onConfirm: () => guard(changeRole.run(family.familyId, profile.memberId, 'member'), () => navigate(routes.family.root())),
            })
          }
        >
          {t.adult.demoteSelf}
        </Button>,
      );
    }
    actions.push(
      <Button
        key="signout"
        variant="text"
        block={!wide}
        onClick={() => ask({ title: t.adult.signOutTitle, body: t.adult.signOutBody, confirm: t.common.signOut, onConfirm: () => session.signOut() })}
      >
        {t.common.signOut}
      </Button>,
    );
    danger.push(
      {
        key: 'leave',
        label: t.adult.leave,
        note: onlyAdult ? t.adult.leaveNoteOnlyAdult : onlyAdmin ? t.adult.leaveNoteLastAdmin : t.adult.leaveNote,
        onClick: leaveFamily,
      },
      { key: 'delete', label: t.adult.deleteAccount, note: onlyAdmin || onlyAdult ? t.adult.deleteNoteFamily : t.adult.deleteNote, onClick: removeAccount },
    );
  } else if (viewer.isAdmin && profile.status === 'active') {
    actions.push(
      isAdmin ? (
        <Button
          key="demote"
          variant="outline"
          block={!wide}
          onClick={() =>
            ask({
              title: t.adult.demoteTitle(profile.displayName),
              body: t.adult.demoteBody(profile.displayName),
              confirm: t.adult.demoteConfirm,
              onConfirm: () => guard(changeRole.run(family.familyId, profile.memberId, 'member'), () => undefined),
            })
          }
        >
          {t.adult.demote}
        </Button>
      ) : (
        <Button
          key="promote"
          variant="secondary"
          block={!wide}
          onClick={() =>
            ask({
              title: t.adult.promoteTitle(profile.displayName),
              body: t.adult.promoteBody(profile.displayName),
              confirm: t.adult.promote,
              onConfirm: () => guard(changeRole.run(family.familyId, profile.memberId, 'admin'), () => undefined),
            })
          }
        >
          {t.adult.promote}
        </Button>
      ),
    );
    danger.push({
      key: 'remove',
      label: t.adult.remove,
      note: t.adult.removeNote(profile.displayName),
      onClick: () =>
        ask({
          title: t.adult.removeTitle(profile.displayName),
          items: t.adult.removeItems(profile.displayName),
          confirm: t.adult.remove,
          onConfirm: () => guard(remove.run(family.familyId, profile.memberId), () => navigate(routes.family.root(), { replace: true })),
        }),
    });
  }

  const facts: Array<readonly [string, ReactNode]> = own
    ? [
        ...(profile.email ? [[t.adult.email, profile.email] as const] : []),
        [t.adult.role, roleLabel],
        [t.adult.status, t.badge.active],
        [t.adult.family, family.name],
      ]
    : [
        [t.adult.role, roleLabel],
        [t.adult.status, t.badge.active],
      ];

  const card = (
    <Card>
      <div className="mfp-card__header">
        <Avatar name={profile.displayName} size="lg" tone={avatarToneFor(profile.memberId)} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span className="mfp-text-title" style={{ display: 'block' }}>
            {own ? `${profile.displayName} ${t.common.you}` : profile.displayName}
          </span>
          <span className="mfp-text-body-sm mfp-text-secondary" style={{ display: 'block' }}>
            {own && hasPassword ? t.family.metaAdultPassword(roleLabel) : t.family.metaAdult(roleLabel)}
          </span>
        </span>
        <Badge tone="success">{t.badge.active}</Badge>
      </div>
      <Facts rows={facts} gap={16} />
    </Card>
  );
  const notes = (
    <>
      {own ? <PasswordChanged /> : null}
      {own && onlyAdmin && !onlyAdult ? <Banner tone="info">{t.adult.onlyAdminNote}</Banner> : null}
      {own && onlyAdult ? <Banner tone="info">{t.adult.onlyAdultNote}</Banner> : null}
      {failure ? (
        <Banner tone="danger" role="alert">
          {failure}
        </Banner>
      ) : null}
    </>
  );
  // Preferências (r27, IDF-P-25): one entry to the Preferências screen (language, units and navigation), after the
  // account actions and before the danger zone (PerfilAdulto and FamiliaAdaptativa).
  const preferences = own ? (
    <Link to={routes.family.preferences()} className={listItemClass()}>
      <ListItemContent title={t.preferences.title} meta={t.preferences.entryMeta} chevron />
    </Link>
  ) : null;
  const passwordItem = own ? <ChangePasswordItem /> : null;
  const dangerZone = <DangerZone title={t.adult.dangerZone} actions={danger} />;
  const privacy = own ? null : (
    <p className="mfp-text-caption mfp-text-secondary" style={{ lineHeight: 1.5 }}>
      {t.adult.privacy}
    </p>
  );

  const overlays = (
    <>
      {rename.dialog}
      {passwordDialog}
    </>
  );

  if (wide) {
    return (
      <WideDetail title={own ? t.adult.ownTitle : profile.displayName} actions={actions} note={
          <>
            {privacy ?? preferences}
            {passwordItem}
            {dangerZone}
          </>
        }
        overlays={overlays}
      >
        {card}
        {notes}
      </WideDetail>
    );
  }

  return (
    <Screen centered gap={4} topBar={<DetailBar title={own ? t.adult.ownTitle : profile.displayName} />} overlays={overlays}>
      <DataStatusSlot />
      {card}
      {notes}
      {actions.length > 0 ? <div className="mfp-stack">{actions}</div> : null}
      {privacy}
      {preferences}
      {passwordItem}
      {dangerZone}
    </Screen>
  );
}

function DependentProfile({ viewer, family, invites, profile, confirm, closeDialog, share, shareAgain }: Shared) {
  const useCases = useFamilyUseCases();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const name = profile.displayName;
  // Every active adult is guardian of every dependent (RN-IDF-MEMBRO-004, DIV-015).
  const guardian = viewer.isGuardian;
  const wide = useWide();
  const linkInvite = inviteOf(invites, profile.memberId, 'link');
  const createLink = useAction(useCases.inviteAccountLink, undefined, { saved: (client, link, familyId: string) => writeInvite(client, familyId, name, link) });
  const revoke = useAction(useCases.revokeInvite);
  const unlink = useAction(useCases.unlinkAccount);
  const convert = useAction(useCases.convertToAdult);
  const remove = useAction(useCases.removeMember);
  const [failure, setFailure] = useState<string | undefined>();
  const rename = useRename(family.familyId, profile, t.adult.editName, () => t.adult.editNameHelp);
  const session = useSessionProvider();
  const self = profile.memberId === viewer.memberId;
  const [trainingOpen, setTrainingOpen] = useState(false);

  const run = async (outcome: Promise<Outcome<unknown>>, done: () => void = () => undefined) => {
    setFailure(undefined);
    const result = await outcome;
    if (result.ok) {
      closeDialog();
      done();
    } else {
      closeDialog();
      setFailure(errorText(result.error));
    }
  };
  const shareLink = (link: InviteLink) => share(name, { url: link.url, validityDays: link.validityDays }, t.share.linkTitle);

  const linkState = profile.hasLinkedAccount ? 'linked' : linkInvite ? (linkInvite.state === 'open' ? 'pending' : 'expired') : 'none';
  const linkBadge = {
    linked: <Badge tone="success">{t.dependent.linked}</Badge>,
    pending: <Badge tone="warning">{t.dependent.linkPending}</Badge>,
    expired: <Badge tone="warning">{t.dependent.linkPending}</Badge>,
    none: <Badge>{t.dependent.noAccount}</Badge>,
  }[linkState];
  const linkBody = {
    linked: t.dependent.linkedBody(name, profile.email),
    pending: t.dependent.linkPendingBody(name, linkInvite ? formatDate(linkInvite.expiresAt) : ''),
    expired: t.dependent.linkExpiredBody(name),
    none: t.dependent.noAccountBody(name),
  }[linkState];

  const linkActions: ReactNode[] = [];
  if (guardian) {
    if (linkState === 'none') {
      linkActions.push(
        <Button key="share" block={!wide} busy={createLink.busy} onClick={async () => {
          const result = await createLink.run(family.familyId, profile.memberId);
          if (result.ok) shareLink(result.value);
          else setFailure(errorText(result.error));
        }}>
          {t.dependent.shareLink}
        </Button>,
      );
    }
    if (linkState === 'pending' && linkInvite) {
      linkActions.push(
        <Button key="again" block={!wide} onClick={() => void shareAgain(name, linkInvite.inviteId, t.share.linkTitle)}>
          {t.dependent.shareAgain}
        </Button>,
      );
    }
    if (linkState === 'expired') {
      linkActions.push(
        // A new link invite replaces the expired one; RenewInvite is only for a pending member (RN-IDF-CONVITE-009).
        <Button key="renew" block={!wide} busy={createLink.busy} onClick={async () => {
          const result = await createLink.run(family.familyId, profile.memberId);
          if (result.ok) shareLink(result.value);
          else setFailure(errorText(result.error));
        }}>
          {t.dependent.renewLink}
        </Button>,
      );
    }
    if ((linkState === 'pending' || linkState === 'expired') && linkInvite) {
      linkActions.push(
        <Button
          key="cancel"
          variant="outline"
          block={!wide}
          onClick={() =>
            confirm({
              title: t.dependent.cancelLinkTitle,
              body: t.dependent.cancelLinkBody(name),
              confirm: t.pending.cancel,
              tone: 'danger',
              onConfirm: () => run(revoke.run(family.familyId, linkInvite.inviteId)),
            })
          }
        >
          {t.dependent.cancelLink}
        </Button>,
      );
    }
    if (linkState === 'linked') {
      linkActions.push(
        <Button
          key="unlink"
          variant="outline"
          block={!wide}
          onClick={() =>
            confirm({
              title: t.dependent.unlinkTitle(name),
              body: t.dependent.unlinkBody(name),
              confirm: t.dependent.unlink,
              onConfirm: () => run(unlink.run(family.familyId, profile.memberId)),
            })
          }
        >
          {t.dependent.unlink}
        </Button>,
        <Button
          key="convert"
          variant="secondary"
          block={!wide}
          onClick={() =>
            confirm({
              title: t.dependent.convertTitle(name),
              items: t.dependent.convertItems(name),
              confirm: t.dependent.convertConfirm,
              onConfirm: () => run(convert.run(family.familyId, profile.memberId)),
            })
          }
        >
          {t.dependent.convert}
        </Button>,
      );
    }
  }

  const title = self ? `${name} ${t.common.you}` : name;
  const meta = guardian ? t.dependent.meta : t.dependent.metaOther;
  const badge = <Badge tone="info">{t.badge.dependent}</Badge>;
  // "Você controla tudo" (Dependente): display title, body and the three areas, with the module icons on the
  // phone (Dependente) and without them beside the list (FamiliaAdaptativa).
  const control = guardian ? (
    <Card titleAs="h2" displayTitle title={t.dependent.controlTitle} body={t.dependent.controlBody(name)}>
      <ul className="mfp-list mfp-list--divided" aria-label={t.dependent.manages} style={{ marginTop: 12 }}>
        {/* Router links (a plain href reloaded the page and lost the session), each filtered to the dependent
            (FL-IDF-MEMBRO-02). Macro goals have no web screen yet (MetaNutricional, module 02): they open Goals
            filtered to the dependent until it exists (ata 2026-12-13-correcao-bugs-teste-modulo-01, D1). */}
        {[
          { key: 'goals', to: routes.goals.root(profile.memberId), module: 'alimentacao' as const, icon: <FoodIcon />, title: t.dependent.goals },
          { key: 'objectives', to: routes.goals.root(profile.memberId), module: 'saude' as const, icon: <HealthIcon />, title: t.dependent.objectives },
          { key: 'workouts', to: routes.workouts.root(profile.memberId), module: 'saude' as const, icon: <WorkoutIcon />, title: t.dependent.workouts },
        ].map((item) => (
          <li key={item.key}>
            <Link to={item.to} className={listItemClass(true)}>
              <ListItemContent leading={wide ? undefined : <ListItemIcon module={item.module}>{item.icon}</ListItemIcon>} title={item.title} chevron />
            </Link>
          </li>
        ))}
        {/* RF-SAU-TREINO-019 C05: with or without a linked account, the guardian changes them. */}
        <li>
          <ListItem
            as="button"
            compact
            leading={wide ? undefined : <ListItemIcon module="saude"><DefaultsIcon /></ListItemIcon>}
            title={t.preferences.training}
            chevron
            onClick={() => setTrainingOpen(true)}
          />
        </li>
      </ul>
    </Card>
  ) : null;
  const overlays = (
    <>
      {rename.dialog}
      {trainingOpen ? <TrainingDefaultsSheet familyId={family.familyId} memberId={profile.memberId} dependentName={name} onClose={() => setTrainingOpen(false)} /> : null}
    </>
  );
  const failureBanner = failure ? (
    <Banner tone="danger" role="alert">
      {failure}
    </Banner>
  ) : null;
  const profileActions: ReactNode[] = guardian
    ? [
        <Button key="name" variant="outline" block={!wide} onClick={rename.open}>
          {t.adult.editName}
        </Button>,
        <Button
          key="remove"
          variant="danger"
          block={!wide}
          onClick={() =>
            confirm({
              title: t.dependent.removeTitle(name),
              items: t.dependent.removeItems(name),
              confirm: t.dependent.removeConfirm,
              onConfirm: () =>
                run(remove.run(family.familyId, profile.memberId), () => {
                  snackbar({ text: t.dependent.removed(name) });
                  navigate(routes.family.root(), { replace: true });
                }),
            })
          }
        >
          {t.adult.remove}
        </Button>,
      ]
    : [];
  // A dependent with a linked account signs out from their own profile (RF-IDF-AUTH-008). They do not delete the
  // account (RN-IDF-AUTH-010) nor leave the family (RN-IDF-MEMBRO-007): only the guardian unlinks or removes.
  if (self && !guardian) {
    profileActions.push(
      <Button
        key="signout"
        variant="text"
        block={!wide}
        onClick={() => confirm({ title: t.adult.signOutTitle, body: t.adult.signOutBody, confirm: t.common.signOut, onConfirm: () => session.signOut() })}
      >
        {t.common.signOut}
      </Button>,
    );
  }

  if (wide) {
    // FamiliaAdaptativa: the account situation is a fact of the profile card; its actions join the profile's.
    const accountFact = {
      linked: t.dependent.linked,
      pending: t.dependent.linkPending,
      expired: t.dependent.linkPending,
      none: (
        <>
          <span>{t.dependent.noAccount}</span> {t.dependent.optional}
        </>
      ),
    }[linkState];
    // Without a linked account the profile cannot become adult yet: the same help as on the phone, as the note.
    const note =
      guardian && linkState !== 'linked' ? (
        <p className="mfp-text-caption mfp-text-secondary" style={{ lineHeight: 1.5 }}>
          {t.dependent.convertHelp}
        </p>
      ) : undefined;
    return (
      <WideDetail title={name} actions={[...linkActions, ...profileActions]} note={note} overlays={overlays}>
        <Header member={profile} name={title} meta={meta} badge={badge} facts={guardian ? [[t.dependent.accountTitle, accountFact]] : undefined} />
        {self ? <PasswordChanged /> : null}
        {control}
        {self ? <ChangePasswordItem /> : null}
        {failureBanner}
      </WideDetail>
    );
  }

  return (
    <Screen centered gap={4} topBar={<DetailBar title={name} />} overlays={overlays}>
      <DataStatusSlot />
      <Header member={profile} name={title} meta={meta} badge={badge} />
      {self ? <PasswordChanged /> : null}
      {control}
      {guardian ? (
        <section className="mfp-card">
          <div className="mfp-card__header" style={{ justifyContent: 'space-between' }}>
            <h2 className="mfp-card__title mfp-card__title--display">
              {t.dependent.accountTitle}{' '}
              <span className="mfp-text-body-sm mfp-text-secondary" style={{ fontFamily: 'var(--mfp-font-sans)' }}>
                {t.dependent.optional}
              </span>
            </h2>
            {linkBadge}
          </div>
          <p className="mfp-card__body">{linkBody}</p>
          {linkActions.length > 0 ? (
            <div className="mfp-card__actions" style={{ flexDirection: 'column' }}>
              {linkActions}
            </div>
          ) : null}
          {linkState !== 'linked' ? (
            <p className="mfp-text-caption mfp-text-secondary" style={{ marginTop: 12, lineHeight: 1.5 }}>
              {t.dependent.convertHelp}
            </p>
          ) : null}
        </section>
      ) : null}
      {failureBanner}
      {profileActions.length > 0 ? <div className="mfp-stack">{profileActions}</div> : null}
      {self ? <ChangePasswordItem /> : null}
    </Screen>
  );
}

/** RF-IDF-SENHA-007 C01 and C02: in the own profile, only for an account with a password. */
function ChangePasswordItem() {
  return useCanChangePassword() ? (
    <Link to={routes.account.changePassword()} className={listItemClass()}>
      <ListItemContent title={t.password.profileItem} chevron />
    </Link>
  ) : null;
}

/** Back from "Trocar senha", which hands the result over in the navigation (RF-IDF-SENHA-007 C03). */
function PasswordChanged() {
  const changed = (useLocation().state as { passwordChanged?: boolean } | null)?.passwordChanged === true;
  return changed ? <Banner tone="success">{t.password.changed}</Banner> : null;
}

function PendingMember({ family, invites, profile, confirm, closeDialog, share, shareAgain }: Shared) {
  const useCases = useFamilyUseCases();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const name = profile.displayName;
  const invite = inviteOf(invites, profile.memberId, 'join');
  const expired = invite?.state === 'expired';
  const wide = useWide();
  const renew = useAction(useCases.renewInvite, undefined, { saved: (client, link, familyId: string) => writeInvite(client, familyId, name, link) });
  const revoke = useAction(useCases.revokeInvite);
  const [failure, setFailure] = useState<string | undefined>();
  const rename = useRename(family.familyId, profile, t.pending.fixName, (value) => t.pending.fixNameHelp(value));

  const primary = async () => {
    if (!invite) return;
    if (!expired) return shareAgain(name, invite.inviteId);
    const result = await renew.run(family.familyId, profile.memberId);
    if (result.ok) share(name, { url: result.value.url, validityDays: result.value.validityDays });
    else setFailure(errorText(result.error));
  };

  const situation = invite ? (expired ? t.pending.expiredOn(formatDate(invite.expiresAt)) : t.pending.validUntil(formatDate(invite.expiresAt))) : '';
  const header = (facts?: ReadonlyArray<readonly [string, ReactNode]>) => (
    <Header member={profile} name={name} meta={expired ? t.family.metaPendingExpired : t.family.metaPendingOpen} badge={<Badge tone="warning">{t.pending.pending}</Badge>} {...(facts ? { facts } : {})} />
  );
  const expiredBanner = expired ? (
    <Banner tone="warning" title={t.pending.expiredTitle} icon={<BannerIcon path="M12 7v5l3 2" />}>
      {t.pending.expiredBody(name)}
    </Banner>
  ) : null;
  const failureBanner = failure ? (
    <Banner tone="danger" role="alert">
      {failure}
    </Banner>
  ) : null;
  const fixName = (
    <Button key="name" variant="outline" block={!wide} onClick={rename.open}>
      {t.pending.fixName}
    </Button>
  );
  const cancel = invite ? (
            <Button
              key="cancel"
              variant="danger"
              block={!wide}
              onClick={() =>
                confirm({
                  title: t.pending.cancelTitle(name),
                  body: t.pending.cancelBody(name),
                  cancel: t.pending.keep,
                  confirm: t.pending.cancel,
                  tone: 'danger',
                  onConfirm: async () => {
                    const result = await revoke.run(family.familyId, invite.inviteId);
                    closeDialog();
                    if (!result.ok) return setFailure(errorText(result.error));
                    snackbar({ text: t.pending.cancelled });
                    navigate(routes.family.root(), { replace: true });
                  },
                })
              }
            >
              {t.pending.cancel}
            </Button>
  ) : null;
  const primaryLabel = expired ? t.pending.renew : t.pending.shareAgain;

  if (wide) {
    // FamiliaAdaptativa: situation and link in the profile card; the main action joins the others, side by side.
    return (
      <WideDetail
        title={name}
        actions={[
          ...(invite
            ? [
                <Button key="primary" busy={renew.busy} icon={<ShareIcon />} onClick={() => void primary()}>
                  {primaryLabel}
                </Button>,
              ]
            : []),
          fixName,
          ...(cancel ? [cancel] : []),
        ]}
        overlays={rename.dialog}
      >
        {header(invite ? (expired ? [[t.pending.situation, situation]] : [[t.pending.situation, situation], [t.pending.link, t.pending.linkHidden]]) : undefined)}
        {expiredBanner}
        {failureBanner}
      </WideDetail>
    );
  }

  return (
    <Screen
      centered
      gap={4}
      topBar={<DetailBar title={name} />}
      overlays={rename.dialog}
      dock={
        invite ? (
          <ActionDock role="group" aria-label={t.common.mainAction}>
            <Button size="lg" busy={renew.busy} icon={<ShareIcon />} onClick={() => void primary()}>
              {primaryLabel}
            </Button>
          </ActionDock>
        ) : undefined
      }
    >
      <DataStatusSlot />
      {header()}
      {expiredBanner}
      {invite ? (
        <Card title={t.pending.invite} titleAs="h2">
          <Facts
            rows={[
              [t.pending.situation, situation],
              [t.pending.link, t.pending.linkHidden],
              [t.pending.sees(name), t.pending.seesValue(name)],
            ]}
          />
        </Card>
      ) : null}
      {failureBanner}
      <div className="mfp-stack" style={{ marginTop: 4 }}>
        <p className="mfp-text-body-sm mfp-text-secondary">{expired ? t.pending.renewHelp : t.pending.shareAgainHelp}</p>
        {fixName}
        {cancel}
      </div>
    </Screen>
  );
}

export function MemberPage() {
  const { memberId = '' } = useParams();
  const useCases = useFamilyUseCases();
  const context = useMyContext();
  const viewer = context.data ? viewerOf(context.data) : null;
  const familyId = viewer?.familyId;
  const summary = useFamilySummary(familyId);
  const members = useMembers(familyId);
  const invites = usePendingInvites(familyId, viewer?.isGuardian ?? false);
  const profile = useMemberProfile(familyId, memberId);
  const data = useDataScreen([profile, members, summary, invites, context]);
  const [dialog, setDialog] = useState<ConfirmSpec | null>(null);
  const [shared, setShared] = useState<{ name: string; url: string | null; validityDays?: number; title?: string } | null>(null);

  // A 404 says the member is gone; a 403 says the person reading no longer has access to it (just removed from the
  // family): trying again would never work, so both end the same way. Any other failure (no connection, the service
  // busy) keeps what the screen already had or offers to try again: "the member may have left" there would be wrong.
  const profileStatus = profile.error ? httpStatus(profile.error) : undefined;
  if (profileStatus === 404 || profileStatus === 403) {
    return (
      <Screen centered topBar={<DetailBar title={t.member.notFound} />}>
        <EmptyState role="alert" title={t.member.notFound} body={t.member.notFoundBody} actions={<Link className="mfp-button mfp-button--outline" to={routes.family.root()}>{t.common.backToFamily}</Link>} />
      </Screen>
    );
  }
  // The profile needs the family, its members and the invites too: any of them failing with nothing read before left the
  // screen on "Carregando" for good (DIV-2491).
  const failed = [profile, summary, members, invites].filter((read) => read.error && read.data === undefined);
  if (failed.length > 0) {
    const refused = failed.some((read) => httpStatus(read.error) === 403);
    return (
      <Screen centered topBar={<DetailBar title={t.family.title} />}>
        <EmptyState
          role="alert"
          tone="danger"
          title={refused ? t.family.noAccess : t.family.loadError}
          actions={refused ? undefined : <Button onClick={() => void Promise.all(failed.map((read) => read.refetch()))}>{t.common.retry}</Button>}
        />
      </Screen>
    );
  }
  if (!viewer || !summary.data || !members.data || !profile.data || (viewer.isGuardian && !invites.data)) {
    return (
      <Screen centered>
        <ProgressBar label={t.common.loading} />
      </Screen>
    );
  }

  const shared$: Shared = {
    viewer,
    family: summary.data,
    members: members.data,
    invites: invites.data ?? [],
    profile: profile.data,
    confirm: setDialog,
    closeDialog: () => setDialog(null),
    share: (name, link, title) => setShared({ name, url: link.url, ...(link.validityDays ? { validityDays: link.validityDays } : {}), ...(title ? { title } : {}) }),
    shareAgain: async (name, inviteId, title) => {
      const url = await useCases.queries.inviteShareLink(summary.data!.familyId, inviteId).then((link) => link.url, () => null);
      setShared({ name, url, ...(title ? { title } : {}) });
    },
  };
  const view =
    profile.data.status === 'pending' ? <PendingMember {...shared$} /> : profile.data.kind === 'dependent' ? <DependentProfile {...shared$} /> : <AdultProfile {...shared$} />;
  return (
    <DataStatusProvider status={data.status}>
      {view}
      <ConfirmDialog spec={dialog} onClose={() => setDialog(null)} />
      <ShareInviteDialog
        open={!!shared}
        name={shared?.name ?? ''}
        url={shared?.url ?? null}
        {...(shared?.validityDays ? { validityDays: shared.validityDays } : {})}
        {...(shared?.title ? { title: shared.title } : {})}
        onClose={() => setShared(null)}
      />
    </DataStatusProvider>
  );
}
