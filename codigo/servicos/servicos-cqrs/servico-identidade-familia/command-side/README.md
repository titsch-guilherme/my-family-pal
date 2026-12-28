---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-IDENTIDADE-FAMILIA-COMMAND-SIDE
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033]
afeta: [servico-identidade-familia]
atualizado: 2026-12-24
---

# command-side (`@mfp/servico-identidade-familia-command`)

Lado de escrita do serviço: os 18 commands de [`codigo/contratos/family/commands`](../../../../contratos/family/README.md) (contas, família, membros, dependentes e convites de `01-identidade-e-familia`). Uma função Lambda (`main/lambda.ts`) atrás do API Gateway HTTP API; role IAM própria com escrita só na tabela `-write`. As ações dos operadores ficam em outra função (`main/admin-lambda.ts`), descrita em [Ações do backoffice](#ações-do-backoffice).

```
src/
├── domain/                  model.ts (Family, Member, Invite, UserAccount), events.ts (dados dos eventos do contrato),
│                            draft.ts (cópia de trabalho de um command), rules.ts (regras RN-IDF-* e matriz de permissões)
├── application/             commands.ts: um caso de uso por contrato; lê, aplica a regra, grava tudo numa transação
├── ports/                   identity-repository.ts: IdentityRepository, ConcurrentUpdateError, Clock, IdGenerator, InviteTokens
├── adapters/
│   ├── inbound/http/        routes.ts (um registerCommand por contrato, schema importado do JSON publicado),
│   │                        profile.ts (nome, e-mail, foto e auth_time do token), contract-schema.ts
│   └── outbound/
│       ├── dynamodb/        TransactWriteItems: estado + outbox + idempotência, com condição de versão
│       ├── memory/          mesmo comportamento em memória (testes, perfil `memory`)
│       ├── crypto/          token de convite: 256 bits aleatórios, guardado só como SHA-256
│       └── outbox/          domínio -> CloudEvent (ADR-0018); item do outbox (TTL 90 d)
└── main/                    config.ts, container.ts (composition root), app.ts, lambda.ts, server.ts
```

## Modelo e regras

- **Agregado família:** a família, seus membros e convites mudam juntos, sob a `version` da família (concorrência otimista). A conta (`USER#<id>`) tem versão própria e guarda a família atual: a transação que faz alguém entrar exige a versão lida, o que garante **uma família por conta** (`RN-IDF-FAMILIA-003`) e o **aceite atômico** do convite (`RN-IDF-CONVITE-014`). Conflito de versão: o caso de uso relê e tenta de novo (até 3 vezes); depois, `409 concurrent-update`.
- **Autorização pelo estado, não pelas claims:** todo command confere a matriz de `RN-IDF-MEMBRO-012` contra o membro ativo do usuário na família lida (as claims são dicas; `RN-IDF-MEMBRO-013`). Assim, quem foi removido perde o acesso na próxima requisição e quem foi promovido ganha na próxima interação, sem esperar a renovação do token.
- **Responsável:** todo administrador é responsável por todos os dependentes (`RN-IDF-MEMBRO-004`, PQ-025); não há itens `Guardianship` separados.
- **Membros removidos** (removidos, que saíram, pendentes cancelados) são apagados do modelo de escrita; o histórico fica nos eventos.
- **Convite:** token aleatório de 256 bits; o hash é a chave de busca (`INVITETOKEN#<hash>` aponta para a família) e o token é guardado também cifrado (`tokenCiphertext`, ADR-0041) para compartilhar de novo o mesmo link; validade de 7 dias; uso único; um convite válido por pendente ou dependente. O link sai no resultado do command (`url`, `expiresAt`, `validityDays`), com a origem do ambiente (`INVITE_BASE_URL`).
- **Termos (RF-IDF-AUTH-011):** `RegisterUserAccount` exige `termsVersion` igual à vigente (`TERMS_VERSION`); sem ela a conta não é criada. Aceite de uma versão nova (cenário C03) fica para quando os textos existirem (PQ-051).
- **Excluir conta:** exige `auth_time` de até 5 minutos; o único administrador ou o único adulto ativo exclui a família (PQ-204); dependente com conta vinculada não exclui a conta.
- **Preferências do usuário (ADR-0070):** `UpdateMyPreferences` guarda na conta a ordem da navegação, os atalhos do Início, os primeiros passos dispensados e os avisos dispensados (por chave, os 50 mais recentes). Vale a mais recente por campo pelo `updatedAt` do aparelho; um horário mais de 5 minutos à frente do servidor vale como agora. Escrita antiga não muda nada nem emite evento. Só o próprio usuário, nunca o assistente.
- **Bloqueio (`RN-BKO-ACAO-003`):** conta bloqueada, ou de família bloqueada, tem todo command recusado com `403 account-blocked`, na hora, porque a conferência é no estado gravado. Convite de família bloqueada responde `invite-unavailable`.
- **Eventos de conta** (`UserAccountRegistered`, `UserTermsAccepted`, `UserPreferencesUpdated`, `UserAccountDeleted`, `UserBlocked`, `UserUnblocked`, `UserSessionsEnded`) não pertencem a família: `familyid = "none"` e outbox em `USER#<userId>`.

Códigos de erro (`code` do problem+json): `account-not-registered`, `already-in-family`, `already-member-of-this-family`, `not-a-family-member`, `admin-required`, `guardian-required`, `profile-edit-not-allowed`, `invalid-name`, `invalid-role-target`, `last-admin`, `last-admin-must-promote`, `cannot-remove-self`, `dependent-cannot-leave`, `dependent-cannot-delete-account`, `reauthentication-required`, `terms-version-outdated`, `not-a-dependent`, `not-a-pending-member`, `account-not-linked`, `account-already-linked`, `account-link-required`, `invite-unavailable`, `invite-already-used`, `invite-still-valid`, `invite-not-revocable`, `invite-not-found`, `member-not-found`, `user-required`, `system-only`, `concurrent-update`, `account-blocked`. Só nas ações do backoffice: `already-blocked`, `not-blocked`, `user-not-found`, `family-not-found`, `role-unchanged`.

## Tabela `-write`

| `PK` | `SK` | Item |
|---|---|---|
| `FAMILY#<familyId>` | `META` | família (`version`, `block?`) |
| `FAMILY#<familyId>` | `MEMBER#<memberId>` | membro (GSI1 `USER#<userId>` / `FAMILY#<familyId>`) |
| `FAMILY#<familyId>` | `INVITE#<inviteId>` | convite (token só como hash) |
| `FAMILY#<familyId>` ou `USER#<userId>` | `EVENT#<ulid>` | outbox (TTL 90 dias) |
| `USER#<userId>` | `META` | conta (`familyId`, `memberId`, `version`, `block?`, `sessionsEndedAt?`, `mcpAccess?`, `mcpAccessHistory?`, `mcpClosedConnections?`) |
| `INVITETOKEN#<hash>` / `INVITEREF#<inviteId>` | `REF` | onde está o convite (leitura forte, sem GSI) |
| `IDEMP#<userId>#<key>` | `IDEMP` | idempotência (TTL 24 h) |

## Ações do backoffice

`AdminBlockUser`, `AdminUnblockUser`, `AdminBlockFamily`, `AdminUnblockFamily`, `AdminEndUserSessions`, `AdminRevokeInvite`, `AdminPromoteMember`, `AdminDemoteMember`, `AdminRemoveMember`, `AdminDeleteUserAccount` e `AdminExportUserData` (RF-BKO-ACAO, contratos em `family/admin`) respondem na API de gestão, com o login dos operadores (ADR-0061). O [`@mfp/admin-kit`](../../../../pacotes/admin-kit/README.md) confere sessão, papel, motivo e as duas etapas e escreve a trilha; `application/admin-actions.ts` aplica as regras de `domain/operator-rules.ts`, na prévia e na execução.

- `mcpAccess { grantId, grantedAt, grantedBy, clients[] }` é a liberação do MCP para membros (ADR-0084): sem o campo, não há acesso. As regras estão em `src/domain/mcp-access.ts`. Retirar, sair, ser removido, excluir a conta ou ser bloqueado apaga o campo na mesma gravação e guarda em `mcpClosedConnections` os logins que caíram, por 30 dias. `mcpAccessHistory` é o que o painel mostra (até 100 mudanças) e some quando a pessoa deixa a família.
- `block { since, by, reasonCategory }` fica na conta ou na família. `sessionsEndedAt` diz até quando as sessões abertas foram encerradas; a ficha não mostra as anteriores.
- As sessões são encerradas no user pool (`AdminUserGlobalSignOut`) **antes** da gravação: se o Cognito falhar, nada muda. O token de acesso já emitido vale até vencer (1 hora), e por isso cada serviço também confere o bloqueio.
- Convite, papel e remoção usam as mesmas regras dos commands das famílias (`setRole`, `takeOut` e `cancelInvite`, em `domain/rules.ts`) e emitem os mesmos eventos, com `actortype: admin`. O operador ainda não deixa a família sem um administrador que possa entrar: administrador bloqueado não conta (`last-admin`). Remover e excluir conta pedem passkey recente (`401 reauth_required`).
- `AdminDeleteUserAccount` (só o Administrador da plataforma) tem os efeitos de `DeleteUserAccount`, com uma diferença: se a família tem outros adultos, o único administrador só sai depois que outro for promovido (`last-admin`). O número, a data e o prazo do pedido do titular ficam só na trilha, que também diz quando a família foi junto.
- `AdminExportUserData` (só o Administrador da plataforma) grava a parte da identidade no bucket das exportações **antes** da gravação e emite `EVT-UserDataExportRequested`; alimentação, saúde, tarefas e assistente gravam as deles (`DEC-1490`). Quem monta o arquivo e assina o link é `AdminGetUserDataExport`, no query-side (`DEC-1491`). O pedido fica 7 dias em `dataExports`, na conta, e a ficha o mostra (`DEC-1492`).
- Variáveis próprias: `EXPORT_BUCKET`, `READ_TABLE_NAME` (só para contar as sessões encerradas), `USER_POOL_ID` e `APP_CLIENTS`. Ambiente sem backoffice não tem a função.

## Validação de entrada: JSON Schema + Ajv nativo do Fastify

Os schemas das rotas são os JSON publicados em `codigo/contratos/family/commands` (ADR-0018), importados com `import ... with { type: 'json' }`; `contract-schema.ts` tira só `$schema`, `$id` e `x-contract`. Os tipos dos corpos ainda são escritos à mão (geração pendente no ADR-0018).

## Configuração (variáveis de ambiente, definidas no IaC)

| Variável | Padrão | Uso |
|---|---|---|
| `SERVICE_ENV` | `local` | `local`/`test`/`dev`/`prod`; `STORE=memory` e `x-dev-actor` só em `local`/`test` |
| `STORE` | `memory` (local/test), `dynamodb` (demais) | adaptadores |
| `TABLE_NAME` | — | tabela `-write` (obrigatória com `dynamodb`) |
| `TERMS_VERSION` | `terms-0.1+privacy-0.1` | versão vigente dos termos (RN-IDF-AUTH-011) |
| `INVITE_BASE_URL` | por ambiente (`https://my-family-pal.com`, `https://dev.my-family-pal.com`, local `http://localhost:4000`) | origem do link do convite |
| `TOKEN_CIPHER` | `local` (só local/test) ou `kms` (padrão fora de local/test) | cifra do token do convite (ADR-0041) |
| `INVITE_TOKEN_KMS_KEY_ID` | `alias/mfp-<env>-identidade-familia-invite-token` | chave KMS; o papel do command side precisa de `kms:Encrypt` |
| `PSEUDONYM_SECRET` | — | segredo do HMAC de `actor_hash`/`family_hash` (obrigatório em `prod`) |
| `SERVICE_VERSION`, `LOG_LEVEL`, `PORT` | `dev`, por ambiente, `3000` | |

## Testes (`pnpm test`)

Um arquivo por RF (`rf-idf-<cap>-<nnn>.test.ts`, testes nomeados `[RF-IDF-...] <cenário>`) pelo `app.inject()` sobre o adaptador em memória, com relógio e tokens controlados (`tests/helpers.ts`), mais `http.test.ts` (idempotência, 400/401/403), `lambda.test.ts` (claims do autorizador JWT), `dynamo-identity-repository.test.ts` (transação e mapeamento de conflitos com client mockado) e `architecture.test.ts`.

Reação `account-erasure` (`src/main/account-erasure-lambda.ts`): consome `EVT-UserAccountDeleted` pela fila `mfp-<env>-identidade-familia-account-erasure` e apaga do user pool o acesso da conta excluída (usuário Google ou de senha, com o Google ligado), com retentativa e DLQ (RN-IDF-AUTH-010, RN-IDF-SENHA-010).

Varredura de convites vencidos (`src/main/invite-expiry-lambda.ts`): a cada 6 horas acha os convites abertos com a validade vencida e roda `ExpireInvite` em cada um, com retentativa de concorrência (RF-IDF-CONVITE-005, RN-IDF-CONVITE-012).

Pendente: o gatilho pre-token do Cognito (claims `mfp:memberships`/`mfp:guardian_of` a partir da projeção).

## Comandos do backoffice

`AdminRevealSensitiveData` (RF-BKO-VISAO-005, contrato em `family/admin`) responde na API de gestão, com o login dos operadores e a função `admin-command` (`main/admin-lambda.ts`). Tem dois passos: o primeiro (`dryRun`) diz o que vai ser revelado e devolve o `confirmationId`, e o segundo grava a revelação de 30 minutos com o evento `SensitiveDataRevealed`, que a alimentação e a saúde copiam. A trilha leva o motivo e a marca de dado de dependente.
