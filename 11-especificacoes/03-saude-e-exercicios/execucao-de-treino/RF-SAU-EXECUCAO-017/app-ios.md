---
id: ESP-RF-SAU-EXECUCAO-017-app-ios
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-017
componente: app-ios
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [app-ios]
base: d49f874560509530
atualizado: 2027-01-01
---

# RF-SAU-EXECUCAO-017 · app-ios — Atualizar o treino pelo resumo de um treino já salvo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-017](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-017--atualizar-o-treino-pelo-resumo-de-um-treino-já-salvo) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como membro, quero abrir o resumo do treino que concluí pelo assistente e levar as mudanças do dia para o treino, para não perder o que ajustei só porque o treino já foi salvo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-01-r46 (2027-01-01) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | ResumoTreino |
| Componentes do design system em `3-aprovado` | ✅ | 14 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-39, SAU-P-44, SAU-P-60 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureWorkouts` em `codigo/apps/app-ios/Packages/Features/Workouts/` (já existe na fundação).
- **Camadas:** `Sources/MFPFeatureWorkouts/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateWorkoutFromSession` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateWorkoutFromSession.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetWorkoutSessionSummary` | consulta (`GET`); respeita a consistência eventual | [GetWorkoutSessionSummary.v1.json](../../../../codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [ResumoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/README.md) | `resumo`, `incompleto`, `descartar`, `salvo`, `semRede`, `semRecorde`, `livre`, `porFazer`, `corrigir`, `jaSalvo`, `jaSalvoMarcado`, `jaSalvoAtualizado`, `jaSalvoLivre`, `variasMudancas` | compact, medium, expanded, large | [ResumoTreino.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/ResumoTreino.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| ResumoTreino | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| ResumoTreino | medium | NavigationRail | 1 | 4 colunas | botão alinhado ao fim | o próprio |
| ResumoTreino | expanded | NavigationRail (2 estado(s) diferem) | 2 (lado a lado) | 4 colunas | botão alinhado ao fim | o próprio |
| ResumoTreino | large | rail expandido (gaveta) (2 estado(s) diferem) | 2 (lado a lado) | 4 colunas | botão alinhado ao fim | o próprio |

- ResumoTreino: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-ios.md](../../../00-design-system/ActionDock/app-ios.md) | 3-aprovado |
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Card | [Card/app-ios.md](../../../00-design-system/Card/app-ios.md) | 3-aprovado |
| Checkbox | [Checkbox/app-ios.md](../../../00-design-system/Checkbox/app-ios.md) | 3-aprovado |
| Field | [Field/app-ios.md](../../../00-design-system/Field/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| MuscleMap | [MuscleMap/app-ios.md](../../../00-design-system/MuscleMap/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| Sheet | [Sheet/app-ios.md](../../../00-design-system/Sheet/app-ios.md) | 3-aprovado |
| Snackbar | [Snackbar/app-ios.md](../../../00-design-system/Snackbar/app-ios.md) | 3-aprovado |
| StatGroup | [StatGroup/app-ios.md](../../../00-design-system/StatGroup/app-ios.md) | 3-aprovado |
| StepProgress | [StepProgress/app-ios.md](../../../00-design-system/StepProgress/app-ios.md) | 3-aprovado |
| TopBar | [TopBar/app-ios.md](../../../00-design-system/TopBar/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| ResumoTreino | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| ResumoTreino | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| ResumoTreino | `mfp-button` | `danger`, `lg`, `primary`, `text` | `MfpButton` | ✓ |
| ResumoTreino | `mfp-card` | — | `MfpCard` | ✓ |
| ResumoTreino | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| ResumoTreino | `mfp-dialog` | — | `MfpDialog (fullScreenCover transparente, DEC-001)` | ✓ |
| ResumoTreino | `mfp-field` | — | `MfpField` | ✓ |
| ResumoTreino | `mfp-icon-button` | `lg`, `outline` | `MfpIconButton` | ✓ |
| ResumoTreino | `mfp-muscle-legend` | — | `MfpMuscleLegend` | ✓ |
| ResumoTreino | `mfp-muscle-map` | — | `MfpMuscleMap` | ✓ |
| ResumoTreino | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| ResumoTreino | `mfp-set-row` | — | `MfpSetRow` | ✓ |
| ResumoTreino | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| ResumoTreino | `mfp-stat` | `accent` | `MfpStat` | falta |
| ResumoTreino | `mfp-stat-group` | — | `MfpStatGroup` | ✓ |
| ResumoTreino | `mfp-step-progress` | — | `MfpStepProgress` | ✓ |
| ResumoTreino | `mfp-top-bar` | — | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- ResumoTreino: `.rs-left`: margin 4px 0 0 · font 700 14px/1.4 "DM Sans"
- ResumoTreino: `.rs-sets td a`: gap 2px 8px · min-height 44px
- ResumoTreino: `.rs-set`: gap 2px 8px
- ResumoTreino: `.rs-list--kept .rs-sets td a`: min-height 0
- ResumoTreino: `.rs-edit`: gap 8px · padding 8px 0
- ResumoTreino: `.rs-hero`: gap 12px
- ResumoTreino: `.rs-hero__text`: min-width 0
- ResumoTreino: `.rs-title`: margin 0 · font 600 30px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- ResumoTreino: `.rs-sub`: margin 6px 0 0 · font 400 14px/1.4 "DM Sans"
- ResumoTreino: `.rs-grid`: gap 16px
- ResumoTreino: `.rs-ex`: padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- ResumoTreino: `.rs-ex h3`: margin 0 · font 700 15px/1.3 "DM Sans" · gap 8px
- ResumoTreino: `.rs-ex h3 span`: font-size 13px
- ResumoTreino: `.rs-sets`: width 100% · margin-top 8px · font 400 14px/1.3 "DM Sans"
- ResumoTreino: `.rs-sets th`: font 500 12px/1.3 "DM Sans" · padding 4px 0
- ResumoTreino: `.rs-sets td`: padding 6px 0
- ResumoTreino: `.rs-sets th:first-child`: width 44px
- ResumoTreino: `.rs-sets th:last-child`: width 112px
- ResumoTreino: `.rs-list`: gap 10px
- ResumoTreino: `.rs-swapped`: font 500 12px/1.3 "DM Sans"
- ResumoTreino: `.rs-dock`: gap 10px
- ResumoTreino: `.rs-dock .mfp-button--primary` (min-width: 600px): min-width 280px

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `resumo-treino-ja-salvo` | ResumoTreino `jaSalvo` | compact | — |
| `resumo-treino-ja-salvo-marcado` | ResumoTreino `jaSalvoMarcado` | compact | — |
| `resumo-treino-ja-salvo-atualizado` | ResumoTreino `jaSalvoAtualizado` | compact | — |
| `resumo-treino-ja-salvo-livre` | ResumoTreino `jaSalvoLivre` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-045** (2026-12-12): O cabeçalho do resumo do treino usa a data longa da plataforma ("terça-feira, 8 de dezembro"), sem texto do catálogo
- **DEC-046** (2026-12-12): Salvar treino livre como novo pede o nome, preenchido com "Treino livre"; o checkbox começa desmarcado
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-560** (2026-12-16): (Faixa DEC-560 a DEC-569 do módulo 03 na primeira rodada de feedbacks.) **O resumo do treino passa a ser a última página da execução**, depois do último exercício, para que salvar não dependa de achar "Concluir treino" e de mais um botão noutra tela. Motivo: o treino que ficou aberto em 2026-12-15 sem nenhum pedido…
- **DEC-565** (2026-12-17): **Escolhas da etapa B no web que o protótipo não mostra.** (a) Fechar o teclado registra a série só quando algo foi digitado nela: abrir e fechar o teclado sem mexer não registra. (b) A linha do superset some quando todas as séries do grupo estão feitas, e no segundo exercício ela continua dizendo "primeiro → segund…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-1020** (2026-12-23): **O protótipo do resumo do treino e o do treino não iniciado seguem o que os apps já fazem, sem exceção de aderência.** (a) `ResumoTreino` em `semRecorde`: a barra de passos mostra os exercícios pendentes, porque nada foi feito. (b) `ResumoTreino` em `semRede`: as séries são texto, sem sublinhado e sem altura de toq…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-2047** (2026-12-26): **O PR 812 entra sem o resultado da suíte `app-ios/e2e` e sem a captura iOS `meta-nutricional-dia-a-dia` no portão.** A correção do achado 1 da revisão muda o `UnbalancedSplit` em `MemberSettingsViews.swift`, e por isso o portão passa a contar RF-ALI-MACRO-009 como tocado e a cobrar a capacidade 02/macros-por-membro…
- **DEC-2049** (2026-12-26): **A exceção da DEC-2040 vale também para o PR 805.** O PR entra com 6 pendências do `RF-SAU-TREINO-001` no iOS: registro a revalidar, casos C01 a C03 sem teste mockado, e a aderência abaixo de 95% em `ios-treinos-plano-plano-semanal-expanded-nativo.png` e `ios-treinos-plano-plano-semanal-large-nativo.png`. As três c…
- **DEC-2240** (2026-12-26): **O PR do iPhone que junta e substitui os PRs 805 e 806 pode entrar sem os casos C05 a C08 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Dona: a thread do login por senha nos apps, que os entrega no terceiro PR do iPhone, logo d…
- **DEC-2433** (2026-12-28): **O PR 916 pode entrar sem os casos C05 a C07 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Motivo: o PR entrega o C08 (Google recusado ou de outra conta), e o login por senha ainda não existe no iPhone. Dona: a thread "Levar o…
- **DEC-2601** (2026-12-31): **O PR 1101 pode entrar com 17 itens do portão em aberto no iPhone:** (1) 8 itens dos cenários novos da rodada r37: `RF-ALI-RESTRICAO-004` C05 e C06 (restrições de alguém que não foram lidas, na página da refeição e ao trocar a receita) e `RF-ALI-DIARIO-006` C08 (prato que saiu do catálogo). Dona: a thread "Levar os…
- **DEC-2765** (2027-01-01): **Rodada r46 da Saúde, nas duas opções recomendadas.** `SAU-P-59`: durante o treino, a busca de "Trocar" e de "Adicionar exercício depois deste" que não acha nada mostra só "Nenhum exercício com esse nome", abaixo do campo, sem botão de criar (`DIV-2762`). `SAU-P-60`: a nota geral do treino aparece, só para leitura,…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-018` | **Resumo de um treino já salvo:** quem conclui pelo assistente abre o resumo depois de salvar (`RF-IA-TREINO-007`). Ele mostra os mesmos números, mapa e exercícios do resumo, só para leitura: não salva, não descarta e não corrige séries. Se o treino tem nota geral, ela aparece depois dos exercícios; sem nota, nada aparece no lugar (decidido em 2027-01-01, SAU-P-60). As opções da `RN-SAU-EXECUCAO-006` aparecem desmarcadas, com as mesmas linhas do que muda (decidido em 2026-12-31, SAU-P-44), num cartão "Levar para o treino", com o botão "Atualizar treino" ("Salvar treino novo" no treino livre), ligado só com uma opção marcada. Elas só aparecem quando há o que levar **e** o treino não mudou depois que a sessão começou: atualizar não pode desfazer uma edição mais nova, nem a feita durante o treino (SAU-P-39). Depois de atualizar, somem. A sessão salva não muda. Sem conexão, as opções esperam o envio da sessão. O único caminho para este resumo é "Abrir resumo"; "voltar" continua sem reabrir um treino salvo (`RF-SAU-EXECUCAO-008` C06). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0038](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0038-armazenamento-local-nos-apps.md) (aprovado), [ADR-0065](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Abrir o resumo do treino salvo | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017Tests.swift` |
| C02 Levar as mudanças para o treino | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017Tests.swift` |
| C03 Usar as cargas de hoje | cobre | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017Tests.swift` |
| C04 Nenhuma opção marcada | provável N/A | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017Tests.swift` |
| C05 Nada a levar | cobre | Mockado | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017Tests.swift` |
| C06 O treino mudou depois | cobre | Mockado | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017Tests.swift` |
| C07 Treino livre | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017Tests.swift` |
| C08 Resumo de um dependente | cobre | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017Tests.swift` |
| C09 Linhas do que muda no treino salvo | cobre | Mockado | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao017Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-017] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-017 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-017.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-017.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-017 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-017` | `f11bbb988b44ba98` |
| Cenário | `Abrir o resumo do treino salvo` | `fefb007e89e7ccf6` |
| Cenário | `Levar as mudanças para o treino` | `9ad528f3b7644db3` |
| Cenário | `Linhas do que muda no treino salvo` | `a45f8b400bac59f9` |
| Cenário | `Nada a levar` | `4aafb0bddb2ec49c` |
| Cenário | `Nenhuma opção marcada` | `3efb002a1fc53dfe` |
| Cenário | `O treino mudou depois` | `d875730c2fb52ecd` |
| Cenário | `Resumo de um dependente` | `3de4b68fff92e3fb` |
| Cenário | `Treino livre` | `3facaa3715135349` |
| Cenário | `Usar as cargas de hoje` | `d4669b856235f2c7` |
| RN | `RN-SAU-EXECUCAO-018` | `cf581a2366c10f1c` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json` | `6ffaf81b0c8cbc9e` |
| Contrato | `codigo/contratos/health/events/WorkoutCreated.v1.json` | `0bbd9f08658010e3` |
| Contrato | `codigo/contratos/health/events/WorkoutUpdated.v1.json` | `9b541b3c6ea7d0a9` |
| Contrato | `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` | `6bd0b1161e66d3b7` |
| Tela | `saude-e-exercicios/ResumoTreino` | `b17ec92d828d3fb7` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `MuscleMap` | `e811b723aa42df93` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `StatGroup` | `cc5cce7564c42049` |
| Componente | `StepProgress` | `31f512198ce7e7a4` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Tela `saude-e-exercicios/ResumoTreino` (17ff394d→3cdc9d50) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (14b4cd5d→4bb5e470) |
| 2026-12-31 | base alterada; status em implementação → a atualizar | Cenário `O treino mudou depois` (d270f426→d875730c); Contrato `codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json` (ff07e123→6ffaf81b); Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (4bb5e470→6bd0b116); RN `RN-SAU-EXECUCAO-018` (c8e2ee06→58e46de0) |
| 2026-12-31 | status a atualizar → implementada |  |
| 2026-12-31 | status implementada → em implementação |  |
| 2027-01-01 | base alterada; status em implementação → a atualizar | Cenário `Abrir o resumo do treino salvo` (9b1787e0→fefb007e); Cenário `Linhas do que muda no treino salvo` (novo); RN `RN-SAU-EXECUCAO-018` (58e46de0→cf581a23); Tela `saude-e-exercicios/ResumoTreino` (3cdc9d50→b17ec92d) |
