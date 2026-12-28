---
id: ESP-RF-SAU-PROGRESSO-001-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-PROGRESSO-001
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 307665ef29dd58ed
atualizado: 2026-12-28
---

# RF-SAU-PROGRESSO-001 · servico-saude — Registrar progresso em um objetivo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-PROGRESSO-001](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-001--registrar-progresso-em-um-objetivo) · capacidade `progresso` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero registrar um valor e a data para um objetivo, para acompanhar meu avanço.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-09-r02 (2026-12-10) |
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
| `CMD-RecordProgress` | trata no `command-side` (handler + agregado + outbox) | [RecordProgress.v1.json](../../../../codigo/contratos/health/commands/RecordProgress.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-ProgressRecorded` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ProgressRecorded.v1.json](../../../../codigo/contratos/health/events/ProgressRecorded.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-PROGRESSO-001` | Um **registro de progresso** pertence a um **membro** e a uma **medida**: uma das medidas do catálogo [`ART-MEDIDAS`](../../../../_artefatos/catalogo-de-medidas/README.md) (peso; gordura corporal em %; circunferências em cm; dobras cutâneas em mm), ou uma medida de desempenho com nome e unidade (`RN-SAU-OBJETIVO-002`) e conta para os objetivos ativos dessa medida, se houver (decidido em 2026-12-09, SAU-P-07). Tem: valor (maior que 0, até duas casas decimais, na unidade da medida), data (padrão: hoje), nota opcional (até 200 caracteres) e autor. Valores guardados em unidades internacionais; a tela segue a unidade do usuário (`RN-SAU-PROGRESSO-012`). |
| `RN-SAU-PROGRESSO-002` | **Quem registra:** o próprio membro adulto; o responsável, no caso de dependente; dependente com conta vinculada registra apenas o **próprio** progresso. Dependente não registra para outros membros. Todo adulto registra e edita progresso e medidas de outro adulto, sem delegação (`RN-SAU-TREINO-008`). |
| `RN-SAU-PROGRESSO-003` | A data não pode ser futura. Pode haver mais de um registro no mesmo dia; o **valor atual** do objetivo é o registro de data mais recente (em empate, o último criado). |
| `RN-SAU-PROGRESSO-004` | Após cada registro, edição ou exclusão, o valor atual, o % concluído e o aviso de alvo atingido (`RN-SAU-OBJETIVO-005`) são recalculados. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0019](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Registro válido | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-001.test.ts` |
| C02 Data futura | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-001.test.ts` |
| C03 Valor inválido | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-001.test.ts` |
| C04 Registro em data anterior | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-001.test.ts` |
| C05 Alvo atingido | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-PROGRESSO-001] <título do cenário>`, para `grep -r RF-SAU-PROGRESSO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-PROGRESSO-001.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/progresso/RF-SAU-PROGRESSO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-PROGRESSO-001 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-PROGRESSO-001` | `b38a6d7cd62e67cc` |
| Cenário | `Alvo atingido` | `fc435d82d96c6477` |
| Cenário | `Data futura` | `81b515973af53cb6` |
| Cenário | `Registro em data anterior` | `5880a5aec15918d6` |
| Cenário | `Registro válido` | `c750e377e02f9858` |
| Cenário | `Valor inválido` | `e67f19b34b1d4592` |
| RN | `RN-SAU-PROGRESSO-001` | `28581c8eb995b9ea` |
| RN | `RN-SAU-PROGRESSO-002` | `4ffbdd612eff59aa` |
| RN | `RN-SAU-PROGRESSO-003` | `4ff1ca72c1c2b56f` |
| RN | `RN-SAU-PROGRESSO-004` | `108261bb3b5e35f0` |
| Contrato | `codigo/contratos/health/commands/RecordProgress.v1.json` | `b950d6865f63c9cb` |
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
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/RecordProgress.v1.json` (94b2ca95→30699862); Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` (5c9f5321→3d9d807a) |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/RecordProgress.v1.json` (30699862→b950d686) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-18 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` (3d9d807a→568a86a8) |
| 2026-12-18 | status a atualizar → implementada |  |
| 2026-12-19 | base alterada; status implementada → a atualizar | RN `RN-SAU-PROGRESSO-001` (a81ff946→28581c8e) |
| 2026-12-28 | status a atualizar → implementada |  |
