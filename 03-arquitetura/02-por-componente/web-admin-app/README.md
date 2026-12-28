---
id: ARQ-COMP-WEB-ADMIN-APP
status: proposto
deriva_de: [03-arquitetura/01-sistema/01-contexto-e-visao-geral, 03-arquitetura/01-sistema/09-modulos-e-camadas, 01-requisitos-funcionais/05-backoffice, ADR-0003, ADR-0004, ADR-0015, ADR-0021, ADR-0032]
afeta: [web-admin-app]
atualizado: 2026-12-23
---

# Arquitetura — `web-admin-app`

Backoffice da operação do produto (React, invariante). Ficha operacional: `04-componentes/web-admin-app/README.md`.

| Item | Definição |
|---|---|
| Endereço | `admin.my-family-pal.com` (dev: `admin.dev.my-family-pal.com`) |
| Stack | React 19.3.1, TypeScript 7.0.2, Vite 8.4.1 (SPA, ADR-0021) + `@vitejs/plugin-react`, React Router 8.5.3, TanStack Query 5.108.6, Vitest 5.1.2 + Testing Library; Node 26.14.0, pnpm (ADR-0034). Versões fixas. Casa única das versões: [`09-modulos-e-camadas` §7](../../01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma). |
| Forma | **Monólito modular** hexagonal: um único bundle, **sem Module Federation** (a quebra em microfrontends é só do `web-app`, ADR-0032) |
| Hospedagem | S3 privado + distribuição CloudFront própria em `admin.`, WAF mais restritivo, `X-Robots-Tag: noindex` (ADR-0003, ADR-0004) |
| Código | `codigo/apps/web-admin-app` (pacote `@mfp/web-admin-app`) |

## Módulos e camadas

Os módulos de domínio do backoffice são `operator-access` (rota `operators`; as telas de entrada ficam em `src/app`), `users-families`, `catalog` e `assistant-monitoring`; o catálogo canônico (capacidades de origem, serviço, rota) está em [`09-modulos-e-camadas`](../../01-sistema/09-modulos-e-camadas/README.md) (§2.2 e §5) e a decisão em [ADR-0032](../../01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md). Não repetimos a tabela aqui.

```
codigo/apps/web-admin-app/
├── index.html, vite.config.ts, public/config.json (dev: auth.mode = dev)
├── tooling/check-architecture.ts   regras de dependência (executável)
├── src/
│   ├── main.tsx                    startWebApp (@mfp/web-runtime): config → runtime → sessão → render
│   ├── app/                        composição: App, rotas, layout, páginas de login/callback, admin-modules.ts
│   └── modules/<módulo>/
│       ├── domain/                 entidades, regras puras, PORTAS (FamilyDirectory, CatalogGateway...)
│       ├── application/            casos de uso (SearchFamilies, GetCatalogOverview...)
│       ├── adapters/outbound/      http (via @mfp/web-networking) e fake
│       ├── adapters/inbound/ui/    páginas e hooks (TanStack Query)
│       ├── di/                     provider React que escolhe adaptador e cria os casos de uso
│       ├── module.tsx              FeatureModule (@mfp/web-navigation/react) + entrada de menu
│       └── index.ts                API pública do módulo (só `src/app` importa daqui)
└── tests/                          Vitest (unidade, componentes, arquitetura)
```

- **Composição:** `src/app/admin-modules.ts` é o único lugar que conhece todos os módulos. Cada módulo exporta um `FeatureModule` com montagem de rota explícita (`families`, `catalog`, `assistant-monitoring`, `operators`), validado por `assertFeatureModule(..., { mounts })` — `MODULE_MOUNTS` de `@mfp/web-navigation` descreve só os módulos do web-app. As rotas vêm de `featureModuleRouteObjects`.
- **Menu:** `NavItem.moduleId` é tipado com os ids do web-app; por isso os módulos do backoffice deixam `navItems` vazio e exportam uma entrada de menu própria (`navEntry`), que `admin-modules.ts` completa com o rótulo do catálogo de textos, o ícone e os papéis que veem a área. Ver pergunta 3.
- **Regras de dependência** (verificadas por `pnpm --filter @mfp/web-admin-app lint`, teste Vitest sobre o código real): R1 módulo não importa outro módulo nem `src/app`; R2 `domain` não importa React, HTTP, adaptadores nem pacotes; R3 `application` só importa `domain`; R4 adaptador de saída não importa UI nem `di`; R5 `src/app` só importa módulos pelo `index.ts`. As mesmas regras do web-app (§3.3 do catálogo), com o layout `src/modules/<id>/`.
- **Pacotes técnicos reutilizados:** `@mfp/web-runtime` (bootstrap/providers), `@mfp/web-networking`, `@mfp/web-auth`, `@mfp/web-config`, `@mfp/web-telemetry`, `@mfp/web-navigation`, `@mfp/ui` (tema e `styles.css`) e `@mfp/contracts`.
- **Adaptadores fake (só no build local, ADR-0067):** no `pnpm dev`, a flag `dev.fakeAdapters` liga os fakes de `users-families` e de `operator-access`, e `catalog` e `assistant-monitoring` usam o fake até existirem os contratos administrativos. Os fakes moram em `*.local.ts(x)`; o `pnpm build` usa os gêmeos `*.release.ts(x)`: em dev e prod, `users-families` fica sem diretório e `catalog`/`assistant-monitoring` mostram o estado de erro (DEC-245).

