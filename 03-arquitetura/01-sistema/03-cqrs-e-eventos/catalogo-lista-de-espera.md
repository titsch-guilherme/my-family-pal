---
id: ARQ-CATALOGO-LISTA-DE-ESPERA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera, ADR-0037, 03-arquitetura/01-sistema/03-cqrs-e-eventos]
afeta: [servico-lista-de-espera, landing-page, codigo/contratos]
atualizado: 2026-12-08
---

# Catálogo proposto: `servico-lista-de-espera`

Commands e eventos da capacidade [`lista-de-espera`](../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/README.md) do módulo `06-landing-page` (RF-LND-ESPERA-002 a -006). PQ-009 e PQ-232 decididas em 2026-12-08 (LND-P-01): a landing é lançada antes do app, no modo lista de espera, e a inscrição confirmada **não tem data de vencimento**. O serviço dono do dado, o envio de e-mail, a retenção e o limite de taxa seguem o [ADR-0037](../02-decisoes-adr/0037-lista-de-espera-da-landing.md). O aviso de lançamento é requisito futuro (PQ-238): `CMD-StartWaitlistLaunchNotice` e os eventos `EVT-WaitlistLaunchNotice*` ficam **reservados** (schemas mantidos, sem implementação).

Convenções (envelope, versionamento, idempotência, erros): [`README.md`](README.md). Schemas: [`codigo/contratos/waitlist/`](../../../codigo/contratos/waitlist/).

Slug do serviço no path: `/api/waitlist/v1/...`. Rotas públicas, **sem** autorizador JWT, com limite de taxa no WAF (ADR-0037, seção 6).

## Sujeitos usados nas colunas de autorização

| Sujeito | Significado |
|---|---|
| `anon` | Visitante sem login (formulário da landing) |
| `anon+token` | Sem login, com o token de um link enviado pela lista (confirmação ou saída) |
| `system` | Processo interno: disparo operacional pela equipe do produto (runbook, credencial IAM), agendador ou reação a bounce/reclamação do SES |

## Commands

| ID | Quem pode | Entrada principal | Eventos | Ferramenta do assistente | Requisitos |
|---|---|---|---|---|---|
| `CMD-JoinWaitlist` | `anon`; só com a lista aberta (o fechamento, `422 waitlist-closed`, fica para o requisito futuro do aviso, PQ-238) | `email`, `locale` (`en-US`/`pt-BR`), `consentTextVersion` | `EVT-WaitlistSignupRequested` (inscrição nova ou pendente com link reenviado, dentro do limite por e-mail); nenhum se já confirmada | não exposto (pessoa sem conta; `uso-via-assistente` da capacidade) | RF-LND-ESPERA-002, RF-LND-ESPERA-003; `RN-LND-ESPERA-003`, `-005`, `-009` |
| `CMD-ConfirmWaitlistEmail` | `anon+token` (token de confirmação, 7 dias) | `token` | `EVT-WaitlistSignupConfirmed` (registra data, idioma e versão do texto); repetição devolve o mesmo sucesso sem evento | não exposto | RF-LND-ESPERA-003, RF-LND-ESPERA-004; `RN-LND-ESPERA-005` |
| `CMD-LeaveWaitlist` | `anon+token` (token de saída de qualquer e-mail da lista); `system` (bounce ou reclamação do SES) | `token` | `EVT-WaitlistEntryRemoved` (`reason`); token desconhecido ou já usado devolve o mesmo sucesso sem evento | não exposto | RF-LND-ESPERA-005; `RN-LND-ESPERA-007`; `RNF-PRIV-006` |
| `CMD-StartWaitlistLaunchNotice` (**reservado**, PQ-238) | `system` (disparo pela equipe do produto, uma única vez; não é rota pública) | `launchedAt` | `EVT-WaitlistLaunchNoticeStarted`; depois, um `EVT-WaitlistLaunchNoticeSent` por inscrição confirmada avisada | não exposto (operação da equipe, fora do app da família) | requisito futuro do aviso (PQ-238); `RN-LND-ESPERA-006` |

