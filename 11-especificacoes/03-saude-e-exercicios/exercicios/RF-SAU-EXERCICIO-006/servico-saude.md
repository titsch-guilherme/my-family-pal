---
id: ESP-RF-SAU-EXERCICIO-006-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXERCICIO-006
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: c43c1afd9610f648
atualizado: 2026-12-28
---

# RF-SAU-EXERCICIO-006 · servico-saude — Recordes pessoais por exercício

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXERCICIO-006](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-006--recordes-pessoais-por-exercício) · capacidade `exercicios` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero saber quando bati um recorde, para comemorar a evolução.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-09-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-21 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DeleteWorkoutSession` | trata no `command-side` (handler + agregado + outbox) | [DeleteWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/DeleteWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-UpdateWorkoutSession` | trata no `command-side` (handler + agregado + outbox) | [UpdateWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-ListPersonalRecords` | responde no `query-side` (projeção) | [ListPersonalRecords.v1.json](../../../../codigo/contratos/health/queries/ListPersonalRecords.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXERCICIO-006` | **1RM estimado** (fórmula de Epley): carga × (1 + repetições ÷ 30), calculado por série registrada com carga > 0 e de 1 a 12 repetições; uma repetição = a própria carga. O 1RM da sessão é o maior das séries. Para par de halteres, usa a carga por halter. Sempre exibido com a palavra "estimado" e arredondado a 0,5 kg (ou 1 lb). Não se aplica a exercícios só de repetições, de duração ou de cardio. |
| `RN-SAU-EXERCICIO-007` | **Recordes pessoais** por membro e exercício: maior carga numa série, maior 1RM estimado, mais repetições numa série (com qualquer carga, ou sem carga em peso corporal) e maior volume do exercício numa sessão. Um recorde só conta a partir da **segunda** sessão do exercício. São recalculados se uma sessão é editada ou excluída. Quem vê os treinos do membro vê os recordes (`RN-SAU-TREINO-002`); sem mural da família nem compartilhamento externo nesta fase. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Recorde na sessão | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-006.test.ts` |
| C02 Lista de recordes | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-006.test.ts` |
| C03 Primeira vez não é recorde | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-exercicio-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXERCICIO-006] <título do cenário>`, para `grep -r RF-SAU-EXERCICIO-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXERCICIO-006.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/exercicios/RF-SAU-EXERCICIO-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXERCICIO-006 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXERCICIO-006` | `117554cfbaee0417` |
| Cenário | `Lista de recordes` | `691c3c0d7b4ea028` |
| Cenário | `Primeira vez não é recorde` | `8e756e6855461b13` |
| Cenário | `Recorde na sessão` | `e3621e8e9df9f288` |
| RN | `RN-SAU-EXERCICIO-006` | `3f441f5421707e89` |
| RN | `RN-SAU-EXERCICIO-007` | `c3b7a9aa285e8103` |
| Contrato | `codigo/contratos/health/commands/DeleteWorkoutSession.v1.json` | `fb318efc16e94d88` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` | `ed5380d6d5534519` |
| Contrato | `codigo/contratos/health/queries/ListPersonalRecords.v1.json` | `d93e8e249e338abd` |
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
| 2026-12-16 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` (5e8f9786→c45b4434) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/ListPersonalRecords.v1.json` (8e39c5b8→d93e8e24) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/UpdateWorkoutSession.v1.json` (c45b4434→ed5380d6) |
| 2026-12-28 | status a atualizar → implementada |  |
