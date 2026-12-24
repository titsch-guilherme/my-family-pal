// What each page of the tour shows, in the language of the interface. The keys come from the artifact and the texts from
// the catalog (group `onboarding`).

import type { ModuleSceneName } from '@mfp/ui';
import type { TourPage } from '@mfp/web-onboarding';
import { t } from './texts.ts';

export interface PageText {
  readonly title: string;
  readonly body: string;
}

export interface PageView {
  readonly key: string;
  readonly scene: ModuleSceneName;
  /** Module, or "Novidade em Alimentação"; nothing on the welcome page. */
  readonly kicker?: string;
  readonly isNew?: boolean;
  /** One entry: title and text of the page. Two or three: the news of a module, under a common title. */
  readonly entries: readonly PageText[];
  /** `false` for news and new modules: a tour made only of them ends with "Entendi". */
  readonly firstTime: boolean;
}

/** Text of a catalog key such as `onboarding.family.title`. */
function textOf(key: string): string {
  const value = key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], t);
  if (typeof value !== 'string') throw new Error(`text not in the catalog: ${key}`);
  return value;
}

const camelCase = (id: string): string => id.replace(/-(\w)/g, (_match, letter: string) => letter.toUpperCase());
export const moduleName = (id: string): string => textOf(`onboarding.${camelCase(id)}.name`);

export const newsKicker = (module: string, count: number): string => (count > 1 ? t.onboarding.manyNewsIn(module) : t.onboarding.newsIn(module));

export function pageView(item: TourPage): PageView {
  const { page } = item;
  const scene = page.scene as ModuleSceneName;
  const own = { title: textOf(page.titleKey), body: textOf(page.bodyKey) };
  switch (item.kind) {
    case 'welcome':
      return { key: page.id, scene, entries: [own], firstTime: true };
    case 'module':
      return { key: page.id, scene, kicker: moduleName(page.id), isNew: item.isNew, entries: [own], firstTime: !item.isNew };
    case 'news':
      return {
        key: page.id,
        scene,
        kicker: newsKicker(moduleName(page.id), item.news.length),
        entries: item.news.map((entry) => ({ title: textOf(entry.titleKey), body: textOf(entry.bodyKey) })),
        firstTime: false,
      };
  }
}
