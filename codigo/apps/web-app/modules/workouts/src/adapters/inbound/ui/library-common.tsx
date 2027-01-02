// Pieces shared by the TreinosPlano and BibliotecaExercicios screens: icons (same paths as the approved prototypes),
// the TopBar, the health header (sections, whose workouts, guardian banner), the member in the URL and the queries.

import { Avatar, Banner, Button, EmptyState, FirstLoad, ProgressBar, Screen, SkeletonList, TopBar, iconButtonClass, useOnlineStatus, type AvatarTone } from '@mfp/ui';
import { DestinationSectionNav, useAskedMember } from '@mfp/web-navigation/react';
import { useMutation, useQuery, useQueryClient, type QueryClient, type UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useLibraryUseCases } from '../../../di/workouts-dependencies.tsx';
import { visibleMembers } from '../../../domain/members.ts';
import type { Household, Member } from '../../../domain/workouts.ts';
import { t } from './texts.ts';
import './library.css';

const icon = (d: string, base?: string) =>
  function Icon(props: { readonly className?: string }) {
    const className = [base, props.className].filter(Boolean).join(' ') || undefined;
    return (
      <svg className={className} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    );
  };

export const BackIcon = icon('M15 6l-6 6 6 6');
export const MoreIcon = icon('M5 12h.01M12 12h.01M19 12h.01');
export const SearchIcon = icon('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-4.3-4.3');
export const HandleIcon = icon('M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01', 'tp-handle');
export const BarbellIcon = icon('M5 7v10M8 8v8M16 8v8M19 7v10M2.5 12h19');
export const MachineIcon = icon('M5 21V4M19 21V4M5 8h14M9 8v7h6V8M9 15v6');
export const DumbbellIcon = icon('M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11');
export const BodyIcon = icon('M12 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4M12 8.5v6.5M7.5 11h9M9 21l3-6 3 6');
export const FiltersIcon = icon('M4 6h16M7 12h10M10 18h4');
export const PlusIcon = icon('M12 5v14M5 12h14');
export const LinkIcon = icon('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1');
export const EditIcon = icon('M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4');
export const SwapIcon = icon('M4 8h13l-3-3M20 16H7l3 3');
export const UpIcon = icon('M12 19V5M6 11l6-6 6 6');
export const DownIcon = icon('M12 5v14M6 13l6 6 6-6');
export const CloseIcon = icon('M6 6l12 12M18 6L6 18');
export const TrashIcon = icon('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3');
export const PlanIcon = icon('M5 7v10M8 8v8M16 8v8M19 7v10M2.5 12h19');
export const BodyMapIcon = icon('M12 3a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 12 3M8 9h8l-1 6h-6zM9 15l-1 6M15 15l1 6M8 9l-3 5M16 9l3 5');
export const ClockIcon = icon('M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0');
export const DoneIcon = icon('M8 12.5l3 3 5-6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0');
export const CopyIcon = icon('M8 8h11v11H8zM5 16V5h11');
export const ArchiveIcon = icon('M4 5h16v4H4zM6 9v10h12V9M10 13h4');

/** Art of an exercise by its equipment (the illustrations come with the curation, PQ-242). */
export function ExerciseArt(props: { readonly equipment: string; readonly className?: string }) {
  const Icon = props.equipment === 'barbell' ? BarbellIcon : props.equipment === 'machine' || props.equipment === 'cable' ? MachineIcon : props.equipment.startsWith('dumbbell') || props.equipment === 'kettlebell' ? DumbbellIcon : BodyIcon;
  return (
    <span className={props.className ?? 'tp-ex__art'}>
      <Icon />
    </span>
  );
}

const ROOT = 'health-workouts';

