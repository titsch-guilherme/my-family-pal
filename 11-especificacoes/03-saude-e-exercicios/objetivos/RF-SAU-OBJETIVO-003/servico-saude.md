---
id: ESP-RF-SAU-OBJETIVO-003-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-OBJETIVO-003
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 28b6c9d00fef685f
atualizado: 2026-12-28
---

# RF-SAU-OBJETIVO-003 · servico-saude — Ver andamento do objetivo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-OBJETIVO-003](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-003--ver-andamento-do-objetivo) · capacidade `objetivos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como dono do objetivo, quero ver onde estou em relação ao alvo, para me manter motivado.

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
| `QRY-GetGoal` | responde no `query-side` (projeção) | [GetGoal.v1.json](../../../../codigo/contratos/health/queries/GetGoal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-ListGoals` | responde no `query-side` (projeção) | [ListGoals.v1.json](../../../../codigo/contratos/health/queries/ListGoals.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-OBJETIVO-003` | O **valor inicial** é obrigatório e vira o primeiro registro de progresso (data de criação); quando já há outro objetivo ativo da mesma medida, vale a `RN-SAU-PROGRESSO-008`. O **valor atual** é o registro mais recente (`RN-SAU-PROGRESSO-003`). O alvo deve ser diferente do valor inicial; a **direção** (reduzir ou aumentar) é deduzida da comparação entre alvo e valor inicial. |
| `RN-SAU-OBJETIVO-004` | **% concluído** = (inicial − atual) ÷ (inicial − alvo), limitado a 0% e 100%, arredondado para inteiro. "Faltam" = |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Andamento | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-objetivo-003.test.ts` |
| C02 Alvo ultrapassado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-objetivo-003.test.ts` |
| C03 Prazo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-objetivo-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-OBJETIVO-003] <título do cenário>`, para `grep -r RF-SAU-OBJETIVO-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-OBJETIVO-003.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/objetivos/RF-SAU-OBJETIVO-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-OBJETIVO-003 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-OBJETIVO-003` | `9836837c14833f03` |
| Cenário | `Alvo ultrapassado` | `7ee2773531c256a8` |
| Cenário | `Andamento` | `fad28ff826bf5a76` |
| Cenário | `Prazo` | `873627fa728f4b2b` |
| RN | `RN-SAU-OBJETIVO-003` | `788cf2efa85fa503` |
| RN | `RN-SAU-OBJETIVO-004` | `ad619b8a4951cfff` |
| Contrato | `codigo/contratos/health/queries/GetGoal.v1.json` | `e1bc598566c60c7a` |
| Contrato | `codigo/contratos/health/queries/ListGoals.v1.json` | `7c6b4a384870e2a9` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/queries/GetGoal.v1.json` (51b75f6b→1e0768c3); Contrato `codigo/contratos/health/queries/ListGoals.v1.json` (1074371f→b97dc54f) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-20 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetGoal.v1.json` (1e0768c3→e1bc5985); Contrato `codigo/contratos/health/queries/ListGoals.v1.json` (b97dc54f→7c6b4a38) |
| 2026-12-28 | base alterada | RN `RN-SAU-OBJETIVO-003` (554f7e1a→788cf2ef) |
| 2026-12-28 | status a atualizar → implementada |  |
