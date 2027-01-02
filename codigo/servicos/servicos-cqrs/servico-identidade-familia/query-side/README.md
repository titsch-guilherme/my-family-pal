---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-IDENTIDADE-FAMILIA-QUERY-SIDE
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033]
afeta: [servico-identidade-familia]
atualizado: 2026-12-08
---

# query-side (`@mfp/servico-identidade-familia-query`)

Lado de leitura do serviço: as queries de [`codigo/contratos/family/queries`](../../../../contratos/family/README.md) e o projetor. Três funções Lambda com roles IAM próprias: `query-api` (`main/lambda.ts`, HTTP API; só a tabela `-read`) e `projector` (`main/projector-lambda.ts`, SQS; escreve na `-read` e **lê** a `-write`) e `admin-query` (`main/admin-lambda.ts`, na API do backoffice; só lê a `-read`).

```
src/
├── domain/                  views.ts: FamilyView, UserView, InvitePreviewView; quem é responsável; estado do convite
├── application/             queries.ts (GetMyContext, GetFamily, ListFamilyMembers, GetMemberProfile,
│                            ListPendingInvites, GetInvitePreview), projector.ts, page-token.ts,
│                            admin-search.ts e admin-records.ts (busca e fichas do backoffice)
├── ports/                   read-model.ts: ReadModelRepository (-read) e WriteModelSource (-write, só leitura)
├── adapters/
│   ├── inbound/http/        routes.ts (schemas dos contratos; GetInvitePreview é a única rota pública);
│   │                        admin-routes.ts (consultas de gestão)
│   ├── inbound/sqs/         projector-handler.ts: SQS -> CloudEvent -> projetor; ReportBatchItemFailures
│   └── outbound/            dynamodb/ (dynamo-read-model.ts, dynamo-write-model-source.ts), memory/
└── main/                    config.ts, container.ts, app.ts, lambda.ts, projector-lambda.ts, server.ts,
                             admin-app.ts e admin-lambda.ts (app dos operadores)
```

## Projeção

Os eventos são magros (ids e enums, sem nomes). Para cada evento `mfp.family.*`, o projetor relê da tabela `-write` o estado que o evento anuncia (a família e as contas tocadas) e avança a projeção até ele, só se a versão for maior (`03-cqrs-e-eventos` §7: projeções podem ser refeitas da tabela de escrita). Reentrega, ordem trocada e replay convergem para o mesmo documento; outros tipos são ignorados. As prévias dos convites são documentos à parte: na mesma versão da família elas são gravadas de novo, para a reentrega completar uma projeção que parou entre as duas escritas (`DIV-2960`). Depois de gravar, o projetor relê o estado na `-write`: se ele mudou ou foi excluído enquanto a entrega gravava, ela refaz ou limpa o que deixou (`DIV-2961`).

| `PK` | `SK` | Documento |
|---|---|---|
| `FAMILY#<familyId>` | `VIEW` | família com membros, convites (sem token) e `version` |
| `USER#<userId>` | `VIEW` | conta e família atual |
| `USER#<userId>` | `ACCESS#<clientId>` | último uso do app em cada cliente, gravado pelo gatilho do Cognito; some com a conta |
| `USER#<userId>` | `MCPUSE#<connectionId>` | último uso de cada cliente do MCP para membros (`connectionId`, `lastUsedAt`), gravado pelo servidor dele; some com a conta |
| `PREVIEW#<hash do token>` | `VIEW` | prévia pública do convite, só enquanto aberto |

## Regras

- A autorização usa a projeção (o membro ativo do usuário na família pedida); as claims são só dicas. Pendentes só para administradores; o dependente vê só o próprio perfil; o e-mail aparece para o dono da conta e para o responsável pelo dependente vinculado.
- `GetMyContext` responde `404 account-not-registered` antes do primeiro aceite dos termos, com a versão em vigor em `currentTermsVersion` (campo extra só desse erro, `DEC-2764`); o cliente escolhe o destino do login (`RF-IDF-AUTH-005`) a partir dele.
- Ler a própria escrita (ADR-0078): todas as consultas com login aceitam `minVersion`, a versão que o command devolveu em `versions` (a da conta em `GetMyContext` e `GetMyPreferences`, a da família nas demais). Enquanto a projeção estiver atrás, ou ainda sem o documento, respondem `409 projection-behind` com `Retry-After: 1`, antes de conferir quem pode ver; assim o `404` continua significando "não existe" e quem acabou de entrar na família não recebe `403`. `GetMyContext` com `minVersion` também responde `409` quando a conta já aponta para uma família cujo documento ainda não a lista como membro ativo: conta e família são projetadas em separado, e `family: null` mandaria quem acabou de aceitar o convite para "Criar sua família".
- `GetInvitePreview` não exige login e responde **igual** para token expirado, usado, cancelado ou inexistente (`RN-IDF-CONVITE-015`); `cache-control: no-store`. O limite de taxa é do WAF.
- `ListFamilyMembers`: o próprio usuário primeiro, cursor opaco ligado à família.
- `GetInviteShareLink` decifra o token guardado pelo lado command (ADR-0041): `TOKEN_CIPHER=local` (AES-GCM, só local/test) ou `kms` com `INVITE_TOKEN_KMS_KEY_ID` (AWS; o papel do query side precisa de `kms:Decrypt` na chave).

## Bloqueio (`RN-BKO-ACAO-003`)

Conta bloqueada, ou de família bloqueada, tem as consultas recusadas com `403 account-blocked`, e o gatilho de token do Cognito recusa o login e a renovação (`AccountBlockedError`). A prévia dos convites sai da projeção enquanto a família está bloqueada e volta no desbloqueio.

## Consultas do backoffice

`AdminSearchAccounts`, `AdminGetUser` e `AdminGetFamily` (RF-BKO-VISAO, contratos em `family/admin`) respondem na API de gestão, com o login dos operadores e outra função (ADR-0061). O [`@mfp/admin-kit`](../../../../pacotes/admin-kit/README.md) confere sessão, papel e motivo e escreve a trilha; o termo da busca e o motivo vêm no cabeçalho `x-mfp-admin-params` e nunca entram em log. A busca percorre a tabela inteira (`Scan`), o que serve enquanto há poucas contas. `APP_CLIENTS` diz o tipo de aparelho de cada app client (`android`, `ios`, `web`). Ambiente sem backoffice não tem a função.

## Configuração e testes

Mesmas variáveis do command-side; `TABLE_NAME` aponta para a `-read` e `WRITE_TABLE_NAME` para a `-write` (padrão: o nome da `-read` com `-write`). Os testes (`pnpm test`) rodam o command-side real em memória e entregam o outbox ao projetor (`tests/helpers.ts`): um arquivo por RF (`rf-idf-*.test.ts`), mais `projector.test.ts` e `http.test.ts`.