## Autenticação e autorização

- **User Pool do backoffice** (separado do pool dos usuários finais, ADR-0015): login gerenciado em `auth.admin.my-family-pal.com`, MFA obrigatório, sem cadastro aberto. O app usa `@mfp/web-auth` com `auth.mode = "cognito"` apontando para o domínio e o app client do pool do backoffice; callback em `/auth/callback` e logout em `/` (host próprio, base `/`). Em local, `auth.mode = "dev"` (rejeitado em `prod` por `@mfp/web-config`).
- **Métodos de entrada:** a tela de entrada pede o e-mail e o leva ao login gerenciado (`login_hint`); a passkey, o código do autenticador e as mensagens deles são do Cognito (ADR-0060).
- Sessão só em memória, sem token handler: recarregar a página pede um novo login, que o Cognito conclui sem pedir a passkey enquanto a sessão dele durar (`DEC-1200`). As rotas do app ficam atrás de `RequireSession` (anônimo vai a `/auth/sign-in?returnTo=...`; `returnTo` só aceita caminhos internos).
- **Quem entra e o que vê** (`operator-access`): `OperatorGate` pergunta à API de gestão quem é o operador (`AdminGetMyOperator`) antes de abrir o painel; sem conta ativa, mostra "Sem acesso ao backoffice". Os papéis vêm dessa resposta, não do token. O menu mostra só as áreas dos papéis do operador, e `RequireRole` recusa a rota digitada à mão; a API reautoriza em qualquer caso (`RN-BKO-ACESSO-007`).
- **Prazos** (`RN-BKO-ACESSO-004`): o painel sai com 30 minutos sem uso, contados entre todas as abas, e no limite de 8 horas que a API informa. Sair numa aba encerra as outras, e todas mostram quando foi por inatividade.
- Sessão curta (access 15 min, refresh 8 h).
- **Passkeys do operador** (`DEC-1414`): Minha conta lista e remove as passkeys pela API de gestão, que chama o Cognito com o token de acesso do operador. Cadastrar abre `/passkeys/add` no login gerenciado e volta com `?passkeys=<quantas havia>`, para dizer se entrou mais uma. A última não sai.
- **Ações em dois passos** (DEC-181): a prévia (`dryRun`) devolve o `confirmationId` e diz se falta passkey recente. Quando falta, a ação confirmada fica no `sessionStorage` da aba durante o login gerenciado e só é executada na volta com `?confirmed=<confirmationId>`; ela é apagada ao ser lida e vence com a confirmação. O motivo de abrir a ficha (`RN-BKO-VISAO-002`) atravessa o mesmo login no `sessionStorage` da aba: também é apagado ao ser lido, mantém o prazo original e só volta para o operador que o deu (`DIV-1473`). O segundo passo usa o `confirmationId` como `Idempotency-Key`.

## Comunicação com o back-end

