// Domain modules of the web-app (canonical catalog: 03-arquitetura/01-sistema/09-modulos-e-camadas).
// Single source of the ids in the web code: shell, remotes and the architecture check read from here.

export const MODULE_IDS = ['account', 'family', 'home', 'foods', 'recipes', 'menu', 'workouts', 'goals', 'assistant', 'onboarding', 'tasks', 'calendar'] as const;

export type ModuleId = (typeof MODULE_IDS)[number];

export const isModuleId = (value: string): value is ModuleId => (MODULE_IDS as readonly string[]).includes(value);

/**
 * First path segment each module "owns" (relative to the app base).
 * The shell mounts `<segment>/*` for each entry and hands the rest to the module.
 * `invite` belongs to `family` because the canonical invite link is `/app/invite/:token` (ADR-0023).
 */
export const MODULE_MOUNTS: Readonly<Record<ModuleId, readonly string[]>> = {
  account: ['account'],
  family: ['family', 'invite'],
  home: ['home'],
  foods: ['foods', 'diary'],
  recipes: ['recipes'],
  menu: ['menu'],
  workouts: ['workouts'],
  goals: ['goals', 'measurements'],
  assistant: ['assistant'],
  tasks: ['tasks'],
  calendar: ['calendar'],
  // Drawn over the Home by the shell, with no address of its own (ADR-0091 item 6).
  onboarding: [],
};

/** Modules the shell loads only when it has something of theirs to show: not in the background preload. */
export const ON_DEMAND_MODULES: readonly ModuleId[] = ['onboarding'];

/** Mounts reachable without a session (the module decides what to show an anonymous visitor). */
export const PUBLIC_MOUNTS: readonly string[] = ['invite'];

/** Module owning a path relative to the base (e.g. `/invite/abc` → `family`). */
export function ownerOf(path: string): ModuleId | null {
  const first = path.replace(/^\/+/, '').split(/[/?#]/)[0] ?? '';
  for (const id of MODULE_IDS) if (MODULE_MOUNTS[id].includes(first)) return id;
  return null;
}
