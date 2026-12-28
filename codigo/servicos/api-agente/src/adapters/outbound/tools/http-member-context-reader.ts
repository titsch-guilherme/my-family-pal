import type { Locale } from '../../../domain/message-request.ts';
import type { UnitChoice } from '../../../domain/units.ts';
import type { Caller } from '../../../ports/caller.ts';
import type { DependentsReader, MemberContext, MemberContextReader } from '../../../ports/member-context.ts';
import type { ServiceClient } from './service-client.ts';

/** Fields read from the result of `QRY-GetMyContext` (`codigo/contratos/family/queries/GetMyContext.v1.json`). */
interface MyContext {
  readonly displayName: string;
  readonly family: {
    readonly familyId: string;
    readonly name: string;
    readonly memberId: string;
    readonly kind: 'adult' | 'dependent';
    readonly role: 'admin' | 'member' | null;
  } | null;
}

/** Same, of `QRY-GetMyPreferences`. */
interface MyPreferences {
  readonly units?: { readonly value: UnitChoice | null };
  readonly language?: { readonly value: Locale | null };
}

/** Same, of `QRY-ListFamilyMembers`. */
interface FamilyMember {
  readonly memberId: string;
  readonly isGuardianOf?: boolean;
}

export class HttpMemberContextReader implements DependentsReader, MemberContextReader {
  readonly #services: ServiceClient;

  constructor(services: ServiceClient) {
    this.#services = services;
  }

  async read(caller: Caller): Promise<MemberContext | undefined> {
    const preferred = this.#services.query(caller, 'family', 'GetMyPreferences');
    // Only matters to who is in a family. Awaited below, where it fails the reading: a guessed unit would record a wrong value.
    preferred.catch(() => undefined);
    const context = (await this.#services.query(caller, 'family', 'GetMyContext')) as MyContext | undefined;
    if (!context?.family) return undefined;
    const preferences = (await preferred) as MyPreferences | undefined;
    const units = preferences?.units?.value;
    const language = preferences?.language?.value;
    const { familyId, name, memberId, kind, role } = context.family;
    return { familyId, familyName: name, memberId, displayName: context.displayName, role: kind === 'dependent' ? 'dependent' : (role ?? 'member'), ...(units ? { units } : {}), ...(language ? { language } : {}) };
  }

  async dependentsOf(caller: Caller, { familyId }: MemberContext): Promise<readonly string[]> {
    const members: FamilyMember[] = [];
    let nextToken: string | undefined;
    do {
      const page = (await this.#services.query(caller, 'family', 'ListFamilyMembers', { familyId, ...(nextToken ? { nextToken } : {}) })) as { items: FamilyMember[]; nextToken?: string } | undefined;
      members.push(...(page?.items ?? []));
      nextToken = page?.nextToken;
    } while (nextToken);
    return members.filter(({ isGuardianOf }) => isGuardianOf).map(({ memberId }) => memberId);
  }
}
