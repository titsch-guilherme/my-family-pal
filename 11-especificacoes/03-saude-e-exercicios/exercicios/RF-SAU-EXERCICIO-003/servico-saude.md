---
id: ESP-RF-SAU-EXERCICIO-003-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXERCICIO-003
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 5ded7c91331b4d0b
atualizado: 2026-12-28
---

# RF-SAU-EXERCICIO-003 · servico-saude — Criar exercício personalizado da família

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXERCICIO-003](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-003--criar-exercício-personalizado-da-família) · capacidade `exercicios` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero criar um exercício que não está na biblioteca, para registrar o que faço de verdade.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r35 (2026-12-24) |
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
| `CMD-CreateCustomExercise` | trata no `command-side` (handler + agregado + outbox) | [CreateCustomExercise.v1.json](../../../../codigo/contratos/health/commands/CreateCustomExercise.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-CustomExerciseCreated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [CustomExerciseCreated.v1.json](../../../../codigo/contratos/health/events/CustomExerciseCreated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXERCICIO-002` | **Atributos:** nome (1 a 80); grupos musculares **primários** (0 a 3) e **secundários** (0 a 5) de uma lista fechada (peito, costas, ombros, bíceps, tríceps, antebraços, abdômen, lombar, glúteos, quadríceps, posteriores de coxa, panturrilhas, corpo todo, cardio); equipamento (barra, halteres em par, halter único, máquina, cabo, kettlebell, elástico, peso corporal, outro); **tipo de registro**: carga e repetições, só repetições (peso corporal), duração, ou distância e duração (cardio). O tipo de registro define as colunas da série. Os dois tipos por tempo têm também um **modo de tempo** (`RN-SAU-EXERCICIO-010`). **Por lado:** o exercício que trabalha um lado de cada vez (unilateral), com ou sem halter, leva o rótulo "por lado" no fim da linha da biblioteca ("Costas · bíceps · halter único · por lado"); no catálogo base vem do campo `perSide`. |
| `RN-SAU-EXERCICIO-003` | **Personalizado pertence à família**, não ao membro: todos os membros o veem; adultos criam, editam e excluem; dependente com conta cria e edita só os que ele criou. Nomes podem repetir os da base (aparecem com o selo "Da família"). Ao sair da família, os personalizados que o membro criou ficam com a família. |
| `RN-SAU-EXERCICIO-010` | **Modo de tempo** (proposta, 2026-12-24): todo exercício por duração usa **contagem regressiva** (`countdown`: o tempo é a meta, como prancha e alongamento) ou **cronômetro** (`stopwatch`: o tempo é o resultado, como corrida e bicicleta); distância e duração é sempre cronômetro. No catálogo base vem do campo `timerMode`, revisto exercício por exercício. No exercício da família, quem cria escolhe "Tempo com contagem regressiva" ou "Tempo com cronômetro"; os que já existem sem o modo valem como contagem regressiva (duração) ou cronômetro (distância e duração). O modo é do exercício, não do treino nem da sessão: para usar o outro, "Duplicar como exercício da família" e trocar. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Criar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-003.test.ts` |
| C02 Campos mínimos | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-003.test.ts` |
| C03 Sem grupo muscular | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-003.test.ts` |
| C04 Atalho na busca (pedido de 2026-12-15, EXR-02) | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-003.test.ts` |
| C05 Exercício por tempo (proposta, 2026-12-24) | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXERCICIO-003] <título do cenário>`, para `grep -r RF-SAU-EXERCICIO-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXERCICIO-003.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/exercicios/RF-SAU-EXERCICIO-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXERCICIO-003 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXERCICIO-003` | `2047fd84120840a2` |
| Cenário | `Atalho na busca (pedido de 2026-12-15, EXR-02)` | `bd6b9eeba099646f` |
| Cenário | `Campos mínimos` | `deda0c591ce1f2da` |
| Cenário | `Criar` | `98dcb7b7ca98c6f4` |
| Cenário | `Exercício por tempo (proposta, 2026-12-24)` | `32647dea4798def9` |
| Cenário | `Sem grupo muscular` | `2e2ca89f59dc0315` |
| RN | `RN-SAU-EXERCICIO-002` | `9395e459b6e348e3` |
| RN | `RN-SAU-EXERCICIO-003` | `5f598b980bc66eed` |
| RN | `RN-SAU-EXERCICIO-010` | `5bde15160549fcab` |
| Contrato | `codigo/contratos/health/commands/CreateCustomExercise.v1.json` | `b6433244ae05df1d` |
| Contrato | `codigo/contratos/health/events/CustomExerciseCreated.v1.json` | `cf2f43ae2a6d74a6` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/CreateCustomExercise.v1.json` (3a4b3bde→f1e4bf55) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-19 | base alterada; status implementada → a atualizar | RN `RN-SAU-EXERCICIO-002` (a800938f→c626d49c) |
| 2026-12-19 | base alterada | Cenário `Atalho na busca (pedido de 2026-12-15, EXR-02)` (novo); RF `RF-SAU-EXERCICIO-003` (4355936a→ff1d96d4) |
| 2026-12-24 | base alterada | Cenário `Exercício por tempo (proposta, 2026-12-24)` (novo); RF `RF-SAU-EXERCICIO-003` (ff1d96d4→2047fd84); RN `RN-SAU-EXERCICIO-002` (c626d49c→9395e459); RN `RN-SAU-EXERCICIO-010` (novo) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/CreateCustomExercise.v1.json` (f1e4bf55→b6433244) |
| 2026-12-28 | status a atualizar → implementada |  |
