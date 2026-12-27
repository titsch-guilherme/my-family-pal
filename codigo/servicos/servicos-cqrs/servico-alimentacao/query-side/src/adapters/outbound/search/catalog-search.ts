// One search over the two parts of the base catalog (RN-ALI-ALIMENTO-022 e): the generic foods come first and the branded
// products after them, except the products of a brand that was typed, which open the list.
import type { BaseSearch } from '../../../ports/read-model.ts';
import type { BrandedIndex } from './branded-index.ts';

export interface GenericIndex {
  search(q: BaseSearch): { ids: string[]; total: number; approximate?: boolean };
}

export function searchCatalog(generic: GenericIndex, branded: BrandedIndex | undefined, q: BaseSearch): { ids: string[]; total: number } {
  if (!branded) return generic.search(q);
  const products = branded.search(q);
  // How many generic foods there are decides where each group starts, whatever the page.
  const foods = generic.search({ ...q, offset: 0, limit: 0 });
  const genericGroup = { size: foods.total, page: (offset: number, limit: number) => generic.search({ ...q, offset, limit }).ids };
  const group = (name: 'ofTypedBrand' | 'whole' | 'partial') => ({ size: products[name], page: (offset: number, limit: number) => products.page(name, offset, limit) });
  // Generic foods found only by a likely typo come after the products that have the words as typed.
  const groups = foods.approximate
    ? [group('ofTypedBrand'), group('whole'), genericGroup, group('partial')]
    : [group('ofTypedBrand'), genericGroup, group('whole'), group('partial')];
  const ids: string[] = [];
  let start = 0;
  for (const g of groups) {
    const from = Math.max(0, q.offset - start);
    if (ids.length < q.limit && from < g.size) ids.push(...g.page(from, q.limit - ids.length));
    start += g.size;
  }
  return { ids, total: start };
}