- Somente **API administrativa**, na mesma origem do app: `https://admin.<domínio>/api/*` (HTTP API separada, autorizador do pool do backoffice; ADR-0003, `dominio-e-roteamento.md` §4). O `config.json` usa `apiBaseUrl: ""`. Nunca chama a API pública nem o `/agent`.
- **Convenção de rotas administrativas** (proposta nesta iteração; casa: [`03-cqrs-e-eventos`, seção 2.2](../../01-sistema/03-cqrs-e-eventos/README.md#22-rotas-administrativas-backoffice)): as rotas administrativas de cada serviço seguem o mesmo formato dos contratos públicos de `03-arquitetura/01-sistema/03-cqrs-e-eventos` — `GET /api/<serviço>/v<major>/queries/<Nome>` e `POST /api/<serviço>/v<major>/commands/<Nome>` — publicadas no host `admin.`, com nomes de operação prefixados por `Admin` (ex.: `AdminSearchAccounts`) para não colidirem com as públicas. O token é do pool do backoffice; `actor.type=operator` (ADR-0061) e motivo obrigatório nas ações sobre dados de famílias. Contratos: [`catalogo-administrativo.md`](../../01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md).
- Fluxo de exemplo: `users-families` → caso de uso `SearchFamilies` → porta `FamilyDirectory` → `http-family-directory` → `GET /api/family/v1/queries/AdminSearchAccounts?term=<valor>&kind=<all|user|family>` (contrato em `codigo/contratos/family/admin/queries/AdminSearchAccounts.v1.json`; substituiu o `AdminSearchFamilies` provisório em 2026-12-13). A resposta traz só metadados (RN-BKO-USUARIO-002); a busca e a abertura de ficha são auditadas no servidor (RN-BKO-USUARIO-003/007).
- Commands administrativos seguem as convenções de CQRS com `Idempotency-Key` por tentativa de ação (`@mfp/web-networking`).

## Offline e cache

Sem offline. Cache só em memória (TanStack Query); termos de busca (que podem ser e-mails) não vão para telemetria.

## Observabilidade

CloudWatch RUM (ADR-0012; hoje `telemetry.sink` console/no-op, ver `@mfp/web-telemetry`) e auditoria de ações administrativas; ver [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

**Google Analytics 4** (decisão do responsável, 2026-12-07; ADR-0012): uso das telas do backoffice; o GA4 (gtag) só é carregado depois do consentimento de cookies (Consent Mode v2), nenhum outro script de terceiros, a CSP libera só `https://www.googletagmanager.com` e `https://*.google-analytics.com` (`script-src`/`connect-src`/`img-src`) para o GA4; detalhe em [`07-infraestrutura/frontends-s3-cloudfront.md`](../../01-sistema/07-infraestrutura/frontends-s3-cloudfront.md); sem termos de busca, e-mails, ids de família/usuário ou qualquer dado de famílias. RUM continua com desempenho e erros técnicos.

## CI e testes

Convenção em [ADR-0036](../../01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (proposto).

| Item | Definição |
|---|---|
| Workflow | `.github/workflows/ci-web-admin-app.yml`, filtro de caminho `codigo/apps/web-admin-app/**` e pacotes `@mfp/*` de que depende; usa `_node.yml` |
| Na CI | `pnpm --filter @mfp/web-admin-app lint` (checagem de arquitetura), `typecheck`, `test` (Vitest) e `build` (Vite) |
| Só local | Nada obrigatório; capturas de tela de mudança visual vão como evidência no PR |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/web-admin-app.md` (Definition of Done) |
| Deploy | `deploy-dev.yml` após merge (só se mudou) e `deploy-prod.yml` com aprovação manual, via `_frontend-deploy.yml` |
| Ambiente local completo | `pnpm --filter @mfp/web-admin-app dev` apontando para a API administrativa e o login locais; detalhe no [ADR-0035](../../01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) (proposto) |

## Perguntas em aberto

1. Quais dados de famílias o backoffice pode ver (e com que anonimização), especialmente saúde, dependentes e conversas? (A ficha do esqueleto mostra só metadados e contagem de dependentes, conforme RN-BKO-USUARIO-002.)
2. Allowlist de IP para `admin.`?
3. `NavItem.moduleId` e `NavIcon` de `@mfp/web-navigation` são fechados nos ids do web-app: generalizar para `FeatureModule<TId>` com `NavItem<TId>` (proposta ao pacote) ou manter o `navEntry` local do backoffice?
4. ~~Autorização por papel na UI~~ (resolvido em 2026-12-23: os papéis vêm de `AdminGetMyOperator`; ver Autenticação e autorização).
5. ~~Contratos administrativos~~ (resolvido em 2026-12-13: [`catalogo-administrativo.md`](../../01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md); o uso do assistente ficou em rotas administrativas do `api-agente`, ADR-0061 item 8). Resta a rota de `assistant-monitoring` (API administrativa do `api-agente` ou serviço de auditoria próprio) — pergunta 4 de `09-modulos-e-camadas`.
6. Dívida: `tooling/check-architecture.ts` é adaptação do script do web-app; extrair o núcleo comum quando houver um terceiro consumidor (landing-page).
