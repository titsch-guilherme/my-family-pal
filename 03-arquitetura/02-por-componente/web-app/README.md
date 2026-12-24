---
id: ARQ-COMP-WEB-APP
status: proposto
deriva_de: [03-arquitetura/01-sistema/01-contexto-e-visao-geral, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0004, ADR-0012, ADR-0013, ADR-0015, ADR-0021, ADR-0023, ADR-0028, ADR-0032]
afeta: [web-app]
atualizado: 2026-12-07
---

# Arquitetura — `web-app`

Aplicação web do cliente final, com funcionalidades equivalentes aos apps (inclui o assistente). **React "normal" (SPA), não React Native**, organizada em **microfrontends** com webpack 5 + Module Federation 2: um *shell* (host) e um *remote* por módulo de domínio. Decisão: ADR-0032 (substitui a parte `web-app` do [ADR-0021](../../01-sistema/02-decisoes-adr/0021-frontends-web-em-react-com-vite.md); ver o [índice de ADRs](../../01-sistema/02-decisoes-adr/README.md)). Catálogo de módulos e regras de camadas, comum a todas as plataformas: [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../../01-sistema/09-modulos-e-camadas/README.md). Ficha operacional: [`04-componentes/web-app`](../../../04-componentes/web-app/README.md). Código: [`codigo/apps/web-app`](../../../codigo/apps/web-app/README.md).

| Item | Definição |
|---|---|
| Endereço | `my-family-pal.com/app/` (dev: `dev.my-family-pal.com/app/`); remotes em `/app/remotes/<id>/` |
| Stack | Node 26.14.0, TypeScript 7.0.2, React 19.3.1, React Router 8.5.3, TanStack Query 5.108.6, webpack 5.113.0 + `@module-federation/enhanced` 2.9.7, `swc-loader` 0.2.7 / `@swc/core` 1.16.30, Vitest 5.1.2 + Testing Library. Casa única das versões: [`09-modulos-e-camadas` §7](../../01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma). |
| Pacotes técnicos | `@mfp/web-networking`, `@mfp/web-auth`, `@mfp/web-navigation`, `@mfp/web-telemetry`, `@mfp/web-config`, `@mfp/web-runtime`, `@mfp/ui`, `@mfp/contracts` (em `codigo/pacotes` e `codigo/contratos`) |
| Hospedagem | S3 privado + CloudFront do apex, comportamento `/app/*` ([ADR-0004](../../01-sistema/02-decisoes-adr/0004-frontends-estaticos-s3-cloudfront.md)) |

## 1. Visão geral dos microfrontends

```mermaid
flowchart LR
  B[Navegador] -->|/app/*| S[shell<br/>/app/index.html + assets]
  S -->|1. GET /app/config.json| C[(config.json<br/>por ambiente)]
  S -->|2. registerRemotes: URLs de mf-manifest.json| R1[remote family<br/>/app/remotes/family/]
  S --> R2[remote menu<br/>/app/remotes/menu/]
  S --> Rn[... 9 remotes]
  S -->|/api, /agent| API[(API / api-agente)]
  R1 -. compartilhados singleton .- S
```

| Peça | Pacote | Responsabilidade |
|---|---|---|
| Shell (host) | `@mfp/web-app-shell` | Bootstrap assíncrono, `config.json`, registro dos remotes em runtime, providers (config, sessão, HTTP, telemetria, QueryClient, tema), login/callback, layout adaptativo, roteamento com base `/app/`, isolamento de falhas por remote |
| Remote | `@mfp/web-app-<id>` | Um módulo de domínio: telas, casos de uso, adaptadores; expõe só `./Module` |
| Pacotes técnicos | `@mfp/web-*`, `@mfp/ui` | Código compartilhado sem regra de negócio; carregado uma vez (singleton) |

Módulos (remotes): `account`, `family`, `home`, `foods`, `recipes`, `menu`, `workouts`, `goals`, `assistant`, `onboarding` — origem de cada um no [catálogo](../../01-sistema/09-modulos-e-camadas/README.md). O shell **não conhece** os módulos em build: só os ids e montagens de rota publicados por `@mfp/web-navigation` e as URLs do `config.json`.

### Bootstrap

