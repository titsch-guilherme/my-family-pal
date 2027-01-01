// Tela Família (RF-IDF-FAMILIA-002/-003, RF-IDF-CONVITE-003, RF-IDF-MEMBRO-010): list of members and, from
// `expanded` width, list-detail with the profile on the right (FamiliaAdaptativa). "Adicionar membro" sits in
// the ActionDock for admins (decision 13 of the module's design). "Sobre o app" closes the list for everyone, whatever
// the role or the state of the list (RF-IDF-SOBRE-001).

import { ActionDock, ASSISTIVE_ONLY, Avatar, avatarToneFor, Badge, Button, EmptyState, FirstLoad, IconButton, isWaitingForNetwork, ListItemContent, PullToRefresh, SkeletonList, RefreshIcon, Screen, TopBar, listItemClass, useWindowSizeClass } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useMatch } from 'react-router';
import { useFamilyUseCases } from '../../../di/family-dependencies.tsx';
import { badgeOf, inviteOf, viewerOf, type MemberItem, type PendingInvite, type Viewer } from '../../../domain/family.ts';
import { forgetAddMemberDraft } from './add-member-draft.ts';
import { AboutEntry, usePrefetchLicenses } from './AboutPage.tsx';
import { PreferencesEntry } from './PreferencesPage.tsx';
import { useDataScreen } from './data-screen.tsx';
import { NameDialog } from './dialogs.tsx';
import { EditIcon, PeopleIcon, PlusIcon } from './icons.tsx';
import { httpStatus, useAction, useFamilySummary, useMembers, useMyContext, usePendingInvites, useRefetchOpenProfiles } from './state.ts';
import { t } from './texts.ts';

const BADGE = {
  active: { tone: 'success', label: t.badge.active },
  pending: { tone: 'warning', label: t.badge.pending },
  dependent: { tone: 'info', label: t.badge.dependent },
} as const;

export const metaOf = (member: MemberItem, viewer: Viewer, invites: ReadonlyArray<PendingInvite>): string => {
  // Dependent with a linked account (InicioDependente, state `familia`; RF-APP-NAV-008, RF-IDF-MEMBRO-005).
  if (viewer.isDependent) {
    if (member.memberId === viewer.memberId) return t.family.metaDependentLinkedSelf;
    if (member.kind === 'dependent') return t.family.metaDependent;
    // Every active adult is the dependent's guardian (RN-IDF-MEMBRO-004, DIV-015).
    return member.role === 'admin' ? t.family.metaYourGuardian : t.family.metaMemberGuardian;
  }
  if (member.status === 'pending') return inviteOf(invites, member.memberId, 'join')?.state === 'expired' ? t.family.metaPendingExpired : t.family.metaPendingOpen;
  if (member.kind === 'dependent') return member.isGuardianOf || viewer.isGuardian ? t.family.metaDependentGuardian : t.family.metaDependent;
  return t.family.metaAdult(member.role === 'admin' ? t.badge.admin : t.badge.member);
};

function MemberRow(props: { readonly member: MemberItem; readonly viewer: Viewer; readonly invites: ReadonlyArray<PendingInvite> }) {
  const { member, viewer } = props;
  const self = member.memberId === viewer.memberId;
  const badge = BADGE[badgeOf(member)];
  const content = (
    <ListItemContent
      leading={<Avatar name={member.displayName} tone={avatarToneFor(member.memberId)} />}
      title={self ? `${member.displayName} ${t.common.you}` : member.displayName}
      meta={metaOf(member, viewer, props.invites)}
      trailing={viewer.isDependent && !(self && member.kind === 'dependent') ? undefined : <Badge tone={badge.tone}>{badge.label}</Badge>}
    />
  );
  // A dependent opens only his own profile (RN-IDF-MEMBRO-012); everyone else opens any visible member.
  const opens = !viewer.isDependent || self;
  return (
    <li>
      {opens ? (
        <NavLink to={routes.family.member(member.memberId)} className={listItemClass()}>
          {content}
        </NavLink>
      ) : (
        <div className={listItemClass()}>{content}</div>
      )}
    </li>
  );
}

