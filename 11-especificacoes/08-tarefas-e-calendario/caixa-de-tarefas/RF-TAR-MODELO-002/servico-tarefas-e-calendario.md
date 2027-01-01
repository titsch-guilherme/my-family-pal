---
id: ESP-RF-TAR-MODELO-002-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-MODELO-002
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 32264ba3cf6a3a7a
atualizado: 2027-01-01
---

# RF-TAR-MODELO-002 · servico-tarefas-e-calendario — Criar uma tarefa a partir da caixa

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-MODELO-002](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas/historias-de-usuario/README.md#rf-tar-modelo-002--criar-uma-tarefa-a-partir-da-caixa) · capacidade `caixa-de-tarefas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro adulto, quero escolher um modelo da caixa, para criar uma tarefa em poucos toques.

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
| `QRY-ListTaskTemplates` | responde no `query-side` (projeção) | [ListTaskTemplates.v1.json](../../../../codigo/contratos/planner/queries/ListTaskTemplates.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-CreateRoutine` | trata no `command-side` (handler + agregado + outbox) | [CreateRoutine.v1.json](../../../../codigo/contratos/planner/commands/CreateRoutine.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-CreateChore` | trata no `command-side` (handler + agregado + outbox) | [CreateChore.v1.json](../../../../codigo/contratos/planner/commands/CreateChore.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-MODELO-001` | A **caixa de tarefas** é da família. Um modelo guarda tipo, título, ícone, descrição, repetição e partes do dia ou hora. Não guarda data nem membros, nem a data em que a repetição termina: quem cria a tarefa escolhe o fim, e o serviço recusa um modelo que o traga (decidido em 2026-12-31, TAR-P-26). Numa repetição por mês, guarda e mostra o jeito escolhido (`RN-TAR-CHORE-016`): a semana e o dia da semana, ou o número do dia. |
| `RN-TAR-MODELO-003` | Modelo e tarefa são independentes: mudar ou excluir um não muda o outro. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0086](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0086-servico-de-tarefas-e-calendario.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Usar um modelo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-modelo-002.test.ts` |
| C02 Caixa vazia | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-modelo-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-MODELO-002] <título do cenário>`, para `grep -r RF-TAR-MODELO-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-MODELO-002.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/caixa-de-tarefas/RF-TAR-MODELO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-MODELO-002 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-MODELO-002` | `cdd7cc2024edd3a2` |
| Cenário | `Caixa vazia` | `7bd418874640fc74` |
| Cenário | `Usar um modelo` | `0173217a444b013b` |
| RN | `RN-TAR-MODELO-001` | `ec36848cc2cfac5f` |
| RN | `RN-TAR-MODELO-003` | `022d1e46c2ca798a` |
| Contrato | `codigo/contratos/planner/commands/CreateChore.v1.json` | `efc1be83671188cd` |
| Contrato | `codigo/contratos/planner/commands/CreateRoutine.v1.json` | `34046f14258c223a` |
| Contrato | `codigo/contratos/planner/queries/ListTaskTemplates.v1.json` | `c6b6cf5bdbcf0b14` |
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
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/planner/queries/ListTaskTemplates.v1.json` (96a05ca7→9ff583db) |
| 2027-01-01 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/planner/commands/CreateChore.v1.json` (fe64695f→efc1be83); Contrato `codigo/contratos/planner/queries/ListTaskTemplates.v1.json` (9ff583db→c6b6cf5b); RN `RN-TAR-MODELO-001` (097be5b9→ec36848c) |
| 2027-01-01 | status a atualizar → em implementação |  |
