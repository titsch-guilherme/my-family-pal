---
id: ESP-RF-SAU-TREINO-006-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-TREINO-006
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 521b420b7b2ede81
atualizado: 2026-12-28
---

# RF-SAU-TREINO-006 · servico-saude — Plano semanal de treinos

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-006](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-006--plano-semanal-de-treinos) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero definir qual treino faço em cada dia da semana (e quais dias são folga), para ver o que vem a seguir.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-09-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-03 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SetWorkoutPlan` | trata no `command-side` (handler + agregado + outbox) | [SetWorkoutPlan.v1.json](../../../../codigo/contratos/health/commands/SetWorkoutPlan.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetWorkoutPlan` | responde no `query-side` (projeção) | [GetWorkoutPlan.v1.json](../../../../codigo/contratos/health/queries/GetWorkoutPlan.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutPlanSet` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutPlanSet.v1.json](../../../../codigo/contratos/health/events/WorkoutPlanSet.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-005` | **Plano semanal** (modelo por dia da semana): cada dia da semana tem um treino (dos treinos do próprio membro) ou é **folga**; o mesmo treino pode ocupar mais de um dia. Horário opcional por dia. O "próximo treino" é o próximo dia com treino, a partir de agora. Sem lembretes nesta fase (vêm com o módulo de calendário e lembretes, fase 3). |
| `RN-SAU-TREINO-010` | **Plano de treino:** cada membro tem no máximo **um plano ativo**, com nome (1 a 60) e um de dois modelos: **semanal** (`RN-SAU-TREINO-005`) ou **por estrutura**. No modelo por estrutura, o **ciclo** é uma lista ordenada de 1 a 28 posições, cada uma um treino do membro ou uma **folga**, com ao menos um treino; o mesmo treino pode aparecer mais de uma vez (ex.: "A B C folga A B C folga", ciclo de 8; "A B C D folga"; "A B C D E"). Os dias são livres: o **próximo** treino é o da primeira posição de treino depois da última posição feita, e as folgas no caminho aparecem como "Folga sugerida", sem bloquear nada; depois da última posição, volta ao início; sem sessão, é o primeiro treino do ciclo. O tempo passado não pula posições. **Por estrutura é o modelo padrão** ao criar um plano de treino, e cada modelo tem um texto que o explica (pedido de 2026-12-15, TRE-08 e TRE-09; o termo "rotation" não é usado). **Treinos livres:** o treino fora do plano ativo é um treino livre; a visão geral de Treinos não tem mais a seção "Outros treinos", e os treinos livres ficam na tela Planos de treino (pedido de 2026-12-15, TRE-06); sem plano ativo, a visão geral mostra "Sem plano de treino" e, abaixo, os treinos livres. **Planos guardados:** arquivar o plano ativo o guarda nos planos da família e deixa o membro sem plano ativo; os treinos dele viram treinos livres. Os planos guardados da família são vistos por quem pode ver os treinos do dono (`RN-SAU-TREINO-002`). Escolher um plano guardado **próprio** o reativa com os mesmos treinos e a mesma última posição feita, e o plano que estava ativo é arquivado; escolher o de **outro membro** cria uma cópia independente (`RN-SAU-TREINO-016`) que vira o plano ativo. Excluir um plano de treino pede confirmação, vale só para o plano guardado e não apaga os treinos nem as sessões: os treinos viram livres (pedido de 2026-12-15, TRE-05 e TRE-11). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Montar o plano | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-006.test.ts` |
| C02 Próximo treino | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-006.test.ts` |
| C03 Folga | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-006.test.ts` |
| C04 Sem lembrete | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-006] <título do cenário>`, para `grep -r RF-SAU-TREINO-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-TREINO-006.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-006 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-TREINO-006` | `c2f7f4b78f057e65` |
| Cenário | `Folga` | `ff9b4813ff8460bf` |
| Cenário | `Montar o plano` | `013911d2d77a55e4` |
| Cenário | `Próximo treino` | `64aeeaf1863a5111` |
| Cenário | `Sem lembrete` | `51ad413b91a126ad` |
| RN | `RN-SAU-TREINO-005` | `1fcd3423acbd1aa4` |
| RN | `RN-SAU-TREINO-010` | `1642deefcbd2beff` |
| Contrato | `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` | `0c20c35c5508d8c7` |
| Contrato | `codigo/contratos/health/events/WorkoutPlanSet.v1.json` | `6a494985392176fd` |
| Contrato | `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` | `0e14380ce99876bb` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` (647ee9cc→ea72f65b) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-14 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` (ea72f65b→0c20c35c); Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` (10db1056→605ca1d8) |
| 2026-12-16 | status a atualizar → implementada |  |
| 2026-12-19 | base alterada; status implementada → a atualizar | RN `RN-SAU-TREINO-010` (063a3319→1642deef) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` (605ca1d8→47967893) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` (47967893→0e14380c) |
| 2026-12-28 | status a atualizar → implementada |  |
