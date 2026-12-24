---
id: ESP-RF-TAR-QUADRO-005-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-QUADRO-005
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: b8c54a001f6ead22
atualizado: 2026-12-24
---

# RF-TAR-QUADRO-005 · servico-tarefas-e-calendario — Marcar e desmarcar como feita

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-QUADRO-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-005--marcar-e-desmarcar-como-feita) · capacidade `quadro-de-tarefas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro da família, quero marcar uma tarefa com um toque, para registrar o que fiz sem parar o que estou fazendo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: TAR-P-03 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CompleteTaskOccurrence` | trata no `command-side` (handler + agregado + outbox) | [CompleteTaskOccurrence.v1.json](../../../../codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-ReopenTaskOccurrence` | trata no `command-side` (handler + agregado + outbox) | [ReopenTaskOccurrence.v1.json](../../../../codigo/contratos/planner/commands/ReopenTaskOccurrence.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-TaskOccurrenceCompleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [TaskOccurrenceCompleted.v1.json](../../../../codigo/contratos/planner/events/TaskOccurrenceCompleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-TaskOccurrenceReopened` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [TaskOccurrenceReopened.v1.json](../../../../codigo/contratos/planner/events/TaskOccurrenceReopened.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-QUADRO-009` | Marcar como feita é um toque e não pede confirmação. O registro guarda **por quem conta**, **quem marcou** e **quando**. Desmarcar volta ao estado anterior. |
| `RN-TAR-QUADRO-010` | Cada ocorrência é feita uma vez só. Se duas pessoas marcam quase juntas, vale a primeira, e a segunda vê a tarefa feita, sem erro. |
| `RN-TAR-QUADRO-011` | Uma pendência feita com atraso conta no **dia em que foi feita**. Dá para corrigir as marcações dos **últimos 7 dias**, abrindo o dia: a correção vale para aquele dia. Antes disso, o dia fica só para consulta. |
| `RN-TAR-QUADRO-012` | Todo **adulto** da família vê, cria, edita, pula, exclui e marca tarefas de qualquer membro, e o autor fica registrado (`RNF-PRIV-017`). |
| `RN-TAR-QUADRO-013` | O **dependente com conta** vê o próprio grupo e as livres. Marca e desmarca as próprias tarefas e pode fazer uma livre. Não cria, não edita, não pula, não exclui e não vê o grupo de outro membro. O serviço recusa o que a tela não oferece. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-014](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado), [ADR-0078](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0078-ler-a-propria-escrita-pela-versao-do-agregado.md) (aprovado), [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Marcar com um toque | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-005.test.ts` |
| C02 Desmarcar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-005.test.ts` |
| C03 Marcar para outra pessoa | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-005.test.ts` |
| C04 Dois aparelhos ao mesmo tempo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-005.test.ts` |
| C05 Sem conexão | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-005.test.ts` |
| C06 Corrigir um dia passado | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-QUADRO-005] <título do cenário>`, para `grep -r RF-TAR-QUADRO-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-QUADRO-005.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/quadro-de-tarefas/RF-TAR-QUADRO-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-QUADRO-005 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-QUADRO-005` | `7ae2387b00c5cf2b` |
| Cenário | `Corrigir um dia passado` | `c7f0c49bace60aea` |
| Cenário | `Desmarcar` | `101b589938fdf7ed` |
| Cenário | `Dois aparelhos ao mesmo tempo` | `3ee6890f4d8a78c2` |
| Cenário | `Marcar com um toque` | `17ad5d4ad3f525df` |
| Cenário | `Marcar para outra pessoa` | `2b4b7ce351a6d949` |
| Cenário | `Sem conexão` | `5470a1575c1a90df` |
| RN | `RN-TAR-QUADRO-009` | `ea6428cb7ad773e7` |
| RN | `RN-TAR-QUADRO-010` | `413a09a45f0d587a` |
| RN | `RN-TAR-QUADRO-011` | `9b144b73721a7b49` |
| RN | `RN-TAR-QUADRO-012` | `4546c39752440606` |
| RN | `RN-TAR-QUADRO-013` | `e120ca7a1e1b0834` |
| Contrato | `codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json` | `f9902715ccd367d0` |
| Contrato | `codigo/contratos/planner/commands/ReopenTaskOccurrence.v1.json` | `0f73be24b99c9645` |
| Contrato | `codigo/contratos/planner/events/TaskOccurrenceCompleted.v1.json` | `6c953cf0b9429135` |
| Contrato | `codigo/contratos/planner/events/TaskOccurrenceReopened.v1.json` | `c5fbf3ed8c79b0a3` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json` (fc52644c→f9902715) |
| 2026-12-24 | status a fazer → em implementação | Escrever o módulo de tarefas e calendário da família |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/planner/commands/ReopenTaskOccurrence.v1.json` (ebcad12e→0f73be24) |
| 2026-12-24 | status a atualizar → em implementação |  |