1. `index.ts` faz `import('./bootstrap.tsx')` (padrão MF: o runtime negocia os compartilhados antes de qualquer `import 'react'`).
2. `startWebApp` (`@mfp/web-runtime`) lê `/app/config.json` (`no-store`), valida, cria sessão/clientes/telemetria/QueryClient e inicializa a sessão.
3. O shell chama `registerRemotes` (`@module-federation/enhanced/runtime`) com `remotes.<id>` → URL do `mf-manifest.json`.
4. Renderiza; a rota atual carrega o seu remote na hora (`loadRemote('mfp_<id>/Module')`) e os demais são pré-carregados em segundo plano para a navegação conhecer os `navItems`, menos o `onboarding`, que só é baixado quando há algo a apresentar neste navegador.
5. Cada carga tem tempo limite (10 s) e validação de contrato; falha vira estado `failed` só daquele remote ("<módulo> indisponível" + "Tentar de novo"), e um *error boundary* por remote captura erros de render. O shell e os demais módulos continuam funcionando.

## 2. Contrato de remote

Casa desta informação. Tipos em `@mfp/web-navigation/react` (`FeatureModule`, `assertFeatureModule`); constantes em `codigo/apps/web-app/tooling/web-app.mjs`.

| Item | Regra |
|---|---|
| Nome do container MF | `mfp_<id>` (identificador JS único na página) |
| Exposto | **Somente** `./Module`; `default` = `FeatureModule<'<id>'>` |
| `FeatureModule` | `{ id, title, routes: RouteObject[], navItems: NavItem[], homeOverlay? }` |
| `routes` | Uma rota de topo por montagem declarada em `MODULE_MOUNTS[id]` (`@mfp/web-navigation`): `{ path: '<montagem>', element?: <layout com <Outlet/>>, children }`. Filhos com caminhos relativos. Ex.: `family` monta `family` e `invite` (deep link `/app/invite/:token`, ADR-0023) |
| `navItems` | `{ id, moduleId, label, to, icon, order, placement: 'primary' \| 'secondary', accent? }`; até 5 `primary` no total (ADR-0028); `to` vem de `routes.*` |
| `homeOverlay` | Componente que o shell abre por cima do Início, uma vez por carga da página. Só o `onboarding` usa, e por isso não tem montagem ([ADR-0091](../../01-sistema/02-decisoes-adr/0091-apresentacao-empacotada-e-registro-no-aparelho.md)) |
| Navegação entre módulos | Só por `routes.*` de `@mfp/web-navigation` (nunca importando outro remote) |
| Validação | O shell aplica `assertFeatureModule` (id, montagens, `navItems` do próprio módulo) a todo remote carregado |
| Artefatos | `remoteEntry.js`, `mf-manifest.json`, `assets/*.[contenthash].js`, publicados em `/app/remotes/<id>/` |
| Rotas do shell | `/app/auth/callback`, `/app/auth/sign-in`, `/app/` → `/app/home`; qualquer outra montagem pertence a um módulo |

O shell monta `<montagem>/*` para cada entrada de `MODULE_MOUNTS`; montagens fora de `PUBLIC_MOUNTS` (`invite`) exigem sessão.

### Compartilhados (singleton)

`react`, `react-dom` (+ `react-dom/client`), `react/jsx-runtime`, `react-router`, `@tanstack/react-query`, `@mfp/contracts`, `@mfp/ui` e todos os `@mfp/web-*` (inclusive subpaths `/react`, que contêm os *contexts*). Uma instância por página é obrigatória: contexts (sessão, HTTP, config, query client, router) precisam ser os mesmos no shell e nos remotes. Lista única em `tooling/web-app.mjs`.

Em produção o runtime do Module Federation vem do shell (`provideExternalRuntime`) e os remotes não o embutem (`externalRuntime`): `remoteEntry.js` cai de ~29 KB para ~9 KB gzip por remote.

## 3. Camadas dentro de cada remote

Mesmas camadas e regras do [catálogo](../../01-sistema/09-modulos-e-camadas/README.md), com o mapeamento web:

