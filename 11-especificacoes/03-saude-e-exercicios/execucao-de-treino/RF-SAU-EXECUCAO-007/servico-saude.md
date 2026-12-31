---
id: ESP-RF-SAU-EXECUCAO-007-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-007
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: e000d87b269a7c93
atualizado: 2026-12-31
---

# RF-SAU-EXECUCAO-007 · servico-saude — Resumo do treino concluído

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-007--resumo-do-treino-concluído) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero ver um resumo do que fiz ao terminar, para sentir o progresso e conferir antes de salvar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-16-r23 (2026-12-16) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-28 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-FinishWorkoutSession` | trata no `command-side` (handler + agregado + outbox) | [FinishWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/FinishWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetWorkoutSessionSummary` | responde no `query-side` (projeção) | [GetWorkoutSessionSummary.v1.json](../../../../codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-ListPersonalRecords` | responde no `query-side` (projeção) | [ListPersonalRecords.v1.json](../../../../codigo/contratos/health/queries/ListPersonalRecords.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutSessionCompleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutSessionCompleted.v1.json](../../../../codigo/contratos/health/events/WorkoutSessionCompleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-007` | **Volume** = soma de carga × repetições das séries feitas; em par de halteres, carga por halter × 2; peso corporal sem carga extra não soma volume. **Séries** = número de séries feitas. Exibido na unidade configurada (`SAU-P-19`). |
| `RN-SAU-EXECUCAO-008` | **Resumo:** duração, volume, séries, recordes da sessão (`RN-SAU-EXERCICIO-007`) e **mapa muscular**: grupos primários dos exercícios com ao menos uma série feita em tom forte, secundários em tom claro; exercícios sem grupo muscular não aparecem no mapa. O resumo é a **última página da execução**, depois do último exercício (DEC-560): chega-se a ela por "Concluir treino", no rodapé do último exercício, deslizando ou tocando no último segmento da barra; ao registrar a última série do treino, o app vai para ela sozinho. Não há mais "Concluir treino" no topo. Com séries por fazer, a página avisa "{feitas} de {total} séries feitas" e o botão "Salvar treino" pede confirmação ("Concluir com {feitas} de {total} séries?"). Enquanto não salvar, a pessoa volta a qualquer exercício. Sessão sem nenhuma série feita não pode ser salva, só descartada. Descartar tem confirmação simples. Salvar faz o plano avançar (`RN-SAU-TREINO-010`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Resumo | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-007.test.ts` |
| C02 Recordes em destaque | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-007.test.ts` |
| C03 Séries não feitas | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-007.test.ts` |
| C04 Volume com halteres | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-007.test.ts` |
| C05 Ir ao resumo e voltar | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-007.test.ts` |
| C06 Corrigir uma série no resumo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-007.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-007] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-007 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-007.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-007.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-007 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-007` | `85c4fae4b1c66f0e` |
| Cenário | `Corrigir uma série no resumo` | `902c0c3544ca7f96` |
| Cenário | `Ir ao resumo e voltar` | `748cc12581f7577b` |
| Cenário | `Recordes em destaque` | `f3cdc0b02f1cf2f9` |
| Cenário | `Resumo` | `9b56a52b92e8b242` |
| Cenário | `Séries não feitas` | `75be57b1a2ea8e07` |
| Cenário | `Volume com halteres` | `4675e39aa8505b2a` |
| RN | `RN-SAU-EXECUCAO-007` | `0e2a457d6dae9b1e` |
| RN | `RN-SAU-EXECUCAO-008` | `03684589299e1f45` |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `4c074622ef306f61` |
| Contrato | `codigo/contratos/health/events/WorkoutSessionCompleted.v1.json` | `c84a0edbc907edb6` |
| Contrato | `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` | `6bd0b1161e66d3b7` |
| Contrato | `codigo/contratos/health/queries/ListPersonalRecords.v1.json` | `d93e8e249e338abd` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (bfbb90bc→28681171) |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (28681171→55a1f095) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-17 | base alterada; status implementada → a atualizar | Cenário `Corrigir uma série no resumo` (novo); Cenário `Ir ao resumo e voltar` (novo); Cenário `Resumo` (fb21282b→9b56a52b); Cenário `Séries não feitas` (7afc2a6b→75be57b1); RN `RN-SAU-EXECUCAO-008` (977504f8→03684589) |
| 2026-12-17 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (55a1f095→66b64dc0); Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (99c07256→4b18825e) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (4b18825e→bcb39113); Contrato `codigo/contratos/health/queries/ListPersonalRecords.v1.json` (8e39c5b8→d93e8e24) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (bcb39113→14b4cd5d) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (66b64dc0→79375315); Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (14b4cd5d→4bb5e470) |
| 2026-12-26 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (79375315→3ad63a83) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (3ad63a83→82987065); Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (4bb5e470→db14dfc5) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2026-12-31 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (82987065→4c074622) |
| 2026-12-31 | status a atualizar → implementada |  |
| 2026-12-31 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (db14dfc5→6bd0b116) |
| 2026-12-31 | status a atualizar → implementada |  |
