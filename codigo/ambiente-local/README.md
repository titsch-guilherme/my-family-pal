---
id: CODIGO-AMBIENTE-LOCAL
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, 07-devops/ambientes]
afeta: [servicos-cqrs, api-agente, web-app, web-admin-app, landing-page, app-android, app-ios]
atualizado: 2026-12-07
---

# codigo/ambiente-local

Ambiente local completo do My Family Pal: sobe serviços, `api-agente`, frontends e emuladores na máquina do desenvolvedor, para mudanças transversais e testes com dispositivo **sem depender do `dev`**. Decisão: [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) (proposto). Uso nos PRs: [ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (evidências).

> **Planejado.** Nada desta pasta foi implementado ainda: não há scripts, `compose.yaml` nem seed. Este README descreve o que será construído e como será usado. Até lá, cada serviço e app roda sozinho com `pnpm dev` (adaptadores em memória e login de desenvolvimento), como descrito nos READMEs de cada um.

## Estrutura prevista

```
codigo/ambiente-local/
├── README.md               este arquivo
├── compose.yaml            DynamoDB Local, ElasticMQ, emissor OIDC local (mock-oauth2-server)
├── config/                 config.json do perfil completo (web-app, web-admin-app, landing-page),
│                           personas do emissor OIDC (claims iguais às do gatilho pre-token do Cognito),
│                           filas do ElasticMQ
├── gateway/                borda local (Node): roteamento por path como o CloudFront + validação do JWT
├── event-router/           DynamoDB Streams (local) → envelope CloudEvents → filas, conforme as assinaturas
├── projector-runner/       long polling no ElasticMQ → mesmo handler do projetor da Lambda
├── seed/                   dados sintéticos (personas, famílias, catálogo base) — idempotentes
└── scripts/                orquestrador: up, down, status, logs, seed, reset
```

Se `gateway`, `event-router` e `projector-runner` virarem pacotes do workspace pnpm, entram em `codigo/pnpm-workspace.yaml` (ADR-0034).

## Pré-requisitos

| Item | Versão / observação |
|---|---|
| Node | 26.14.0 (`codigo/.nvmrc`) |
| pnpm | 12.26.0 (`packageManager` de `codigo/package.json`) |
| Docker | Docker Desktop ou equivalente com `docker compose` (só para o perfil `completo`) |
| Apps nativos (opcional) | Android Studio + emulador; Mac com Xcode 26.3+ e simulador iOS 26 (o MCP do Xcode exige 26.3+) |
| Perfil `hibrido-dev` ou `--llm dev` (opcional) | Acesso SSO à conta `mfp-dev` (permission set `Developer`), região `us-east-1`; para o login real, e-mail na allowlist de `dev` |

## Passo a passo (previsto)

```bash
cd codigo
pnpm install                         # uma vez (lockfile único)
pnpm local:up                        # perfil completo: emuladores + gateway + serviços + agente (LLM mock) + frontends
pnpm local:seed                      # personas e famílias sintéticas
pnpm local:status                    # o que está de pé e as URLs
# ... desenvolver, testar ...
pnpm local:down                      # para tudo (mantém os dados)
pnpm local:reset                     # apaga os dados e recomeça com o seed
```

Variações:

```bash
pnpm local:up --profile memoria --only servico-identidade-familia,web-app   # sem Docker, só o necessário
pnpm local:up --only servico-identidade-familia,servico-alimentacao,web-app,api-agente
pnpm local:up --llm dev              # api-agente com o LLM real da conta mfp-dev (custo no orçamento de dev)
pnpm local:up --profile hibrido-dev  # login com o pool Cognito de dev (Google real)
MFP_LOCAL_PORT_OFFSET=100 pnpm local:up   # segundo ambiente em paralelo (outro worktree/agente)
```

## Perfis

| Perfil | Sobe | Quando usar |
|---|---|---|
| `memoria` | Só os processos pedidos, `STORE=memory`, login de desenvolvimento (`auth.mode: "dev"`); sem Docker | Trabalho dentro de um serviço ou frontend |
| `completo` (padrão) | Emuladores + gateway + roteador de eventos + serviços + projetores + `api-agente` (LLM `mock`) + frontends | Mudanças transversais, testes com dispositivo, E2E local |
| `hibrido-dev` | `completo` com o pool Cognito de `dev` e/ou o LLM de `dev` | Conferir login real ou comportamento do modelo |

## URLs e portas (perfil `completo`)

| O quê | URL / porta |
|---|---|
| Borda local (como `my-family-pal.com`) | `http://localhost:4000/` (landing), `/app/` (web-app), `/api/...` (serviços), `/agent/...` (assistente) |
| Backoffice (como `admin.my-family-pal.com`) | `http://admin.localhost:4000/` (se o navegador não resolver `*.localhost`, o gateway também atende em `http://localhost:4001/`) |
| Emissor OIDC local (login) | `http://localhost:4010` |
| `web-app` shell / remotes (dev servers) | `3000` / `3101`–`3109` (`account` … `assistant`) |
| `web-admin-app` (Vite) | `3200` |
| `landing-page` (Vite) | `3300` (porta fixa a configurar; hoje usa a padrão `5173`) |
| `api-agente` (contrato AgentCore) | `8080` (`GET /ping`, `POST /invocations`) |
| `servico-identidade-familia` command / query | `4110` / `4111` |
| `servico-alimentacao` command / query | `4120` / `4121` |
| `servico-saude` command / query | `4130` / `4131` |
| `_template-servico` command / query | `4190` / `4191` (o padrão do template, `3000`/`3001`, colide com o shell do `web-app`) |
| DynamoDB Local | `8000` |
| ElasticMQ (API SQS / interface) | `9324` / `9325` |
| Apps nativos | Emulador Android: `http://10.0.2.2:4000`; simulador iOS: `http://localhost:4000` |

Variáveis dos serviços no perfil `completo`: `SERVICE_ENV=local`, `STORE=dynamodb`, `TABLE_NAME=mfp-local-<servico>-write|read`, `PORT=<tabela acima>`, `AWS_ENDPOINT_URL_DYNAMODB=http://localhost:8000`, `AWS_ENDPOINT_URL_SQS=http://localhost:9324`, `AWS_REGION=us-east-1` e credenciais fictícias (só letras e números, exigência do DynamoDB Local).

## Login e personas

O gateway valida o token do emissor local (JWKS) e repassa as claims ao serviço no header `x-dev-actor`, aceito só com `SERVICE_ENV=local|test`. No login, escolhe-se a persona (campo de *login hint* da tela do emissor):

| Persona | Situação |
|---|---|
| `admin-a1`, `admin-a2` | Administradores da família A (responsáveis por todos os dependentes) |
| `membro-a` | Adulto membro da família A |
| `dependente-a-conta` | Dependente com conta vinculada na família A |
| `admin-b` | Administrador da família B (isolamento entre famílias) |
| `sem-familia` | Usuário sem família ("Criar sua família") |
| `operador-<papel>` | Operadores do backoffice por papel |

A família A também tem um dependente sem conta e um convite pendente. Tudo é **sintético**; nunca use dados reais nem copie dados de `dev`/`prod`.

## Uso em mudanças transversais

1. Crie a branch com contrato, serviços e frontends afetados.
2. `pnpm local:up --only <afetados>` e `pnpm local:seed`.
3. Rode os testes de cada pacote e os fluxos ponta a ponta contra `http://localhost:4000` (Playwright na web; instrumentados no emulador/simulador nos apps).
4. Anexe a evidência ao PR, na seção "Ambiente local" do template da aplicação (`.github/PULL_REQUEST_TEMPLATE/`).

## O que não dá para testar aqui

Login gerenciado do Cognito com Google (só no perfil `hibrido-dev`), IAM, API Gateway, CloudFront/WAF, runtime Lambda e AgentCore reais, semântica exata de Streams/Pipes/EventBridge/SQS, App Links/Universal Links, telemetria real, desempenho e custo. Lista completa e motivos: [ADR-0035, seção 7](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md#7-limites-o-que-só-se-verifica-no-dev). Esses pontos são verificados em `dev` (portão G2, [`06-qualidade/estrategia-de-testes`](../../06-qualidade/estrategia-de-testes/README.md)).