| Camada | Web | Pode importar |
|---|---|---|
| `domain/` | entidades, regras puras, portas (`FamilyRepository`) | só `domain/` (sem React, HTTP, DOM, storage) |
| `application/` | casos de uso como funções-fábrica (`createListFamilyMembers({ repository })`) | `domain/`, `application/` |
| `adapters/outbound/` | `http-*` (via `query()`/`command()` de `@mfp/web-networking` e tipos de `@mfp/contracts`), `fake-*` | `domain/`, pacotes técnicos (não UI nem `di/`) |
| `adapters/inbound/ui/` | páginas React e hooks TanStack Query (`useFamilyMembers`) | tudo do próprio módulo + pacotes técnicos |
| `di/` | provider React que escolhe adaptadores e cria os casos de uso; o fake só existe no build local (`local-adapters.local.ts`, flag `dev.fakeAdapters`), e o build de produção usa o gêmeo `local-adapters.release.ts` (ADR-0067) | tudo do próprio módulo |
| `module.tsx` | contrato do remote | tudo do próprio módulo |

Padrão de apresentação: estado do servidor no TanStack Query (o "ViewModel" é o hook do módulo); estado local mínimo em React. Commands: `useMutation` com `Idempotency-Key` gerada por tentativa de ação do usuário (`newIdempotencyKey()`), repassada nas retentativas; atualização otimista e invalidação das chaves do módulo; respeito à consistência eventual ([`03-cqrs-e-eventos`](../../01-sistema/03-cqrs-e-eventos/README.md)). Padrões do `QueryClient`: `staleTime` 30 s, sem retentativa em 4xx.

**Verificação automática** (`pnpm --filter @mfp/web-app-shell lint`, script `tooling/check-architecture.ts`): módulo não importa outro módulo; `domain` puro; `application` só `domain`; adaptador de saída não importa UI; shell não importa remotes; pacotes técnicos não importam módulos; nenhum `package.json` depende de `@mfp/web-app-*`; pastas, `MODULE_IDS` e portas coincidem. Usa varredura de imports via Vitest em vez de ESLint porque o TypeScript 7 nativo ainda não expõe a API JS usada pelo typescript-eslint.

## 4. Navegação, layout e deep links

- React Router com `basename` `/app`; contratos de rota em `@mfp/web-navigation` (`routes.family.member(id)`, `routes.family.acceptInvite(token)`...).
- Layout por classe de largura (ADR-0028), com as classes de `mfp-components.css`: TabBar (`compact`), NavigationRail (`medium`/`expanded`), rail expandido com destinos secundários (`large`/`xlarge`). `useWindowSizeClass()` de `@mfp/ui`.
- Convites: `/app/invite/:token` pertence ao remote `family` e é público (pré-visualização antes do login); compartilhar usa Web Share API com fallback "copiar link". `parseDeepLink` converte o link canônico `https://my-family-pal.com/invite/{token}` em caminho do app.
- Tema: `ThemeProvider` de `@mfp/ui` (sistema por `prefers-color-scheme`, ou fixo via `data-theme`).

## 5. Autenticação

- Cognito managed login (`auth.my-family-pal.com`) com Google; Authorization Code + PKCE; app client `web-app`; callback `/app/auth/callback` ([ADR-0015](../../01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md)). Implementação: `createCognitoSessionProvider` de `@mfp/web-auth` (esqueleto ainda não validado contra um User Pool real).
- Access token **só em memória**. Refresh token: hoje em memória (recarregar = novo login); o *token handler* em `/api/auth/*` com cookie `HttpOnly` continua proposto ([`05-seguranca-e-autenticacao`](../../01-sistema/05-seguranca-e-autenticacao/README.md), pergunta 2) e entra atrás da mesma porta `SessionProvider`.
- O par PKCE + `state` fica em `sessionStorage` só durante o redirect; `returnTo` aceita apenas caminhos internos.
- Após entrar em família/mudar papel, o app força renovação do token (novas claims).
- Sessão falsa (`auth.mode = "dev"`) só existe para desenvolvimento local e é rejeitada pelo validador de `config.json` em `prod`.

## 6. Comunicação com o back-end

| Destino | Como |
|---|---|
| `/api/<servico>/v1/commands/<Nome>` | `command()` → `POST` com `Authorization: Bearer`, `Idempotency-Key`, `X-Correlation-Id`, `traceparent`; mesmo domínio (sem CORS) |
| `/api/<servico>/v1/queries/<Nome>` | `query()` → `GET` com parâmetros em query string |
| `/agent/v1/...` | cliente `agent` (timeout 60 s); streaming (SSE ou chunked, ADR-0007) a implementar no remote `assistant` |
| `/api/family/v1/queries/GetFeatureFlags` | Flags avaliadas (ADR-0013, `QRY-GetFeatureFlags`; o `/api/flags` provisório); o `config.json` só traz valores iniciais |

