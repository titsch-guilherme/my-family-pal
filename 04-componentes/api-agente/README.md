---
id: COMP-api-agente
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/api-agente, 02-requisitos-nao-funcionais/02-por-componente/api-agente, ADR-0007, ADR-0017, ADR-0033]
afeta: [servicos-cqrs, app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# api-agente

Orquestra o assistente de IA: recebe o chat do usuário, usa apenas as ferramentas expostas pelos contratos CQRS e executa ações com as capacidades do usuário que está no chat. Isolada dos microsserviços, com autenticação e segurança próprias.

## Resumo

| Item | Valor |
|---|---|
| Tipo | Serviço backend isolado (assistente de IA) |
| Stack | TypeScript 7 em Node 26.14.0 com **Fastify 5**, hexagonal, servidor HTTP em container (`/invocations`, `/ping`, porta 8080) ([ADR-0033](../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), ADR-0016); compute: Bedrock AgentCore Runtime condicionado a PoC, plano B Lambda com response streaming atrás de API Gateway REST API (ADR-0007, proposto); LLM: Amazon Bedrock (ADR-0024, proposto). Versões exatas: [`09-modulos-e-camadas` §7](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma) |
| Módulos | Camadas `domain` / `application` / `ports` / `adapters` / `main` (mesmo modelo dos serviços, [`09-modulos-e-camadas` §3.2](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente)); reutiliza só as partes genéricas do `@mfp/service-kit` e `@mfp/contracts` |
| Dono | A definir |
| Status | rascunho — **sem código** (a fundação da iteração 06 não incluiu o `api-agente`) |

## Requisitos de origem

- RF: `01-requisitos-funcionais/04-assistente-ia`
- RNF específicos do componente: [`02-requisitos-nao-funcionais/02-por-componente/api-agente`](../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (inclui `seguranca-do-agente/` e RNF-AGENTE-MANUT-001); de sistema: segurança, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`, desempenho

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/api-agente`](../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/api-agente`](../../03-arquitetura/02-por-componente/api-agente/README.md)
- Código: [`codigo/servicos/api-agente`](../../codigo/servicos/api-agente/README.md) (esta pasta só tem documentação)

## Como rodar

Ainda não há código. Quando houver, segue o modelo dos serviços (pacote `@mfp/api-agente` do workspace pnpm, já listado em `codigo/pnpm-workspace.yaml`): `pnpm --filter @mfp/api-agente typecheck | test | dev`, servidor local na porta 8080. Avaliação do assistente: [`06-qualidade/avaliacao-do-assistente`](../../06-qualidade/avaliacao-do-assistente/README.md).

## Qualidade, CI e ambiente local

Decisões de 2026-12-07 ([ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md); ADRs `proposto` até a revisão):

| Item | Valor |
|---|---|
| Região AWS | `us-east-1` (primária; ADR-0002 aprovado com a mudança) |
| Workflow de CI | `.github/workflows/ci-api-agente.yml`, com filtro de caminho em `codigo/servicos/api-agente/**` |
| O que a CI roda | lint, typecheck e testes sem dependência de dispositivo |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/api-agente.md` (Definition of Done do componente; todo PR segue o template) |
| Testado só localmente, com evidência no PR | execução local do agente e, quando mudar ferramentas ou prompts, a evidência da [avaliação do assistente](../../06-qualidade/avaliacao-do-assistente/README.md), anexada ao PR |
| Ambiente local | ambiente local completo ([`codigo/ambiente-local`](../../codigo/ambiente-local/README.md), [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)); o provedor de LLM (ADR-0024) está **adiado**: o ambiente local usa o que o ADR-0035 definir |
| Inferência | Bedrock na região primária `us-east-1` por enquanto (PQ-053); provedor de LLM adiado (ADR-0024) |

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | `https://my-family-pal.com/agent` |
| dev | `https://dev.my-family-pal.com/agent` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariante 4: isolada; nunca acessa dados diretamente. Não importa código de nenhum serviço CQRS e não usa o plugin de autenticação por claims do API Gateway do `@mfp/service-kit` (autenticação de entrada própria; token do usuário repassado às ferramentas, ADR-0017).

## Documentação local

- [`docs/agente`](docs/agente/README.md): prompts, ferramentas, guardrails, avaliação
- [`docs/seguranca`](docs/seguranca/README.md): modelo de ameaças e autorização do componente

## Perguntas em aberto

Ver a seção "Perguntas em aberto" de [`03-arquitetura/02-por-componente/api-agente`](../../03-arquitetura/02-por-componente/api-agente/README.md) e do [RNF do componente](../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (inclui Fastify × exceção em Python do ADR-0016).
