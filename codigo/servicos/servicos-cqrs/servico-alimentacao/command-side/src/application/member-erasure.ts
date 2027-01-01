import { isOfMember, type MemberErasure } from '@mfp/service-kit/data-erasure';
import { menuWithoutMember, type WeeklyMenu } from '../domain/menu.ts';

/**
 * What is left of an item of the family without a member (RN-IDF-FAMILIA-008, RN-IDF-AUTH-010). Recipes, foods and favorites
 * are of the family and stay, with an id that no longer leads to anybody (PQ-215); the menus stay without their part.
 */
export const withoutMember: MemberErasure = (item, memberId) => {
  // Before DEC-1563 the id of a favorite started with the member who chose it, and it has been of the family since.
  if (item.SK.startsWith('FAVORITE#')) return item;
  if (isOfMember(item, memberId)) return undefined;
  if (!item.SK.startsWith('MENU#') || !Array.isArray((item.data as Partial<WeeklyMenu> | undefined)?.meals)) return item;
  const menu = item.data as WeeklyMenu;
  const data = menuWithoutMember(menu, memberId);
  return data === menu ? item : { ...item, version: data.version, data };
};
