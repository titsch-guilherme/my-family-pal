---
id: ESP-RF-SAU-OBJETIVO-002-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-OBJETIVO-002
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: b2b154d4e97a7d61
atualizado: 2026-12-28
---

# RF-SAU-OBJETIVO-002 · servico-saude — Criar objetivo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-OBJETIVO-002](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-002--criar-objetivo) · capacidade `objetivos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero criar um objetivo com valor atual, alvo e prazo, para acompanhar meu avanço.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r41 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-06, SAU-P-38 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateGoal` | trata no `command-side` (handler + agregado + outbox) | [CreateGoal.v1.json](../../../../codigo/contratos/health/commands/CreateGoal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-GoalCreated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [GoalCreated.v1.json](../../../../codigo/contratos/health/events/GoalCreated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-ProgressRecorded` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ProgressRecorded.v1.json](../../../../codigo/contratos/health/events/ProgressRecorded.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-OBJETIVO-001` | Um **objetivo** pertence a **um membro** e tem: tipo, título (1 a 80 caracteres; padrão gerado, ex.: "Chegar a 78 kg", editável), valor inicial, valor-alvo, unidade, prazo (opcional, data futura na criação) e estado. Pode haver vários objetivos ativos ao mesmo tempo. |
| `RN-SAU-OBJETIVO-002` | **Tipos** (decidido em 2026-12-09, SAU-P-06): **peso corporal** (unidade kg); **medida corporal** (uma medida do catálogo [`ART-MEDIDAS`](../../../../_artefatos/catalogo-de-medidas/README.md): gordura corporal em %, circunferências em cm ou dobras cutâneas em mm; revisto em 2026-12-10, revisão r02); **outro/desempenho** (nome e unidade livres, ex.: "Corrida 5 km" em min; "Nadar 1.500 m contínuos" em min, alvo 30; "Nadar contínuo" em m, alvo 2.000). Valores armazenados em unidades internacionais (kg, cm); a exibição e a entrada seguem a unidade configurada no app (PQ-147). Tipo, nome da medida e unidade não mudam depois de criado. Valores positivos, até duas casas decimais. |
| `RN-SAU-OBJETIVO-003` | O **valor inicial** é obrigatório e vira o primeiro registro de progresso (data de criação); quando já há outro objetivo ativo da mesma medida, vale a `RN-SAU-PROGRESSO-008`. O **valor atual** é o registro mais recente (`RN-SAU-PROGRESSO-003`). O alvo deve ser diferente do valor inicial; a **direção** (reduzir ou aumentar) é deduzida da comparação entre alvo e valor inicial. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0019](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Objetivo de peso | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivo-002.test.ts` |
| C02 Medida corporal | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivo-002.test.ts` |
| C03 Desempenho | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivo-002.test.ts` |
| C04 Alvo igual ao valor atual | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivo-002.test.ts` |
| C05 Dependente com conta vinculada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivo-002.test.ts` |
| C06 Outro objetivo da mesma medida | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivo-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-OBJETIVO-002] <título do cenário>`, para `grep -r RF-SAU-OBJETIVO-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-OBJETIVO-002.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/objetivos/RF-SAU-OBJETIVO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-OBJETIVO-002 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-OBJETIVO-002` | `b0781063d71f6287` |
| Cenário | `Alvo igual ao valor atual` | `6b6d92577c38002e` |
| Cenário | `Dependente com conta vinculada` | `d8a87080b9434a0c` |
| Cenário | `Desempenho` | `7401d16ba6c2e699` |
| Cenário | `Medida corporal` | `8a6402417fc4f25d` |
| Cenário | `Objetivo de peso` | `330b1f2d18296bcc` |
| Cenário | `Outro objetivo da mesma medida` | `9c1c0d501654bce5` |
| RN | `RN-SAU-OBJETIVO-001` | `12fc1cb159bee827` |
| RN | `RN-SAU-OBJETIVO-002` | `aa107af6e4c94add` |
| RN | `RN-SAU-OBJETIVO-003` | `788cf2efa85fa503` |
| Contrato | `codigo/contratos/health/commands/CreateGoal.v1.json` | `a226d4a321925ed8` |
| Contrato | `codigo/contratos/health/events/GoalCreated.v1.json` | `869ff5bc3aa39b6f` |
| Contrato | `codigo/contratos/health/events/ProgressRecorded.v1.json` | `568a86a898c9f878` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Cenário `Desempenho` (42123303→7401d16b); Contrato `codigo/contratos/health/commands/CreateGoal.v1.json` (2baf8785→a226d4a3); Contrato `codigo/contratos/health/events/GoalCreated.v1.json` (a4fc46a8→e2a727f0); Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` (5c9f5321→3d9d807a) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-18 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/events/GoalCreated.v1.json` (e2a727f0→869ff5bc); Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` (3d9d807a→568a86a8) |
| 2026-12-18 | status a atualizar → implementada |  |
| 2026-12-28 | base alterada; status implementada → a atualizar | Cenário `Outro objetivo da mesma medida` (novo); RF `RF-SAU-OBJETIVO-002` (f0d541b5→b0781063); RN `RN-SAU-OBJETIVO-003` (554f7e1a→788cf2ef) |
| 2026-12-28 | status a atualizar → implementada |  |
