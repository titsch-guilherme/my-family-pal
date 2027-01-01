import { isOfMember, type MemberErasure } from '@mfp/service-kit/data-erasure';

/**
 * What is left of an item of the family without a member (RN-IDF-FAMILIA-008, RN-IDF-AUTH-010). A document here is of one
 * member or, like an exercise, of the family. A workout somebody copied from them stays, without saying whose it was; who
 * created or changed something stays as an id that leads to nobody (PQ-215, DEC-2742).
 */
export const withoutMember: MemberErasure = (item, memberId) => {
  if (isOfMember(item, memberId)) return undefined;
  return item['copiedFromMemberId'] === memberId ? { ...item, copiedFromMemberId: null, version: Number(item.version) + 1 } : item;
};
