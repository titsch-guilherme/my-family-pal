import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DESTINATIONS as OF_THE_APP } from '../../../pacotes/web-navigation/src/destinations.ts';
import { shortcutOptions } from '../../../pacotes/web-navigation/src/shortcuts.ts';
import { DESTINATIONS, SHORTCUTS, orderAfter, shortcutsAfter, shownOrder, shownShortcuts } from '../src/domain/navigation.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('order of the navigation and shortcuts of the Home (UA-APP-NAV, UA-INI-ATALHO)', () => {
  it('knows the destinations and the shortcuts that prod shows, by the same ids (DIV-1266)', () => {
    const hidden = [...(/hiddenModules: \[([^\]]*)\]/.exec(read('../../../infra/envs/prod.ts'))?.[1] ?? '').matchAll(/'([^']+)'/g)].map(([, id]) => id);
    const shown = OF_THE_APP.filter(({ mounts }) => !mounts.some((mount) => hidden.includes(mount)));
    expect(Object.keys(DESTINATIONS)).toEqual(shown.map(({ id }) => id));
    expect(SHORTCUTS).toEqual(shortcutOptions(shown).map(({ id }) => id));
  });

  it('keeps an id this version does not know, and does not show it', () => {
    const order = orderAfter(['budget', 'family'], ['health']);
    expect(order).toEqual(['health', 'budget', 'family', 'nutrition', 'assistant', 'tasks', 'calendar']);
    expect(shownOrder(order)).toEqual(['home', 'health', 'family', 'nutrition', 'assistant', 'tasks', 'calendar']);
  });

  it('starts with the destinations of "Mais" as shortcuts (RN-INI-ATALHO-003)', () => {
    expect(shownShortcuts(undefined, orderAfter(null))).toEqual(['family', 'tasks', 'calendar']);
    expect(shownShortcuts(undefined, orderAfter(null, ['tasks', 'calendar', 'family']))).toEqual(['nutrition/diary', 'health/workouts', 'assistant']);
    expect(shownShortcuts(['health/goals', 'gone', 'nutrition/menu'], [])).toEqual(['health/goals', 'nutrition/menu']);
  });

  it('a new shortcut goes last, unless the person says the position', () => {
    expect(shortcutsAfter(['health/goals'], { add: ['family'] })).toEqual(['health/goals', 'family']);
    expect(shortcutsAfter(['health/goals'], { add: ['family'], first: ['family', 'assistant'] })).toEqual(['family', 'health/goals']);
  });
});