export const keys = {
  /** Every query of Treinos. */
  all: [ROOT] as const,
  household: [ROOT, 'household'] as const,
  plan: (memberId: string) => [ROOT, 'plan', memberId] as const,
  /** The plans screen: active, the family's saved plans and the free workouts (RF-SAU-TREINO-018). */
  plans: (memberId: string) => [ROOT, 'plan', memberId, 'plans'] as const,
  /** The member's workout in progress, as the list shows it. */
  session: (memberId: string) => [ROOT, 'plan', memberId, 'session'] as const,
  workout: (workoutId: string) => [ROOT, 'workout', workoutId] as const,
  /** What new exercises of the member's workouts start with (RF-SAU-TREINO-019). */
  trainingDefaults: (memberId: string) => [ROOT, 'training-defaults', memberId] as const,
  search: (q: object) => [ROOT, 'search', q] as const,
  exercise: (exerciseId: string) => [ROOT, 'exercise', exerciseId] as const,
  history: (memberId: string, exerciseId: string) => [ROOT, 'history', memberId, exerciseId] as const,
};

/** `meta.household`: the family module reads it again after a change in the family (its `settle`). */
export function useHousehold() {
  const uc = useLibraryUseCases();
  return useQuery({ queryKey: keys.household, queryFn: ({ signal }) => uc.getHousehold({ signal }), staleTime: 5_000, meta: { household: true } });
}

/** After a command, the waits before each new read while no read has shown a change (DEC-372, as in the app do iOS). */
export const SETTLE_DELAYS_MS: readonly number[] = [1000, 2000, 4000, 8000];

/** What the module's queries hold, to tell a read that brought something new from one that is still behind. */
export const shownBy = (client: QueryClient): Map<string, string> =>
  new Map(
    client
      .getQueriesData({ queryKey: [ROOT] })
      .filter(([, data]) => data !== undefined)
      .map(([key, data]) => [JSON.stringify(key), JSON.stringify(data, (_k, v: unknown) => (v instanceof Map ? [...v] : v))]),
  );

/** True when a query that was on screen before the command now holds something else. */
const changedSince = (before: ReadonlyMap<string, string>, client: QueryClient): boolean => {
  const now = shownBy(client);
  for (const [key, data] of before) if (now.has(key) && now.get(key) !== data) return true;
  return false;
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Refreshes what the module shows after a command; `before` is what it showed until then (`shownBy`). The read model is eventually consistent: a read right after the
 * command may still lack it (E2E journey 05 against dev, 2026-12-14: the list said "Nenhum treino ainda" after the
 * workout was saved). So the module is read now and, while no read differs from what was on screen before the command,
 * again after 1, 2, 4 and 8 s (review of PR 141 and PR 146). After the read that shows the change comes one more, a
 * wait later, because a command changes several read models and they do not arrive together; a query in error keeps
 * the reads going; and they stop when no screen of the module is open any more (review of PR 147).
 */
export async function settle(client: QueryClient, before: ReadonlyMap<string, string>): Promise<void> {
  await client.invalidateQueries({ queryKey: [ROOT] });
  void (async () => {
    const queries = () => client.getQueryCache().findAll({ queryKey: [ROOT] });
    let seen = false;
    for (const [index, delay] of SETTLE_DELAYS_MS.entries()) {
      if (index > 0 && !queries().some((query) => query.getObserversCount() > 0)) return;
      if (seen && !queries().some((query) => query.state.status === 'error')) return;
      seen = seen || changedSince(before, client);
      await wait(delay);
      await client.invalidateQueries({ queryKey: [ROOT] });
    }
  })();
}

/** Runs a command and refreshes what the module shows (`settle`). */
export function useCommand<A extends unknown[], R>(run: (...args: A) => Promise<R>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (args: A) => run(...args),
    onMutate: () => shownBy(client),
    onSuccess: (_result, _args, before) => settle(client, before),
  });
}

/** How many times, and how far apart, the detail of an exercise that was just created is asked again while it is not found. */
export const CREATED_RETRIES = 5;
export const CREATED_RETRY_MS = 800;

/**
 * The member whose workouts the screen shows (`?member=`, the viewer by default) and the read of the family for
 * `LoadState` while there is none. `whenGone`: see `useAskedMember`.
 */
export const useMember = (household: UseQueryResult<Household>, whenGone: 'viewer' | 'error' = 'error') =>
  useAskedMember(household, { membersOf: visibleMembers, viewerOf: (h) => visibleMembers(h)[0], isStale: (h) => h.stale === true, whenGone });

