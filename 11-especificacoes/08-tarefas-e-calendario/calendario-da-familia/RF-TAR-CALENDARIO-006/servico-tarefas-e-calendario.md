---
id: ESP-RF-TAR-CALENDARIO-006-servico-tarefas-e-calendario
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-TAR-CALENDARIO-006
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 7bdf9594aa7e7768
atualizado: 2026-12-24
---

# RF-TAR-CALENDARIO-006 · servico-tarefas-e-calendario — Ver no calendário o que vem de outros módulos

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-CALENDARIO-006](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario/README.md#rf-tar-calendario-006--ver-no-calendário-o-que-vem-de-outros-módulos-decidido-em-2026-12-24-tar-p-15) · capacidade `calendario-da-familia` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro da família, quero ver as tarefas domésticas, as refeições e os treinos junto dos eventos, para planejar o dia num lugar só.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: TAR-P-15 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (ainda não gerado: `node scripts/new-service.ts servico-tarefas-e-calendario planner` em `codigo/servicos/servicos-cqrs` (ADR-0033)); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListCalendarEntries` | responde no `query-side` (projeção) | [ListCalendarEntries.v1.json](../../../../codigo/contratos/planner/queries/ListCalendarEntries.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `QRY-GetWeeklyMenu` | responde no `query-side` (projeção) | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetWorkoutPlan` | responde no `query-side` (projeção) | [GetWorkoutPlan.v1.json](../../../../codigo/contratos/health/queries/GetWorkoutPlan.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-CALENDARIO-010` | O calendário pode mostrar **camadas** de outros módulos: tarefas domésticas com data, refeições do cardápio e treinos do plano. Começam desligadas. **Rotinas nunca entram no calendário**, para não encher os dias. |
| `RN-TAR-CALENDARIO-011` | Uma camada é só leitura, leva ao item no módulo dono e segue a permissão dele. Falha numa camada não esconde os eventos. O calendário não guarda cópia desses dados. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-017](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-DESEMP-011](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado), [ADR-0086](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0086-servico-de-tarefas-e-calendario.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Camadas desligadas no começo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario-006.test.ts` |
| C02 Ligar tarefas domésticas | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario-006.test.ts` |
| C03 Só o que a pessoa já pode ver | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario-006.test.ts` |
| C04 Um módulo falhou | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-calendario-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-CALENDARIO-006] <título do cenário>`, para `grep -r RF-TAR-CALENDARIO-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/08-tarefas-e-calendario/calendario-da-familia/RF-TAR-CALENDARIO-006.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-CALENDARIO-006 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` e `indice 08-tarefas-e-calendario --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-CALENDARIO-006` | `d8a0bc289b3a0d4e` |
| Cenário | `Camadas desligadas no começo` | `09cf495b3f268a2f` |
| Cenário | `Ligar tarefas domésticas` | `374e90a039bb6056` |
| Cenário | `Só o que a pessoa já pode ver` | `31f8d2d5e06ebef2` |
| Cenário | `Um módulo falhou` | `f9da3365efe00bb4` |
| RN | `RN-TAR-CALENDARIO-010` | `38d038919dec84e7` |
| RN | `RN-TAR-CALENDARIO-011` | `9edf2afbdde6f19e` |
| Contrato | `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` | `47967893383123f2` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `02a8cf1e7fd041b5` |
| Contrato | `codigo/contratos/planner/queries/ListCalendarEntries.v1.json` | `64c1ebce0ed1bb27` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
