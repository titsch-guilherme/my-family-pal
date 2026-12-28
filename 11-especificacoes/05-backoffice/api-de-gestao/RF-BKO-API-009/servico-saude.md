---
id: ESP-RF-BKO-API-009-servico-saude
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar a API de gestão por módulo no backoffice
rf: RF-BKO-API-009
componente: servico-saude
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-saude]
base: 5413016d539999a1
atualizado: 2026-12-28
---

# RF-BKO-API-009 · servico-saude — Gerir treinos e objetivos de um membro pela API

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-API-009](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-009--gerir-treinos-e-objetivos-de-um-membro-pela-api) · capacidade `api-de-gestao` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como operadora, quero ler e corrigir o plano de treino e os objetivos de um membro pela API, para atender problemas do módulo de saúde.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 14 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminListWorkouts` | responde no `query-side` (projeção) | [AdminListWorkouts.v1.json](../../../../codigo/contratos/health/admin/queries/AdminListWorkouts.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetWorkout` | responde no `query-side` (projeção) | [AdminGetWorkout.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetWorkoutPlan` | responde no `query-side` (projeção) | [AdminGetWorkoutPlan.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetWorkoutPlan.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminCreateWorkout` | trata no `command-side` (handler + agregado + outbox) | [AdminCreateWorkout.v1.json](../../../../codigo/contratos/health/admin/commands/AdminCreateWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminUpdateWorkout` | trata no `command-side` (handler + agregado + outbox) | [AdminUpdateWorkout.v1.json](../../../../codigo/contratos/health/admin/commands/AdminUpdateWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminDeleteWorkout` | trata no `command-side` (handler + agregado + outbox) | [AdminDeleteWorkout.v1.json](../../../../codigo/contratos/health/admin/commands/AdminDeleteWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminSetWorkoutPlan` | trata no `command-side` (handler + agregado + outbox) | [AdminSetWorkoutPlan.v1.json](../../../../codigo/contratos/health/admin/commands/AdminSetWorkoutPlan.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminListGoals` | responde no `query-side` (projeção) | [AdminListGoals.v1.json](../../../../codigo/contratos/health/admin/queries/AdminListGoals.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetGoal` | responde no `query-side` (projeção) | [AdminGetGoal.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetGoal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminCreateGoal` | trata no `command-side` (handler + agregado + outbox) | [AdminCreateGoal.v1.json](../../../../codigo/contratos/health/admin/commands/AdminCreateGoal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminUpdateGoal` | trata no `command-side` (handler + agregado + outbox) | [AdminUpdateGoal.v1.json](../../../../codigo/contratos/health/admin/commands/AdminUpdateGoal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminDeleteGoal` | trata no `command-side` (handler + agregado + outbox) | [AdminDeleteGoal.v1.json](../../../../codigo/contratos/health/admin/commands/AdminDeleteGoal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetProgressHistory` | responde no `query-side` (projeção) | [AdminGetProgressHistory.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetProgressHistory.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminListBodyAssessments` | responde no `query-side` (projeção) | [AdminListBodyAssessments.v1.json](../../../../codigo/contratos/health/admin/queries/AdminListBodyAssessments.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-API-002` | **Uma operação, três canais:** toda operação do backoffice (consulta, ação de família, alteração de dados de membro, catálogo, operadores, trilha) existe na API de gestão; o frontend e o MCP só chamam a API. Consultas e comandos sobre uma família exigem motivo (`RN-BKO-VISAO-002`); dados sensíveis seguem `RN-BKO-VISAO-005` também na API. |
| `RN-BKO-API-003` | **Espelho administrativo:** a alteração de dados de membro e família usa os mesmos casos de uso dos comandos do app (cardápio, receitas, alimentos, metas, restrições, treinos, objetivos), com as mesmas validações, recálculos e eventos. Muda só quem autoriza (papel de operador em vez de membro da família) e quem é o autor (`actor.type = operator`). O backoffice nunca escreve direto no banco. |
| `RN-BKO-API-004` | **Autor visível:** o que a equipe cria ou altera aparece para a família com o autor "Equipe My Family Pal", sem o nome do operador; a trilha guarda o operador, o motivo e o canal. Na v1 a família não recebe aviso no app. Registros feitos pelo próprio membro (diário, sessões de treino, progresso) são só leitura para o operador. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-ADMIN-API-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-003](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-004](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-PRIV-013](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Corrigir um treino do plano | provável N/A | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-009.test.ts` |
| C02 Sem revelação | provável N/A | Mockado | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-009.test.ts` |
| C03 Histórico de treinos não é editável | cobre | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-009.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-API-009] <título do cenário>`, para `grep -r RF-BKO-API-009 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-API-009.md](../../../../06-qualidade/validacoes/05-backoffice/api-de-gestao/RF-BKO-API-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-API-009 --componentes id-fam,ali,sau,admin`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-API-009` | `3b414de473d6a86f` |
| Cenário | `Corrigir um treino do plano` | `f0c7ad20b3eca658` |
| Cenário | `Histórico de treinos não é editável` | `d6c00c56826bb1be` |
| Cenário | `Sem revelação` | `c5c8d644402ce2ef` |
| RN | `RN-BKO-API-002` | `933161c47de7b3c4` |
| RN | `RN-BKO-API-003` | `190af76fb9438660` |
| RN | `RN-BKO-API-004` | `5ac71c2723639dca` |
| Contrato | `codigo/contratos/health/admin/commands/AdminCreateGoal.v1.json` | `8c258a9e52d82645` |
| Contrato | `codigo/contratos/health/admin/commands/AdminCreateWorkout.v1.json` | `764049b2f0267eaa` |
| Contrato | `codigo/contratos/health/admin/commands/AdminDeleteGoal.v1.json` | `19ebb0033b3908b4` |
| Contrato | `codigo/contratos/health/admin/commands/AdminDeleteWorkout.v1.json` | `2f0ab8135ebd40ff` |
| Contrato | `codigo/contratos/health/admin/commands/AdminSetWorkoutPlan.v1.json` | `67e67377888a6ee4` |
| Contrato | `codigo/contratos/health/admin/commands/AdminUpdateGoal.v1.json` | `ccf54778c39d4cfa` |
| Contrato | `codigo/contratos/health/admin/commands/AdminUpdateWorkout.v1.json` | `bd3c544c1f71bc7f` |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetGoal.v1.json` | `436f196c9b57c07c` |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetProgressHistory.v1.json` | `48cb99ebab1455e7` |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetWorkout.v1.json` | `d0b56bdcdb8e8d79` |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetWorkoutPlan.v1.json` | `89385fb59592b85b` |
| Contrato | `codigo/contratos/health/admin/queries/AdminListBodyAssessments.v1.json` | `2b8af2e90ff5230c` |
| Contrato | `codigo/contratos/health/admin/queries/AdminListGoals.v1.json` | `f46fffdcb768b7d4` |
| Contrato | `codigo/contratos/health/admin/queries/AdminListWorkouts.v1.json` | `da03b859323de702` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- Mesmo desenho do serviço de alimentação: `admin-mirror.ts` roda o caso de uso do app como a equipe, `whileRevealed` guarda os commands e `revealed` as consultas. Valores de saúde fora da prévia e da trilha (DEC-1505). Sessões só para leitura.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/health/admin/commands/AdminCreateWorkout.v1.json` (b8f3cfd2→7bc8d92b) |
| 2026-12-24 | status a fazer → implementada | Implementar a API de gestão por módulo no backoffice |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/admin/commands/AdminCreateWorkout.v1.json` (7bc8d92b→764049b2); Contrato `codigo/contratos/health/admin/commands/AdminUpdateWorkout.v1.json` (cf7e063a→bd3c544c); Contrato `codigo/contratos/health/admin/queries/AdminGetWorkout.v1.json` (854f6a79→d0b56bdc) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/health/admin/queries/AdminGetProgressHistory.v1.json` (09005a99→48cb99eb); Contrato `codigo/contratos/health/admin/queries/AdminGetWorkoutPlan.v1.json` (aaede4bb→89385fb5) |
