import { ForbiddenError } from '@mfp/service-kit/errors';
import { acceptsSuggestions, type Availability } from '../domain/availability.ts';
import { maySendPhotos } from '../domain/photo.ts';
import { suggestionsFor, type SuggestionId } from '../domain/suggestions.ts';
import type { AvailabilityReader } from '../ports/availability-reader.ts';
import type { Caller } from '../ports/caller.ts';
import type { MemberContextReader } from '../ports/member-context.ts';

export interface AssistantStart {
  readonly availability: Availability['state'];
  readonly limitResetsOn?: string;
  readonly pausedUntil?: string;
  readonly actingAs: { readonly memberId: string; readonly displayName: string };
  readonly suggestions: readonly SuggestionId[];
  readonly photoInput: boolean;
}

export interface GetAssistantStartDeps {
  readonly members: MemberContextReader;
  readonly availability: AvailabilityReader;
  /** Whether this environment has where to put a photo. */
  readonly hasPhotos: boolean;
  /** Whether it is released for dependents too (RN-IA-CONVERSA-024). */
  readonly dependentPhotos: boolean;
}

const dates = (availability: Availability): Pick<AssistantStart, 'limitResetsOn' | 'pausedUntil'> => {
  if (availability.state === 'limit_reached') return { limitResetsOn: availability.resetsOn };
  if (availability.state === 'paused' && availability.until) return { pausedUntil: availability.until };
  return {};
};

/** QRY-GetAssistantStart (RF-IA-CONVERSA-001, RF-IA-CONVERSA-006): needs a valid session and a family. */
export const getAssistantStartHandler =
  ({ members, availability, hasPhotos, dependentPhotos }: GetAssistantStartDeps) =>
  async (caller: Caller): Promise<AssistantStart> => {
    const member = await members.read(caller);
    if (!member) throw new ForbiddenError('The assistant needs a family.', 'not-a-family-member');
    const current = await availability.read(caller.userId, member);
    return {
      availability: current.state,
      ...dates(current),
      actingAs: { memberId: member.memberId, displayName: member.displayName },
      suggestions: acceptsSuggestions(current) ? suggestionsFor(member.role) : [],
      photoInput: hasPhotos && maySendPhotos(member.role, dependentPhotos),
    };
  };
