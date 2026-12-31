import { holderOf, upcoming, type Assignment, type DirectoryMember, type FamilyDirectory, type Occurrence, type TaskMark, type TaskReader, type TaskSeries } from '@mfp/servico-tarefas-e-calendario-shared';
import { ValidationError } from '@mfp/service-kit/errors';

export interface FoundTask {
  readonly seriesId: string;
  readonly occurrenceKey: string | null;
  readonly type: TaskSeries['type'];
  readonly title: string;
  readonly icon: string | null;
  readonly assignment: Assignment;
  readonly nextDate: string | null;
}

export interface FoundTasks {
  readonly items: ReadonlyArray<FoundTask>;
  readonly nextToken: string | null;
}

/** Tasks in one page, as in the contract. */
export const PAGE_SIZE = 50;

/** Without case or accents (RN-TAR-QUADRO-008). */
export const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim();

const membersOf = ({ assignment, memberEnds }: TaskSeries): string[] => (assignment.kind === 'open' ? [] : assignment.memberIds.filter((id) => !memberEnds[id]));

/** A dependent with an account sees their own tasks and the open ones (RN-TAR-QUADRO-013). */
export const maySee = (series: TaskSeries, member: DirectoryMember): boolean => member.kind === 'adult' || series.assignment.kind === 'open' || membersOf(series).includes(member.memberId);

/** The page goes on after the last task shown: its place in the order, not a position, which new tasks would move. */
const orderOf = (series: TaskSeries): string => `${plain(series.title)}\n${series.id}`;
const encode = (order: string): string => Buffer.from(order, 'utf8').toString('base64url');
const decode = (token: string): string => {
  const order = Buffer.from(token, 'base64url').toString('utf8');
  if (!order.includes('\n')) throw new ValidationError('Invalid nextToken.', [{ pointer: '/nextToken', detail: 'invalid' }]);
  return order;
};

const isWaiting = (o: Occurrence, mark: TaskMark | undefined, member: DirectoryMember): boolean => {
  if (mark?.completion ?? mark?.skip) return false;
  const holder = holderOf(o, mark);
  return member.kind === 'adult' || holder === null || holder === member.memberId;
};

/** RF-TAR-QUADRO-004: each task once, by title, with its next occurrence nobody did yet. */
export const searchTasks = async (
  read: TaskReader,
  directory: FamilyDirectory,
  member: DirectoryMember,
  { text, today, nextToken }: { readonly text: string; readonly today: string; readonly nextToken: string | undefined },
): Promise<FoundTasks> => {
  const wanted = plain(text);
  if (wanted.length < 2) throw new ValidationError('A busca precisa de 2 caracteres.', [{ pointer: '/text', detail: 'at least 2 characters' }]);
  const after = nextToken === undefined ? '' : decode(nextToken);
  const found = (await read.activeTasks(directory.familyId))
    // A series that was cut goes on in another one, which is the one to show.
    .filter((s) => (s.endsBefore === null || s.endsBefore > today) && maySee(s, member) && plain(`${s.title}\n${s.description ?? ''}`).includes(wanted))
    .map((series) => ({ series, order: orderOf(series) }))
    .filter(({ order }) => order > after)
    .sort((a, b) => (a.order < b.order ? -1 : 1));
  const page = found.slice(0, PAGE_SIZE);
  const next = page.map(({ series }) => upcoming(series, directory, today));
  const marks = new Map((await read.marks(directory.familyId, next.flat().map((o) => o.key))).map((m) => [m.id, m]));
  return {
    items: page.map(({ series }, i) => {
      const o = next[i]?.find((candidate) => isWaiting(candidate, marks.get(candidate.key), member));
      const { id, type, title, icon, assignment } = series;
      return { seriesId: id, occurrenceKey: o?.key ?? null, type, title, icon, assignment: assignment.kind === 'open' ? assignment : { ...assignment, memberIds: membersOf(series) }, nextDate: o?.date ?? null };
    }),
    nextToken: found.length > page.length ? encode((page.at(-1) as (typeof page)[number]).order) : null,
  };
};