/** `member=` to keep on links ('' for the viewer). */
export const memberParam = (household: Household, member: Member): Record<string, string> => (member.memberId === household.viewerMemberId ? {} : { member: member.memberId });
export const withParams = (path: string, p: Record<string, string | undefined | null>): string => {
  const q = new URLSearchParams(Object.entries(p).filter((e): e is [string, string] => !!e[1])).toString();
  return q ? `${path}?${q}` : path;
};

export const toneOf = (household: Household, member: Member): AvatarTone => (((household.members.indexOf(member) % 6) + 1) as AvatarTone);
export const nameOf = (household: Household, member: Member): string => (member.memberId === household.viewerMemberId ? t.health.memberYou : member.displayName);

export function WorkoutsTopBar(props: { readonly overline: ReactNode; readonly title: ReactNode; readonly back?: string | undefined; readonly actions?: ReactNode }) {
  return (
    <TopBar
      large
      overline={props.overline}
      title={props.title}
      navigation={
        props.back ? (
          <Link to={props.back} className={iconButtonClass('outline')} aria-label={t.common.back}>
            <BackIcon />
          </Link>
        ) : undefined
      }
      actions={props.actions}
    />
  );
}

/** Sections of Saúde, whose workouts (member chips) and the guardian banner of a dependent (RF-SAU-TREINO-008). */
export function MembersHeader(props: { readonly household: Household; readonly member: Member; readonly to: (member: Member) => string; readonly sections?: boolean }) {
  const { household, member } = props;
  const visible = visibleMembers(household);
  return (
    <>
      {props.sections === false ? null : <DestinationSectionNav className="tp-section" />}
      {visible.length > 1 ? (
        <div className="tp-members" role="group" aria-label={t.health.whoseWorkouts}>
          {visible.map((m) => (
            <Link key={m.memberId} to={props.to(m)} className="mfp-chip" aria-pressed={m.memberId === member.memberId}>
              <Avatar name={m.displayName} size="sm" tone={toneOf(household, m)} />
              {nameOf(household, m)}
            </Link>
          ))}
        </div>
      ) : null}
      {member.kind === 'dependent' && household.viewerKind !== 'dependent' ? <Banner>{t.workouts.guardianBanner(member.displayName)}</Banner> : null}
    </>
  );
}

/**
 * What a screen shows while a read it needs has not arrived. A read that failed is tried again by the person, and the
 * screen goes back to loading meanwhile. Without connection and with nothing stored there is nothing to wait for: it says
 * so, and the screen opens when the connection returns (DIV-2804).
 */
export function LoadState(props: { readonly of: ReadonlyArray<UseQueryResult<unknown>> }) {
  const online = useOnlineStatus();
  const failed = props.of.filter((read) => read.error && !(read.isFetching && read.data === undefined));
  if (!failed.length && !online) return <EmptyState role="status" title={t.data.offlineAction} />;
  // First load: nothing for 300 ms, then the skeleton of the list (RF-APP-DADOS-001 C02 to C04, RN-APP-DADOS-007).
  if (!failed.length) return <FirstLoad loading skeleton={<SkeletonList label={t.common.loading} />} />;
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title={t.common.loadError}
      actions={
        <Button variant="outline" onClick={() => failed.forEach((read) => void read.refetch())}>
          {t.common.retry}
        </Button>
      }
    />
  );
}

/** `LoadState` of a whole screen. Without connection the title and the sections, or the way back, stay in place (SAU-P-63). */
export function LoadScreen(props: { readonly of: ReadonlyArray<UseQueryResult<unknown>>; readonly overline: ReactNode; readonly title: ReactNode; readonly back?: string; readonly actions?: ReactNode }) {
  const online = useOnlineStatus();
  if (online) return <LoadState of={props.of} />;
  return (
    <Screen centered gap={4} aria-labelledby="load-title" topBar={<WorkoutsTopBar overline={props.overline} title={<span id="load-title">{props.title}</span>} {...(props.back ? { back: props.back } : {})} actions={props.actions} />}>
      {props.back ? null : <DestinationSectionNav className="tp-section" />}
      <LoadState of={props.of} />
    </Screen>
  );
}

/** The code of the refusal of the service, when there is one. */
export const problemCode = (e: unknown): string | undefined => (e as { problem?: { code?: string } } | null)?.problem?.code;