export function FamilyPage() {
  const context = useMyContext();
  const viewer = context.data ? viewerOf(context.data) : null;
  const familyId = viewer?.familyId;
  const summary = useFamilySummary(familyId);
  const members = useMembers(familyId);
  const invites = usePendingInvites(familyId, viewer?.isGuardian ?? false);
  const useCases = useFamilyUseCases();
  const rename = useAction(useCases.renameFamily);
  const [renaming, setRenaming] = useState(false);
  const detail = useMatch({ path: '/family/:section/*' });
  const adding = useMatch({ path: '/family/add' });
  const about = useMatch({ path: '/family/about/*' });
  // Leaving "Adicionar membro" for another screen of Family ends what was being typed; another destination does not.
  useEffect(() => {
    if (!adding) forgetAddMemberDraft();
  }, [adding]);
  const size = useWindowSizeClass();
  const wide = size !== 'compact' && size !== 'medium';
  const data = useDataScreen([members, summary, invites, context]);
  const refetchOpenProfiles = useRefetchOpenProfiles(familyId);
  const refresh = () => {
    refetchOpenProfiles();
    return data.refresh();
  };
  usePrefetchLicenses();

  // About the app is bundled with the app: it opens while the family loads, fails or is offline (RF-IDF-SOBRE-002 C04).
  // Same element positions as the compact layout below, so the page is kept (not remounted) when the family arrives.
  if (about && (context.isPending || context.error)) {
    return (
      <div className="mfp-list-detail" data-pane="detail">
        {null}
        <section className="mfp-list-detail__detail">
          <Outlet />
        </section>
        {null}
      </div>
    );
  }
  // Opened or reloaded offline: the first read waits for the network (nothing is kept between reloads,
  // RN-APP-DADOS-002). The screen says so and loads by itself when the connection is back (RN-APP-DADOS-004).
  if (isWaitingForNetwork(context)) return <EmptyState role="status" title={t.data.offlineAction} />;
  // First load: nothing for 300 ms, then the skeleton of the member list (RF-APP-DADOS-001 C02 to C04, RN-APP-DADOS-007).
  // The screen keeps its frame (title, margins and "Sobre o app") while the family itself is not known yet.
  if (context.isPending) {
    return (
      <Screen className={wide ? 'mfp-family-wide' : undefined} aria-labelledby="family-title" topBar={<TopBar large id="family-title" title={t.family.title} />}>
        <FirstLoad loading skeleton={<SkeletonList label={t.family.loading} />} />
        <AboutEntry />
      </Screen>
    );
  }
  // Read again with the family on screen, a failure that passes (the service busy) keeps it: only a refusal (403, 404)
  // or a first read that failed takes the screen (DIV-2491). The refusal can come from the family or its members while
  // the context is the read that fails: who was removed does not keep seeing the family.
  const refused = [context, summary, members].some((read) => [403, 404].includes(httpStatus(read.error) ?? 0));
  if (context.error && (!context.data || refused)) {
    return <EmptyState role="alert" tone="danger" title={t.family.loadError} actions={<Button onClick={() => void context.refetch()}>{t.common.retry}</Button>} />;
  }
  if (!viewer || !familyId) return <Navigate to={routes.family.create()} replace />;

  // A refresh that fails keeps what was on screen (the banner says it failed, RN-APP-DADOS-004): only a part with no
  // data shows its own error.
  const error = (members.data === undefined ? members.error : null) ?? (summary.data === undefined ? summary.error : null);
  // The error can be of the family or of its members: each one that has no data is read again (DIV-2801).
  const retry = () => {
    for (const read of [members, summary]) if (read.data === undefined) void read.refetch();
  };
  const familyName = summary.data?.name ?? context.data.family?.name ?? '';
  // A dependent sees only the members' names: no pending invites (RF-APP-NAV-008, RF-IDF-MEMBRO-005).
  // InicioDependente (`familia`) lists the adults first and the dependent herself last.
  const visible = (members.data ?? []).filter((m) => !viewer.isDependent || m.status !== 'pending');
  const list = viewer.isDependent ? [...visible.filter((m) => m.memberId !== viewer.memberId), ...visible.filter((m) => m.memberId === viewer.memberId)] : visible;

  const topBar = (
    <TopBar
      large
      id="family-title"
      overline={familyName}
      title={t.family.title}
      actions={
        <>
          {/* From expanded on screen; below it, for screen readers and the keyboard only (RN-APP-DADOS-003). */}
          <IconButton label={t.data.refresh} className={wide ? undefined : ASSISTIVE_ONLY} aria-disabled={data.refreshing || members.isPending || undefined} onClick={refresh}>
            <RefreshIcon />
          </IconButton>
          {viewer.isAdmin ? (
            <IconButton label={t.family.rename} aria-disabled={!data.online || undefined} onClick={data.guard(() => setRenaming(true))}>
              <EditIcon />
            </IconButton>
          ) : null}
        </>
      }
    />
  );
  // FamiliaAdaptativa: "Adicionar membro" in the bottom dock at every size (`--with-tabbar`), right-aligned from medium.
  // A member without the admin role adds only dependents: "Adicionar dependente" (Familia `membro`, DIV-015).
  const addLabel = viewer.isAdmin ? t.family.add : t.family.addDependent;
  const dock = viewer.isGuardian ? (
    <ActionDock aria-label={t.common.mainAction} role="group" withTabBar>
      {data.online ? (
        <Link to={routes.family.add()} className="mfp-button mfp-button--primary mfp-button--lg">
          <span className="mfp-button__icon" aria-hidden="true">
            <PlusIcon />
          </span>
          {addLabel}
        </Link>
      ) : (
        <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" aria-disabled="true" onClick={data.guard(() => undefined)}>
          <span className="mfp-button__icon" aria-hidden="true">
            <PlusIcon />
          </span>
          {addLabel}
        </button>
      )}
    </ActionDock>
  ) : undefined;
  const waitingMembers = isWaitingForNetwork(members);
  const listBody = waitingMembers ? (
    <EmptyState role="status" title={t.data.offlineAction} />
  ) : error ? (
    <EmptyState
      role="alert"
      tone="danger"
      title={httpStatus(error) === 403 ? t.family.noAccess : t.family.loadError}
      actions={httpStatus(error) === 403 ? undefined : <Button onClick={retry}>{t.common.retry}</Button>}
    />
  ) : members.isPending ? (
    <FirstLoad loading skeleton={<SkeletonList label={t.family.loading} />} />
  ) : (
    <PullToRefresh onRefresh={refresh} refreshing={data.refreshing} label={t.data.refreshing}>
      <p className="mfp-text-body-sm mfp-text-secondary">
        {viewer.isAdmin ? t.family.adminHelp : viewer.isDependent ? t.family.dependentViewIntro : t.family.memberHelp}
      </p>
      <ul className="mfp-list" aria-label={t.family.listLabel}>
        {list.map((member) => (
          <MemberRow key={member.memberId} member={member} viewer={viewer} invites={invites.data ?? []} />
        ))}
      </ul>
    </PullToRefresh>
  );
  const nameDialog = (
    <NameDialog
      open={renaming}
      title={t.family.renameTitle}
      initial={familyName}
      help={() => t.family.renameHelp}
      error={rename.error}
      onClose={() => {
        rename.reset();
        setRenaming(false);
      }}
      onSave={async (name) => (await rename.run(familyId, name)).ok}
    />
  );

  // Expanded and up (FamiliaAdaptativa, decision of 2026-12-11): one TopBar over both panes, list of 360 px and
  // the profile beside it in one scrolling area, dock at the bottom of the screen.
  // Adicionar membro from expanded (Convite): the family list on the left, with the new member selected, and the
  // form with its own TopBar and dock on the right.
  if (wide && adding) {
    return (
      <div className="mfp-family-add">
        <aside className="mfp-family-add__list" aria-label={t.family.listLabel}>
          <p className="mfp-text-label mfp-text-secondary" style={{ margin: '8px 0' }}>
            {familyName}
          </p>
          <ul className="mfp-list" aria-label={t.family.listLabel}>
            {list.map((member) => (
              <MemberRow key={member.memberId} member={member} viewer={viewer} invites={invites.data ?? []} />
            ))}
            <li>
              <div className={listItemClass(false, undefined, true)} aria-current="true">
                <ListItemContent
                  leading={
                    <span className="mfp-avatar mfp-avatar--placeholder" aria-hidden="true">
                      +
                    </span>
                  }
                  title={t.add.newMember}
                  meta={t.add.newMemberMeta}
                />
              </div>
            </li>
          </ul>
        </aside>
        <section className="mfp-family-add__detail">
          <Outlet />
        </section>
        {nameDialog}
      </div>
    );
  }

  if (wide) {
    return (
      <section className="mfp-pane mfp-family-wide" aria-labelledby="family-title">
        {topBar}
        <div className="mfp-family-wide__panes">
          <div className="mfp-list-detail" data-pane={detail ? 'detail' : 'list'}>
            <section className="mfp-list-detail__list" aria-label={t.family.listLabel}>
              {members.isPending ? null : data.status}
              {listBody}
              {viewer.isDependent ? <PreferencesEntry /> : null}
              <AboutEntry />
            </section>
            <section className="mfp-list-detail__detail">
              {detail ? <Outlet /> : <EmptyState illustration={<PeopleIcon />} title={t.family.chooseMember} body={t.family.chooseMemberBodyWide} />}
            </section>
          </div>
        </div>
        {dock}
        {nameDialog}
      </section>
    );
  }

  return (
    <div className="mfp-list-detail" data-pane={detail ? 'detail' : 'list'}>
      <Screen className="mfp-list-detail__list" aria-labelledby="family-title" topBar={topBar} dock={dock}>
        {members.isPending ? null : data.status}
        {listBody}
        {viewer.isDependent ? <PreferencesEntry /> : null}
        <AboutEntry />
      </Screen>
      <section className="mfp-list-detail__detail">{detail ? <Outlet /> : null}</section>
      {nameDialog}
    </div>
  );
}