Erros RFC 9457 viram `HttpError` (`kind`, `status`, `problem`, `correlationId`).

## 7. Deploy, cache e versionamento

### Publicação independente

| Artefato | Caminho no bucket do web-app | `Cache-Control` |
|---|---|---|
| `index.html` do shell | `/app/index.html` | `no-cache` |
| `config.json` (gerado pelo IaC) | `/app/config.json` | `no-cache` |
| Assets do shell | `/app/assets/*.[contenthash].js` | `public, max-age=31536000, immutable` |
| `remoteEntry.js` e `mf-manifest.json` de cada remote | `/app/remotes/<id>/` | `no-cache` (nunca cache longo: apontam para os assets da versão atual) |
| Assets de cada remote | `/app/remotes/<id>/assets/*.[contenthash].js` | `public, max-age=31536000, immutable` |

- Cada remote é publicado de forma independente (job próprio dentro de `ci-web-app.yml`/`deploy-*.yml`, ver "CI e testes" na seção 10): build → upload de `assets/` → upload de `remoteEntry.js` e `mf-manifest.json` **por último** → invalidação só desses dois arquivos. Assets antigos ficam ≥ 24 h (abas abertas; `RNF-WEB-DISP-001`).
- O shell tem o mesmo padrão (`index.html` por último). Mudar a URL de um remote é só editar o `config.json` (sem rebuild).
- **SPA fallback** (CloudFront Function do `/app/*`): só reescreve para `/app/index.html` caminhos **sem extensão** e fora de `/app/remotes/`; `config.json`, manifests e assets inexistentes devem responder 404 (um manifest "200 com HTML" quebraria o shell).
- Build único promovido entre ambientes (ADR-0004): o `publicPath` de produção é fixo (`/app/` e `/app/remotes/<id>/`), igual em dev e prod.
- Sourcemaps: `hidden-source-map`; os `.map` vão para o artefato do pipeline (e futuramente para o RUM), não para o bucket público.

### Versionamento shell × remotes

| Mudança | Regra |
|---|---|
| Código interno de um remote | Deploy só do remote |
| `FeatureModule` / contrato de remote | Só mudanças aditivas; o shell ignora campos desconhecidos. Quebra = novo exposto (`./ModuleV2`) publicado em paralelo até o shell migrar |
| `@mfp/web-*`, `@mfp/ui` (compartilhados, versão `0.0.0` do workspace) | Mudanças compatíveis para trás: o remote usa a instância do shell. Mudança incompatível exige "trem" (shell + todos os remotes do mesmo commit) |
| `react`, `react-dom`, `react-router`, `@tanstack/react-query` | `requiredVersion: ^<versão>`; upgrade de major é trem coordenado; minor/patch começa pelo shell |
| Montagens/ids em `@mfp/web-navigation` | Novo módulo: publicar o remote, depois o shell (que passa a montá-lo) e por fim o `config.json` |

## 8. Segurança (CSP e cabeçalhos)

Cabeçalhos por comportamento `/app/*` no CloudFront (response headers policy):

