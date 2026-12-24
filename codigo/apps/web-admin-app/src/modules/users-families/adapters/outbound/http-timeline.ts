// The timeline in the management API: codigo/contratos/family/admin/queries/AdminGetFamilyTimeline.v1.json.
import { query, type HttpClient } from '@mfp/web-networking';
import type { EventChannel, EventType, Timeline, TimelineEvent, TimelinePage } from '../../domain/timeline.ts';

export interface TimelineDto {
  readonly items: readonly {
    readonly at: string;
    readonly type: EventType;
    readonly event: string;
    readonly actor: { readonly type: 'user' | 'operator' | 'system' | 'agent'; readonly name?: string | null };
    readonly channel?: EventChannel | null;
    readonly subjectMemberId?: string | null;
    readonly reason?: { readonly text: string } | null;
  }[];
  readonly nextCursor?: string | null;
}

const KIND = { user: 'person', operator: 'team', system: 'system', agent: 'assistant' } as const satisfies Record<string, TimelineEvent['who']['kind']>;

export const timelineOf = (dto: TimelineDto): TimelinePage => ({
  events: dto.items.map((item) => ({
    at: new Date(item.at),
    name: item.event,
    who: { kind: KIND[item.actor.type], name: item.actor.name ?? null },
    channel: item.channel ?? null,
    memberId: item.subjectMemberId ?? null,
    reason: item.reason?.text ?? null,
  })),
  nextCursor: dto.nextCursor ?? null,
});

export const createHttpTimeline = (http: HttpClient): Timeline => ({
  read: async (owner, reason, { type, cursor, signal }) =>
    timelineOf(
      await query<TimelineDto>(http, {
        service: 'family',
        name: 'AdminGetFamilyTimeline',
        params: { ...owner, ...(type ? { types: type } : {}), ...(cursor ? { cursor } : {}) },
        sensitiveParams: { reason: { category: reason.kind, text: reason.text } },
        ...(signal ? { signal } : {}),
      }),
    ),
});
