---
id: ADR-0032
status: aprovado
deriva_de: [98-prompt/2026-12-07-003-apps-arch.md (itens 3, 3.1 e 6 do pedido), ADR-0021, ADR-0004, ADR-0003, ADR-0026, ADR-0031, ADR-0034, 02-requisitos-nao-funcionais/01-sistema/manutenibilidade, 02-requisitos-nao-funcionais/01-sistema/desempenho]
afeta: [web-app, web-admin-app, landing-page, codigo/apps/web-app, codigo/pacotes, codigo/infra, 07-devops/ci-cd, 06-qualidade/estrategia-de-testes]
atualizado: 2026-12-08
aprovado_em: 2026-12-08   # revisão holística (01-identidade-e-familia)
---

# ADR-0032 — Frontends web: React 19.3.1 em Node 26.14.0, arquitetura hexagonal; `web-app` em microfrontends com webpack 5 + Module Federation 2

Relação: **substitui parcialmente o [ADR-0021](0021-frontends-web-em-react-com-vite.md) — só a linha do `web-app`** (build com Vite → webpack 5 + Module Federation 2). `landing-page` e `web-admin-app` continuam com Vite como o ADR-0021 decidiu. Hospedagem continua no [ADR-0004](0004-frontends-estaticos-s3-cloudfront.md); monorepo e toolchain JS no [ADR-0034](0034-monorepo-js-pnpm-node-26.md); módulos no [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md).

## Contexto