- `default-src 'self'; script-src 'self'; connect-src 'self' https://auth.<domínio> <endpoints do RUM>; img-src 'self' data: https://*.googleusercontent.com; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://auth.<domínio>`.
- GA4: nenhum script de terceiros antes do consentimento; o GA4 (gtag) só é carregado depois do consentimento de cookies (Consent Mode v2), e nenhum outro script de terceiros. A CSP libera só `https://www.googletagmanager.com` e `https://*.google-analytics.com` (`script-src`/`connect-src`/`img-src`) para o GA4; detalhe em [`07-infraestrutura/frontends-s3-cloudfront.md`](../../01-sistema/07-infraestrutura/frontends-s3-cloudfront.md).
- Remotes servidos do mesmo domínio: `script-src 'self'` basta (o runtime do MF injeta `<script>` do próprio domínio). Build de produção não usa `eval`.
- `style-src 'unsafe-inline'` é exigido hoje porque o CSS é injetado por `style-loader`; extrair CSS para arquivo (mini-css-extract-plugin) permite remover — pendência (pergunta 3).
- HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` (`no-referrer` em `/app/invite/*`).
- Nada sensível em `localStorage`/`IndexedDB`; dados de saúde e de dependentes só em memória (cache do TanStack Query), conforme [`privacidade-e-conformidade`](../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md).

## 9. Observabilidade

`@mfp/web-telemetry`: CloudWatch RUM (ADR-0012) atrás da porta `Telemetry`, escolhido por `config.telemetry.sink`; `pageView` com rota normalizada (`/invite/:token`), atributos saneados (sem nome, e-mail, token, dados de saúde — ADR-0014), erros só com metadados. Eventos do shell: `remote.load_ms` (por módulo), falhas de carga/contrato/render por remote, `session.unauthorized`. `traceparent` e `X-Correlation-Id` em toda requisição ([`08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md)).

**Google Analytics 4** (decisão do responsável, 2026-12-07; ADR-0012): eventos de produto e funil (ex.: convite aceito, família criada, primeiro cardápio), como um segundo `sink` da porta `Telemetry` ativado **só após consentimento** (Consent Mode v2); recebe apenas rota normalizada e nomes de evento, nunca dados pessoais, de saúde, de dependentes, token de convite ou ids de família/usuário. RUM continua com desempenho e erros técnicos. CSP: ver a seção 8.

## 10. Testes

| Nível | O quê | Onde |
|---|---|---|
| Unidade | domínio e casos de uso (puros), adaptadores HTTP com `HttpClient` falso | `modules/<id>/tests` |
| Componente | páginas + hooks com `WebRuntimeProvider` e adaptador fake (Testing Library, jsdom) | `modules/<id>/tests` |
| Contrato de remote | `assertFeatureModule(module, { id })` em cada remote | `modules/<id>/tests` |
| Shell | registro de remotes (cache, timeout, contrato, falha isolada, nova tentativa), rotas públicas/protegidas, navegação | `shell/tests` |
| Arquitetura | regras de dependência R1–R7 | `shell/tests/architecture.test.ts` |
| Pacotes técnicos | cabeçalhos HTTP, PKCE (vetor RFC 7636), config, telemetria sem PII, tema | `codigo/pacotes/*/tests` |
| E2E (a criar) | shell + remotes buildados servidos como no CloudFront, num navegador headless, incluindo remote fora do ar | `ci-web-app.yml` |

### CI e testes

Convenção em [ADR-0036](../../01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (proposto).

| Item | Definição |
|---|---|
| Workflow | `.github/workflows/ci-web-app.yml`, filtro de caminho `codigo/apps/web-app/**` e `codigo/pacotes/web-*`/`ui`/`contratos` de que depende; jobs só do shell e dos remotes (`modules/<id>`) alterados; usa `_node.yml` |
| Na CI | Tudo da tabela acima: `lint` (checagem de arquitetura R1–R7), `typecheck`, `test` (Vitest + jsdom) e `build` do shell e dos remotes; E2E headless quando existir |
| Só local | Nada obrigatório; capturas de tela de mudança visual vão como evidência no PR |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/web-app.md` (Definition of Done) |
| Deploy | `deploy-dev.yml` após merge, só o shell/remotes que mudaram, na ordem da seção 7; `deploy-prod.yml` com aprovação manual; reutilizável `_frontend-deploy.yml` |
| Ambiente local completo | Shell e remotes em `webpack serve`, com `config.json` local apontando para a API dos serviços, o `api-agente` e o login locais; detalhe no [ADR-0035](../../01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) (proposto) |

## Perguntas em aberto

1. O web-app precisa funcionar como PWA instalável/offline?
2. Token handler no MVP ou novo login a cada recarga (ver `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`)?
3. Extrair CSS para arquivo (mini-css-extract-plugin) para tirar `'unsafe-inline'` de `style-src` e tirar ~34 KB gzip do JS inicial?
4. Publicar remotes em caminho fixo (`/app/remotes/<id>/`, proposto) ou versionado (`/app/remotes/<id>/<versão>/`, com troca atômica e rollback pelo `config.json`)?
5. Orçamento de bundle do shell: o JS inicial medido (~230–260 KB gzip, com React Router 8, react-dom, runtime do MF e CSS) passa dos 200 KB de `RNF-WEB-DESEMP-002`; aceitar outro limite ou cortar (CSS fora do JS, avaliar o peso do React Router 8)?
6. Pré-carregar todos os remotes após o primeiro render (atual, para montar a navegação) ou declarar os `navItems` estaticamente em `@mfp/web-navigation` e carregar remotes só por rota?
