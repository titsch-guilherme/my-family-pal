---
id: ESP-RF-SAU-TREINO-019-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-TREINO-019
componente: app-android
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [app-android]
base: da298db50ab587f1
atualizado: 2026-12-24
---

# RF-SAU-TREINO-019 · app-android — Padrões de série do membro

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-019](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-019--padrões-de-série-do-membro) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro adulto, quero definir quantas séries, repetições e quanto descanso um exercício novo recebe, para não ajustar cada exercício que adiciono.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r35 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-30, SAU-P-31 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Módulo:** `:feature:workouts` em `codigo/apps/app-android/feature/workouts/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/workouts/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SetTrainingDefaults` | envia (`POST`, com `Idempotency-Key` por tentativa) | [SetTrainingDefaults.v1.json](../../../../codigo/contratos/health/commands/SetTrainingDefaults.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetTrainingDefaults` | consulta (`GET`); respeita a consistência eventual | [GetTrainingDefaults.v1.json](../../../../codigo/contratos/health/queries/GetTrainingDefaults.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-019` | **Padrões de série por membro** (decidido em 2026-12-15, TRE-13): número de séries (1 a 20), repetições (1 a 200), duração por série nos exercícios por tempo (5 a 7200 s) e descanso (0 a 600 s). Sem preferência, valem 3 séries de 12 repetições, 60 s por tempo e 90 s de descanso (`RN-SAU-TREINO-015`, DEC-645). Exercício com cronômetro não usa os padrões de série nem de tempo, só o de descanso (proposta, 2026-12-24, `SAU-P-34`). Valem para todo exercício novo num treino do membro, inclusive quando outro adulto ou o responsável monta o treino, e não mudam os exercícios que já estão nos treinos. São dado do **membro**, não da conta: ficam no serviço de saúde, junto dos treinos, porque o dependente pode não ter conta e quem monta o treino de outro membro precisa lê-los (as preferências do ADR-0070 e do ADR-0082 são só da própria conta) (decidido em 2026-12-23, SAU-P-30). Lê quem pode ver os treinos do membro (`RN-SAU-TREINO-002`); altera o próprio adulto, ou o responsável no caso de dependente, com ou sem conta. Os quatro valores são salvos juntos; com um valor fora do limite, nada é salvo. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** —.
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Mudar os padrões | provável N/A | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` |
| C02 Exercício por tempo | provável N/A | Unitário, Mockado, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` |
| C03 Sem preferência | provável N/A | Mockado, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` |
| C04 Padrões de quem monta para outro | provável N/A | Mockado, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` |
| C05 Responsável define os do dependente | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` |
| C06 Valor fora do limite | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` |
| C07 Outro adulto não muda os padrões | cobre | Mockado, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | provável N/A | Unitário, Mockado, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino019Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-019] <título do cenário>`, para `grep -r RF-SAU-TREINO-019 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-019.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-019 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 03-saude-e-exercicios --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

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
| Contrato | `codigo/contratos/health/commands/SetTrainingDefaults.v1.json` | `53a7d6e63407c6fd` |
| Contrato | `codigo/contratos/health/events/TrainingDefaultsSet.v1.json` | `802810adbd1840e6` |
| Contrato | `codigo/contratos/health/queries/GetTrainingDefaults.v1.json` | `ef2c3dba88da75ec` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- **Há telas, e elas são do módulo 01.** A seção 4 diz "nenhuma tela" porque a ferramenta só liga telas do mesmo módulo do RF. Os protótipos aprovados (r32 do 01) são [Preferencias](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/README.md) (`treinos`, `treinosErro`), [Dependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/README.md) (`padroesTreino`) e [FamiliaAdaptativa](../../../../05-design/telas/3-aprovado/identidade-e-familia/FamiliaAdaptativa/README.md) (`lia`). Decisões: DEC-1150 e DEC-1151.
- **São dois módulos do app.** O item e a folha ficam no módulo da família, onde estão os textos `preferences.training*`; os treinos leem os padrões ao adicionar um exercício. A seção 2 cita só o módulo de treinos.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Cenário `Exercício com cronômetro (proposta, 2026-12-24)` (novo); RN `RN-SAU-TREINO-019` (267b4966→a402d4f1) |
