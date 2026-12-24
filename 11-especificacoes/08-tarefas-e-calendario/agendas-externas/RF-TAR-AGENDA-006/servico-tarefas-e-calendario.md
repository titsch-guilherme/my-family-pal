---
id: ESP-RF-TAR-AGENDA-006-servico-tarefas-e-calendario
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-TAR-AGENDA-006
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: ce7bb20c5e8b1fba
atualizado: 2026-12-24
---

# RF-TAR-AGENDA-006 · servico-tarefas-e-calendario — Desconectar uma agenda ou conta

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-AGENDA-006](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario/README.md#rf-tar-agenda-006--desconectar-uma-agenda-ou-conta) · capacidade `agendas-externas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro adulto, quero tirar uma agenda do app, para parar de compartilhar o que é meu.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (ainda não gerado: `node scripts/new-service.ts servico-tarefas-e-calendario planner` em `codigo/servicos/servicos-cqrs` (ADR-0033)); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DisconnectCalendarAccount` | trata no `command-side` (handler + agregado + outbox) | [DisconnectCalendarAccount.v1.json](../../../../codigo/contratos/planner/commands/DisconnectCalendarAccount.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-RemoveExternalCalendar` | trata no `command-side` (handler + agregado + outbox) | [RemoveExternalCalendar.v1.json](../../../../codigo/contratos/planner/commands/RemoveExternalCalendar.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-CalendarAccountDisconnected` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [CalendarAccountDisconnected.v1.json](../../../../codigo/contratos/planner/events/CalendarAccountDisconnected.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-ExternalCalendarRemoved` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ExternalCalendarRemoved.v1.json](../../../../codigo/contratos/planner/events/ExternalCalendarRemoved.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-AGENDA-012` | Desconectar apaga do app os eventos trazidos e revoga o acesso no provedor (`RNF-PRIV-018`). O mesmo acontece quando quem conectou sai da família, é removido ou exclui a conta. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-018](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-006](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0088](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0088-agendas-externas-somente-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Desconectar a conta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-006.test.ts` |
| C02 Sair da família | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-006.test.ts` |
| C03 Tirar um link | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-AGENDA-006] <título do cenário>`, para `grep -r RF-TAR-AGENDA-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/08-tarefas-e-calendario/agendas-externas/RF-TAR-AGENDA-006.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-AGENDA-006 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` e `indice 08-tarefas-e-calendario --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-AGENDA-006` | `c1bc8d2213418f12` |
| Cenário | `Desconectar a conta` | `8798baed8f94ee45` |
| Cenário | `Sair da família` | `7505c744508e65f0` |
| Cenário | `Tirar um link` | `107c79fb8afb1dde` |
| RN | `RN-TAR-AGENDA-012` | `7aeacba80f86dff4` |
| Contrato | `codigo/contratos/planner/commands/DisconnectCalendarAccount.v1.json` | `44aa213e10cf1543` |
| Contrato | `codigo/contratos/planner/commands/RemoveExternalCalendar.v1.json` | `c094ffba9aa9986f` |
| Contrato | `codigo/contratos/planner/events/CalendarAccountDisconnected.v1.json` | `b679b04ce8649ac5` |
| Contrato | `codigo/contratos/planner/events/ExternalCalendarRemoved.v1.json` | `be0867932c92b766` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
