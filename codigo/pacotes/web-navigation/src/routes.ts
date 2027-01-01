// Contratos de rota: um módulo navega para outro SÓ por estas funções (nunca importando o outro módulo).
// Os caminhos são relativos à base do app (sem `/app`); use com <Link to> dentro de um router com basename.

const seg = (value: string): string => encodeURIComponent(value);

/** `?member=<id>`: the screen opens filtered to that member (a dependent's data, FL-IDF-MEMBRO-02). */
const forMember = (path: string, memberId?: string): string => (memberId ? `${path}?member=${seg(memberId)}` : path);

const withReturnTo = (path: string, returnTo?: string): string => (returnTo ? `${path}?returnTo=${seg(returnTo)}` : path);

/** Navigation state of an entry that takes the person to the assistant to write: it opens with the focus on the field (RN-INI-RESUMO-005). */
export const TO_ASSISTANT_FIELD = 'assistant-field';

/** A food or a recipe picked for a meal of the menu: the quantity is one serving of the plate (RN-ALI-CARDAPIO-026). */
export interface PickedFood {
  readonly itemKind: 'food' | 'recipe';
  readonly itemId: string;
  /** To show it before the menu reads the item again. */
  readonly name: string;
  /** Only of a food. */
  readonly measureId?: string;
  readonly quantity: number;
}

/** The search of foods opened for a meal of the menu (RN-ALI-CARDAPIO-027). */
export interface FoodSearch {
  readonly date: string;
  readonly meal: string;
  /** Where it goes back to, with what was picked in the navigation state (`pickedFoods`). */
  readonly returnTo: string;
  /** How many items still fit in the meal. */
  readonly room: number;
  /** "Trocar": picks one item, in the place of another. */
  readonly swap?: boolean;
}

/** What was picked, and for which meal. */
export interface PickedFoods extends Pick<FoodSearch, 'date' | 'meal'> {
  readonly foods: ReadonlyArray<PickedFood>;
}

const PICKED = 'pickedFoods';
/** Navigation state that hands the picked foods back to the screen that opened the search. */
export const withPickedFoods = (picked: PickedFoods): Readonly<Record<string, unknown>> => ({ [PICKED]: picked });
export const pickedFoods = (state: unknown): PickedFoods | null => (state as Readonly<Record<string, PickedFoods | undefined>> | null | undefined)?.[PICKED] ?? null;

