---
id: ESP-RF-SAU-TREINO-018-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-TREINO-018
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 757cb232d0a110c2
atualizado: 2026-12-28
---

# RF-SAU-TREINO-018 · servico-saude — Planos de treino da família: arquivar, escolher e excluir

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-018](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-018--planos-de-treino-da-família-arquivar-escolher-e-excluir) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero guardar os planos de treino que não uso mais e escolher um deles, ou um de alguém da família, como meu plano ativo, para variar a divisão sem montar tudo de novo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r31 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 7 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListWorkoutPlans` | responde no `query-side` (projeção) | [ListWorkoutPlans.v1.json](../../../../codigo/contratos/health/queries/ListWorkoutPlans.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-ArchiveWorkoutPlan` | trata no `command-side` (handler + agregado + outbox) | [ArchiveWorkoutPlan.v1.json](../../../../codigo/contratos/health/commands/ArchiveWorkoutPlan.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-ChooseWorkoutPlan` | trata no `command-side` (handler + agregado + outbox) | [ChooseWorkoutPlan.v1.json](../../../../codigo/contratos/health/commands/ChooseWorkoutPlan.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-DeleteWorkoutPlan` | trata no `command-side` (handler + agregado + outbox) | [DeleteWorkoutPlan.v1.json](../../../../codigo/contratos/health/commands/DeleteWorkoutPlan.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutPlanArchived` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutPlanArchived.v1.json](../../../../codigo/contratos/health/events/WorkoutPlanArchived.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutPlanDeleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutPlanDeleted.v1.json](../../../../codigo/contratos/health/events/WorkoutPlanDeleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutCopied` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutCopied.v1.json](../../../../codigo/contratos/health/events/WorkoutCopied.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-010` | **Plano de treino:** cada membro tem no máximo **um plano ativo**, com nome (1 a 60) e um de dois modelos: **semanal** (`RN-SAU-TREINO-005`) ou **por estrutura**. No modelo por estrutura, o **ciclo** é uma lista ordenada de 1 a 28 posições, cada uma um treino do membro ou uma **folga**, com ao menos um treino; o mesmo treino pode aparecer mais de uma vez (ex.: "A B C folga A B C folga", ciclo de 8; "A B C D folga"; "A B C D E"). Os dias são livres: o **próximo** treino é o da primeira posição de treino depois da última posição feita, e as folgas no caminho aparecem como "Folga sugerida", sem bloquear nada; depois da última posição, volta ao início; sem sessão, é o primeiro treino do ciclo. O tempo passado não pula posições. **Por estrutura é o modelo padrão** ao criar um plano de treino, e cada modelo tem um texto que o explica (pedido de 2026-12-15, TRE-08 e TRE-09; o termo "rotation" não é usado). **Treinos livres:** o treino fora do plano ativo é um treino livre; a visão geral de Treinos não tem mais a seção "Outros treinos", e os treinos livres ficam na tela Planos de treino (pedido de 2026-12-15, TRE-06); sem plano ativo, a visão geral mostra "Sem plano de treino" e, abaixo, os treinos livres. **Planos guardados:** arquivar o plano ativo o guarda nos planos da família e deixa o membro sem plano ativo; os treinos dele viram treinos livres. Os planos guardados da família são vistos por quem pode ver os treinos do dono (`RN-SAU-TREINO-002`). Escolher um plano guardado **próprio** o reativa com os mesmos treinos e a mesma última posição feita, e o plano que estava ativo é arquivado; escolher o de **outro membro** cria uma cópia independente (`RN-SAU-TREINO-016`) que vira o plano ativo. Excluir um plano de treino pede confirmação, vale só para o plano guardado e não apaga os treinos nem as sessões: os treinos viram livres (pedido de 2026-12-15, TRE-05 e TRE-11). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Tela de planos de treino | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-018.test.ts` |
| C02 Arquivar o plano ativo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-018.test.ts` |
| C03 Escolher um plano guardado próprio | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-018.test.ts` |
| C04 Escolher o plano guardado de outra pessoa | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-018.test.ts` |
| C05 Excluir um plano guardado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-018.test.ts` |
| C06 Dependente | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-018.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-018] <título do cenário>`, para `grep -r RF-SAU-TREINO-018 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-TREINO-018.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-018.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-018 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-TREINO-018` | `138da444eb90ddbc` |
| Cenário | `Arquivar o plano ativo` | `98370fc1b4c7374a` |
| Cenário | `Dependente` | `7ff2cee2212151fe` |
| Cenário | `Escolher o plano guardado de outra pessoa` | `aeeeaeafd7bcb50c` |
| Cenário | `Escolher um plano guardado próprio` | `4c6bae7d94256b05` |
| Cenário | `Excluir um plano guardado` | `0472086d1bf56767` |
| Cenário | `Tela de planos de treino` | `bd188c4c9cdb8a07` |
| RN | `RN-SAU-TREINO-010` | `1642deefcbd2beff` |
| Contrato | `codigo/contratos/health/commands/ArchiveWorkoutPlan.v1.json` | `4f03f13eda96eca8` |
| Contrato | `codigo/contratos/health/commands/ChooseWorkoutPlan.v1.json` | `b1d2f48fa646f5b6` |
| Contrato | `codigo/contratos/health/commands/DeleteWorkoutPlan.v1.json` | `64bcbf40c85b6e11` |
| Contrato | `codigo/contratos/health/events/WorkoutCopied.v1.json` | `1ff08d31e3a23e48` |
| Contrato | `codigo/contratos/health/events/WorkoutPlanArchived.v1.json` | `c27eca5592d65440` |
| Contrato | `codigo/contratos/health/events/WorkoutPlanDeleted.v1.json` | `6f30c6e755e49657` |
| Contrato | `codigo/contratos/health/queries/ListWorkoutPlans.v1.json` | `58d43fd5c1c0c76d` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-19 | criada | gerada a partir do RF aprovado |
| 2026-12-19 | status a fazer → implementada |  |
| 2026-12-20 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/ListWorkoutPlans.v1.json` (4e6fcb3e→0aea6c65) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/ListWorkoutPlans.v1.json` (0aea6c65→58d43fd5) |
| 2026-12-28 | status a atualizar → implementada |  |
