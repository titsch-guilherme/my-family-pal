---
id: ESP-RF-SAU-EXERCICIO-005-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXERCICIO-005
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 03b8175f9a7f218d
atualizado: 2026-12-28
---

# RF-SAU-EXERCICIO-005 · servico-saude — Ver o histórico do exercício de um membro (cargas, 1RM estimado, gráfico)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXERCICIO-005](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-005--ver-o-histórico-do-exercício-de-um-membro) · capacidade `exercicios` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero ver as cargas e repetições que já fiz num exercício e um gráfico da evolução, para saber quanto aumentar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-09-r02 (2026-12-10) |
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
| `QRY-GetExerciseHistory` | responde no `query-side` (projeção) | [GetExerciseHistory.v1.json](../../../../codigo/contratos/health/queries/GetExerciseHistory.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXERCICIO-006` | **1RM estimado** (fórmula de Epley): carga × (1 + repetições ÷ 30), calculado por série registrada com carga > 0 e de 1 a 12 repetições; uma repetição = a própria carga. O 1RM da sessão é o maior das séries. Para par de halteres, usa a carga por halter. Sempre exibido com a palavra "estimado" e arredondado a 0,5 kg (ou 1 lb). Não se aplica a exercícios só de repetições, de duração ou de cardio. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-USAB-008](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Histórico | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-005.test.ts` |
| C02 Durante a execução | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-005.test.ts` |
| C03 Histórico de outro membro | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXERCICIO-005] <título do cenário>`, para `grep -r RF-SAU-EXERCICIO-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXERCICIO-005.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/exercicios/RF-SAU-EXERCICIO-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXERCICIO-005 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXERCICIO-005` | `da6ccbbce980cda8` |
| Cenário | `Durante a execução` | `51795958ea625ff3` |
| Cenário | `Histórico` | `72c7f83e01ff9054` |
| Cenário | `Histórico de outro membro` | `a27d53b569d81699` |
| RN | `RN-SAU-EXERCICIO-006` | `3f441f5421707e89` |
| Contrato | `codigo/contratos/health/queries/GetExerciseHistory.v1.json` | `e44dd000b30822d7` |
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
| 2026-12-16 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (892e6632→d3b3e902) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (d3b3e902→adb9cccc) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (adb9cccc→71e2c4c8) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (71e2c4c8→e44dd000) |
| 2026-12-28 | status a atualizar → implementada |  |
