---
id: ESP-RF-TAR-AGENDA-001-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Finalizar os RFs de Tarefas
rf: RF-TAR-AGENDA-001
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 535e3126e1bada3d
atualizado: 2026-12-31
---

# RF-TAR-AGENDA-001 · servico-tarefas-e-calendario — Conectar uma conta do Google

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-AGENDA-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario/README.md#rf-tar-agenda-001--conectar-uma-conta-do-google-decidido-em-2026-12-24-tar-p-10) · capacidade `agendas-externas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro adulto, quero trazer minhas agendas do Google, para não digitar tudo de novo no app.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-StartCalendarConnection` | trata no `command-side` (handler + agregado + outbox) | [StartCalendarConnection.v1.json](../../../../codigo/contratos/planner/commands/StartCalendarConnection.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-FinishCalendarConnection` | trata no `command-side` (handler + agregado + outbox) | [FinishCalendarConnection.v1.json](../../../../codigo/contratos/planner/commands/FinishCalendarConnection.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-CalendarAccountConnected` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [CalendarAccountConnected.v1.json](../../../../codigo/contratos/planner/events/CalendarAccountConnected.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-AGENDA-001` | Só adultos conectam agendas. Cada um conecta as próprias contas, até 5 contas e 20 agendas ligadas por família, somando os links. |
| `RN-TAR-AGENDA-002` | A conexão com o Google é **separada do login** e pede só leitura. O app nunca cria, muda nem apaga nada na agenda de fora. |
| `RN-TAR-AGENDA-003` | Depois de conectar, todas as agendas da conta começam **desligadas**. Nada entra no calendário da família antes de a pessoa escolher. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-021](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-PRIV-018](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0088](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0088-agendas-externas-somente-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Conectar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-001.test.ts` |
| C02 Conta diferente da do login | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-001.test.ts` |
| C03 Autorização recusada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-001.test.ts` |
| C04 Só leitura | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-AGENDA-001] <título do cenário>`, para `grep -r RF-TAR-AGENDA-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-AGENDA-001.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/agendas-externas/RF-TAR-AGENDA-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-AGENDA-001 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-AGENDA-001` | `e903acef46a54f39` |
| Cenário | `Autorização recusada` | `4b3e41d7e7c32680` |
| Cenário | `Conectar` | `c514763ab831b9bb` |
| Cenário | `Conta diferente da do login` | `f03a557a331b733a` |
| Cenário | `Só leitura` | `a470274d76903272` |
| RN | `RN-TAR-AGENDA-001` | `be31c9bd73a49ce1` |
| RN | `RN-TAR-AGENDA-002` | `579bef0f161069eb` |
| RN | `RN-TAR-AGENDA-003` | `e8e8d16d073d97d0` |
| Contrato | `codigo/contratos/planner/commands/FinishCalendarConnection.v1.json` | `4e9ae6d76b400162` |
| Contrato | `codigo/contratos/planner/commands/StartCalendarConnection.v1.json` | `02b7077c15b8dd2e` |
| Contrato | `codigo/contratos/planner/events/CalendarAccountConnected.v1.json` | `44aa2e1816178b02` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/planner/commands/StartCalendarConnection.v1.json` (d5c85da3→02b7077c) |
| 2026-12-31 | status a fazer → em implementação | Finalizar os RFs de Tarefas |
