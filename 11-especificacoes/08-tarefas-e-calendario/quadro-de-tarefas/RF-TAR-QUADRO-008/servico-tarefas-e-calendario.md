---
id: ESP-RF-TAR-QUADRO-008-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-QUADRO-008
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 3ab096e11091359d
atualizado: 2027-01-01
---

# RF-TAR-QUADRO-008 · servico-tarefas-e-calendario — Excluir uma tarefa

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-QUADRO-008](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-008--excluir-uma-tarefa) · capacidade `quadro-de-tarefas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro adulto, quero tirar uma tarefa que não vale mais, para manter o quadro só com o que importa.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-01-r10 (2027-01-01) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: TAR-P-25 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DeleteTask` | trata no `command-side` (handler + agregado + outbox) | [DeleteTask.v1.json](../../../../codigo/contratos/planner/commands/DeleteTask.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-TaskDeleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [TaskDeleted.v1.json](../../../../codigo/contratos/planner/events/TaskDeleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-QUADRO-012` | Todo **adulto** da família vê, cria, edita, pula, exclui e marca tarefas de qualquer membro, e o autor fica registrado (`RNF-PRIV-017`). |
| `RN-TAR-QUADRO-016` | Excluir uma tarefa que se repete oferece **só esta**, **esta e as próximas** (mantém o histórico) e **excluir tudo** (apaga também o histórico). Sempre pede confirmação e diz o que será perdido. Uma tarefa editada em "esta e as próximas" fica dividida em partes: **excluir tudo** apaga todas as partes, com o histórico, e **esta e as próximas** encerra também as partes que vêm depois (decidido em 2026-12-31, TAR-P-25). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-011](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Excluir a repetição | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-008.test.ts` |
| C02 Excluir tudo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-008.test.ts` |
| C03 Cancelar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-008.test.ts` |
| C04 Excluir tudo de uma tarefa dividida | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-008.test.ts` |
| C05 Excluir as próximas de uma tarefa dividida | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-008.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-QUADRO-008] <título do cenário>`, para `grep -r RF-TAR-QUADRO-008 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-QUADRO-008.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/quadro-de-tarefas/RF-TAR-QUADRO-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-QUADRO-008 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-QUADRO-008` | `b51ff010f088a4bd` |
| Cenário | `Cancelar` | `3d7ab8c701634555` |
| Cenário | `Excluir a repetição` | `e799792807a63ff0` |
| Cenário | `Excluir as próximas de uma tarefa dividida` | `947c6f878dbf4b8f` |
| Cenário | `Excluir tudo` | `520d3d2da7f66549` |
| Cenário | `Excluir tudo de uma tarefa dividida` | `731a6f95f103aec0` |
| RN | `RN-TAR-QUADRO-012` | `4546c39752440606` |
| RN | `RN-TAR-QUADRO-016` | `f06df4453834a36f` |
| Contrato | `codigo/contratos/planner/commands/DeleteTask.v1.json` | `34ff7eb4ffc5832d` |
| Contrato | `codigo/contratos/planner/events/TaskDeleted.v1.json` | `25918bf82a18ce2d` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → em implementação | Escrever o módulo de tarefas e calendário da família |
| 2027-01-01 | base alterada; status em implementação → a atualizar | Cenário `Excluir as próximas de uma tarefa dividida` (novo); Cenário `Excluir tudo de uma tarefa dividida` (novo); RN `RN-TAR-QUADRO-016` (a09e845b→f06df445) |
| 2027-01-01 | status a atualizar → em implementação |  |
