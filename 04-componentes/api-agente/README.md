---
id: COMP-api-agente
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/api-agente, 02-requisitos-nao-funcionais/02-por-componente/api-agente]
afeta: [servicos-cqrs, app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# api-agente

Orquestra o assistente de IA: recebe o chat do usuário, usa apenas as ferramentas expostas pelos contratos CQRS e executa ações com as capacidades do usuário que está no chat. Isolada dos microsserviços, com autenticação e segurança próprias.

## Resumo

| Item | Valor |
|---|---|
| Tipo | Serviço backend isolado (assistente de IA) |
| Stack | TypeScript 7.0.2 em Node 26.14.0 com **Fastify 5.12.8**, hexagonal, servidor HTTP em container (`/invocations`, `/ping`, porta 8080) ([ADR-0033](../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), ADR-0016); compute: Bedrock AgentCore Runtime condicionado a PoC, plano B Lambda com response streaming atrás de API Gateway REST API (ADR-0007, proposto); LLM: Amazon Bedrock (ADR-0024, proposto) |
| Dono | A definir |
| Status | rascunho |

## Requisitos de origem

- RF: `01-requisitos-funcionais/04-assistente-ia`
- RNF específicos do componente: [`02-requisitos-nao-funcionais/02-por-componente/api-agente`](../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (inclui `seguranca-do-agente/`); de sistema: seguranca, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`, desempenho

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/api-agente`](../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/api-agente`](../../03-arquitetura/02-por-componente/api-agente/README.md)
- Código: [`codigo/servicos/api-agente`](../../codigo/servicos/api-agente/README.md) (esta pasta só tem documentação)

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | `https://my-family-pal.com/agent` |
| dev | `https://dev.my-family-pal.com/agent` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariante 4: isolada; nunca acessa dados diretamente. Docs locais: [`docs/agente`](docs/agente/README.md) (prompts, ferramentas, guardrails, avaliação) e [`docs/seguranca`](docs/seguranca/README.md) (modelo de ameaças e autorização do componente).

## Documentação local

- [`docs/agente`](docs/agente/README.md)
- [`docs/seguranca`](docs/seguranca/README.md)
