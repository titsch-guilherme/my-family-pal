---
id: ESP-RF-SAU-TREINO-011-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-TREINO-011
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 95ea454350a84394
atualizado: 2026-12-31
---

# RF-SAU-TREINO-011 · servico-saude — Alvo por série (repetições e carga diferentes em cada série)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-011](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-011--alvo-por-série) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero definir repetições e carga diferentes para cada série de um exercício, para seguir pirâmides e séries de aquecimento.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-09-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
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
| `CMD-UpdateWorkout` | trata no `command-side` (handler + agregado + outbox) | [UpdateWorkout.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetWorkout` | responde no `query-side` (projeção) | [GetWorkout.v1.json](../../../../codigo/contratos/health/queries/GetWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-003` | Um **exercício do treino** aponta para um exercício da **biblioteca** (base ou personalizado da família, `RN-SAU-EXERCICIO-001`) e tem séries (1 a 20), cada uma com alvo de **repetições (1 a 200) ou duração** (em segundos, 1 a 21600, ou seja, 6 h; até 2026-12-24 eram 7200), conforme o tipo de registro do exercício (`RN-SAU-EXERCICIO-002`), e carga opcional em kg como valor interno (0 a 999, uma casa decimal), exibida na unidade configurada no app (PQ-147). Em exercício de par de halteres, a carga é **por halter** (`SAU-P-19`). Revisto em 2026-12-09: o nome livre deu lugar à biblioteca; quem não acha o exercício cria um personalizado em um passo. |
| `RN-SAU-TREINO-011` | **Alvo por série:** cada série tem o próprio alvo (repetições ou duração, e carga). A forma curta é exibida quando todas as séries são iguais ("3 × 12 · 14 kg"); senão, a lista dos alvos ("4 × 13, 9, 11, 11"). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Séries diferentes | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-011.test.ts` |
| C02 Séries iguais | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-011.test.ts` |
| C03 Ajuste em lote | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-treino-011.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-011] <título do cenário>`, para `grep -r RF-SAU-TREINO-011 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-TREINO-011.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-011.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-011 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-TREINO-011` | `e2495b144efc0f25` |
| Cenário | `Ajuste em lote` | `f4781aab082efc97` |
| Cenário | `Séries diferentes` | `5a75bb2e2ce0b96d` |
| Cenário | `Séries iguais` | `7c38cfbd935f18d9` |
| RN | `RN-SAU-TREINO-003` | `46570656b9876072` |
| RN | `RN-SAU-TREINO-011` | `84e9bb750a68b188` |
| Contrato | `codigo/contratos/health/commands/CreateWorkout.v1.json` | `719619f9667366e0` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `836b0155e6692602` |
| Contrato | `codigo/contratos/health/queries/GetWorkout.v1.json` | `3a8d51c379842a5b` |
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
| 2026-12-16 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` (defd01bc→041a970c); Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` (c4869c53→a7987878); Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` (fa09d1d5→c92f9293) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` (c92f9293→4f55a7ea) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` (041a970c→9394534f) |
| 2026-12-24 | base alterada | RN `RN-SAU-TREINO-003` (10c61064→46570656) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` (9394534f→719619f9); Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` (a7987878→836b0155); Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` (4f55a7ea→fe24d58f) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2026-12-31 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetWorkout.v1.json` (fe24d58f→3a8d51c3) |
| 2026-12-31 | status a atualizar → implementada |  |
