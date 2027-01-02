---
id: CODIGO-PACOTES-WEB-NAVIGATION
status: rascunho
deriva_de: [03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0023, ADR-0028]
afeta: [web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
---

# `@mfp/web-navigation`

Contratos de navegação entre módulos de domínio: ids e montagens dos módulos do web-app, construtores de rota, base path, deep links e normalização de URL para telemetria. Um módulo navega para outro **só** por aqui (nunca importando o outro módulo). O subpath `./react` define o contrato `FeatureModule` (o que cada remote/módulo entrega ao app).

## API — `@mfp/web-navigation`

| Export | Papel |
|---|---|
| `MODULE_IDS`, `ModuleId`, `isModuleId(s)` | ids dos módulos de domínio do web-app: `account`, `family`, `home`, `foods`, `recipes`, `menu`, `workouts`, `goals`, `assistant`, `onboarding` |
| `MODULE_MOUNTS: Record<ModuleId, string[]>` | primeiro segmento de caminho de cada módulo (`family` → `['family', 'invite']`; `onboarding` não tem) |
| `ON_DEMAND_MODULES` | módulos que o shell só baixa quando têm algo a mostrar, fora da pré-carga |
| `publishWorkoutInProgress`, `getWorkoutInProgress`, `subscribeWorkoutInProgress` | se há treino em andamento, publicado pelo Início e lido pelo shell; `null` sem Início aberto, sem família, sem nada da apresentação a mostrar neste navegador ou enquanto não se sabe |
| `PUBLIC_MOUNTS` | montagens acessíveis sem sessão (`invite`) |
| `ownerOf(path): ModuleId \| null` | módulo dono de um caminho |
| `routes` | construtores, ex.: `routes.family.root()` → `/family`, `routes.family.member(id)`, `routes.family.acceptInvite(token)` → `/invite/<token>`, `routes.auth.signIn(returnTo?)`, `routes.recipes.recipe(id)`... (caminhos relativos à base) |
| `ROUTE_TEMPLATES`, `toRouteTemplate(path)` | `/invite/abc` → `/invite/:token` (para RUM, sem tokens/ids) |
| `DEFAULT_BASE_PATH = '/app/'`, `normalizeBasePath`, `withBasePath(path, base?)`, `stripBasePath(pathname, base?)` | base do app (web-admin-app e landing usam `/`) |
| `parseDeepLink(url, { origins?, basePath? })` | `https://my-family-pal.com/invite/x` → `/invite/x`; URL do próprio app → caminho interno; resto → `null` |
| `NavItem` | `{ id, moduleId, label, to, icon: NavIcon, order, placement: 'primary' \| 'secondary', accent?: 'alimentacao' \| 'saude' \| 'assistente' }` |
| `arrangeNavItems(items)`, `MAX_PRIMARY_DESTINATIONS = 5` | ordena e separa até 5 destinos primários (ADR-0028) |

## API — `@mfp/web-navigation/react` (peer: `react`, `react-router`)

| Export | Papel |
|---|---|
| `FeatureModule<TId extends string = ModuleId>` | `{ id, title, routes: RouteObject[], navItems: NavItem[], homeOverlay? }`. Cada rota de topo é `{ path: <montagem>, element?: <layout com <Outlet/>>, children }`; filhos relativos à montagem. `homeOverlay` é o que o shell abre por cima do Início (ADR-0091) |
| `assertFeatureModule(value, { id, mounts? })` | valida em runtime (o shell não confia no tipo de um remote publicado à parte); lança `FeatureModuleContractError` |
| `FeatureModuleRoutes({ module, mount })` | renderiza uma montagem; deve ficar sob uma rota `<montagem>/*` |
| `featureModuleRouteObjects(module)` | rotas `<montagem>/*` prontas (composição estática: web-admin-app, testes) |
| `StandaloneModuleRoutes({ module })` | roteamento mínimo para rodar um módulo sozinho |

**web-admin-app:** os ids/montagens acima são do web-app. O backoffice pode usar `FeatureModule<'users-families' \| 'catalog' \| 'assistant-monitoring'>` passando `mounts` explicitamente a `assertFeatureModule` e compor com `featureModuleRouteObjects` (sem Module Federation). Se precisar de construtores de rota próprios, acrescente-os aqui em um objeto separado (ex.: `adminRoutes`) — proposta, não feita nesta iteração.

Testes: `pnpm --filter @mfp/web-navigation test`.
