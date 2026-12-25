---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-BACKOFFICE-COMMAND-SIDE
status: em implementação
deriva_de: [04-componentes/servicos-cqrs/servico-backoffice, ADR-0060, ADR-0061, ADR-0069]
afeta: [servico-backoffice]
atualizado: 2026-12-24
---

# command-side (`@mfp/servico-backoffice-command`)

| Bundle | Entrada | Permissão no pool |
|---|---|---|
| `commands` | `main/commands-lambda.ts` | ler e mudar |
| `queries` | `main/queries-lambda.ts` | só ler |

```
src/
├── domain/operator.ts         convite de 72 horas, último administrador, teto dos operadores de teste
├── application/commands.ts    prévia e execução de cada command
├── application/queries.ts     quem sou eu, lista de operadores
├── application/action-requests.ts  pedido de um cliente MCP e a aprovação dele com a passkey
├── ports/backoffice.ts        pool e tabela de controle
├── adapters/inbound/http      liga cada contrato ao caso de uso
├── adapters/outbound/cognito  pool dos operadores
├── adapters/outbound/dynamodb tabela `-control`
└── main/                      config, container, duas Lambdas e servidor local
```

Sessão, papel, motivo, duas etapas e trilha são do [`@mfp/admin-kit`](../../../../pacotes/admin-kit/README.md).

## Configuração (variáveis do IaC)

| Variável | Uso |
|---|---|
| `OPERATOR_POOL_ID` | pool dos operadores |
| `BACKOFFICE_CONTROL_TABLE`, `BACKOFFICE_AUDIT_TABLE` | tabelas |
| `OPERATOR_CLIENTS` | JSON com o canal de cada app client; cliente fora da lista não entra |
| `MCP_CLIENT_NAMES` | JSON com o nome de cada cliente MCP, que o operador lê ao aprovar uma ação (`DEC-1464`) |
| `SERVICE_ENV`, `STORE`, `PSEUDONYM_SECRET`, `SERVICE_VERSION`, `LOG_LEVEL`, `PORT` | como nos outros serviços |

Local: `pnpm dev` sobe os commands em `PORT` e as queries em `PORT + 1`, em memória. O cabeçalho `x-dev-operator-claims` leva as claims do token.

## Testes (`pnpm test`)

`operators.test.ts` cobre os cenários pela HTTP, com o pool em memória; `adapters.test.ts`, o Cognito, as tabelas e a configuração; `architecture.test.ts`, as regras hexagonais. O Cognito real só se prova em dev.
