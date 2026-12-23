---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-BACKOFFICE-COMMAND-SIDE
status: em implementação
deriva_de: [04-componentes/servicos-cqrs/servico-backoffice, ADR-0060, ADR-0061, ADR-0069]
afeta: [servico-backoffice]
atualizado: 2026-12-23
---

# command-side (`@mfp/servico-backoffice-command`)

| Bundle | Entrada | Permissão no pool |
|---|---|---|
| `commands` | `main/commands-lambda.ts` | ler e mudar |
| `queries` | `main/queries-lambda.ts` | só ler |

```
src/
├── domain/operator.ts         operador, papéis, convite de 72 horas, último administrador
├── application/session.ts     operador do token, 8 horas de sessão, papel, login recente
├── application/commands.ts    prévia e execução de cada command
├── application/queries.ts     quem sou eu, lista de operadores
├── ports/backoffice.ts        pool, tabela de controle, trilha
├── adapters/inbound/http      política lida do contrato, sessão, duas etapas, trilha
├── adapters/outbound/cognito  pool dos operadores
├── adapters/outbound/dynamodb tabelas `-control` e `-audit`
└── main/                      config, container, duas Lambdas e servidor local
```

## Configuração (variáveis do IaC)

| Variável | Uso |
|---|---|
| `USER_POOL_ID` | pool dos operadores |
| `CONTROL_TABLE`, `AUDIT_TABLE` | tabelas |
| `OPERATOR_CLIENTS` | JSON com o canal de cada app client; cliente fora da lista não entra |
| `SERVICE_ENV`, `STORE`, `PSEUDONYM_SECRET`, `SERVICE_VERSION`, `LOG_LEVEL`, `PORT` | como nos outros serviços |

Local: `pnpm dev` sobe os commands em `PORT` e as queries em `PORT + 1`, em memória. O cabeçalho `x-dev-operator-claims` leva as claims do token.

## Testes (`pnpm test`)

`operators.test.ts` cobre os cenários pela HTTP, com o pool em memória; `adapters.test.ts`, o Cognito, as tabelas e a configuração; `architecture.test.ts`, as regras hexagonais. O Cognito real só se prova em dev.
