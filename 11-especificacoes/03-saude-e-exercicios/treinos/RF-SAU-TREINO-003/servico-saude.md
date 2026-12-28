---
id: ESP-RF-SAU-TREINO-003-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-TREINO-003
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: b855dab20546f0a4
atualizado: 2026-12-28
---

# RF-SAU-TREINO-003 · servico-saude — Criar treino

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-003](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-003--criar-treino) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero cadastrar um treino com seus exercícios, para seguir meu plano de exercícios.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r31 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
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
| `CMD-CreateWorkout` | trata no `command-side` (handler + agregado + outbox) | [CreateWorkout.v1.json](../../../../codigo/contratos/health/commands/CreateWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutCreated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutCreated.v1.json](../../../../codigo/contratos/health/events/WorkoutCreated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-001` | Um **treino** pertence a **um membro**. Tem nome (1 a 60 caracteres, obrigatório; ex.: "Treino A — Peito e tríceps"), duração estimada em minutos (opcional, 1 a 300) e uma lista ordenada de exercícios (1 a 50). |
| `RN-SAU-TREINO-003` | Um **exercício do treino** aponta para um exercício da **biblioteca** (base ou personalizado da família, `RN-SAU-EXERCICIO-001`) e tem séries (1 a 20), cada uma com alvo de **repetições (1 a 200) ou duração** (em segundos, 1 a 21600, ou seja, 6 h; até 2026-12-24 eram 7200), conforme o tipo de registro do exercício (`RN-SAU-EXERCICIO-002`), e carga opcional em kg como valor interno (0 a 999, uma casa decimal), exibida na unidade configurada no app (PQ-147). Em exercício de par de halteres, a carga é **por halter** (`SAU-P-19`). Revisto em 2026-12-09: o nome livre deu lugar à biblioteca; quem não acha o exercício cria um personalizado em um passo. |
| `RN-SAU-TREINO-004` | Um treino precisa de ao menos um exercício para ser salvo. Nomes de treino podem repetir. |
| `RN-SAU-TREINO-017` | **Treino novo entra no plano de treino** (decidido em 2026-12-15, TRE-06 e TRE-07): a folha "Novo treino" pede o nome antes dos exercícios (padrão: a próxima letra livre, "Treino D") e, com plano ativo, o lugar no plano. No plano por estrutura, o treino entra no fim do ciclo; no semanal, no dia escolhido na folha (padrão: o primeiro dia de folga a partir de hoje; um dia com treino troca o treino daquele dia, e o anterior vira livre). Marcar "Treino livre" deixa o treino fora do plano. Sem plano ativo, o treino é livre. O mesmo fluxo vale para "Novo treino", "Adicionar treino" no plano e a criação do plano de treino. O treino só é gravado com o primeiro exercício (`RN-SAU-TREINO-004`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Treino válido | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-003.test.ts` |
| C02 Exercício por duração | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-003.test.ts` |
| C03 Treino sem exercícios | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-003.test.ts` |
| C04 Dependente com conta vinculada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-003.test.ts` |
| C05 Nome antes dos exercícios (pedido de 2026-12-15, TRE-07) | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-003.test.ts` |
| C06 Entra no plano por padrão (decidido em 2026-12-15, TRE-06) | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-003.test.ts` |
| C07 Dia da semana no plano semanal | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-003.test.ts` |
| C08 Treino livre | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-003.test.ts` |
| C09 Sem plano de treino ativo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-003] <título do cenário>`, para `grep -r RF-SAU-TREINO-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-TREINO-003.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-003 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-TREINO-003` | `83b870e3d85c32d0` |
| Cenário | `Dependente com conta vinculada` | `38643ce06bf2b962` |
| Cenário | `Dia da semana no plano semanal` | `66a361e2b19b3332` |
| Cenário | `Entra no plano por padrão (decidido em 2026-12-15, TRE-06)` | `7ecf58e137e84c2a` |
| Cenário | `Exercício por duração` | `046b04b6f076ffb7` |
| Cenário | `Nome antes dos exercícios (pedido de 2026-12-15, TRE-07)` | `c5ae89b6da3a0535` |
| Cenário | `Sem plano de treino ativo` | `e9ab544e139eddca` |
| Cenário | `Treino livre` | `5a5fbeb43b3427f8` |
| Cenário | `Treino sem exercícios` | `ddccb995137a7e29` |
| Cenário | `Treino válido` | `06bf199185f64b8a` |
| RN | `RN-SAU-TREINO-001` | `e685180e084c1b63` |
| RN | `RN-SAU-TREINO-003` | `46570656b9876072` |
| RN | `RN-SAU-TREINO-004` | `3ad99b820b294a25` |
| RN | `RN-SAU-TREINO-017` | `dd109eaf1382e1d0` |
| Contrato | `codigo/contratos/health/commands/CreateWorkout.v1.json` | `719619f9667366e0` |
| Contrato | `codigo/contratos/health/events/WorkoutCreated.v1.json` | `0bbd9f08658010e3` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` (a3a2fd22→defd01bc) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-16 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` (defd01bc→041a970c) |
| 2026-12-19 | base alterada | Cenário `Dia da semana no plano semanal` (novo); Cenário `Entra no plano por padrão (decidido em 2026-12-15, TRE-06)` (novo); Cenário `Nome antes dos exercícios (pedido de 2026-12-15, TRE-07)` (novo); Cenário `Sem plano de treino ativo` (novo); Cenário `Treino livre` (novo); RF `RF-SAU-TREINO-003` (47d618f0→83b870e3); RN `RN-SAU-TREINO-017` (novo) |
| 2026-12-23 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` (041a970c→9394534f) |
| 2026-12-24 | base alterada; status implementada → a atualizar | RN `RN-SAU-TREINO-003` (10c61064→46570656) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` (9394534f→719619f9) |
| 2026-12-28 | status a atualizar → implementada |  |
