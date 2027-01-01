import { applyFamilyEvent as applyToMembers } from '@mfp/service-kit/family-members';
import type { DirectoryMember, FamilyDirectory } from '../domain/members.ts';

/**
 * Members of the family as this service needs them to authorize (RN-IDF-MEMBRO-012, DEC-070 item 5): kind, role,
 * linked account and state, from the identity events (`mfp.family.*`), whatever the order they arrive in.
 */
export const applyFamilyEvent = (directory: FamilyDirectory, name: string, data: Readonly<Record<string, unknown>>, at: string): FamilyDirectory | 'unchanged' =>
  applyToMembers<DirectoryMember, FamilyDirectory>(directory, name, data, at);
