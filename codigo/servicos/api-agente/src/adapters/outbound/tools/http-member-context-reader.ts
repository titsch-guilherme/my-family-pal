import type { Caller } from '../../../ports/caller.ts';
import type { MemberContext, MemberContextReader } from '../../../ports/member-context.ts';
import type { ServiceClient } from './service-client.ts';

/** Fields read from the result of `QRY-GetMyContext` (`codigo/contratos/family/queries/GetMyContext.v1.json`). */
interface MyContext {
  readonly displayName: string;
  readonly family: {
    readonly familyId: string;
    readonly memberId: string;
    readonly kind: 'adult' | 'dependent';
    readonly role: 'admin' | 'member' | null;
  } | null;
}

export class HttpMemberContextReader implements MemberContextReader {
  readonly #services: ServiceClient;

  constructor(services: ServiceClient) {
    this.#services = services;
  }

  async read(caller: Caller): Promise<MemberContext | undefined> {
    const context = (await this.#services.query(caller, 'family', 'GetMyContext')) as MyContext | undefined;
    if (!context?.family) return undefined;
    const { familyId, memberId, kind, role } = context.family;
    return { familyId, memberId, displayName: context.displayName, role: kind === 'dependent' ? 'dependent' : (role ?? 'member') };
  }
}
