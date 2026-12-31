---
id: ESP-RF-SAU-EXECUCAO-009-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-009
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: cdaafef3143a610d
atualizado: 2026-12-31
---

# RF-SAU-EXECUCAO-009 · servico-saude — Retomar sessão interrompida

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-009](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-009--retomar-sessão-interrompida) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero que a sessão continue de onde parei se o app fechar ou a rede cair, para não perder séries registradas.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-09-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 5 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-24 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DiscardWorkoutSession` | trata no `command-side` (handler + agregado + outbox) | [DiscardWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/DiscardWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-FinishWorkoutSession` | trata no `command-side` (handler + agregado + outbox) | [FinishWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/FinishWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-UpdateWorkoutSessionDraft` | trata no `command-side` (handler + agregado + outbox) | [UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetActiveWorkoutSession` | responde no `query-side` (projeção) | [GetActiveWorkoutSession.v1.json](../../../../codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetExerciseHistory` | responde no `query-side` (projeção) | [GetExerciseHistory.v1.json](../../../../codigo/contratos/health/queries/GetExerciseHistory.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-010` | **Interrupção:** a sessão em andamento é salva no aparelho a cada série e reaberta no mesmo ponto (inclusive o descanso restante). Sem rede, a sessão concluída fica "Não sincronizada" e é enviada quando a rede voltar, sem duplicar (chave de idempotência por sessão). Sem atividade por 6 horas, ao abrir o app a pessoa escolhe "Concluir com o que foi registrado" ou "Descartar"; nada é descartado sem escolha. Nesta fase, a sessão em andamento vive no aparelho em que começou; no web-app, que não guarda dados de saúde no navegador, cada série é enviada ao serviço assim que registrada, e a retomada lê esse rascunho (ADR-0038). Como cada app guarda e avisa em segundo plano: ADR-0038 e ADR-0039. |
| `RN-SAU-EXECUCAO-014` | **Pausa:** a pessoa pausa e retoma o treino a qualquer momento, pelo relógio no topo. Pausar o treino para os dois relógios (treino e descanso); pausar só o descanso, no contador, não para o do treino. Em pausa não há som, vibração nem aviso de fim; a Live Activity e a notificação fixa mostram "Em pausa". Registrar uma série retoma o treino. O tempo em pausa não entra na duração. Uma pausa de 6 horas segue a regra da sessão esquecida (`RN-SAU-EXECUCAO-010`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DISP-007](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md), [RNF-ANDROID-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 App fechado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-009.test.ts` |
| C02 Sem rede | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-009.test.ts` |
| C03 Sessão esquecida | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-009.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-009] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-009 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-009.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-009 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-009` | `c6660d760f6fb5c2` |
| Cenário | `App fechado` | `fba0e7818bebb815` |
| Cenário | `Sem rede` | `288c3a3422316df4` |
| Cenário | `Sessão esquecida` | `b234b8c5984ec928` |
| RN | `RN-SAU-EXECUCAO-010` | `e8a78aa0d13523b6` |
| RN | `RN-SAU-EXECUCAO-014` | `85164c36ce624b8d` |
| Contrato | `codigo/contratos/health/commands/DiscardWorkoutSession.v1.json` | `89f247d70bff0eef` |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `4c074622ef306f61` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `5b6e9f6198de7523` |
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
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (bfbb90bc→28681171) |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (28681171→55a1f095) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-14 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (94003f96→969fd7a4) |
| 2026-12-16 | status a atualizar → implementada |  |
| 2026-12-17 | base alterada; status implementada → a atualizar | RN `RN-SAU-EXECUCAO-014` (novo) |
| 2026-12-17 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (55a1f095→66b64dc0); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (9cb2d868→fb45a089); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (969fd7a4→e189f1fb); Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (892e6632→d3b3e902) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (e189f1fb→6f96ab9e); Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (d3b3e902→adb9cccc) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (66b64dc0→79375315); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (fb45a089→dd2b310f); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (6f96ab9e→b83463a6); Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (adb9cccc→71e2c4c8) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (79375315→82987065); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (dd2b310f→7c1d7161); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (b83463a6→6d984d27); Contrato `codigo/contratos/health/queries/GetExerciseHistory.v1.json` (71e2c4c8→e44dd000) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2026-12-31 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` (82987065→4c074622); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (6d984d27→5b6e9f61) |
| 2026-12-31 | status a atualizar → implementada |  |
