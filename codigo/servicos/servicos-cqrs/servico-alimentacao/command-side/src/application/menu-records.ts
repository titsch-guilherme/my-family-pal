// The menus of the family in the write model. The record of a week whose menu was discarded stays there without the menu
// (RN-ALI-CARDAPIO-025), so whoever wants a menu reads it here.
import type { DiscardedMenu, WeeklyMenu } from '../domain/menu.ts';
import type { StoredRecord, WriteStore } from '../ports/write-store.ts';

type MenuRecord = StoredRecord<WeeklyMenu | DiscardedMenu>;

const isMenu = (record: MenuRecord): record is StoredRecord<WeeklyMenu> => record.data.status !== 'discarded';

/** The menu of a week, and the version its record is at: 0 when the week never had one. */
export const weekOf = async (store: WriteStore, familyId: string, weekStart: string): Promise<{ readonly menu: WeeklyMenu | undefined; readonly version: number }> => {
  const record = await store.get<WeeklyMenu | DiscardedMenu>(familyId, 'menu', weekStart);
  return { menu: record && isMenu(record) ? record.data : undefined, version: record?.version ?? 0 };
};

export const listMenus = async (store: WriteStore, familyId: string): Promise<ReadonlyArray<StoredRecord<WeeklyMenu>>> => (await store.list<WeeklyMenu | DiscardedMenu>(familyId, 'menu')).filter(isMenu);
