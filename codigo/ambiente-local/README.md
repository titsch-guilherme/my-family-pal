---
id: CODIGO-AMBIENTE-LOCAL
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, 07-devops/ambientes]
afeta: [servicos-cqrs, api-agente, web-app, web-admin-app, landing-page, app-android, app-ios]
atualizado: 2026-12-09
---

# codigo/ambiente-local

Ambiente local completo do My Family Pal: sobe serviços, `api-agente`, frontends e emuladores na máquina do desenvolvedor, para mudanças transversais e testes com dispositivo **sem depender do `dev`**. Decisão: [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) (proposto). Uso nos PRs: [ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (evidências).

> **Implementado (perfis `full`, `memory` e `hybrid-dev`).** Pendentes: a opção `--llm` (depende da `api-agente`, que ainda não existe) e a leitura das pertenças pelo gateway (ver abaixo). Os nomes de perfis, personas e opções estão em inglês, como todo o código (`RNF-MANUT-015`).

## Estrutura

Pacote `@mfp/ambiente-local` do workspace pnpm (ADR-0034), em Node 26 sem build (o Node remove os tipos).

```
codigo/ambiente-local/
├── README.md               este arquivo
├── compose.yaml            DynamoDB Local 3.3.2, ElasticMQ 1.7.1, emissor OIDC local (mock-oauth2-server 8.0.1)
├── config/
│   ├── services.json       serviços do perfil full: portas, slug e assinaturas de eventos (fonte única local;
│   │                       pergunta 2 do ADR-0035 continua aberta até a primeira pilha do CDK)
│   ├── personas.json       personas sintéticas (claims iguais às do gatilho pre-token do Cognito)
│   ├── hybrid-dev.json     ids públicos do pool Cognito e da API de dev (perfil hybrid-dev; sem segredo)
│   └── oidc.json           configuração do emissor (login interativo)
├── src/
│   ├── cli.ts              orquestrador: up, down, status, logs, seed, reset
│   ├── settings.ts         portas (com MFP_LOCAL_PORT_OFFSET), nomes de tabela e fila, variáveis dos serviços
│   ├── processes.ts        o que cada perfil sobe, com comando, variáveis e health check
│   ├── gateway.ts          borda local: mapa de paths da borda real + validação do JWT → `x-dev-actor`
│   ├── routes.ts           o mapa de paths e o config.json de cada app no perfil full
│   ├── jwt.ts              verificação RS256 pelo JWKS do emissor (node:crypto, sem dependência)
│   ├── bootstrap.ts        cria tabelas (com Streams na `-write`) e filas com DLQ; idempotente
│   ├── event-router.ts     DynamoDB Streams → itens de outbox → envelope do EventBridge → filas assinantes
│   └── projector-runner.ts long polling no ElasticMQ → o mesmo handler do projetor da Lambda (resposta parcial de lote); com o nome de um worker, uma função do lado command com fila e agendamento próprios (agendas e lembretes do planner)
├── seed/                   passos do seed (commands reais, pela borda, com o token da persona); idempotentes
└── tests/                  roteamento, JWT, transformação de eventos, perfis
```

Estado de execução (pids e logs) fica em `codigo/ambiente-local/.local/`, ignorado pelo git.

## Pré-requisitos

| Item | Versão / observação |
|---|---|
| Node | 26.14.0 (`codigo/.nvmrc`) |
| pnpm | 12.26.0 (`packageManager` de `codigo/package.json`) |
| Docker | Docker Desktop ou equivalente com `docker compose` (só para o perfil `full`). O orquestrador também acha o `docker` em `~/.docker/bin` |
| Python | 3.12 ou mais novo para as ferramentas de `10-`, `11-` e `06-qualidade` (`python3.14 -I ...`; o `python3` do macOS é 3.9) |
| Apps nativos (opcional) | Android Studio + emulador; Mac com Xcode 26.3+ e simulador iOS 26 (o MCP do Xcode exige 26.3+) |
| Perfil `hibrido-dev` ou `--llm dev` (opcional) | Acesso SSO à conta `mfp-dev` (permission set `Developer`), região `us-east-1`; para o login real, e-mail na allowlist de `dev` |

## Passo a passo

```bash
cd codigo
pnpm install                         # uma vez (lockfile único)
pnpm local:up                        # perfil full: emuladores + gateway + roteador + serviços + projetores + frontends
pnpm local:seed                      # dados sintéticos (passos em seed/steps.ts)
pnpm local:status                    # o que está de pé e as URLs
# ... desenvolver, testar ...
pnpm local:down                      # para tudo (mantém os dados)
pnpm local:reset                     # apaga os dados e recomeça com o seed
```

Variações:

```bash
pnpm local:up --profile memory --only servico-identidade-familia,web-app   # sem Docker, só o necessário
pnpm local:up --only servico-identidade-familia,landing-page                 # gateway e roteador vêm sempre juntos
pnpm local:logs servico-identidade-familia-command                           # segue um log (sem nome: todos)
MFP_LOCAL_PORT_OFFSET=100 pnpm local:up   # segundo ambiente em paralelo (outro worktree/agente)
pnpm local:up --profile hybrid-dev          # login Google real (Cognito de dev) com serviços e banco locais
pnpm local:up --profile hybrid-dev --api dev  # web-app local, login real e a API de dev (sem Docker)
# planejado: --llm dev (pendente, ver o aviso no topo)
```

## Perfis

| Perfil | Sobe | Quando usar |
|---|---|---|
| `memory` | Só os processos pedidos, `STORE=memory`, login de desenvolvimento (`auth.mode: "dev"`); sem Docker | Trabalho dentro de um serviço ou frontend |
| `full` (padrão) | Emuladores + gateway + roteador de eventos + serviços + projetores + frontends (`api-agente` com LLM `mock` quando existir) | Mudanças transversais, testes com dispositivo, E2E local |
| `hybrid-dev` | `full` com o login Google real do pool Cognito de `dev` no web-app. O gateway aceita os access tokens dos três app clients de `dev` (web-app, Android, iOS) e os do emissor local (seed e backoffice continuam com personas). Com `--api dev`, o web-app chama a API de `dev` e só sobem a borda, a landing e o web-app | Testar com o mínimo de simulação: login real com o código local, ou tudo real menos o frontend |

## URLs e portas (perfil `full`)

| O quê | URL / porta |
|---|---|
| Borda local (como `my-family-pal.com`) | `http://localhost:4000/` (landing), `/app/` (web-app), `/api/...` (serviços), `/agent/...` (assistente) |
| Backoffice (como `admin.my-family-pal.com`) | `http://admin.localhost:4000/` (se o navegador não resolver `*.localhost`, o gateway também atende em `http://localhost:4001/`) |
| Emissor OIDC local (login) | `http://localhost:4010/mfp-local` (os apps chegam a ele pela borda: `/oauth2/authorize`, `/oauth2/token`, `/logout`, os mesmos caminhos do login gerenciado do Cognito) |
| `web-app` shell / remotes (dev servers) | `3000` / `3101`–`3111` (`account` … `tasks`) |
| `web-admin-app` (Vite) | `3200` |
| `landing-page` (Vite) | `3300` (porta fixa, `strictPort`) |
| `api-agente` (contrato AgentCore) | `8080` (`GET /ping`, `POST /invocations`) |
| `servico-identidade-familia` command / query | `4110` / `4111` |
| `servico-alimentacao` command / query | `4120` / `4121` |
| `servico-saude` command / query | `4130` / `4131` |
| `servico-tarefas-e-calendario` command / query | `4140` / `4141` |
| `servico-notificacoes` command / query | `4150` / `4151` |
| `_template-servico` command / query | `4190` / `4191` (o padrão do template, `3000`/`3001`, colide com o shell do `web-app`) |
| DynamoDB Local | `8000` |
| ElasticMQ (API SQS / interface) | `9324` / `9325` |
| Apps nativos | Emulador Android: `http://10.0.2.2:4000`; simulador iOS: `http://localhost:4000` |

Variáveis dos serviços no perfil `full`: `SERVICE_ENV=local`, `STORE=dynamodb`, `TABLE_NAME=mfp-local-<servico>-write|read`, `PORT=<tabela acima>`, `AWS_ENDPOINT_URL_DYNAMODB=http://localhost:8000`, `AWS_ENDPOINT_URL_SQS=http://localhost:9324`, `AWS_REGION=us-east-1` e credenciais fictícias (só letras e números, exigência do DynamoDB Local).

## Login real (perfil `hybrid-dev`)

- Precisa das portas padrão (sem `MFP_LOCAL_PORT_OFFSET`): os app clients de `dev` e o CORS da API de `dev` só conhecem `http://localhost:4000` (`codigo/infra/envs/dev.ts`).
- O e-mail Google precisa estar na allowlist de `dev` (SSM `/mfp/dev/auth/allowed-emails`); o gatilho pre-token de `dev` valida a cada token.
- O gateway valida a assinatura pelo JWKS do pool, exige `token_use=access` e um dos app clients de `dev`, e usa `mfp:uid`, `email`, `name` e `auth_time` do token. As pertenças do token vêm da base de `dev` e são descartadas: o serviço local autoriza pelo próprio estado.
- A conta real começa sem nada no banco local: o primeiro acesso passa pelos termos e por "Criar sua família", ou pelo link de convite que o seed imprime (entra na família A com as personas).
- Apps nativos com login real: Android `./gradlew installDevDebug -Pmfp.apiBaseUrl=http://10.0.2.2:4000` (o debug libera http só para `10.0.2.2` e `localhost`); iOS `xcodebuild -scheme MyFamilyPal-Dev ... MFP_API_BASE_URL=http://localhost:4000`. A variante `dev` sempre usa o login real; a `mock` é a que roda em memória (ADR-0051). Com a URL do API Gateway de `dev` (`config/hybrid-dev.json`) no lugar, os apps falam com `dev` inteiro; no Android, o assistente de `dev` tem outro endereço, passado em `-Pmfp.agentBaseUrl=` (o `agentBaseUrl` do `config.json` do web-app).

## Login e personas

O gateway valida o token do emissor local (JWKS) e repassa as claims ao serviço no header `x-dev-actor`, aceito só com `SERVICE_ENV=local|test`; um `x-dev-actor` vindo do cliente é sempre descartado. Na tela de login do emissor, digite o id da persona no campo do usuário (sujeito). O gateway completa as claims pelo `config/personas.json`. O seed pega o token de uma persona sem tela (`client_credentials`, `client_id` = persona). Os apps web recebem da borda um `config.json` próprio do perfil full (login no emissor local, API na mesma origem), sem mudar os arquivos de `public/`.

| Persona | Situação |
|---|---|
| `admin-a1`, `admin-a2` | Administradores da família A (responsáveis por todos os dependentes) |
| `member-a` | Adulto membro da família A |
| `dependent-a-account` | Dependente com conta vinculada na família A |
| `admin-b` | Administrador da família B (isolamento entre famílias) |
| `no-family` | Usuário sem família ("Criar sua família") |
| `operator-<role>` | Operadores do backoffice por papel (hoje `operator-support`) |

O seed cria as famílias pelos commands reais do `servico-identidade-familia` (contas com aceite dos termos, família A com dois administradores, um membro, um dependente sem conta, um dependente com conta vinculada e um convite pendente cujo link o seed imprime; família B com um administrador). O gateway repassa também `email`, `name` e `auth_time` da persona, como as claims do Cognito. As pertenças (`mfp:memberships`) das personas continuam vazias: o serviço autoriza pelo próprio estado e não depende delas; o gateway passará a lê-las do serviço quando o gatilho pre-token existir.

A família A também tem um dependente sem conta e um convite pendente. Tudo é **sintético**; nunca use dados reais nem copie dados de `dev`/`prod`.

## Uso em mudanças transversais

1. Crie a branch com contrato, serviços e frontends afetados.
2. `pnpm local:up --only <afetados>` e `pnpm local:seed`.
3. Rode os testes de cada pacote e os fluxos ponta a ponta contra `http://localhost:4000` (Playwright na web; instrumentados no emulador/simulador nos apps).
4. Anexe a evidência ao PR, na seção "Ambiente local" do template da aplicação (`.github/PULL_REQUEST_TEMPLATE/`).

## O que não dá para testar aqui

Login gerenciado do Cognito com Google (só no perfil `hybrid-dev`), IAM, API Gateway, CloudFront/WAF, runtime Lambda e AgentCore reais, semântica exata de Streams/Pipes/EventBridge/SQS, App Links/Universal Links, telemetria real, desempenho e custo. Lista completa e motivos: [ADR-0035, seção 7](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md#7-limites-o-que-só-se-verifica-no-dev). Esses pontos são verificados em `dev` (portão G2, [`06-qualidade/estrategia-de-testes`](../../06-qualidade/estrategia-de-testes/README.md)).
