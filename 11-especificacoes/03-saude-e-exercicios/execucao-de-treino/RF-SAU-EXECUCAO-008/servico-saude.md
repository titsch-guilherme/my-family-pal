---
id: ESP-RF-SAU-EXECUCAO-008-servico-saude
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-008
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: c41c1f0584d65274
atualizado: 2026-12-16
---

# RF-SAU-EXECUCAO-008 · servico-saude — Salvar ou descartar a sessão e atualizar o treino

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-008](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-008--salvar-ou-descartar-a-sessão-e-atualizar-o-treino) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero salvar a sessão e, se quiser, levar as mudanças do dia para o treino, para que a próxima vez já comece certo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | aprovado e alterado depois |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: aprovado em 2026-12-09-r02 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (doc: `aprovado`).; Casos de teste com camada: aprovado em 2026-12-13-r16 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 5, Mockado 6, Screenshot 1, E2E 5); Telas aprovadas: ResumoTreino (alterada depois da aprovação); Componentes aprovados: StepProgress (alterado depois da aprovação) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 5 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Bloqueada:** resolva os itens ⛔ antes de começar.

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
| `CMD-UpdateWorkout` | trata no `command-side` (handler + agregado + outbox) | [UpdateWorkout.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutSessionCompleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutSessionCompleted.v1.json](../../../../codigo/contratos/health/events/WorkoutSessionCompleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutSessionDiscarded` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutSessionDiscarded.v1.json](../../../../codigo/contratos/health/events/WorkoutSessionDiscarded.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-001` | **Estados da sessão:** **em andamento** → **concluída** (salva) ou **descartada** (nada fica). Cada membro tem no máximo **uma** sessão em andamento; membros diferentes podem ter sessões simultâneas. A duração vai do início até a pessoa chegar ao resumo para salvar, **sem contar o tempo em pausa** (`RN-SAU-EXECUCAO-014`). Salva ou descartada, a sessão sai da navegação: "voltar" não a reabre (`RN-APP-NAV-011`; FB-EXE-18). |
| `RN-SAU-EXECUCAO-006` | **Mudanças na hora** (trocar, adicionar, pular, reordenar exercício; adicionar ou remover série; mudar o descanso; criar ou desfazer superset) valem **na hora e só para a sessão**. Ao salvar, duas opções desmarcadas por padrão: "Atualizar o treino com essas mudanças" e "Usar as cargas de hoje como alvo". As duas só aparecem quando há o que levar; mudança de superset e de descanso entra na lista do que muda. Em treino livre, a opção é "Salvar como treino novo". |
| `RN-SAU-EXECUCAO-008` | **Resumo:** duração, volume, séries, recordes da sessão (`RN-SAU-EXERCICIO-007`) e **mapa muscular**: grupos primários dos exercícios com ao menos uma série feita em tom forte, secundários em tom claro; exercícios sem grupo muscular não aparecem no mapa. O resumo é a **última página da execução**, depois do último exercício (DEC-560): chega-se a ela por "Concluir treino", no rodapé do último exercício, deslizando ou tocando no último segmento da barra; ao registrar a última série do treino, o app vai para ela sozinho. Não há mais "Concluir treino" no topo. Com séries por fazer, a página avisa "{feitas} de {total} séries feitas" e o botão "Salvar treino" pede confirmação ("Concluir com {feitas} de {total} séries?"). Enquanto não salvar, a pessoa volta a qualquer exercício. Sessão sem nenhuma série feita não pode ser salva, só descartada. Descartar tem confirmação simples. Salvar faz o plano avançar (`RN-SAU-TREINO-010`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-AGENTE-SEG-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado), [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Salvar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-008.test.ts` |
| C02 Atualizar o treino com as mudanças | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-008.test.ts` |
| C03 Atualizar as cargas alvo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-008.test.ts` |
| C04 Descartar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-008.test.ts` |
| C05 Sem séries | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-008.test.ts` |
| C06 Voltar depois de salvar | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-008.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-008] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-008 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-008.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-008 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` e `indice 03-saude-e-exercicios --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-008` | `ede183d3ef62985d` |
| Cenário | `Atualizar as cargas alvo` | `82bfbc8f1b0076ea` |
| Cenário | `Atualizar o treino com as mudanças` | `a3d4f2f930960b48` |
| Cenário | `Descartar` | `7b1d6d1b019d44b2` |
| Cenário | `Salvar` | `9a70d4e952fd73c6` |
| Cenário | `Sem séries` | `981969d85e25462b` |
| Cenário | `Voltar depois de salvar` | `ad94cc11296ee777` |
| RN | `RN-SAU-EXECUCAO-001` | `b06842825779a6a3` |
| RN | `RN-SAU-EXECUCAO-006` | `7d9bb3ead426ed4d` |
| RN | `RN-SAU-EXECUCAO-008` | `03684589299e1f45` |
| Contrato | `codigo/contratos/health/commands/DiscardWorkoutSession.v1.json` | `89f247d70bff0eef` |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `55a1f0952935f458` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `c4869c5392bb912d` |
| Contrato | `codigo/contratos/health/events/WorkoutSessionCompleted.v1.json` | `c84a0edbc907edb6` |
| Contrato | `codigo/contratos/health/events/WorkoutSessionDiscarded.v1.json` | `3bf3f731fbe97c08` |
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
| 2026-12-16 | base alterada; status implementada → a atualizar | Cenário `Voltar depois de salvar` (novo); RN `RN-SAU-EXECUCAO-001` (91910af9→b0684282); RN `RN-SAU-EXECUCAO-006` (2e982da6→7d9bb3ea); RN `RN-SAU-EXECUCAO-008` (977504f8→03684589) |