- O responsável pediu (iteração 06): aplicações React em **Node v26.14.0**, **React 19.3.1**, **arquitetura hexagonal**; e, para o `web-app`, a **mesma estratégia de módulos dos apps mobile** (ADR-0031) **com microfrontends via webpack (Module Federation)**, com quebra similar à do mobile.
- O ADR-0021 decidiu React + Vite para os três frontends, com o `web-app` como SPA única sob `/app/`.
- O `web-app` cobre todos os domínios do produto (família, alimentação, saúde, assistente...) e vai crescer com o roadmap; `web-admin-app` e `landing-page` são menores e não foram incluídos no pedido de microfrontends.
- Restrições: frontends estáticos em S3 + CloudFront, sem servidor (ADR-0004); `/app`, `/api` e `/agent` no mesmo host (ADR-0003); build único promovido de `dev` para `prod` com config em runtime (`/app/config.json`, [`frontends-s3-cloudfront.md`](../07-infraestrutura/frontends-s3-cloudfront.md#5-build-único-configuração-em-runtime)); orçamento de bundle da rota inicial (RNF-WEB-DESEMP-002).

## Decisão

### 1. Stack comum aos três frontends

Node **26.14.0**, TypeScript **7.0.2**, React / react-dom **19.3.1**, React Router **8.5.3**, TanStack Query **5.108.6**, Vitest **5.1.2** + Testing Library, zod **4.6.7** quando precisar validar (nenhum frontend precisou na fundação: `@mfp/web-config` valida o `config.json` sem dependência). Pacotes técnicos compartilhados (`@mfp/web-networking`, `@mfp/web-auth`, `@mfp/web-navigation`, `@mfp/web-telemetry`, `@mfp/web-config`, `@mfp/web-runtime`, `@mfp/ui`, `@mfp/contracts`) em `codigo/pacotes/` e `codigo/contratos/`, source-first (ADR-0034). `@mfp/web-runtime` (acrescentado na fundação) compõe sessão, clientes HTTP, telemetria e `QueryClient` a partir do `config.json` e monta os providers React, para não repetir o bootstrap no shell, nos remotes standalone e no `web-admin-app`. `@mfp/design-tokens` (gerador do ADR-0025) ainda não existe como pacote: `@mfp/ui/styles.css` importa `tokens.css` de `05-design`. Lista de pacotes e APIs: [`codigo/pacotes`](../../../codigo/pacotes/README.md); versões exatas: [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma).

### 2. Arquitetura hexagonal em todos

Cada módulo de domínio web segue as mesmas camadas do mobile (`domain` / `application` / `adapters/{inbound,outbound}` / `di`) e as mesmas regras de dependência ([`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md#3-camadas-hexagonais-e-regras-de-dependência)). Na web: `domain` e `application` são TypeScript puro (sem React, sem `fetch`); `adapters/outbound` usa `@mfp/web-networking` + `@mfp/contracts`; `adapters/inbound` são componentes React + hooks (TanStack Query para estado do servidor); `di` é um provider React que injeta as implementações das portas.

### 3. Bundlers por componente

| Componente | Build | Estrutura | Decisão de origem |
|---|---|---|---|
| `web-app` | **webpack 5.113.0** + webpack-cli 7.3.2 + webpack-dev-server 6.2.0 + **`@module-federation/enhanced` 2.9.7**; transpilação `swc-loader` 0.2.7 / `@swc/core` 1.16.30 | Shell (host) + remotes por domínio | **Este ADR** |
| `web-admin-app` | Vite **8.4.1** + `@vitejs/plugin-react` 6.3.1 | SPA modular (módulos internos `users-families`, `catalog`, `assistant-monitoring`), composição estática com `featureModuleRouteObjects` | ADR-0021 (mantido) |
| `landing-page` | Vite **8.4.1** + `@vitejs/plugin-react` 6.3.1 | Pré-renderização estática por script próprio (`renderToString` + `StaticRouter`, um HTML por rota; `marketing`, `invite-fallback`); não usa `@mfp/web-runtime` nem `@mfp/web-auth` | ADR-0021 (mantido) |

Configuração de build do `web-app`: uma única config de webpack em `codigo/apps/web-app/tooling/` (`create-config.mjs`, `web-app.mjs`) — **não é pacote do workspace** —, usada pelo shell e por todos os remotes.

### 4. `web-app` em microfrontends

| Item | Decisão |
|---|---|
| Shell (host) | `codigo/apps/web-app/shell` (`@mfp/web-app-shell`), servido em `/app/`. Faz login/sessão (`@mfp/web-auth`), layout e navegação adaptativa (ADR-0028), lê `/app/config.json`, registra os remotes e monta as rotas de cada domínio |
| Remotes | Um por módulo de domínio: `codigo/apps/web-app/modules/<id>` (`@mfp/web-app-<id>`), `<id>` ∈ `account`, `family`, `home`, `foods`, `recipes`, `menu`, `workouts`, `goals`, `assistant` (mesmos ids do mobile). Um remote pode ter mais de uma montagem de rota (`family` monta `family` e `invite`, para o aceite `/app/invite/:token` do ADR-0023). Cada remote tem uma página standalone **só em desenvolvimento** |
| Publicação | Cada remote publicado em `/app/remotes/<id>/` com **`mf-manifest.json`** (Module Federation 2) |
| Descoberta | URLs dos manifests vêm do **`config.json` de runtime** (gerado pelo IaC por ambiente); o shell registra os remotes em runtime. Trocar a versão de um remote = publicar o remote e atualizar o `config.json`, **sem rebuild do shell** |
| Contrato shell ↔ remote | Cada remote (container `mfp_<id>`) expõe um único módulo `./Module` com `default: FeatureModule` (`{ id, title, routes, navItems }`, tipado em `@mfp/web-navigation/react` e validado em runtime pelo shell com `assertFeatureModule`). O shell não importa telas; remotes não importam outros remotes (navegação entre domínios por rotas declaradas). Detalhe: [`02-por-componente/web-app`](../../02-por-componente/web-app/README.md#2-contrato-de-remote) |
| Compartilhados (singleton) | `react`, `react-dom`, `react-router`, `@tanstack/react-query`, `@mfp/contracts`, `@mfp/web-*`, `@mfp/ui` (com os subcaminhos usados em runtime) — `singleton: true`, `requiredVersion: ^<versão do lockfile>` para os de terceiros e sem checagem de versão para os pacotes do workspace; `strictVersion: false`. A igualdade de versões vem do lockfile único (ADR-0034), não de versão estrita no MF |
| Runtime do Module Federation | Em produção o runtime vem do shell (`provideExternalRuntime`) e os remotes não o embutem (`experiments.externalRuntime`) — `remoteEntry.js` cai de ~29 KB para ~9 KB gzip por remote |
| Falha de um remote | O shell isola cada domínio com *error boundary* e estado "indisponível"; os demais domínios continuam funcionando |
| Desenvolvimento local | Shell e remotes rodam com webpack-dev-server (shell em `:3000`, remotes em `:3101`–`:3109`); um `config.json` local aponta para os remotes locais |
| Regras de dependência | Verificadas por um **teste Vitest** que varre os imports (`tooling/check-architecture.ts`, script `lint` do shell), e não por ESLint/dependency-cruiser: o TypeScript 7 nativo ainda não expõe a API usada pelo typescript-eslint. `web-admin-app` e `landing-page` têm checagens equivalentes (`pnpm --filter <app> lint`) — hoje três cópias, a unificar |

### 5. Hospedagem e cache (complementa ADR-0004)

Mesmo bucket e comportamento `/app/*` do `web-app`. Arquivos com hash: `immutable`. `index.html`, `config.json` e cada `mf-manifest.json`: `no-cache`. Deploy de um remote só escreve em `app/remotes/<id>/`. Detalhes em [`frontends-s3-cloudfront.md`](../07-infraestrutura/frontends-s3-cloudfront.md).

## Alternativas consideradas

| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| **Monólito modular com Vite** (ADR-0021 + módulos como pacotes do workspace) | Um build, um bundler para os três frontends, sem singletons nem contratos de runtime; mesmas regras de dependência via pacotes | Sem deploy independente por domínio; todo deploy republica o app inteiro | Atenderia aos requisitos atuais com menos custo, mas o responsável pediu microfrontends com webpack/MF. Fica como **plano de recuo**: os remotes são pacotes do workspace e podem voltar a ser importados estaticamente pelo shell |
| **Module Federation com Vite** (`@module-federation/vite`) | Um bundler só no repositório | Plugin mais novo; diferenças entre dev e build; pedido explícito de webpack | Não escolhida agora; reavaliar se o custo de dois bundlers pesar |
| **Module Federation com Rspack** | API compatível com webpack, builds muito mais rápidos, MF 2 nativo | Mais um projeto a acompanhar; pedido explícito de webpack | Candidata a migração futura de baixo custo (configuração quase igual) |
| **single-spa** | Orquestra frameworks diferentes | Camada extra sem benefício: todos os remotes são React | Descartada |
| **iframes** | Isolamento total (CSS, JS, falhas) | UX ruim (rolagem, foco, acessibilidade, deep link), sessão e tema duplicados, mais memória | Descartada |
| **Pacotes npm versionados compostos no build** | Simples, tipado | Integração só no build do shell; sem deploy independente | Equivale ao monólito modular |

## Consequências

- (+) Mesmo mapa de domínios em Android, iOS e web (ADR-0031); um domínio pode ser entregue sem republicar o shell nem os outros domínios.
- (+) Fronteiras de domínio garantidas em runtime e no workspace (um remote não declara dependência de outro).
- (+) Mesmo host e mesma origem para shell e remotes: CSP continua `script-src 'self'` (sem origem extra para scripts) e sem CORS.
- (−) **Complexidade**: dois bundlers no repositório (webpack no `web-app`, Vite nos outros dois), configuração de MF, dev server por remote, contrato shell ↔ remote a versionar.
- (−) **Singletons**: versões divergentes de React/React Router entre shell e remote quebram hooks e contexto. Mitigação: lockfile único com versões exatas (ADR-0034), `requiredVersion` com a versão do lockfile, teste de contrato dos remotes no CI.
- (−) **Versionamento de remotes**: shell e remote em versões diferentes convivem em produção (aba aberta, deploy parcial). Regra (como implementada na fundação): o `FeatureModule` só recebe mudanças **aditivas** (o shell ignora campos desconhecidos); uma quebra publica um novo exposto (ex.: `./ModuleV2`) em paralelo até o shell migrar — equivalente a "versão atual + anterior" sem campo `contractVersion`. Mudança incompatível nos pacotes compartilhados exige "trem" (shell + remotes do mesmo commit). Detalhe: [`02-por-componente/web-app`, seção 7](../../02-por-componente/web-app/README.md#versionamento-shell--remotes).
- (−) **Cache no CloudFront**: `mf-manifest.json` precisa de `no-cache` e os chunks dos remotes não podem ser apagados no deploy (abas abertas); invalidação inclui `/app/remotes/<id>/mf-manifest.json`. Rollback de um remote = republicar o manifest anterior.
- (−) **Desempenho**: carregamento de manifest + `remoteEntry` por domínio acrescenta requisições na primeira navegação; o orçamento de bundle (RNF-WEB-DESEMP-002) passa a valer para shell + remote da rota inicial. Medido na fundação: ~260 KB gzip no shell (meta 200 KB), com o CSS injetado como JS — o que também impede tirar `'unsafe-inline'` de `style-src` na CSP enquanto o CSS não for extraído.
- (−) Pipeline com um job de build/deploy por remote ([`07-devops`](../../../07-devops/README.md)) e testes de contrato de remotes ([`06-qualidade/estrategia-de-testes`](../../../06-qualidade/estrategia-de-testes/README.md)).
- Componentes: arquitetura interna em `03-arquitetura/02-por-componente/web-app`, `web-admin-app` e `landing-page`; código em `codigo/apps/<c>`.

## Perguntas em aberto

1. **Dois bundlers** (webpack no `web-app`, Vite no `web-admin-app` e na `landing-page`): aceitar o custo ou convergir no futuro (Rspack em tudo, ou MF com Vite)?
2. **Granularidade dos remotes**: 1 remote por domínio (9 remotes) ou agrupar por serviço (`family`+`account`, `foods`+`recipes`+`menu`, `workouts`+`goals`, `home`, `assistant`)? A proposta é 1 por domínio para espelhar o mobile; agrupar reduz jobs e requisições.
3. **Versionamento e compatibilidade shell ↔ remote**: basta "versão atual + anterior" do contrato de entrada, ou o `config.json` deve fixar versões de remotes por caminho versionado (`/app/remotes/<id>/<versão>/`) para permitir rollback atômico do conjunto?
4. Os remotes ficam no bucket do `web-app` (proposto) ou cada remote ganha prefixo/permissão de deploy próprio no IaC?
