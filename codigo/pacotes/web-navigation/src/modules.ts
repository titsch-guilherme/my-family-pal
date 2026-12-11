// Módulos de domínio do web-app (catálogo canônico: 03-arquitetura/01-sistema/09-modulos-e-camadas).
// Fonte única dos ids no código web: shell, remotes e checagem de arquitetura leem daqui.

export const MODULE_IDS = ['account', 'family', 'home', 'foods', 'recipes', 'menu', 'workouts', 'goals', 'assistant'] as const;

export type ModuleId = (typeof MODULE_IDS)[number];

export const isModuleId = (value: string): value is ModuleId => (MODULE_IDS as readonly string[]).includes(value);

/**
 * Primeiro segmento de caminho que cada módulo "possui" (relativo à base do app).
 * O shell monta `<segmento>/*` para cada entrada e entrega o restante ao módulo.
 * `invite` pertence a `family` porque o link canônico de convite é `/app/invite/:token` (ADR-0023).
 */
export const MODULE_MOUNTS: Readonly<Record<ModuleId, readonly string[]>> = {
  account: ['account'],
  family: ['family', 'invite'],
  home: ['home'],
  foods: ['foods'],
  recipes: ['recipes'],
  menu: ['menu'],
  workouts: ['workouts'],
  goals: ['goals', 'measurements'],
  assistant: ['assistant'],
};

/** Montagens acessíveis sem sessão (o módulo decide o que mostrar a um anônimo). */
export const PUBLIC_MOUNTS: readonly string[] = ['invite'];

/** Módulo dono de um caminho relativo à base (ex.: `/invite/abc` → `family`). */
export function ownerOf(path: string): ModuleId | null {
  const first = path.replace(/^\/+/, '').split(/[/?#]/)[0] ?? '';
  for (const id of MODULE_IDS) if (MODULE_MOUNTS[id].includes(first)) return id;
  return null;
}
