// Contrato de módulo de domínio para apps React com React Router.
// No web-app é o contrato de cada remote (Module Federation, `./Module`); no web-admin-app pode ser
// usado para compor módulos internos estaticamente, com a mesma forma.

import { createContext, useContext, type ReactNode } from 'react';
import { Link, Navigate, Outlet, useRoutes, type RouteObject } from 'react-router';
import type { NavItem } from '../nav-item.ts';
import { MODULE_MOUNTS, type ModuleId } from '../modules.ts';

/**
 * O que um módulo de domínio entrega ao app que o hospeda.
 *
 * `routes`: uma rota de topo por montagem declarada em `MODULE_MOUNTS[id]`, no formato
 * `{ path: '<montagem>', element?: <layout com <Outlet/>>, children: RouteObject[] }`.
 * Os filhos usam caminhos relativos à montagem (`index`, `members/:memberId`...).
 */
export interface FeatureModule<TId extends string = ModuleId> {
  readonly id: TId;
  /** Título legível (pt-BR) para mensagens do shell (ex.: "Família indisponível"). */
  readonly title: string;
  readonly routes: readonly RouteObject[];
  readonly navItems: readonly NavItem[];
}

export class FeatureModuleContractError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FeatureModuleContractError';
  }
}

/**
 * Valida em runtime o que veio de um remote (o shell não confia no tipo: o remote pode ter sido
 * publicado de outra versão). Lança `FeatureModuleContractError` com o motivo.
 */
export function assertFeatureModule<TId extends string = ModuleId>(
  value: unknown,
  expected: { readonly id: TId; readonly mounts?: readonly string[] },
): FeatureModule<TId> {
  const mounts = expected.mounts ?? (MODULE_MOUNTS as Record<string, readonly string[] | undefined>)[expected.id] ?? [];
  if (typeof value !== 'object' || value === null) throw new FeatureModuleContractError('módulo não é um objeto');
  const mod = value as Partial<FeatureModule<string>>;
  if (mod.id !== expected.id) throw new FeatureModuleContractError(`id "${String(mod.id)}" ≠ "${expected.id}"`);
  if (typeof mod.title !== 'string') throw new FeatureModuleContractError('title ausente');
  if (!Array.isArray(mod.routes) || !Array.isArray(mod.navItems)) {
    throw new FeatureModuleContractError('routes/navItems devem ser listas');
  }
  for (const route of mod.routes as RouteObject[]) {
    if (typeof route.path !== 'string' || !mounts.includes(route.path)) {
      throw new FeatureModuleContractError(`rota de topo "${String(route.path)}" não é montagem de ${expected.id}`);
    }
  }
  for (const item of mod.navItems) {
    if (item.moduleId !== expected.id) throw new FeatureModuleContractError(`navItem ${item.id} de outro módulo`);
  }
  return value as FeatureModule<TId>;
}

/** Renderiza as rotas de UMA montagem do módulo. Deve ficar sob uma rota `<montagem>/*`. */
export function FeatureModuleRoutes(props: { readonly module: FeatureModule<string>; readonly mount: string }) {
  const top = props.module.routes.find((r) => r.path === props.mount);
  const element = useRoutes(top ? [{ element: top.element ?? <Outlet />, children: top.children ?? [] }] : []);
  return element;
}

/** Rotas `<montagem>/*` de um módulo já carregado (uso estático: remote standalone, web-admin-app). */
export function featureModuleRouteObjects(module: FeatureModule<string>): RouteObject[] {
  return module.routes.map((top) => ({
    path: `${top.path ?? ''}/*`,
    element: <FeatureModuleRoutes module={module} mount={top.path ?? ''} />,
  }));
}

/** Roteamento mínimo para rodar um módulo sozinho (remote standalone no dev server). */
export function StandaloneModuleRoutes(props: { readonly module: FeatureModule<string> }) {
  const first = props.module.navItems[0]?.to ?? `/${props.module.routes[0]?.path ?? ''}`;
  return useRoutes([...featureModuleRouteObjects(props.module), { path: '*', element: <Navigate to={first} replace /> }]);
}

// ---------------------------------------------------------------- Seções do destino (RN-APP-NAV-008)

/** Seções do destino atual, como o shell as conhece (rótulos no idioma da UI, rotas e a atual). */
export interface DestinationSectionsValue {
  /** Nome acessível do seletor (ex.: "Seções de saúde"). */
  readonly label: string;
  readonly sections: ReadonlyArray<{ readonly id: string; readonly label: string; readonly to: string; readonly current: boolean }>;
}

const DestinationSectionsContext = createContext<DestinationSectionsValue | null>(null);

/** Fornecido pelo shell em volta das rotas dos módulos. */
export function DestinationSectionsProvider(props: { readonly value: DestinationSectionsValue | null; readonly children?: ReactNode }) {
  return <DestinationSectionsContext.Provider value={props.value}>{props.children}</DestinationSectionsContext.Provider>;
}

/**
 * Seções do destino em que a tela está, para o seletor no topo da tela raiz (Saúde: Treinos · Objetivos · Medidas).
 * `null` fora de um destino com seções ou sem o shell (remote standalone).
 */
export function useDestinationSections(): DestinationSectionsValue | null {
  return useContext(DestinationSectionsContext);
}

/**
 * Seletor de seção no topo da tela raiz (SegmentedControl, variante navegação: `<nav>` + links com
 * `aria-current="page"`). Cada troca de seção é uma navegação, então entra no histórico e o voltar do navegador
 * volta à seção anterior (RN-APP-NAV-008). Nada aparece fora de um destino com seções.
 */
export function DestinationSectionNav(props: { readonly className?: string }) {
  const value = useDestinationSections();
  if (!value) return null;
  return (
    <nav className={props.className ? `mfp-segmented ${props.className}` : 'mfp-segmented'} aria-label={value.label}>
      {value.sections.map((s) => (
        <Link key={s.id} to={s.to} className="mfp-segmented__item" aria-current={s.current ? 'page' : undefined}>
          {s.label}
        </Link>
      ))}
    </nav>
  );
}
