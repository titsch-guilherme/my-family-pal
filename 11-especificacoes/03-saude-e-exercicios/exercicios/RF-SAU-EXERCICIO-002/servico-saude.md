---
id: ESP-RF-SAU-EXERCICIO-002-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXERCICIO-002
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 3081a5f370b126d3
atualizado: 2026-12-28
---

# RF-SAU-EXERCICIO-002 · servico-saude — Ver exercício

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXERCICIO-002](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-002--ver-exercício) · capacidade `exercicios` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero ver como fazer um exercício e quais músculos ele trabalha, para executar com segurança.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r35 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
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
| `QRY-GetExercise` | responde no `query-side` (projeção) | [GetExercise.v1.json](../../../../codigo/contratos/health/queries/GetExercise.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXERCICIO-001` | **Origem do exercício:** **base** (catálogo do produto, definido nos requisitos em [`_artefatos/catalogo-de-exercicios`](../../../../_artefatos/catalogo-de-exercicios/README.md), igual para todas as famílias, com nome e passos traduzidos em en-US e pt-BR, ilustração estática própria, estados Ativo e Inativo) ou **personalizado** (da família, num só idioma, sem ilustração nesta fase). A busca e as sugestões trazem os dois; exercício base Inativo some da busca, mas continua nos treinos e no histórico que já o usam. |
| `RN-SAU-EXERCICIO-002` | **Atributos:** nome (1 a 80); grupos musculares **primários** (0 a 3) e **secundários** (0 a 5) de uma lista fechada (peito, costas, ombros, bíceps, tríceps, antebraços, abdômen, lombar, glúteos, quadríceps, posteriores de coxa, panturrilhas, corpo todo, cardio); equipamento (barra, halteres em par, halter único, máquina, cabo, kettlebell, elástico, peso corporal, outro); **tipo de registro**: carga e repetições, só repetições (peso corporal), duração, ou distância e duração (cardio). O tipo de registro define as colunas da série. Os dois tipos por tempo têm também um **modo de tempo** (`RN-SAU-EXERCICIO-010`). **Por lado:** o exercício que trabalha um lado de cada vez (unilateral), com ou sem halter, leva o rótulo "por lado" no fim da linha da biblioteca ("Costas · bíceps · halter único · por lado"); no catálogo base vem do campo `perSide`. |
| `RN-SAU-EXERCICIO-010` | **Modo de tempo** (proposta, 2026-12-24): todo exercício por duração usa **contagem regressiva** (`countdown`: o tempo é a meta, como prancha e alongamento) ou **cronômetro** (`stopwatch`: o tempo é o resultado, como corrida e bicicleta); distância e duração é sempre cronômetro. No catálogo base vem do campo `timerMode`, revisto exercício por exercício. No exercício da família, quem cria escolhe "Tempo com contagem regressiva" ou "Tempo com cronômetro"; os que já existem sem o modo valem como contagem regressiva (duração) ou cronômetro (distância e duração). O modo é do exercício, não do treino nem da sessão: para usar o outro, "Duplicar como exercício da família" e trocar. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Detalhe de um exercício base | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-002.test.ts` |
| C02 Atalho para o histórico | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-002.test.ts` |
| C03 Como o tempo é contado (proposta, 2026-12-24) | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXERCICIO-002] <título do cenário>`, para `grep -r RF-SAU-EXERCICIO-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXERCICIO-002.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/exercicios/RF-SAU-EXERCICIO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXERCICIO-002 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXERCICIO-002` | `0c0136a57d87b05f` |
| Cenário | `Atalho para o histórico` | `8702600e53e8ef90` |
| Cenário | `Como o tempo é contado (proposta, 2026-12-24)` | `efeb151cc1b58cf2` |
| Cenário | `Detalhe de um exercício base` | `0530697ad14ed288` |
| RN | `RN-SAU-EXERCICIO-001` | `ff14aa9fd5757a97` |
| RN | `RN-SAU-EXERCICIO-002` | `9395e459b6e348e3` |
| RN | `RN-SAU-EXERCICIO-010` | `5bde15160549fcab` |
| Contrato | `codigo/contratos/health/queries/GetExercise.v1.json` | `2a82bee5fd2ea246` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-15 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetExercise.v1.json` (d48bb75a→62013224) |
| 2026-12-16 | status a atualizar → implementada |  |
| 2026-12-19 | base alterada; status implementada → a atualizar | RN `RN-SAU-EXERCICIO-002` (a800938f→c626d49c) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/GetExercise.v1.json` (62013224→ce8dce4a) |
| 2026-12-24 | base alterada | Cenário `Como o tempo é contado (proposta, 2026-12-24)` (novo); RF `RF-SAU-EXERCICIO-002` (3cf121e3→0c0136a5); RN `RN-SAU-EXERCICIO-002` (c626d49c→9395e459); RN `RN-SAU-EXERCICIO-010` (novo) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/health/queries/GetExercise.v1.json` (ce8dce4a→198b3c57) |
| 2026-12-23 | status a atualizar → implementada |  |
| 2026-12-24 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetExercise.v1.json` (ce8dce4a→198b3c57) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/queries/GetExercise.v1.json` (198b3c57→2a82bee5) |
| 2026-12-28 | status a atualizar → implementada |  |
