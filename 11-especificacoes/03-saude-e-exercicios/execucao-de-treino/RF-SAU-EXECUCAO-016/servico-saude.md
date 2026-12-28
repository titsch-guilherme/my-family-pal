---
id: ESP-RF-SAU-EXECUCAO-016-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Adicionar exercícios por tempo no treino
rf: RF-SAU-EXECUCAO-016
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 5aa8d5df73fb6ceb
atualizado: 2026-12-28
---

# RF-SAU-EXECUCAO-016 · servico-saude — Marcar a série por tempo com cronômetro ou contagem regressiva

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-016](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-016--marcar-a-série-por-tempo-com-cronômetro-ou-contagem-regressiva) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero que o app conte o tempo dos exercícios que não são por repetições, para fazer a prancha até o tempo combinado e saber quanto corri sem usar outro relógio.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r35 (2026-12-24) |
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
| `CMD-LogWorkoutSet` | trata no `command-side` (handler + agregado + outbox) | [LogWorkoutSet.v1.json](../../../../codigo/contratos/health/commands/LogWorkoutSet.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-UpdateWorkoutSessionDraft` | trata no `command-side` (handler + agregado + outbox) | [UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetExercise` | responde no `query-side` (projeção) | [GetExercise.v1.json](../../../../codigo/contratos/health/queries/GetExercise.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-017` | **Relógio da série** (proposta, 2026-12-24): exercício por tempo tem um relógio, do modo do exercício (`RN-SAU-EXERCICIO-010`). **Contagem regressiva:** 5 s de "Prepare-se", que "Começar agora" pula (`SAU-P-32`); depois conta do alvo até zero, com o som e a vibração do fim do descanso nos últimos 3 s (`RN-SAU-EXECUCAO-013`); em zero, a série é registrada sozinha com o alvo e o descanso começa (`SAU-P-33`). "Parar e registrar" antes do fim grava o tempo feito. **Por lado:** conta um lado, dá 5 s para trocar ("Troque de lado"), conta o outro e só então registra, com o tempo de cada lado; se os dois forem diferentes, grava o menor (`SAU-P-36`). **Cronômetro:** conta de zero para cima; ao passar do alvo, toca e vibra uma vez e **continua** (`SAU-P-34`); "Concluir série" grava o tempo feito. Nos dois: um toque no botão principal inicia; "Pausar" para só o relógio da série, e a pausa do treino para todos (`RN-SAU-EXECUCAO-014`); "Cancelar" volta a série ao que era, sem registrar; iniciar a série encerra o descanso; só há **um** relógio de série por vez, e iniciar outro leva ao que está correndo; o tempo vem da hora de início, não da tela, então segue certo com o app em segundo plano ou reaberto (`RN-SAU-EXECUCAO-010`). Fora do app, nos apps mobile, ele aparece na Live Activity e na notificação fixa, com o aviso local no fim da contagem ou no alvo (ADR-0039); no web, só com a aba aberta. Uma série vai de 1 s a 6 h; em 6 h o relógio para. Digitar o tempo, em segundos ("45") ou em minutos e segundos ("1:30"), e tocar no check continua valendo, sem usar o relógio. O som segue a mesma opção do som do descanso. **Como o tempo aparece:** "45 s" abaixo de 1 min, "1:30" a partir daí e "1:05:00" a partir de 1 h. Leitor de tela: anuncia início, metade, últimos 10 s e fim, nunca cada segundo; com movimento reduzido, a barra não anima. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-DISP-007](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0038](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0038-armazenamento-local-nos-apps.md) (aprovado), [ADR-0039](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0039-execucao-em-segundo-plano-nos-apps.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Iniciar a contagem regressiva | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C02 Contagem chega ao fim | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C03 Parar antes do fim | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C04 Um lado de cada vez | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C05 Registrar com o cronômetro | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C06 Cronômetro passa do alvo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C07 Pausar o relógio da série | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C08 Cancelar sem registrar | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C09 Digitar o tempo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C10 Um relógio de série por vez | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C11 Fora do app | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C12 App fechado durante a contagem | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |
| C13 Leitor de tela | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-016.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-016] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-016 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-016.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-016.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-016 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-016` | `0edc645b79478c96` |
| Cenário | `App fechado durante a contagem` | `b814e649f0bed49f` |
| Cenário | `Cancelar sem registrar` | `dbbccccb09f45689` |
| Cenário | `Contagem chega ao fim` | `a9178a515c0dd8ec` |
| Cenário | `Cronômetro passa do alvo` | `b2ce00ab669d73c5` |
| Cenário | `Digitar o tempo` | `35e8162bbea60f6d` |
| Cenário | `Fora do app` | `aff7b2f987767372` |
| Cenário | `Iniciar a contagem regressiva` | `258b8e9cd0d887f1` |
| Cenário | `Leitor de tela` | `1c937066d61e7ffb` |
| Cenário | `Parar antes do fim` | `4e49484382653aba` |
| Cenário | `Pausar o relógio da série` | `b665744b7388c279` |
| Cenário | `Registrar com o cronômetro` | `35c467c3d43b1d90` |
| Cenário | `Um lado de cada vez` | `0b4ad0708492cc16` |
| Cenário | `Um relógio de série por vez` | `01d107b6e3909769` |
| RN | `RN-SAU-EXECUCAO-017` | `a497252437f7464b` |
| Contrato | `codigo/contratos/health/commands/LogWorkoutSet.v1.json` | `5af23863735792b7` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` |
| Contrato | `codigo/contratos/health/queries/GetExercise.v1.json` | `2a82bee5fd2ea246` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/queries/GetExercise.v1.json` (ce8dce4a→198b3c57) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` (5de7f3d7→5af23863); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (fb45a089→dd2b310f); Contrato `codigo/contratos/health/queries/GetExercise.v1.json` (198b3c57→2a82bee5) |
| 2026-12-24 | status a fazer → em implementação | Adicionar exercícios por tempo no treino |
| 2026-12-28 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (dd2b310f→7c1d7161) |
| 2026-12-28 | status a atualizar → implementada |  |
