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
    const context = (await this.#services.query(caller, 'family', 'GetMyContext')) as MyContext | undefined;
    if (!context?.family) return undefined;
    const { familyId, name, memberId, kind, role } = context.family;
    return { familyId, familyName: name, memberId, displayName: context.displayName, role: kind === 'dependent' ? 'dependent' : (role ?? 'member') };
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
