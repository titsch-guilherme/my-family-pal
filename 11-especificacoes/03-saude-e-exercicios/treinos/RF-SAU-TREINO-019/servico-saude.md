---
id: ESP-RF-SAU-TREINO-019-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Definir os padrões de série do treino
rf: RF-SAU-TREINO-019
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 1728b9a591aa448b
atualizado: 2026-12-28
---

# RF-SAU-TREINO-019 · servico-saude — Padrões de série do membro

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-019](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-019--padrões-de-série-do-membro) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero definir quantas séries, repetições e quanto descanso um exercício novo recebe, para não ajustar cada exercício que adiciono.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r35 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-30, SAU-P-31 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SetTrainingDefaults` | trata no `command-side` (handler + agregado + outbox) | [SetTrainingDefaults.v1.json](../../../../codigo/contratos/health/commands/SetTrainingDefaults.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetTrainingDefaults` | responde no `query-side` (projeção) | [GetTrainingDefaults.v1.json](../../../../codigo/contratos/health/queries/GetTrainingDefaults.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-TrainingDefaultsSet` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [TrainingDefaultsSet.v1.json](../../../../codigo/contratos/health/events/TrainingDefaultsSet.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-019` | **Padrões de série por membro** (decidido em 2026-12-15, TRE-13): número de séries (1 a 20), repetições (1 a 200), duração por série nos exercícios por tempo (5 a 7200 s) e descanso (0 a 600 s). Sem preferência, valem 3 séries de 12 repetições, 60 s por tempo e 90 s de descanso (`RN-SAU-TREINO-015`, DEC-645). Exercício com cronômetro não usa os padrões de série nem de tempo, só o de descanso (proposta, 2026-12-24, `SAU-P-34`). Valem para todo exercício novo num treino do membro, inclusive quando outro adulto ou o responsável monta o treino, e não mudam os exercícios que já estão nos treinos. São dado do **membro**, não da conta: ficam no serviço de saúde, junto dos treinos, porque o dependente pode não ter conta e quem monta o treino de outro membro precisa lê-los (as preferências do ADR-0070 e do ADR-0082 são só da própria conta) (decidido em 2026-12-23, SAU-P-30). Lê quem pode ver os treinos do membro (`RN-SAU-TREINO-002`); altera o próprio adulto, ou o responsável no caso de dependente, com ou sem conta. Os quatro valores são salvos juntos; com um valor fora do limite, nada é salvo. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** —.
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Mudar os padrões | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` |
| C02 Exercício por tempo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` |
| C03 Sem preferência | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` |
| C04 Padrões de quem monta para outro | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` |
| C05 Responsável define os do dependente | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` |
| C06 Valor fora do limite | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` |
| C07 Outro adulto não muda os padrões | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-019.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-019] <título do cenário>`, para `grep -r RF-SAU-TREINO-019 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-TREINO-019.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-019.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-019 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-TREINO-019` | `5b4debcbe230fda5` |
| Cenário | `Exercício com cronômetro (proposta, 2026-12-24)` | `b0509eb4436a7724` |
| Cenário | `Exercício por tempo` | `d5bc14498049d89e` |
| Cenário | `Mudar os padrões` | `527e2ccea0792c85` |
| Cenário | `Outro adulto não muda os padrões` | `5f8b067e844eabd6` |
| Cenário | `Padrões de quem monta para outro` | `e113ce3dfea13b40` |
| Cenário | `Responsável define os do dependente` | `787e2e2ed853b675` |
| Cenário | `Sem preferência` | `6625d2de679c292f` |
| Cenário | `Valor fora do limite` | `a3fe600784e965cd` |
| RN | `RN-SAU-TREINO-019` | `a402d4f1c2841499` |
| Contrato | `codigo/contratos/health/commands/SetTrainingDefaults.v1.json` | `7ae060c376b28275` |
| Contrato | `codigo/contratos/health/events/TrainingDefaultsSet.v1.json` | `766d4d016b45b1ec` |
| Contrato | `codigo/contratos/health/queries/GetTrainingDefaults.v1.json` | `4ed4834061c53e45` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Cenário `Exercício com cronômetro (proposta, 2026-12-24)` (novo); RN `RN-SAU-TREINO-019` (267b4966→a402d4f1) |
| 2026-12-24 | status a fazer → em implementação | Definir os padrões de série do treino |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/health/commands/SetTrainingDefaults.v1.json` (53a7d6e6→7ae060c3); Contrato `codigo/contratos/health/events/TrainingDefaultsSet.v1.json` (802810ad→766d4d01); Contrato `codigo/contratos/health/queries/GetTrainingDefaults.v1.json` (ef2c3dba→4ed48340) |
| 2026-12-24 | status a atualizar → em implementação |  |
| 2026-12-28 | status em implementação → implementada |  |
