---
id: CODIGO-PACOTES-ADMIN-KIT
status: proposto
deriva_de: [ADR-0060, ADR-0061, ADR-0069, ADR-0033]
afeta: [servicos-cqrs, api-agente, servico-backoffice]
atualizado: 2026-12-24
---

# @mfp/admin-kit

O que toda operação de gestão (`Admin<Nome>`, [ADR-0061](../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md)) tem em comum, para cada serviço escrever só o caso de uso. Usa o [`@mfp/service-kit`](../service-kit/README.md) e lê a política do contrato: papéis, motivo, confirmação e login recente vêm de `x-admin`, e os parâmetros de cabeçalho, de `x-contract.headerParams`.

| Import | Para quem | Conteúdo |
|---|---|---|
| `@mfp/admin-kit/core` | `domain`, `application`, `ports` | operador, sessão, `AdminCommand`, `TwoStepCommand`, registro da trilha; sem Fastify nem AWS |
| `@mfp/admin-kit` | `adapters/inbound`, `main` | `createAdminApi`, `authorizerClaims` |
| `@mfp/admin-kit/aws` | `main/container.ts` | `operatorEnvironment`, `awsAdminOptions` e os adaptadores do pool e das duas tabelas |
| `@mfp/admin-kit/local` | `main/local.ts` e testes | operadores do protótipo, trilha, contagem de chamadas e confirmações em memória; o build da Lambda falha se isto chegar a um bundle |

## Ligar um serviço

```ts
const app = createServiceApp({ /* ... */ authentication: 'own' });
const admin = createAdminApi(app, { slug: 'family', major: 1, claims: authorizerClaims, clock, ids, ...awsAdminOptions(operatorEnvironment(process.env)) });

admin.query(AdminSearchAccounts, (query, session) => search(query), ({ term }) => ({ term }));
admin.command(AdminBlockFamily, blockFamily(deps), ({ familyId }) => ({ target: { type: 'family', id: familyId }, familyId }));
```

- **App próprio.** A operação de gestão fica num app e numa função separados dos das famílias: o login é outro.
- **`createAdminApi` antes das rotas:** ela instala a sessão do operador.
- **Terceiro argumento:** sobre quem a operação age, para a trilha. É chamado antes e de novo com o resultado, quando só ele tem o nome ou o id.
- **`execute` devolve `{ result, changes }`** e recebe `{ ctx, idempotency }`, para o serviço que grava estado e outbox na mesma transação.
- **`changes`** diz só à trilha o que mudou, campo a campo; não vai na resposta. Nunca o valor de um dado de saúde.
- **Dado sensível** (`requiresActiveReveal`): `whileRevealed({ reveals, clock }, memberOf, command)` responde 403 `sensitive_not_revealed` nas duas etapas sem revelação ativa daquele membro; `DynamoReveals` lê a cópia que o projetor do serviço guarda na tabela `-read`.
- **Espelho de um command da família** (RN-BKO-API-003): ver `application/admin-mirror.ts` do `servico-alimentacao`, com a prévia que roda o caso de uso sem gravar.
- **IaC:** `managementFunctions` cria as duas funções de um serviço que espelha a família; `managementVariables`, `grantManagement` e `managementRoutes` são as peças, em [`management-access.ts`](../../infra/lib/services/management-access.ts), com `BackofficeStack.management`.

## O que o pacote faz em cada chamada

1. Lê o operador no pool, confere o canal, as 8 horas de sessão e o papel. Papel mudado vale na próxima chamada. Anota o uso da conexão (`origin_jti`) e recusa com 401 a que foi desconectada (`ConnectionStore`, `DEC-1465`).
2. Conta a chamada e, acima de 20 por segundo ou 10.000 por dia do operador, somando todos os serviços, responde 429 `rate_limited` com `Retry-After` (DEC-1506), também quando a sessão do operador já não vale.
3. Recusa com `sensitive_param_in_url` o termo ou o motivo na URL. Aceita-os em `X-Mfp-Admin-Params`: JSON em UTF-8, base64url, com as regras do contrato (`DEC-437`).
4. Sem o motivo que o contrato pede, responde `reason_required`.
5. No command de duas etapas, `dryRun` devolve o efeito e um `confirmationId` de uso único, válido por 5 minutos. No canal `mcp`, a ação que pede a passkey guarda também o que o operador vai ler, e só executa depois da aprovação dela no painel (`ConfirmationStore.approve`); o login recente não conta (`DEC-1460`).
6. Recusa com `dashboard_only`, fora do canal `web`, a operação cujo contrato tem `x-mcp.tool: null`.
7. Grava a trilha: `requested` antes de um command agir, e o resultado depois. Sem trilha, nada muda e nenhum dado sai.

O termo buscado e o motivo só vão para a trilha, nunca para o log.

**`batch-preview`** (lotes do catálogo) não é tratado aqui: a prévia é o próprio lote, e quem a confere é o serviço.

## Testes (`pnpm test`)

`queries.test.ts` e `commands.test.ts` usam contratos reais por HTTP; `reveal.test.ts`, o dado sensível; `limits.test.ts`, o limite de chamadas; `aws.test.ts`, as tabelas e as variáveis. A leitura do pool é provada nos testes do `servico-backoffice`.
