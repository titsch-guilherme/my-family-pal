---
id: ARQ-CQRS-EVENTOS
status: proposto
deriva_de: [AGENTS.md, 01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/04-assistente-ia, 02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia, 02-requisitos-nao-funcionais/01-sistema/desempenho, 02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs]
afeta: [servicos-cqrs, api-agente, web-app, app-android, app-ios, web-admin-app]
atualizado: 2026-12-13
---

# CQRS e eventos

Como os microsserviços recebem **commands** (escrita), respondem **queries** (leitura) e publicam **eventos** de domínio. Estas convenções valem para todos os serviços em `codigo/servicos/servicos-cqrs/` e para o `api-agente`, que só chega aos serviços por estes contratos.

Decisões relacionadas: [ADR-0018](../02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (formato dos contratos), [ADR-0019](../02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md) (transporte de eventos), [ADR-0020](../02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (persistência).

## Conteúdo da pasta

| Arquivo | Conteúdo |
|---|---|
| `README.md` | Convenções (este arquivo) |
| [`catalogo-identidade-familia.md`](catalogo-identidade-familia.md) | Catálogo inicial de commands, queries e eventos do `servico-identidade-familia` |
| [`catalogo-lista-de-espera.md`](catalogo-lista-de-espera.md) | Catálogo proposto do `servico-lista-de-espera` (lista de espera da landing; condicional à PQ-009, ADR-0037) |
| [`catalogo-saude-exercicios.md`](catalogo-saude-exercicios.md) | Catálogo proposto do `servico-saude` (treinos, exercícios, execução guiada, objetivos e progresso) |
| [`catalogo-administrativo.md`](catalogo-administrativo.md) | Catálogo proposto da API de gestão do backoffice (`Admin<Nome>` de todos os serviços; ADR-0061), gerado com os schemas |
| [`catalogo-tarefas-e-calendario.md`](catalogo-tarefas-e-calendario.md) | Catálogo proposto do `servico-tarefas-e-calendario` (tarefas, calendário, agendas de fora) e do `servico-notificacoes` (lembretes) |

Os **schemas executáveis** (JSON Schema) ficam em `codigo/contratos/<servico>/{commands,queries,events}/`. O catálogo aqui é a referência legível; o schema é a fonte para geração de tipos, validação e definição das ferramentas do assistente. Divergência entre os dois é defeito.

## 1. Visão geral do fluxo

```mermaid
sequenceDiagram
  autonumber
  participant C as Cliente ou api-agente
  participant G as API Gateway /api
  participant W as Command handler (Lambda)
  participant T as Tabela de escrita (DynamoDB)
  participant P as EventBridge Pipes
  participant B as EventBridge (barramento do ambiente)
  participant Q as SQS do consumidor
  participant R as Projetor (Lambda)
  participant V as Tabela de leitura

  C->>G: POST /api/family/v1/commands/CreateInvite (JWT, Idempotency-Key)
  G->>W: JWT validado
  W->>T: TransactWriteItems: estado + evento (outbox) + chave de idempotência
  W-->>B: cópia rápida do evento, detail-type direct.* (família e alimentação; ADR-0094)
  W-->>C: 200 CommandAccepted { commandId, status, aggregateId, result, versions }
  T-->>P: DynamoDB Streams (só itens de evento)
  P->>B: evento no envelope padrão
  B->>Q: regra do consumidor
  Q->>R: lote de mensagens
  R->>V: atualiza projeção (idempotente por event id / versão)
  C->>G: GET /api/family/v1/queries/ListFamilyMembers
```

## 2. Commands

| Regra | Definição |
|---|---|
| Nome | Verbo no imperativo + substantivo, em inglês: `CreateFamily`, `AcceptInvite`. ID no catálogo: `CMD-CreateFamily` |
| Transporte | `POST /api/<servico>/v<major>/commands/<CommandName>` (estilo RPC; ver ADR-0018) |
| Slugs de serviço | `family` (identidade-família), `nutrition` (alimentação), `health` (saúde); `waitlist` (lista de espera da landing, proposto no ADR-0037) |
| Corpo | JSON validado contra o schema do command (`codigo/contratos/`). Campos desconhecidos são rejeitados |
| Contexto | `familyId` vem do corpo quando o command atua sobre uma família; o serviço confere se o chamador pertence a ela (nunca confia só no corpo nem só no token) |
| Resposta síncrona | `200` com o envelope `CommandAccepted` de `@mfp/contracts` após persistir: `{ commandId, status: "completed" \| "accepted", aggregateId?, result?, versions? }`. `versions` lista cada agregado que o command mudou com a versão que ele alcançou (`{ aggregateId, version }`, ADR-0078; no serviço de identidade e família e nos de saúde e alimentação, onde o agregado é o documento e o `aggregateId` vem como `<tipo>/<id>`, DEC-900). `status = "accepted"` fica reservado a command que conclui de forma assíncrona. A versão do agregado e os ids dos eventos vão em `result` (`{ version, eventIds }` no template de serviço). Erros: seção [2.1](#21-erros-rfc-9457) |
| Efeito | Um command altera **um agregado** e grava, na mesma transação, os eventos resultantes (outbox) |
| Autorização | Sempre no handler, com base no token e nos dados do próprio serviço (ver `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`) |
| Uso via assistente | Todo command declara no schema: `x-assistant.exposed` (bool), `x-assistant.tool` (nome da ferramenta no catálogo `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`), `x-assistant.confirmation` e `x-assistant.description` (texto para o modelo). **Proposta:** `confirmation` usa os três níveis do RF (`none` / `simple` / `reinforced`, `RF-IA-LIMITES-004`) em vez de um booleano; quando o nível depende do estado (ex.: `generate_weekly_menu` só confirma se substitui um cardápio; `delete_goal` é reforçada se há registros), o schema declara `conditional` com a regra de origem (`RN-...`), e o `api-agente` consulta o estado pela query do próprio serviço antes de decidir. O nível de cada ferramenta vem do `uso-via-assistente` da capacidade |

### 2.1 Erros (RFC 9457)

Todo erro é `application/problem+json` com `type` estável (`https://my-family-pal.com/errors/<code>`, ex.: `.../errors/invite-expired`), `title`, `status`, `detail` (sem dado pessoal), `instance`, `code`, `correlationId`, `traceId` e `errors[]` (`pointer` em JSON Pointer; `?param` para query string; `header:<nome>` para cabeçalho). Um campo extra só existe onde está documentado: `currentTermsVersion`, no `404 account-not-registered` de `QRY-GetMyContext`; o cliente ignora campo que não conhece. Mapeamento de status, igual para commands e queries (implementado no `@mfp/service-kit`):

| Status | Quando |
|---|---|
| `400` | Corpo, query string ou cabeçalho inválido (schema do contrato), incluindo `Idempotency-Key` ausente em command |
| `401` | Sem identidade válida |
| `403` | Identidade válida sem permissão (pertença/papel na família) |
| `404` | Recurso ou rota inexistente |
| `409` | Conflito: concorrência (`version`), `Idempotency-Key` reusada com outro corpo, projeção atrás de `minVersion` |
| `422` | Entrada válida, mas violando regra de domínio (`RN-*`), ex.: convite expirado |
| `500` | Erro não previsto; resposta genérica, detalhe só no log |

### 2.2 Rotas administrativas (backoffice)

Rotas usadas só pelo `web-admin-app` seguem o **mesmo formato** dos contratos públicos, publicadas na **API administrativa** (host `admin.<domínio>`, HTTP API separada com o autorizador do pool do backoffice — ADR-0003, ADR-0015, [`dominio-e-roteamento.md`](../07-infraestrutura/dominio-e-roteamento.md#4-distribuição-do-backoffice-admind)):

- `GET https://admin.<domínio>/api/<servico>/v<major>/queries/Admin<Nome>` e `POST .../commands/Admin<Nome>`;
- o prefixo `Admin` no nome evita colisão com contratos públicos e deixa explícito, no catálogo e nos logs, que a operação é de backoffice (ex.: `QRY-AdminSearchFamilies`);
- o serviço reautoriza sempre (`actor.type = operator`, papel do operador, canal web/api/mcp; [ADR-0061](../02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md)); ações sobre dados de famílias exigem motivo e são auditadas (`RN-BKO-*`);
- no serviço, essas rotas são funções e `main/` próprios (`admin-*`), nunca expostas na API pública ([`02-por-componente/servicos-cqrs`](../../02-por-componente/servicos-cqrs/README.md)).

Convenção proposta na fundação do `web-admin-app` (iteração 06). Os contratos administrativos estão em [`catalogo-administrativo.md`](catalogo-administrativo.md) (2026-12-13), uma seção por serviço, com schemas em `codigo/contratos/<servico>/admin/`; lá estão também o motivo (`reason`), a confirmação em duas etapas (`dryRun` e `confirmationId`), o dado sensível escondido e os códigos de erro próprios.

## 3. Queries

| Regra | Definição |
|---|---|
| Nome | `Get<Algo>` (um item) ou `List<Algo>` (coleção). ID: `QRY-ListFamilyMembers` |
| Transporte | `GET /api/<servico>/v<major>/queries/<QueryName>?<parâmetros>`; `POST` permitido só quando o filtro não cabe em query string |
| Fonte | Lê apenas a tabela de leitura (projeções) do próprio serviço. Nunca lê tabela de outro serviço |
| Paginação | Cursor opaco (`nextToken`), limite padrão 50 |
| Consistência | Eventual (ver seção 7). Respostas incluem `asOfVersion` quando a projeção é de um único agregado |
| Uso via assistente | Mesmas extensões `x-assistant.*` dos commands |

## 4. Eventos de domínio

| Regra | Definição |
|---|---|
| Nome | Fato no passado, em inglês: `FamilyCreated`, `MemberJoined`. ID: `EVT-MemberJoined` |
| Tipo completo | `mfp.<servico>.<EventName>.v<major>` — ex.: `mfp.family.MemberJoined.v1` |
| Dono | Só o serviço dono do agregado publica eventos dele |
| Conteúdo | Fatos necessários aos consumidores conhecidos, **sem dados sensíveis desnecessários** (dados de saúde e de dependentes trafegam por referência sempre que possível) |
| Entrega | Pelo menos uma vez (at-least-once), sem ordem global garantida; ordem por agregado verificável por `aggregateVersion` |
| Retenção | Eventos ficam na tabela de escrita (outbox) com TTL (proposta: 90 dias) e no arquivo do EventBridge (30 dias em `dev` e 365 em `prod`, para replay: `DEC-1263`); ver `03-arquitetura/01-sistema/04-dados` |

### Envelope (CloudEvents 1.0 no `detail` do EventBridge)

```json
{
  "specversion": "1.0",
  "id": "01JF8Z7Q3W2K8M5T6Y9R0B1C2D",
  "type": "mfp.family.MemberJoined.v1",
  "source": "mfp/servico-identidade-familia",
  "subject": "family/01JF8Y...",
  "time": "2026-12-07T14:03:22.120Z",
  "datacontenttype": "application/json",
  "dataschema": "https://my-family-pal.com/contracts/family/events/MemberJoined.v1.json",
  "familyid": "01JF8Y...",
  "aggregatetype": "Family",
  "aggregateid": "01JF8Y...",
  "aggregateversion": 7,
  "correlationid": "c-6c1f...",
  "causationid": "cmd-01JF8Z...",
  "actor": { "type": "user", "sub": "cognito-sub", "via": "agent", "conversationid": "conv-..." },
  "traceparent": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01",
  "data": { "memberId": "01JF8Z...", "role": "member", "kind": "adult" }
}
```

- No EventBridge: `source` = `mfp.<servico>`, `detail-type` = `type` do CloudEvent; `detail` = envelope acima. Regras filtram por `detail-type` e, se preciso, por campos do `detail`.
- `id` em ULID (ordenável por tempo). `actor.type`: `user` | `admin` | `system`; `actor.via`: `app` | `web` | `agent` | `backoffice` | `scheduler` | `mcp`. No código, o envelope leva `actortype` e `actorid` (DEC-1405) e, só quando a pessoa agiu pelo MCP para membros, `actorvia` (`mcp`) e `actorclient` (o nome do cliente de IA), lidos do token assinado (ADR-0084).
- O `dataschema` é um identificador estável; publicar os schemas em uma URL é opcional (pergunta em aberto).

## 5. Versionamento

| Mudança | Compatível? | Como fazer |
|---|---|---|
| Adicionar campo opcional | Sim | Mesma versão. Consumidores devem ignorar campos desconhecidos em eventos (tolerant reader) |
| Adicionar valor a enum | Cuidado | Consumidores tratam valor desconhecido como "outro"; documente no catálogo |
| Remover/renomear campo, mudar tipo ou semântica | Não | Nova versão major (`.v2`, `/v2/`). O produtor publica `v1` e `v2` em paralelo até todos os consumidores migrarem; então `v1` é marcado `obsoleto` no catálogo |
| Command/query | — | Versão no path (`/v1/`). Apps mobile antigos continuam no ar: o back-end aceita as 2 últimas versões principais dos apps (`RNF-COMPAT-005`) e mantém 2 versões de contrato em paralelo (`RNF-CQRS-MANUT-001`) |

Verificação: testes de contrato no CI comparam o schema novo com o publicado e bloqueiam quebra sem nova versão (ferramenta a definir em `07-devops`).

## 6. Idempotência, correlação e retentativas

| Tema | Regra |
|---|---|
| Idempotência de command | Cabeçalho `Idempotency-Key` (UUID/ULID gerado pelo cliente **por tentativa de ação do usuário** e repetido nas retentativas da mesma ação; o `api-agente` gera um por ação confirmada) obrigatório em todo command (`400` se ausente). A chave tem escopo **por usuário** (`userId` + chave; item `IDEMP#<userId>#<key>` em [`04-dados`](../04-dados/README.md)) e é gravada na mesma transação do agregado (TTL 24 h). Repetição com o mesmo corpo devolve a resposta original; com corpo diferente devolve `409` |
| Concorrência | Escrita condicional por `version` do agregado (optimistic locking). Conflito → `409` com `type` `.../errors/concurrency-conflict`; o cliente recarrega e tenta de novo |
| Idempotência de consumidor | Todo consumidor de evento é idempotente: grava `lastEventId`/`aggregateVersion` na projeção e ignora eventos já aplicados ou mais antigos |
| Retentativa | SQS com visibilidade e `maxReceiveCount` (proposta 5) → DLQ por consumidor, com alarme (ver `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`) |
| Correlação | Cabeçalho `X-Correlation-Id` (gerado na borda se ausente) e `traceparent` (W3C Trace Context). Propagados para eventos (`correlationid`, `causationid`, `traceparent`) e logs |
| Assistente | O `api-agente` envia também `X-Conversation-Id`; o serviço registra `actor.via=agent` e `conversationid` no evento |

## 7. Consistência eventual das projeções

- Escrita e leitura são consistentes **eventualmente**. O atraso esperado com Streams + Pipes + EventBridge + SQS + Lambda é da ordem de centenas de milissegundos a poucos segundos, mas a troca de shard do Stream já o levou a 34 s em `dev`. Por isso, nos serviços de identidade e família e de alimentação, o command também publica o evento no barramento, sem esperar o Stream (ADR-0094). A meta é `RNF-CQRS-CONS-001` (p95 ≤ 2 s e p99 ≤ 10 s entre o command e a query refletir; alerta se > 30 s) e o comportamento dos clientes é `RNF-CQRS-CONS-002` (`02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs`).
- **Ler o que acabou de escrever**: o command devolve `aggregateId` e `version`; o cliente atualiza a UI de forma otimista e, se precisar da projeção, consulta passando `minVersion` — a query responde `409`/`retry-after` curto se a projeção ainda estiver atrás (padrão para telas críticas como "membro entrou na família"). No serviço de identidade e família (ADR-0078): a versão vem em `versions` de cada command aceito, as consultas de família aceitam `minVersion` (a conta em `GetMyContext` e `GetMyPreferences`, a família nas demais) e o `409 projection-behind` vale também quando o item ainda não existe na projeção. As respostas `projection-behind` ficam no log de cada consulta (`error_code`), que é a medida do item 7 do ADR. No serviço de saúde (emenda de 2026-12-20, DEC-900) o agregado é o documento: o command devolve cada documento que gravou ou excluiu como `<tipo>/<id>` (`session/01J…`); a consulta de um item aceita `minVersion` daquele item, e toda consulta aceita `versions` (`session/01J…:3,workout/01J…:2`) e espera só os pares dos tipos que lê. Documento excluído conta como em dia quando a marca de exclusão já está na projeção. O serviço de alimentação segue o mesmo desenho (`recipe/01J…`, `menu/2026-12-07`); o que cada consulta espera está em `codigo/contratos/health/read-scopes.json` e `codigo/contratos/nutrition/read-scopes.json`, e o que fica fora de `versions` na alimentação, na DEC-317.
- O assistente segue a mesma regra: após um command, confirma ao usuário com base na resposta do command, não na projeção.
- Reconstrução: projeções podem ser refeitas a partir do arquivo de eventos do EventBridge (replay) ou da tabela de escrita; por isso projetores não podem ter efeitos colaterais externos (efeitos colaterais vão em consumidores separados, "reações").
- Comunicação **entre serviços** é só por eventos (assíncrona). Um serviço que precisa de dado de outro mantém sua própria cópia mínima projetada a partir de eventos (ex.: `servico-alimentacao` projeta a lista de membros e quem tem meta de macros a partir de `EVT-MemberJoined`/`EVT-MemberRemoved`). Chamada síncrona entre serviços exige ADR.

## 8. Catálogos por serviço

| Serviço | Catálogo | Situação |
|---|---|---|
| `servico-identidade-familia` | [`catalogo-identidade-familia.md`](catalogo-identidade-familia.md) | Inicial (rascunho), derivado do protótipo `05-design/telas/identidade-e-familia.md` e dos RF do módulo 01; inclui a query do `api-agente` para a auditoria (`QRY-ListMyAssistantActions`) |
| `servico-lista-de-espera` (slug `waitlist`) | [`catalogo-lista-de-espera.md`](catalogo-lista-de-espera.md) | **Proposto e condicional** ([ADR-0037](../02-decisoes-adr/0037-lista-de-espera-da-landing.md)): só existe se a PQ-009 escolher a landing com lista de espera; serviço temporário, retirado depois do aviso de lançamento. Commands públicos sem login (`CMD-JoinWaitlist`, `CMD-ConfirmWaitlistEmail`, `CMD-LeaveWaitlist`) e um de sistema (`CMD-StartWaitlistLaunchNotice`); nenhum exposto ao assistente |
| `servico-alimentacao` (slug `nutrition`) | [`catalogo-alimentacao.md`](catalogo-alimentacao.md) | **Proposto** (2026-12-12): 23 commands, 11 queries e 16 eventos para cardápio, receitas, alimentos, metas, diário e restrições; schemas em `codigo/contratos/nutrition`. Os RFs do módulo 02 seguem em rascunho |
| API de gestão do backoffice (todos os serviços, mais o slug `backoffice`) | [`catalogo-administrativo.md`](catalogo-administrativo.md) | **Proposto** (2026-12-13): 45 commands, 34 queries e 8 eventos `Admin*` para os 57 RFs do módulo 05 (aprovado), schemas e tabelas gerados por `codigo/contratos/_ferramentas/admin_contracts.py` |
| `servico-saude` | [`catalogo-saude-exercicios.md`](catalogo-saude-exercicios.md) | **Proposto** (2026-12-10): 24 commands, 12 queries e 21 eventos para os 47 RFs do módulo 03 (aprovado), com schemas em `codigo/contratos/health/`. Eventos de progresso sem valores de medidas no payload (por referência) |
| `servico-tarefas-e-calendario` (slug `planner`) e `servico-notificacoes` (slug `notifications`) | [`catalogo-tarefas-e-calendario.md`](catalogo-tarefas-e-calendario.md) | **Proposto** (2026-12-24): 30 commands, 12 queries e 30 eventos para os 51 RFs do módulo 08; requisitos aprovados em 2026-12-24 e schemas em `codigo/contratos/planner` e `codigo/contratos/notifications` |

## Perguntas em aberto

1. Os schemas devem ser publicados em URL pública (`my-family-pal.com/contracts/...`) ou só no repositório?
2. Retenção do arquivo de eventos (30 dias em `dev` e 365 em `prod` no EventBridge Archive, `DEC-1263`; 90 dias no outbox, iguais a `03-arquitetura/01-sistema/04-dados`) atende às necessidades de auditoria e LGPD?
3. O slug `health` do `servico-saude` (`/api/health/...`) colide com o endpoint de verificação `GET /api/health` citado em `07-devops/ci-cd` e em `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/alertas-e-slos.md`. Proposta: manter o slug e mover a verificação para um caminho reservado (ex.: `/api/_health`), ou renomear o slug do serviço; a decidir.
4. Confirmação condicional (seção 2): o `api-agente` decide o nível consultando o estado antes (proposta) ou o próprio command responde "confirmação necessária" quando a condição se aplica?
