---
id: ESP-RF-SAU-EXECUCAO-011-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-011
componente: app-android
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [app-android]
base: 1539428738626640
atualizado: 2026-12-16
---

# RF-SAU-EXECUCAO-011 · app-android — Pausar e retomar o treino

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-011](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-011--pausar-e-retomar-o-treino) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero pausar o treino quando preciso parar, para que o tempo parado não conte e o descanso não acabe sem mim.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | sem decisão registrada |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: status `proposto`; Casos de teste com camada: a aprovar; cenários por camada: Unitário 2, Mockado 3, Screenshot 1, E2E 2; Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/saude-e-exercicios/ cita o RF. Matriz: R1 ExecucaoTreino |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:workouts` em `codigo/apps/app-android/feature/workouts/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/workouts/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateWorkoutSessionDraft` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-FinishWorkoutSession` | envia (`POST`, com `Idempotency-Key` por tentativa) | [FinishWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/FinishWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetActiveWorkoutSession` | consulta (`GET`); respeita a consistência eventual | [GetActiveWorkoutSession.v1.json](../../../../codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-014` | **Pausa:** a pessoa pausa e retoma o treino a qualquer momento, pelo relógio no topo. Pausar o treino para os dois relógios (treino e descanso); pausar só o descanso, no contador, não para o do treino. Em pausa não há som, vibração nem aviso de fim; a Live Activity e a notificação fixa mostram "Em pausa". Registrar uma série retoma o treino. O tempo em pausa não entra na duração. Uma pausa de 6 horas segue a regra da sessão esquecida (`RN-SAU-EXECUCAO-010`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0038](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0038-armazenamento-local-nos-apps.md) (aprovado), [ADR-0039](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0039-execucao-em-segundo-plano-nos-apps.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Pausar o treino | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExecucao011Test.kt` |
| C02 Retomar | cobre | Unitário, Mockado, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExecucao011Test.kt` |
| C03 Pausa fora do app | cobre | Mockado | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauExecucao011Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-011] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-011 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-011.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-011 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 03-saude-e-exercicios --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-011` | `2bb5d0190029fe9b` |
| Cenário | `Pausa fora do app` | `3ecf0050eed05418` |
| Cenário | `Pausar o treino` | `c690cbce4f384e7f` |
| Cenário | `Retomar` | `b4bb7df8f6396c15` |
| RN | `RN-SAU-EXECUCAO-014` | `85164c36ce624b8d` |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `55a1f0952935f458` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `9cb2d86809a6ae76` |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `969fd7a4115ca225` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-16 | criada | gerada a partir do RF aprovado |
