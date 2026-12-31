---
id: ESP-RF-TAR-AGENDA-005-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Finalizar os RFs de Tarefas
rf: RF-TAR-AGENDA-005
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 8d136dc8e92f2b34
atualizado: 2026-12-31
---

# RF-TAR-AGENDA-005 · servico-tarefas-e-calendario — Avisar e reconectar quando a conexão cai

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-AGENDA-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario/README.md#rf-tar-agenda-005--avisar-e-reconectar-quando-a-conexão-cai) · capacidade `agendas-externas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como quem conectou a agenda, quero saber quando ela parou de atualizar, para não confiar em dado velho.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 5 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListCalendarConnections` | responde no `query-side` (projeção) | [ListCalendarConnections.v1.json](../../../../codigo/contratos/planner/queries/ListCalendarConnections.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-StartCalendarConnection` | trata no `command-side` (handler + agregado + outbox) | [StartCalendarConnection.v1.json](../../../../codigo/contratos/planner/commands/StartCalendarConnection.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-FinishCalendarConnection` | trata no `command-side` (handler + agregado + outbox) | [FinishCalendarConnection.v1.json](../../../../codigo/contratos/planner/commands/FinishCalendarConnection.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-CalendarConnectionBroken` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [CalendarConnectionBroken.v1.json](../../../../codigo/contratos/planner/events/CalendarConnectionBroken.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-SubscribeCalendarLink` | trata no `command-side` (handler + agregado + outbox) | [SubscribeCalendarLink.v1.json](../../../../codigo/contratos/planner/commands/SubscribeCalendarLink.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-AGENDA-011` | A conexão fica com **problema** quando o acesso é retirado ou quando a atualização falha por mais de 24 horas. Quem conectou vê o aviso no Calendário e em "Agendas conectadas". Reconectar mantém as escolhas. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DISP-011](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0088](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0088-agendas-externas-somente-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Acesso retirado no Google | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-005.test.ts` |
| C02 Reconectar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-005.test.ts` |
| C03 Link que parou de funcionar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-AGENDA-005] <título do cenário>`, para `grep -r RF-TAR-AGENDA-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-AGENDA-005.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/agendas-externas/RF-TAR-AGENDA-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-AGENDA-005 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-AGENDA-005` | `3e6f74f684a31110` |
| Cenário | `Acesso retirado no Google` | `35ddf01a65d262ad` |
| Cenário | `Link que parou de funcionar` | `f09c855a866a488f` |
| Cenário | `Reconectar` | `cf79a8c787d2b670` |
| RN | `RN-TAR-AGENDA-011` | `65892bb61243cf9b` |
| Contrato | `codigo/contratos/planner/commands/FinishCalendarConnection.v1.json` | `4e9ae6d76b400162` |
| Contrato | `codigo/contratos/planner/commands/StartCalendarConnection.v1.json` | `02b7077c15b8dd2e` |
| Contrato | `codigo/contratos/planner/commands/SubscribeCalendarLink.v1.json` | `29d938c2b86c93ad` |
| Contrato | `codigo/contratos/planner/events/CalendarConnectionBroken.v1.json` | `746cbecdf8ba303b` |
| Contrato | `codigo/contratos/planner/queries/ListCalendarConnections.v1.json` | `2662408a165caedf` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/planner/commands/StartCalendarConnection.v1.json` (d5c85da3→02b7077c); Contrato `codigo/contratos/planner/commands/SubscribeCalendarLink.v1.json` (d1f8450d→29d938c2); Contrato `codigo/contratos/planner/events/CalendarConnectionBroken.v1.json` (6d22ec3a→746cbecd) |
| 2026-12-31 | status a fazer → em implementação | Finalizar os RFs de Tarefas |