export const routes = {
  root: () => '/',
  auth: {
    callback: () => '/auth/callback',
    signIn: (returnTo?: string) => withReturnTo('/auth/sign-in', returnTo),
    /** Screens of the e-mail and password sign-in (RF-IDF-SENHA-001, -002 and -004). Never an e-mail in the address. */
    createAccount: (returnTo?: string) => withReturnTo('/auth/create-account', returnTo),
    confirmEmail: (returnTo?: string) => withReturnTo('/auth/confirm-email', returnTo),
    forgotPassword: (returnTo?: string) => withReturnTo('/auth/forgot-password', returnTo),
    newPassword: (returnTo?: string) => withReturnTo('/auth/new-password', returnTo),
  },
  account: {
    root: () => '/account',
    /** Destino após o login (RF-IDF-AUTH-005): termos, criar família ou início. */
    start: () => '/account/start',
    terms: () => '/account/terms',
    profile: () => '/account/profile',
    /** RF-IDF-SENHA-007: only for an account with a password. */
    changePassword: () => '/account/change-password',
  },
  family: {
    root: () => '/family',
    member: (memberId: string) => `/family/members/${seg(memberId)}`,
    create: () => '/family/create',
    add: () => '/family/add',
    /** Preferências of the own account (TELA-IDF-PREFERENCIAS): language, units and navigation. */
    preferences: () => '/family/preferences',
    /** About the app (RF-IDF-SOBRE-002): FAQ, terms, licenses; opens in the detail pane from `expanded`. */
    about: () => '/family/about',
    aboutFaq: () => '/family/about/faq',
    aboutLicenses: () => '/family/about/licenses',
    aboutLicense: (licenseId: string) => `/family/about/licenses/${seg(licenseId)}`,
    /** Link de convite aberto na web (ADR-0023): `/app/invite/{token}`. */
    acceptInvite: (token: string) => `/invite/${seg(token)}`,
  },
  home: {
    root: () => '/home',
  },
  /** Food diary of a member (module 02, mounted by `foods`): `?member=` picks whose diary, `?date=` the day. */
  diary: {
    root: (memberId?: string) => forMember('/diary', memberId),
    /** Member's macro targets (RF-ALI-MACRO-*). */
    targets: (memberId?: string) => forMember('/diary/targets', memberId),
    /** Member's diet and allergies (RF-ALI-RESTRICAO-*). */
    restrictions: (memberId?: string) => forMember('/diary/restrictions', memberId),
  },
  foods: {
    root: () => '/foods',
    food: (foodId: string) => `/foods/${seg(foodId)}`,
    /** The search of the diary, for a meal of the menu (RF-ALI-CARDAPIO-021). */
    forMenu: ({ date, meal, returnTo, room, swap }: FoodSearch) => `/foods/for-menu?${new URLSearchParams({ date, meal, room: String(room), ...(swap ? { swap: '1' } : {}), returnTo })}`,
  },
  recipes: {
    /** `?meal=` opens the list on a meal group (`breakfast`, `lunchAndDinner`, `snacks`): the menu guide's steps (RF-ALI-CARDAPIO-013 C02). */
    root: (mealGroup?: 'breakfast' | 'lunchAndDinner' | 'snacks') => (mealGroup ? `/recipes?meal=${mealGroup}` : '/recipes'),
    recipe: (recipeId: string) => `/recipes/${seg(recipeId)}`,
    /** New recipe form (RF-ALI-RECEITA-003); the Home's first step opens it (RN-INI-PASSOS-001). */
    create: () => '/recipes/new',
  },
  /** Weekly menu (module 02): `?week=` (a Monday) and `?day=` pick what the screen shows. */
  menu: {
    root: () => '/menu',
    week: (weekStart: string, day?: string) => `/menu?week=${seg(weekStart)}${day ? `&day=${seg(day)}` : ''}`,
    /** Making the menu step by step (RF-ALI-CARDAPIO-016): the start, one of its days or `summary`. */
    plan: (weekStart: string, step?: string) => `/menu/plan?week=${seg(weekStart)}${step ? `&step=${seg(step)}` : ''}`,
    /** Today's and tomorrow's meals of the family menu (RF-ALI-CARDAPIO-011). */
    today: () => '/menu/today',
    /** The family's shopping list (RF-ALI-COMPRAS-001). */
    shopping: () => '/menu/shopping',
  },
  workouts: {
    root: (memberId?: string) => forMember('/workouts', memberId),
    workout: (workoutId: string) => `/workouts/${seg(workoutId)}`,
    /** New workout form (RF-SAU-TREINO-003); the Home's first step opens it (RN-INI-PASSOS-001). */
    create: () => '/workouts/new',
    /** The library, and one exercise of it. */
    exercises: () => '/workouts/exercises',
    exercise: (exerciseId: string) => `/workouts/exercises/${seg(exerciseId)}`,
    /** The open session of whoever is using the app; with the workout, that one. */
    session: (workoutId?: string) => (workoutId ? `/workouts/session?workout=${seg(workoutId)}` : '/workouts/session'),
    /** The summary of a session: the open one, or the one given. */
    summary: (sessionId?: string) => (sessionId ? `/workouts/session/summary?session=${seg(sessionId)}` : '/workouts/session/summary'),
  },
  goals: {
    root: (memberId?: string) => forMember('/goals', memberId),
    /** New goal form; the Home's guide opens it (RN-INI-PASSOS-004). */
    create: () => '/goals/new',
    goal: (goalId: string) => `/goals/${seg(goalId)}`,
  },
  /** Medidas (seção de Saúde, módulo 03; montada pelo módulo `goals`). */
  measurements: {
    root: () => '/measurements',
  },
  /** Personalizar navegação (RF-APP-NAV-010), tela do shell. */
  navigation: {
    customize: () => '/settings/navigation',
  },
  assistant: {
    root: () => '/assistant',
    /** The person's own conversations (RF-IA-CONVERSA-009). */
    conversations: () => '/assistant/conversations',
    /** What the assistant did on behalf of the person (RF-IA-LIMITES-013). */
    actions: () => '/assistant/actions',
    /** "Conectar outra IA": the notice, the address of the MCP server and the connected apps (RF-IA-MCP-002, -003, -007). */
    mcp: () => '/assistant/mcp',
  },
  /** The family's task board (module 08): `?date=` picks the day, `?member=` whose group shows on the phone. */
  tasks: {
    root: () => '/tasks',
    day: (date: string) => `/tasks?date=${seg(date)}`,
  },
  /** The family calendar (module 08): `?view=` is `agenda`, `week` or `month`, and `?date=` picks the day. */
  calendar: {
    root: () => '/calendar',
    day: (date: string) => `/calendar?date=${seg(date)}`,
    /** What to be reminded of; from the board, it goes back to it and "Tarefas" stays marked. */
    reminders: (from?: 'tasks') => `/calendar/reminders${from ? `?from=${from}` : ''}`,
  },
} as const;

/**
 * Padrões de rota com segmentos dinâmicos. Usados para normalizar URLs antes de enviar à
 * telemetria (nada de token de convite ou id em URL de RUM — ADR-0012/ADR-0014).
 */
export const ROUTE_TEMPLATES: readonly string[] = [
  '/auth/callback',
  '/auth/sign-in',
  '/auth/create-account',
  '/auth/confirm-email',
  '/auth/forgot-password',
  '/auth/new-password',
  '/invite/:token',
  '/family/members/:memberId',
  '/family/about/licenses/:licenseId',
  '/foods/:foodId',
  '/recipes/:recipeId',
  '/workouts/:workoutId',
];

/** `/invite/abc123` → `/invite/:token`; caminho desconhecido com mais de um segmento → `/<primeiro>/*`. */
export function toRouteTemplate(path: string): string {
  const clean = `/${path.split(/[?#]/)[0]!.replace(/^\/+|\/+$/g, '')}`;
  const parts = clean.split('/').slice(1);
  for (const template of ROUTE_TEMPLATES) {
    const tParts = template.split('/').slice(1);
    if (tParts.length === parts.length && tParts.every((t, i) => t.startsWith(':') || t === parts[i])) return template;
  }
  if (parts.length <= 1) return clean;
  return `/${parts[0]}/*`;
}
