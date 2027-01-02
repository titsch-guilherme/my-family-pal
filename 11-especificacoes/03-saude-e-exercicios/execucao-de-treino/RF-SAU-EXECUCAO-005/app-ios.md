---
id: ESP-RF-SAU-EXECUCAO-005-app-ios
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-005
componente: app-ios
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [app-ios]
base: b1a91232b883a330
atualizado: 2027-01-02
---

# RF-SAU-EXECUCAO-005 · app-ios — Navegar, trocar, adicionar e pular exercícios durante a sessão

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-005](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-005--navegar-trocar-adicionar-e-pular-exercícios-durante-a-sessão) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como membro, quero mudar a ordem, trocar um exercício quando o aparelho está ocupado ou acrescentar um que não estava no plano, para seguir treinando sem perder o registro.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-02-r48 (2027-01-02) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | ExecucaoTreino |
| Componentes do design system em `3-aprovado` | ✅ | 13 componentes |
| Fluxos em `3-aprovado` | ✅ | 02-fazer-treino-guiado |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-37, SAU-P-56, SAU-P-59, SAU-P-61 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureWorkouts` em `codigo/apps/app-ios/Packages/Features/Workouts/` (já existe na fundação).
- **Camadas:** `Sources/MFPFeatureWorkouts/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateWorkoutSessionDraft` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [ExecucaoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md) | `serie`, `permissao`, `descanso`, `primeiraVez`, `descansoFim`, `pesoCorporal`, `superset`, `menu`, `historico`, `dependente`, `retomar`, `segundoPlano`, `livre`, `trocarNaHora`, `adicionarNaHora`, `trocarBusca`, `trocarBuscaVazia`, `trocarBuscaJaNoTreino`, `trocarBuscaDeitada`, `naoIniciado`, `pausado`, `descansoPausado`, `descansoAjustado`, `sugestaoCarga`, `ultimo`, `contagem`, `contagemPreparo`, `contagemCorrendo`, `contagemPausada`, `contagemFim`, `contagemLado`, `cronometro`, `cronometroCorrendo`, `cronometroAlvo`, `tempoSegundoPlano`, `deitado` | compact, medium, expanded, large | [ExecucaoTreino.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/ExecucaoTreino.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| ExecucaoTreino | compact | sem navegação (1 estado(s) diferem) | 1 | 2 colunas | — | o próprio |
| ExecucaoTreino | medium | NavigationRail | 1 | 2 colunas | — | o próprio |
| ExecucaoTreino | expanded | NavigationRail (7 estado(s) diferem) | 2 (lado a lado) | 2 colunas | — | o próprio |
| ExecucaoTreino | large | rail expandido (gaveta) (1 estado(s) diferem) | 1 | 2 colunas | — | o próprio |

- ExecucaoTreino: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Chip | [Chip/app-ios.md](../../../00-design-system/Chip/app-ios.md) | 3-aprovado |
| EmptyState | [EmptyState/app-ios.md](../../../00-design-system/EmptyState/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| ListItem | [ListItem/app-ios.md](../../../00-design-system/ListItem/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| RestTimer | [RestTimer/app-ios.md](../../../00-design-system/RestTimer/app-ios.md) | 3-aprovado |
| SetRow | [SetRow/app-ios.md](../../../00-design-system/SetRow/app-ios.md) | 3-aprovado |
| SetTimer | [SetTimer/app-ios.md](../../../00-design-system/SetTimer/app-ios.md) | 3-aprovado |
| Sheet | [Sheet/app-ios.md](../../../00-design-system/Sheet/app-ios.md) | 3-aprovado |
| StepProgress | [StepProgress/app-ios.md](../../../00-design-system/StepProgress/app-ios.md) | 3-aprovado |
| TopBar | [TopBar/app-ios.md](../../../00-design-system/TopBar/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| ExecucaoTreino | `mfp-badge` | — | `MfpBadge` | ✓ |
| ExecucaoTreino | `mfp-button` | `block`, `lg`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| ExecucaoTreino | `mfp-chip` | — | `MfpChip` | ✓ |
| ExecucaoTreino | `mfp-dialog` | — | `MfpDialog (fullScreenCover transparente, DEC-001)` | ✓ |
| ExecucaoTreino | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| ExecucaoTreino | `mfp-field` | `leading` | `MfpField` | ✓ |
| ExecucaoTreino | `mfp-icon-button` | `lg`, `outline` | `MfpIconButton` | ✓ |
| ExecucaoTreino | `mfp-list-item` | — | `MfpListItem` | ✓ |
| ExecucaoTreino | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| ExecucaoTreino | `mfp-rest-timer` | `done`, `paused` | `MfpRestTimer` | ✓ |
| ExecucaoTreino | `mfp-set-row` | `current`, `done` | `MfpSetRow` | ✓ |
| ExecucaoTreino | `mfp-set-table` | `reps` | `MfpSetTable` | falta |
| ExecucaoTreino | `mfp-set-timer` | `paused`, `prep`, `target` | `MfpSetTimer` | ✓ |
| ExecucaoTreino | `mfp-sheet` | `contained` | `MfpSheet` | falta |
| ExecucaoTreino | `mfp-step-progress` | — | `MfpStepProgress` | ✓ |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- ExecucaoTreino: `.ex-top`: gap 8px · padding 8px 16px 0
- ExecucaoTreino: `.ex-top__title`: min-width 0 · margin 0 · font 600 14px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-top__title strong`: font-size 15px
- ExecucaoTreino: `.ex-clock`: gap 6px · min-height 44px · padding 0 12px · border-radius 999px · font 600 14px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-clock svg`: width 16px · height 16px
- ExecucaoTreino: `.ex-nav`: gap 4px
- ExecucaoTreino: `.ex-nav .mfp-step-progress__label`: margin 0
- ExecucaoTreino: `.ex-tip`: gap 10px · margin 8px 16px · padding 10px 12px · border-radius 12px · font 400 13px/1.4 "DM Sans"
- ExecucaoTreino: `.ex-tip strong`: font-size 14px
- ExecucaoTreino: `.ex-tip svg`: width 20px · height 20px
- ExecucaoTreino: `.ex-tip a`: min-height 44px · padding 0 8px
- ExecucaoTreino: `.ex-progress`: padding 4px 16px 0
- ExecucaoTreino: `.ex-head`: gap 14px · padding 8px 16px 0
- ExecucaoTreino: `.ex-art`: width 72px · height 72px · border-radius 16px
- ExecucaoTreino: `.ex-art svg`: width 40px · height 40px
- ExecucaoTreino: `.ex-name`: margin 0 · font 600 24px/1.15 "Fraunces", Georgia, "Times New Roman", serif
- ExecucaoTreino: `.ex-meta`: margin 4px 0 0 · font 400 13px/1.35 "DM Sans"
- ExecucaoTreino: `.ex-chips`: gap 8px · padding 12px 16px 4px
- ExecucaoTreino: `.ex-note`: margin 4px 16px 8px · padding 10px 12px · border-radius 12px · font 400 13px/1.4 "DM Sans"
- ExecucaoTreino: `.ex-ss`: margin 8px 16px 4px · padding 10px 12px · border-radius 0 12px 12px 0 · font 500 13px/1.4 "DM Sans"
- ExecucaoTreino: `.ex-for`: gap 8px · padding 8px 16px · font 700 13px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-dock`: gap 10px · padding 12px 16px 16px
- ExecucaoTreino: `.ex-chart`: gap 10px · height 120px · padding 8px 0
- ExecucaoTreino: `.ex-chart span`: border-radius 6px 6px 0 0
- ExecucaoTreino: `.ex-chart-x`: gap 10px · font 400 11px/1.2 "DM Sans"
- ExecucaoTreino: `.ex-dock .mfp-button` (min-width: 600px): min-width 280px
- ExecucaoTreino: `.ex-wrap` (min-width: 840px): gap 24px
- ExecucaoTreino: `.ex-side` (min-width: 840px): margin-top 16px
- ExecucaoTreino: `.ex-side`: padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- ExecucaoTreino: `.ex-side ol`: margin 8px 0 0 · padding 0 · gap 2px
- ExecucaoTreino: `.ex-side li`: gap 8px · padding 8px 10px · border-radius 12px · font 500 14px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-os`: gap 14px · padding 48px 16px 24px
- ExecucaoTreino: `.ex-os__clock`: margin 0 0 8px · font 600 56px/1 "DM Sans"
- ExecucaoTreino: `.ex-os__tag`: margin 4px 0 0 · font 700 11px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-os__card`: padding 14px · border-radius 22px
- ExecucaoTreino: `.ex-os__card--android`: border-radius 16px
- ExecucaoTreino: `.ex-os__row`: gap 10px
- ExecucaoTreino: `.ex-os__app`: width 28px · height 28px · border-radius 8px
- ExecucaoTreino: `.ex-os__app svg`: width 16px · height 16px
- ExecucaoTreino: `.ex-os__title`: min-width 0 · margin 0 · font 700 15px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-os__sub`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- ExecucaoTreino: `.ex-os__time`: margin 0 · font 600 30px/1 "DM Sans"
- ExecucaoTreino: `.ex-os__bar`: height 6px · margin 12px 0 · border-radius 99px
- ExecucaoTreino: `.ex-os__bar span`: width 70% · height 100%
- ExecucaoTreino: `.ex-os__actions`: gap 8px
- ExecucaoTreino: `.ex-os__actions a`: padding 9px 10px · border-radius 99px · font 700 14px/1.2 "DM Sans"
- ExecucaoTreino: `.ex-os__card--android .ex-os__actions a`: border-radius 8px · padding-inline 0
- ExecucaoTreino: `.ex-os__note`: margin 4px 0 0 · font 400 13px/1.4 "DM Sans"
- ExecucaoTreino: `[data-tilt="true"] .mfp-nav-rail`: gap 0 · padding-block 0
- ExecucaoTreino: `[data-tilt="true"] .ex-top`: padding-top 2px
- ExecucaoTreino: `[data-tilt="true"] .ex-top__title`: gap 4px
- ExecucaoTreino: `[data-tilt="true"] .ex-progress`: padding-block 0 4px
- ExecucaoTreino: `[data-tilt="true"] .mfp-screen__body`: padding-top 4px
- ExecucaoTreino: `[data-tilt="true"] .ex-nav`: width 250px
- ExecucaoTreino: `[data-tilt="true"] .ex-head`: padding-block 0
- ExecucaoTreino: `[data-tilt="true"] .ex-head > div`: gap 12px
- ExecucaoTreino: `[data-tilt="true"] .ex-name`: font-size 20px
- ExecucaoTreino: `[data-tilt="true"] .ex-meta`: margin 0
- ExecucaoTreino: `[data-tilt="true"] .mfp-set-table__head`: min-height 24px
- ExecucaoTreino: `[data-tilt="true"] .mfp-rest-timer`: gap 10px · padding 6px 16px
- ExecucaoTreino: `[data-tilt="true"] .mfp-rest-timer__center`: gap 12px
- ExecucaoTreino: `[data-tilt="true"] .mfp-rest-timer__actions`: margin 0
- ExecucaoTreino: `[data-tilt="true"] .mfp-rest-timer__time`: font-size 28px · line-height 1 · margin 0
- ExecucaoTreino: `[data-tilt="true"] .mfp-rest-timer__label`: margin 0
- ExecucaoTreino: `[data-tilt="true"] .mfp-rest-timer__adjust`: min-width 64px · width auto · height 44px · padding-inline 12px
- ExecucaoTreino: `[data-tilt="true"] .mfp-set-row--done`: min-height 44px · padding-block 0
- ExecucaoTreino: `[data-tilt="true"] .mfp-set-row--done .mfp-set-row__value`: gap 10px
- ExecucaoTreino: `[data-tilt="true"] .ex-dock`: padding-block 6px
- ExecucaoTreino: `.ex-find`: padding 8px 16px 0
- ExecucaoTreino: `.ex-find__row`: gap 8px
- ExecucaoTreino: `.ex-find__row + *`: margin-top 6px
- ExecucaoTreino: `.ex-kbd`: height 200px · font 500 14px/1 "DM Sans"

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `execucao-treino-serie` | ExecucaoTreino `serie` | compact | — |
| `execucao-treino-superset` | ExecucaoTreino `superset` | compact | — |
| `execucao-treino-menu` | ExecucaoTreino `menu` | compact | — |
| `execucao-treino-trocar-na-hora` | ExecucaoTreino `trocarNaHora` | compact | — |
| `execucao-treino-adicionar-na-hora` | ExecucaoTreino `adicionarNaHora` | compact | — |
| `execucao-treino-trocar-busca` | ExecucaoTreino `trocarBusca` | compact | — |
| `execucao-treino-trocar-busca-vazia` | ExecucaoTreino `trocarBuscaVazia` | compact | — |
| `execucao-treino-trocar-busca-ja-no-treino` | ExecucaoTreino `trocarBuscaJaNoTreino` | compact | — |
| `execucao-treino-trocar-busca-deitada` | ExecucaoTreino `trocarBuscaDeitada` | compact | — |

**Fluxos:** [02-fazer-treino-guiado](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/02-fazer-treino-guiado/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-024** (2026-12-12): Módulo 03, segundo plano: ExecucaoTreino e o fluxo `02-fazer-treino-guiado` ganham o estado `segundoPlano` (Live Activity no iOS, notificação fixa no Android, aviso só com a aba aberta no web), conforme o RF-SAU-EXECUCAO-004 e a ADR-0039. Muda o protótipo, não o RF (DEC-003); reaprovação na mini rodada r07 do módulo…
- **DEC-025** (2026-12-12): Módulo 03, textos e estados: (a) o termo é "exercício da família": RF-SAU-EXERCICIO-001 e -004 trocam "personalizado" e a BibliotecaExercicios ganha "Duplicar como exercício da família" no menu do exercício do catálogo (muda RF, com reaprovação e `validacao.py impacto` se houver registro); (b) TreinosPlano ganha o e…
- **DEC-026** (2026-12-12): Módulo 03, plataformas: as 7 telas valem em Android, iOS e web; o estado `segundoPlano` da ExecucaoTreino só em Android e iOS (ADR-0039). Registrado em `telas_por_plataforma` na configuração da auditoria do 03 (D3)
- **DEC-039** (2026-12-12): O estado `segundoPlano` da ExecucaoTreino (Live Activity no iOS, notificação fixa no Android) é só evidência (`so_evidencia`): prova o fluxo, sem nota de aderência e sem bloquear o gate
- **DEC-044** (2026-12-12): Sugestões de troca seguem a RN-SAU-TREINO-014 literalmente: mais músculos primários em comum, depois mesmo equipamento, depois nome; excluem o próprio exercício e os que já estão no treino
- **DEC-089** (2026-12-13): **Modo treino: o painel é do app, não do modelo** (ADR-0065, proposto). O painel `WorkoutCoach` lê e grava a mesma sessão da tela `ExecucaoTreino`, no aparelho, e funciona sem conexão; tocar em "Registrar série" não chama o modelo nem conta no teto de uso. Só fala e texto passam pelo modelo, que devolve uma ação de…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-560** (2026-12-16): (Faixa DEC-560 a DEC-569 do módulo 03 na primeira rodada de feedbacks.) **O resumo do treino passa a ser a última página da execução**, depois do último exercício, para que salvar não dependa de achar "Concluir treino" e de mais um botão noutra tela. Motivo: o treino que ficou aberto em 2026-12-15 sem nenhum pedido…
- **DEC-565** (2026-12-17): **Escolhas da etapa B no web que o protótipo não mostra.** (a) Fechar o teclado registra a série só quando algo foi digitado nela: abrir e fechar o teclado sem mexer não registra. (b) A linha do superset some quando todas as séries do grupo estão feitas, e no segundo exercício ela continua dizendo "primeiro → segund…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-642** (2026-12-17): **Três desenhos de treino aprovados.** `TreinosPlano` ganha o estado `arrastar`: o exercício solto da lista, com borda verde e sombra, sobre o tracejado do lugar onde vai ficar. `BibliotecaExercicios` ganha `historicoMembro`: o histórico de outro membro, com o nome dele na linha de cima. `ExecucaoTreino` ganha `prim…
- **DEC-1020** (2026-12-23): **O protótipo do resumo do treino e o do treino não iniciado seguem o que os apps já fazem, sem exceção de aderência.** (a) `ResumoTreino` em `semRecorde`: a barra de passos mostra os exercícios pendentes, porque nada foi feito. (b) `ResumoTreino` em `semRede`: as séries são texto, sem sublinhado e sem altura de toq…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-2047** (2026-12-26): **O PR 812 entra sem o resultado da suíte `app-ios/e2e` e sem a captura iOS `meta-nutricional-dia-a-dia` no portão.** A correção do achado 1 da revisão muda o `UnbalancedSplit` em `MemberSettingsViews.swift`, e por isso o portão passa a contar RF-ALI-MACRO-009 como tocado e a cobrar a capacidade 02/macros-por-membro…
- **DEC-2049** (2026-12-26): **A exceção da DEC-2040 vale também para o PR 805.** O PR entra com 6 pendências do `RF-SAU-TREINO-001` no iOS: registro a revalidar, casos C01 a C03 sem teste mockado, e a aderência abaixo de 95% em `ios-treinos-plano-plano-semanal-expanded-nativo.png` e `ios-treinos-plano-plano-semanal-large-nativo.png`. As três c…
- **DEC-2071** (2026-12-26): **O protótipo do exercício por tempo segue os apps (rodada r38 do 03).** O ícone vem do equipamento, e a linha mostra os músculos e o equipamento do catálogo, como nos outros exercícios
- **DEC-2240** (2026-12-26): **O PR do iPhone que junta e substitui os PRs 805 e 806 pode entrar sem os casos C05 a C08 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Dona: a thread do login por senha nos apps, que os entrega no terceiro PR do iPhone, logo d…
- **DEC-2433** (2026-12-28): **O PR 916 pode entrar sem os casos C05 a C07 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Motivo: o PR entrega o C08 (Google recusado ou de outra conta), e o login por senha ainda não existe no iPhone. Dona: a thread "Levar o…
- **DEC-2601** (2026-12-31): **O PR 1101 pode entrar com 17 itens do portão em aberto no iPhone:** (1) 8 itens dos cenários novos da rodada r37: `RF-ALI-RESTRICAO-004` C05 e C06 (restrições de alguém que não foram lidas, na página da refeição e ao trocar a receita) e `RF-ALI-DIARIO-006` C08 (prato que saiu do catálogo). Dona: a thread "Levar os…
- **DEC-2762** (2027-01-01): **Rodada r45 da Saúde, na opção recomendada dos seis pontos que mudam a tela.** `SAU-P-52`: "Cancelar" antes de "Arquivar" e "Excluir" ao excluir um objetivo. `SAU-P-54`: com o cartão "Continuar" na tela, o aviso fica acima dele. `SAU-P-55`: com a letra grande, o cartão cresce e mostra a linha de apoio inteira; quan…
- **DEC-2765** (2027-01-01): **Rodada r46 da Saúde, nas duas opções recomendadas.** `SAU-P-59`: durante o treino, a busca de "Trocar" e de "Adicionar exercício depois deste" que não acha nada mostra só "Nenhum exercício com esse nome", abaixo do campo, sem botão de criar (`DIV-2762`). `SAU-P-60`: a nota geral do treino aparece, só para leitura,…
- **DEC-2767** (2027-01-01): **O exemplo do cenário "Busca sem resultado durante o treino" passa de "supno" para "trampolim" (`DIV-2766`).** A busca de exercícios tolera erro de digitação (`ADR-0076`), então "supno" acha "Supino" e o exemplo aprovado na r46 não mostra o estado que descreve. A regra não muda: sem resultado, só a frase "Nenhum ex…
- **DEC-2940** (2027-01-02): **Rodada r48 da Saúde, nas três opções recomendadas.** `SAU-P-61`: durante o treino, a busca por texto de "Trocar" e de "Adicionar exercício depois deste" mostra o exercício que já está no treino com "Já está no treino", sem ação; responde à `PQ-2766`. `SAU-P-62`: o mesmo em "Trocar exercício", na biblioteca. Sem te…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-006` | **Mudanças na hora** (trocar, adicionar, pular, reordenar exercício; adicionar ou remover série; mudar o descanso; criar ou desfazer superset) valem **na hora e só para a sessão**. Ao salvar, duas opções desmarcadas por padrão: "Atualizar o treino com essas mudanças" e "Usar as cargas de hoje como alvo". As duas só aparecem quando há o que levar **e** ninguém editou o treino depois que a sessão começou, para não desfazer a edição de outra pessoa (SAU-P-39); mudança de superset e de descanso entra na lista do que muda. A lista tem **uma linha para cada mudança**: troca, exercício acrescentado, número de séries, descanso, superset feito ou desfeito e nova ordem, com os textos da tabela de mensagens; exercício pulado não entra, porque continua no treino (decidido em 2026-12-31, SAU-P-43). Em treino livre, a opção é "Salvar como treino novo". **Trocar com séries já feitas** não apaga nem passa séries ao exercício novo, porque o histórico, a carga e os recordes são de cada exercício: o antigo fica na sessão só com as séries feitas, conta como feito, e o novo entra logo depois com as que faltam, com o valor da última sessão ou o padrão (12 repetições ou 60 s). Ao atualizar o treino, o novo toma o lugar do antigo, com o número de séries que o treino tinha. Sem série feita, o novo só toma o lugar do antigo (SAU-P-37). Se todas as séries estavam feitas, o novo entra com 1. Trocar de volta para o antigo, sem série feita no novo, junta os dois de novo. O antigo que ficou não aceita adicionar série, pular nem trocar, e sai do superset: não conta no limite de 4 nem na soma do descanso (`RN-SAU-TREINO-013`). **Pular vale só para o dia:** ao atualizar o treino, o exercício pulado continua nele (DEC-566). Quando a busca de "Trocar" ou de "Adicionar exercício" não acha nada, a folha diz isso logo abaixo do campo, sem opção de criar exercício, que tiraria a pessoa do treino (decidido em 2027-01-01, SAU-P-59). Com texto digitado, o exercício que já está na sessão, inclusive o que está sendo trocado, aparece na ordem da busca com "Já está no treino" no lugar dos músculos e sem ação; para o leitor de tela, ele é lido como desativado. A exceção é o exercício trocado que pode voltar: esse continua podendo ser escolhido (decidido em 2027-01-02, SAU-P-61). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0038](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0038-armazenamento-local-nos-apps.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ir para outro exercício | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C02 Trocar na hora | provável N/A | Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C03 Adicionar exercício na hora | provável N/A | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C04 Pular exercício | cobre | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C05 Deslizar entre exercícios | provável N/A | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C06 Exercício com registro e não concluído | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C07 Mudar o superset na sessão | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C08 Ver o detalhe do exercício | cobre | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C09 Trocar com séries já feitas | provável N/A | Unitário, Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C10 Trocar com todas as séries feitas | provável N/A | Unitário | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C11 Voltar ao exercício trocado | cobre | Unitário, E2E | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C12 Exercício trocado que ficou na sessão | provável N/A | Unitário, Mockado | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C13 Buscar com o celular deitado | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C14 Busca sem resultado durante o treino | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |
| C15 Buscar um exercício que já está no treino | cobre | Mockado, Screenshot | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/RfSauExecucao005Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-005] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-005 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-005.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-005 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-005` | `915f8b12d6c6db8f` |
| Cenário | `Adicionar exercício na hora` | `c453e6a012e31502` |
| Cenário | `Busca sem resultado durante o treino` | `b97477da5b0c276d` |
| Cenário | `Buscar com o celular deitado` | `787bfba699765843` |
| Cenário | `Buscar um exercício que já está no treino` | `9cb6e6a7fecc984a` |
| Cenário | `Deslizar entre exercícios` | `75ae0813fde8a34b` |
| Cenário | `Exercício com registro e não concluído` | `e41b8386af8a975a` |
| Cenário | `Exercício trocado que ficou na sessão` | `5345fe234080fd41` |
| Cenário | `Ir para outro exercício` | `502eb6abeab6167e` |
| Cenário | `Mudar o superset na sessão` | `64668f9a523f4534` |
| Cenário | `Pular exercício` | `a52fe29ab2332601` |
| Cenário | `Trocar com séries já feitas` | `79a8dfec035c39d0` |
| Cenário | `Trocar com todas as séries feitas` | `e445a7a0bcd1b9de` |
| Cenário | `Trocar na hora` | `bf023e9f50a8b423` |
| Cenário | `Ver o detalhe do exercício` | `ebe3a1b57aac84c5` |
| Cenário | `Voltar ao exercício trocado` | `8bd2b1172d123704` |
| RN | `RN-SAU-EXECUCAO-006` | `f1df74b90f324c5a` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `601fba2acc8c3994` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `RestTimer` | `06d85409af4bef0c` |
| Componente | `SetRow` | `7ca14cadeb36cf5c` |
| Componente | `SetTimer` | `d827be00628b4d1f` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `StepProgress` | `31f512198ce7e7a4` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143); Tela `saude-e-exercicios/ExecucaoTreino` (d9a164d5→4af4ba6a) |
| 2026-12-12 | base alterada | Tela `saude-e-exercicios/ExecucaoTreino` (4af4ba6a→d6f14731) |
| 2026-12-13 | status a fazer → implementada |  |
| 2026-12-16 | base alterada; status implementada → a atualizar | Tela `saude-e-exercicios/ExecucaoTreino` (d6f14731→c76bdd42) |
| 2026-12-16 | status a atualizar → implementada |  |
| 2026-12-17 | base alterada; status implementada → a atualizar | Cenário `Deslizar entre exercícios` (novo); Cenário `Exercício com registro e não concluído` (novo); Cenário `Mudar o superset na sessão` (novo); Cenário `Pular exercício` (8e6bf54a→a52fe29a); Cenário `Ver o detalhe do exercício` (novo); Componente `RestTimer` (14d6d037→863e1849); Componente `SetRow` (9b27b89f→7ca14cad); Componente `StepProgress` (84ba4408→31f51219); Fluxo `saude-e-exercicios/02-fazer-treino-guiado` (b75e6d90→7c5fc2e9); RF `RF-SAU-EXECUCAO-005` (bba4fbf0→915f8b12); RN `RN-SAU-EXECUCAO-006` (2e982da6→7d9bb3ea); Tela `saude-e-exercicios/ExecucaoTreino` (c76bdd42→a8eae146) |
| 2026-12-17 | base alterada | Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (9cb2d868→fb45a089) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Tela `saude-e-exercicios/ExecucaoTreino` (a8eae146→312d0c84) |
| 2026-12-19 | base alterada | Tela `saude-e-exercicios/ExecucaoTreino` (312d0c84→a5a528c3) |
| 2026-12-19 | base alterada | Tela `saude-e-exercicios/ExecucaoTreino` (a5a528c3→287139c1) |
| 2026-12-19 | base alterada | Componente `Chip` (e8dd6477→7b4bc821) |
| 2026-12-24 | base alterada | Componente `SetTimer` (novo); Tela `saude-e-exercicios/ExecucaoTreino` (287139c1→ab4aadcd) |
| 2026-12-24 | base alterada | Tela `saude-e-exercicios/ExecucaoTreino` (ab4aadcd→ba7ab227) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (fb45a089→dd2b310f) |
| 2026-12-26 | base alterada | Cenário `Exercício trocado que ficou na sessão` (novo); Cenário `Trocar com séries já feitas` (novo); Cenário `Trocar com todas as séries feitas` (novo); Cenário `Voltar ao exercício trocado` (novo); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (dd2b310f→7c1d7161); RN `RN-SAU-EXECUCAO-006` (7d9bb3ea→39b6ba43); Tela `saude-e-exercicios/ExecucaoTreino` (ba7ab227→bf699a3a) |
| 2026-12-26 | status a atualizar → implementada |  |
| 2026-12-30 | base alterada; status implementada → a atualizar | RN `RN-SAU-EXECUCAO-006` (39b6ba43→7ad01570); Tela `saude-e-exercicios/ExecucaoTreino` (bf699a3a→25a27224) |
| 2026-12-30 | status a atualizar → implementada |  |
| 2027-01-01 | base alterada; status implementada → a atualizar | Cenário `Buscar com o celular deitado` (novo); Componente `RestTimer` (863e1849→06d85409); RN `RN-SAU-EXECUCAO-006` (7ad01570→6c31a831); Tela `saude-e-exercicios/ExecucaoTreino` (25a27224→6c55526e) |
| 2027-01-01 | status a atualizar → implementada |  |
| 2027-01-01 | base alterada; status implementada → a atualizar | Cenário `Busca sem resultado durante o treino` (novo); RN `RN-SAU-EXECUCAO-006` (6c31a831→2b2808d0); Tela `saude-e-exercicios/ExecucaoTreino` (6c55526e→277008fe) |
| 2027-01-01 | base alterada | Cenário `Busca sem resultado durante o treino` (94cbb147→b97477da); Tela `saude-e-exercicios/ExecucaoTreino` (277008fe→78e98b9e) |
| 2027-01-02 | base alterada | Cenário `Buscar um exercício que já está no treino` (novo); RN `RN-SAU-EXECUCAO-006` (2b2808d0→f1df74b9); Tela `saude-e-exercicios/ExecucaoTreino` (78e98b9e→601fba2a) |
| 2027-01-02 | status a atualizar → implementada |  |
