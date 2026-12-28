---
id: ESP-RF-SAU-PROGRESSO-006-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-PROGRESSO-006
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 5da802af731a2d24
atualizado: 2026-12-28
---

# RF-SAU-PROGRESSO-006 · servico-saude — Registrar progresso de um dependente e do próprio dependente com conta

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-PROGRESSO-006](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-006--registrar-progresso-de-um-dependente-e-do-próprio-dependente-com-conta) · capacidade `progresso` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como responsável, quero registrar o progresso do dependente, e como dependente com conta vinculada, quero registrar o meu próprio, para acompanhar sem depender de ninguém.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r41 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-41 |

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

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-PROGRESSO-002` | **Quem registra:** o próprio membro adulto; o responsável, no caso de dependente; dependente com conta vinculada registra apenas o **próprio** progresso. Dependente não registra para outros membros. Todo adulto registra e edita progresso e medidas de outro adulto, sem delegação (`RN-SAU-TREINO-008`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-AGENTE-SEG-009](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Responsável registra | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-006.test.ts` |
| C02 Dependente com conta registra o próprio | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-006.test.ts` |
| C03 Dependente não registra de outro | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-006.test.ts` |
| C04 Quem não é da família | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-PROGRESSO-006] <título do cenário>`, para `grep -r RF-SAU-PROGRESSO-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-PROGRESSO-006.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/progresso/RF-SAU-PROGRESSO-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-PROGRESSO-006 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-PROGRESSO-006` | `a3da1cc359acefc7` |
| Cenário | `Dependente com conta registra o próprio` | `d28fcbda3013e2bc` |
| Cenário | `Dependente não registra de outro` | `a868b5e1566101fb` |
| Cenário | `Quem não é da família` | `a9ef3b4a9cd2b345` |
| Cenário | `Responsável registra` | `bfe0864e925ee34f` |
| RN | `RN-SAU-PROGRESSO-002` | `4ffbdd612eff59aa` |
| Contrato | `codigo/contratos/health/commands/RecordProgress.v1.json` | `b950d6865f63c9cb` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/RecordProgress.v1.json` (94b2ca95→30699862) |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/RecordProgress.v1.json` (30699862→b950d686) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Cenário `Adulto sem relação` (removido); Cenário `Quem não é da família` (novo) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-28 | base alterada; status implementada → a atualizar | Cenário `Dependente com conta registra o próprio` (7855553f→d28fcbda); RF `RF-SAU-PROGRESSO-006` (0fd503f6→a3da1cc3) |
| 2026-12-28 | status a atualizar → implementada |  |
