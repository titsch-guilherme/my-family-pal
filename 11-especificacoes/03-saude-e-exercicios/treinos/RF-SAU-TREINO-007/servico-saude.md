---
id: ESP-RF-SAU-TREINO-007-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-TREINO-007
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 8850e42de331963c
atualizado: 2026-12-28
---

# RF-SAU-TREINO-007 · servico-saude — Registrar sessão de treino realizada

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-007--registrar-sessão-de-treino-realizada) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero registrar que fiz um treino, para acompanhar minha regularidade.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r31 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 6 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-04 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DeleteWorkoutSession` | trata no `command-side` (handler + agregado + outbox) | [DeleteWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/DeleteWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-LogWorkoutSession` | trata no `command-side` (handler + agregado + outbox) | [LogWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/LogWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-UpdateWorkoutSession` | trata no `command-side` (handler + agregado + outbox) | [UpdateWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutSessionCompleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutSessionCompleted.v1.json](../../../../codigo/contratos/health/events/WorkoutSessionCompleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutSessionDeleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutSessionDeleted.v1.json](../../../../codigo/contratos/health/events/WorkoutSessionDeleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutSessionUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutSessionUpdated.v1.json](../../../../codigo/contratos/health/events/WorkoutSessionUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-006` | Uma **sessão** registra: treino, data e hora, duração em minutos (opcional) e, por exercício, as **séries realizadas** (carga e repetições ou duração; opcional no registro rápido, obrigatória por série na execução guiada, `RN-SAU-EXECUCAO-003`). A sessão guarda o nome do treino e dos exercícios de quando foi feita; editar ou excluir o treino depois não altera as sessões. "Feito há N dias" vem da sessão mais recente. **Registro rápido** (pedido de 2026-12-15, TRE-02): no detalhe do treino, "Registrar como feito" grava uma sessão sem séries, com data e hora (padrão: agora; nem no futuro, nem mais de 30 dias atrás) e duração (padrão: a estimada, `RN-SAU-TREINO-015`); conta para "feito há" e avança o plano de treino como a sessão guiada (`RN-SAU-TREINO-010`). Com uma sessão guiada aberta do mesmo treino, o registro rápido não é oferecido. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Registrar sessão | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-007.test.ts` |
| C02 Sessão com ajustes | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-007.test.ts` |
| C03 Dependente com conta vinculada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-007.test.ts` |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-007.test.ts` |
| C05 Registro rápido de um dia anterior | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-007.test.ts` |
| C06 Treino em andamento | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-007.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-007] <título do cenário>`, para `grep -r RF-SAU-TREINO-007 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-TREINO-007.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-007.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-007 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-TREINO-007` | `e07939191d83b36b` |
| Cenário | `Dependente com conta vinculada` | `84641f626d453c8d` |
| Cenário | `Registrar sessão` | `801775200c7e9e38` |
| Cenário | `Registro rápido de um dia anterior` | `8cf67d1be75dc5ae` |
| Cenário | `Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)` | `e082f8218f2f2e1a` |
| Cenário | `Sessão com ajustes` | `071259ad5b9ca3c4` |
| Cenário | `Treino em andamento` | `46962bf8e984f59d` |
| RN | `RN-SAU-TREINO-006` | `5361cd5673bacc10` |
| Contrato | `codigo/contratos/health/commands/DeleteWorkoutSession.v1.json` | `fb318efc16e94d88` |
| Contrato | `codigo/contratos/health/commands/LogWorkoutSession.v1.json` | `716b8b2a159c25ec` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` | `ed5380d6d5534519` |
| Contrato | `codigo/contratos/health/events/WorkoutSessionCompleted.v1.json` | `c84a0edbc907edb6` |
| Contrato | `codigo/contratos/health/events/WorkoutSessionDeleted.v1.json` | `37fb3402e792b0b3` |
| Contrato | `codigo/contratos/health/events/WorkoutSessionUpdated.v1.json` | `c4d23a7fcf1f6865` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` (2b51c181→b2ab416b) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-16 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` (b2ab416b→bbbe8c0f); Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` (5e8f9786→c45b4434) |
| 2026-12-19 | base alterada | Cenário `Registro rápido de um dia anterior` (novo); Cenário `Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)` (novo); Cenário `Treino em andamento` (novo); RF `RF-SAU-TREINO-007` (72bc4637→e0793919); RN `RN-SAU-TREINO-006` (057fb605→5361cd56) |
| 2026-12-23 | status a atualizar → implementada |  |
| 2026-12-23 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` (bbbe8c0f→66a3096b) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/LogWorkoutSession.v1.json` (66a3096b→716b8b2a); Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` (c45b4434→ed5380d6) |
| 2026-12-28 | status a atualizar → implementada |  |
