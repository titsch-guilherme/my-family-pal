---
id: ESP-RF-TAR-ESTRELA-004-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-ESTRELA-004
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: a5797dfce7a123d6
atualizado: 2026-12-24
---

# RF-TAR-ESTRELA-004 · servico-tarefas-e-calendario — Cadastrar recompensas

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-ESTRELA-004](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario/README.md#rf-tar-estrela-004--cadastrar-recompensas-decidido-em-2026-12-24-tar-p-22) · capacidade `estrelas-e-recompensas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro adulto, quero criar as recompensas da casa e quanto cada uma custa, para combinar com a família o que as estrelas valem.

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
| `CMD-SaveReward` | trata no `command-side` (handler + agregado + outbox) | [SaveReward.v1.json](../../../../codigo/contratos/planner/commands/SaveReward.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-DeleteReward` | trata no `command-side` (handler + agregado + outbox) | [DeleteReward.v1.json](../../../../codigo/contratos/planner/commands/DeleteReward.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `QRY-ListRewards` | responde no `query-side` (projeção) | [ListRewards.v1.json](../../../../codigo/contratos/planner/queries/ListRewards.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-RewardSaved` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [RewardSaved.v1.json](../../../../codigo/contratos/planner/events/RewardSaved.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-RewardDeleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [RewardDeleted.v1.json](../../../../codigo/contratos/planner/events/RewardDeleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-ESTRELA-008` | Uma recompensa tem título (1 a 60 caracteres), ícone, descrição opcional (até 500), custo de 1 a 1.000 estrelas e para quem vale (um ou mais membros; todos, se ninguém mudar). Até 50 por família. Só adultos criam, editam e excluem. |
| `RN-TAR-ESTRELA-009` | Mudar ou excluir uma recompensa não altera os resgates já feitos. Pedidos ainda sem resposta são cancelados na exclusão, e as estrelas voltam. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-013](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-USAB-011](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0090](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0090-estrelas-como-extrato-e-habitos-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Criar uma recompensa | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-004.test.ts` |
| C02 Campos obrigatórios | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-004.test.ts` |
| C03 Mudar o custo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-004.test.ts` |
| C04 Excluir | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-ESTRELA-004] <título do cenário>`, para `grep -r RF-TAR-ESTRELA-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-ESTRELA-004.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/estrelas-e-recompensas/RF-TAR-ESTRELA-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-ESTRELA-004 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-ESTRELA-004` | `7192bc70542d8e75` |
| Cenário | `Campos obrigatórios` | `4475b3e42bdd3bec` |
| Cenário | `Criar uma recompensa` | `3706646bb8bd5c84` |
| Cenário | `Excluir` | `d7c6d96072e34f3f` |
| Cenário | `Mudar o custo` | `5dabecaa382bce41` |
| RN | `RN-TAR-ESTRELA-008` | `8e156eda00f5d40c` |
| RN | `RN-TAR-ESTRELA-009` | `8cf77686dbbe90f8` |
| Contrato | `codigo/contratos/planner/commands/DeleteReward.v1.json` | `009b6f4a9eaec37e` |
| Contrato | `codigo/contratos/planner/commands/SaveReward.v1.json` | `1d083f378f191c4c` |
| Contrato | `codigo/contratos/planner/events/RewardDeleted.v1.json` | `beeca9dd856f7457` |
| Contrato | `codigo/contratos/planner/events/RewardSaved.v1.json` | `d319a382e34029b0` |
| Contrato | `codigo/contratos/planner/queries/ListRewards.v1.json` | `046d9f474f04f8d3` |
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
