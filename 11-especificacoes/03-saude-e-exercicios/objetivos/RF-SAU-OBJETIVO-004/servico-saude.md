---
id: ESP-RF-SAU-OBJETIVO-004-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-OBJETIVO-004
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: e094203897a01c12
atualizado: 2027-01-01
---

# RF-SAU-OBJETIVO-004 · servico-saude — Editar objetivo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-OBJETIVO-004](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-004--editar-objetivo) · capacidade `objetivos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como dono do objetivo, quero ajustar alvo, prazo e título, para refletir mudanças de plano.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-01-r45 (2027-01-01) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-42, SAU-P-58 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateGoal` | trata no `command-side` (handler + agregado + outbox) | [UpdateGoal.v1.json](../../../../codigo/contratos/health/commands/UpdateGoal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-GoalUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [GoalUpdated.v1.json](../../../../codigo/contratos/health/events/GoalUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-OBJETIVO-002` | **Tipos** (decidido em 2026-12-09, SAU-P-06): **peso corporal** (unidade kg); **medida corporal** (uma medida do catálogo [`ART-MEDIDAS`](../../../../_artefatos/catalogo-de-medidas/README.md): gordura corporal em %, circunferências em cm ou dobras cutâneas em mm; revisto em 2026-12-10, revisão r02); **outro/desempenho** (nome e unidade livres, ex.: "Corrida 5 km" em min; "Nadar 1.500 m contínuos" em min, alvo 30; "Nadar contínuo" em m, alvo 2.000). Valores armazenados em unidades internacionais (kg, cm); a exibição e a entrada seguem a unidade configurada no app (PQ-147). Tipo, nome da medida e unidade não mudam depois de criado. Valores positivos, até duas casas decimais. |
| `RN-SAU-OBJETIVO-006` | Editar o alvo, o prazo ou o título recalcula o andamento e não altera o histórico. Editar o valor inicial não é permitido (corrija editando o primeiro registro: `RF-SAU-PROGRESSO-003`). |
| `RN-SAU-OBJETIVO-012` | **Sair de "Editar objetivo":** com o nome, o alvo ou o prazo mudado e não salvo, "Voltar", na tela ou no gesto do aparelho, pergunta "Descartar o que você mudou?", com "Continuar editando" e "Descartar" (os textos da `RN-APP-TELA-006`). Sem nada mudado, sai direto (decidido em 2027-01-01, SAU-P-58). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Alterar alvo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivo-004.test.ts` |
| C02 Tipo e unidade | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivo-004.test.ts` |
| C03 Sair sem salvar | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-objetivo-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-OBJETIVO-004] <título do cenário>`, para `grep -r RF-SAU-OBJETIVO-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-OBJETIVO-004.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/objetivos/RF-SAU-OBJETIVO-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-OBJETIVO-004 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-OBJETIVO-004` | `cbb508fed0e9651f` |
| Cenário | `Alterar alvo` | `472b2597189bb13f` |
| Cenário | `Sair sem salvar` | `95c097a91216915a` |
| Cenário | `Tipo e unidade` | `15810f5aeeaa6961` |
| RN | `RN-SAU-OBJETIVO-002` | `aa107af6e4c94add` |
| RN | `RN-SAU-OBJETIVO-006` | `0964cbb296bf884d` |
| RN | `RN-SAU-OBJETIVO-012` | `c7e3445ea8f9f178` |
| Contrato | `codigo/contratos/health/commands/UpdateGoal.v1.json` | `a708c794582bf815` |
| Contrato | `codigo/contratos/health/events/GoalUpdated.v1.json` | `d702f34616478f4c` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/events/GoalUpdated.v1.json` (5eb77109→7c24eb80) |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/UpdateGoal.v1.json` (14b73bd7→a708c794) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-18 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/events/GoalUpdated.v1.json` (7c24eb80→d702f346) |
| 2026-12-18 | status a atualizar → implementada |  |
| 2026-12-28 | base alterada; status implementada → a atualizar | Cenário `Alterar alvo` (5c86d4c2→472b2597) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2027-01-01 | base alterada; status implementada → a atualizar | Cenário `Sair sem salvar` (novo); RF `RF-SAU-OBJETIVO-004` (f7bc1e26→cbb508fe); RN `RN-SAU-OBJETIVO-012` (novo) |
| 2027-01-01 | status a atualizar → implementada |  |
