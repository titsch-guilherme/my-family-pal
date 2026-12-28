---
id: ESP-RF-SAU-PROGRESSO-007-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-PROGRESSO-007
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 2271a1c802c6a75e
atualizado: 2026-12-28
---

# RF-SAU-PROGRESSO-007 · servico-saude — Registrar uma avaliação corporal (várias medidas na mesma data; 3 ou 7 dobras, circunferências)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-PROGRESSO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-007--registrar-uma-avaliação-corporal) · capacidade `progresso` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero registrar de uma vez as dobras cutâneas ou as circunferências que medi (ou que meu avaliador mediu), para acompanhar minha composição corporal ao longo do tempo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r03 (2026-12-10) |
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
| `CMD-DeleteBodyAssessment` | trata no `command-side` (handler + agregado + outbox) | [DeleteBodyAssessment.v1.json](../../../../codigo/contratos/health/commands/DeleteBodyAssessment.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-RecordBodyAssessment` | trata no `command-side` (handler + agregado + outbox) | [RecordBodyAssessment.v1.json](../../../../codigo/contratos/health/commands/RecordBodyAssessment.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-BodyAssessmentDeleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [BodyAssessmentDeleted.v1.json](../../../../codigo/contratos/health/events/BodyAssessmentDeleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-BodyAssessmentRecorded` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [BodyAssessmentRecorded.v1.json](../../../../codigo/contratos/health/events/BodyAssessmentRecorded.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-ProgressEntryDeleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ProgressEntryDeleted.v1.json](../../../../codigo/contratos/health/events/ProgressEntryDeleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-ProgressRecorded` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ProgressRecorded.v1.json](../../../../codigo/contratos/health/events/ProgressRecorded.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-ListBodyAssessments` | responde no `query-side` (projeção) | [ListBodyAssessments.v1.json](../../../../codigo/contratos/health/queries/ListBodyAssessments.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-PROGRESSO-009` | **Avaliação corporal:** um conjunto de medidas do catálogo registradas na mesma data, livre ou por **protocolo** (`ART-MEDIDAS`): 3 dobras de Jackson e Pollock (homens: peitoral, abdominal, coxa; mulheres: tríceps, supra-ilíaca, coxa), 7 dobras de Jackson e Pollock, ou circunferências completas. Cada medida vira um registro de progresso próprio (conta para os objetivos da medida), ligado à avaliação. No protocolo, todas as medidas são obrigatórias; na avaliação livre, ao menos uma. Dobras: lado direito, em mm, uma casa decimal, de 2 a 80 mm (a média de 3 medições é feita por quem mede); circunferências de 10 a 250 cm; a tela mostra o "como medir" de cada medida. Excluir a avaliação exclui os registros dela (confirmação simples). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Avaliação de 3 dobras | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-007.test.ts` |
| C02 Avaliação de 7 dobras | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-007.test.ts` |
| C03 Circunferências | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-007.test.ts` |
| C04 Protocolo incompleto | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-007.test.ts` |
| C05 Medida fora do limite | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-007.test.ts` |
| C06 Conta para os objetivos | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-007.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-PROGRESSO-007] <título do cenário>`, para `grep -r RF-SAU-PROGRESSO-007 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-PROGRESSO-007.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/progresso/RF-SAU-PROGRESSO-007.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-PROGRESSO-007 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-PROGRESSO-007` | `de7676848379f09e` |
| Cenário | `Avaliação de 3 dobras` | `1611dd98fae1f486` |
| Cenário | `Avaliação de 7 dobras` | `93c7667d4b58c576` |
| Cenário | `Circunferências` | `3f444357e55d147a` |
| Cenário | `Conta para os objetivos` | `64a087c133994cd1` |
| Cenário | `Medida fora do limite` | `172e66558b6f8193` |
| Cenário | `Protocolo incompleto` | `f92ab62209fd1aa6` |
| RN | `RN-SAU-PROGRESSO-009` | `718226291a59527b` |
| Contrato | `codigo/contratos/health/commands/DeleteBodyAssessment.v1.json` | `3febaf51ca51c685` |
| Contrato | `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` | `5cb28cdfcd3a8242` |
| Contrato | `codigo/contratos/health/events/BodyAssessmentDeleted.v1.json` | `e18dd00549e5be63` |
| Contrato | `codigo/contratos/health/events/BodyAssessmentRecorded.v1.json` | `39a1a95a1525c1fc` |
| Contrato | `codigo/contratos/health/events/ProgressEntryDeleted.v1.json` | `c5af4842a4038dda` |
| Contrato | `codigo/contratos/health/events/ProgressRecorded.v1.json` | `568a86a898c9f878` |
| Contrato | `codigo/contratos/health/queries/ListBodyAssessments.v1.json` | `cdef55538c246456` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` (bfe5ef46→be690fc3); Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` (5c9f5321→3d9d807a); Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` (novo) |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` (be690fc3→29744d43) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` (29744d43→5cb28cdf) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-18 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/events/ProgressRecorded.v1.json` (3d9d807a→568a86a8) |
| 2026-12-18 | status a atualizar → implementada |  |
| 2026-12-20 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` (2f1e69fa→cdef5553) |
| 2026-12-28 | status a atualizar → implementada |  |