Regras de domínio que o handler garante:
- **Resposta igual** em `CMD-JoinWaitlist` para e-mail novo, pendente ou confirmado: `200` com `CommandAccepted { status: "accepted" }`, sem `aggregateId` nem `result` (`RN-LND-ESPERA-009`). Limite por e-mail: um e-mail de confirmação a cada 10 minutos e 3 por dia; acima disso, mesma resposta e nenhum envio.
- `CMD-ConfirmWaitlistEmail` com token vencido, desconhecido ou de inscrição já apagada devolve um único erro, `422` com `type` `https://my-family-pal.com/errors/waitlist-link-unavailable` (a landing mostra "Este link venceu" e oferece inscrever de novo).
- Tokens de confirmação e de saída: aleatórios (≥ 128 bits, URL-safe), guardados só como hash, enviados no fragmento do link (`#t=...`) e repassados pela landing no corpo do command.
- `Idempotency-Key` obrigatório como em todo command; sem usuário, o escopo da chave é o hash do e-mail (`CMD-JoinWaitlist`) ou o hash do token (demais). Os commands também são idempotentes por natureza (seção 7 do ADR-0037).
- Inscrição pendente é apagada pelo TTL 7 dias depois do pedido (`RN-LND-ESPERA-005`). Inscrição confirmada **não tem TTL** nem data de vencimento (`RN-LND-ESPERA-008`): só sai por `CMD-LeaveWaitlist` (pessoa, bounce ou reclamação). A expiração por TTL não publica evento.
- O e-mail nunca entra em evento, log, métrica ou telemetria; as reações de envio leem o endereço da tabela do próprio serviço pelo `entryId`.

## Queries

Nenhuma. A landing não consulta a lista: os resultados de confirmação e de saída vêm da resposta dos commands, e a equipe não lê e-mails (o aviso, quando existir, será disparado por `CMD-StartWaitlistLaunchNotice`, PQ-238). Contagem de inscrições, se for necessária, vem de métrica sem dado pessoal.

## Eventos

| ID (`type` = `mfp.waitlist.<Nome>.v1`) | Quando | Campos principais de `data` | Consumidores previstos |
|---|---|---|---|
| `EVT-WaitlistSignupRequested` | Inscrição nova, ou pendente que pediu o link de novo | `entryId`, `locale`, `confirmationExpiresAt` | reação do próprio serviço: envia o e-mail de confirmação (SES) |
| `EVT-WaitlistSignupConfirmed` | Link de confirmação aberto no prazo | `entryId`, `locale`, `consentTextVersion`, `confirmedAt` | projeção de contagem (sem dado pessoal) |
| `EVT-WaitlistEntryRemoved` | Saída da lista, bounce ou reclamação | `entryId`, `reason` (`left`/`bounced`/`complained`) | projeção de contagem |
| `EVT-WaitlistLaunchNoticeStarted` (**reservado**, PQ-238) | Lista fechada e aviso disparado | `launchedAt`, `confirmedCount` | reação do próprio serviço: envia o aviso a cada inscrição confirmada |
| `EVT-WaitlistLaunchNoticeSent` (**reservado**, PQ-238) | Aviso enviado a uma inscrição | `entryId`, `locale`, `sentAt`, `retentionUntil` (a revisar no requisito futuro) | projeção de contagem; garante envio único por inscrição |

Os eventos não têm família: o envelope sai sem `familyid` (impacto no `@mfp/contracts`, listado no ADR-0037). `subject` = `waitlist/<entryId>`; `aggregatetype` = `WaitlistEntry` (ou `Waitlist` em `EVT-WaitlistLaunchNoticeStarted`). Nenhum outro serviço consome estes eventos.

## Perguntas em aberto

1. PQ-238: aviso de lançamento (requisito futuro), fechamento da lista e destino dos contratos reservados.
2. Idade mínima declarada (PQ-050) e remetente dos e-mails. PQ-009, PQ-232 e a escolha do serviço próprio foram decididas em 2026-12-08.
