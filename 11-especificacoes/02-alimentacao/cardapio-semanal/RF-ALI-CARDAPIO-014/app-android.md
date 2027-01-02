---
id: ESP-RF-ALI-CARDAPIO-014-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Levar os RFs novos da alimentação ao Android
rf: RF-ALI-CARDAPIO-014
componente: app-android
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-android]
base: f5894683478cd563
atualizado: 2027-01-02
---

# RF-ALI-CARDAPIO-014 · app-android — Ajustar os ingredientes flexíveis à meta de cada membro

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-014](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-014--ajustar-os-ingredientes-flexíveis-à-meta-de-cada-membro) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro adulto, quero que o cardápio aumente ou diminua os ingredientes flexíveis de cada pessoa, para a mesma refeição atender a família inteira sem sobrecarregar uma refeição só.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r34 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Cardapio |
| Componentes do design system em `3-aprovado` | ✅ | 26 componentes |
| Fluxos em `3-aprovado` | ✅ | 02-planejar-a-semana |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-38, ALI-P-39, ALI-P-40, ALI-P-41, ALI-P-59 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:menu` em `codigo/apps/app-android/feature/menu/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/menu/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-GenerateWeeklyMenu` | envia (`POST`, com `Idempotency-Key` por tentativa) | [GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-UpdateMenuMeal` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetWeeklyMenu` | consulta (`GET`); respeita a consistência eventual | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-LogPlannedMeal` | envia (`POST`, com `Idempotency-Key` por tentativa) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md) | `semana`, `semanaAtendida`, `semanaFlexivel`, `guia`, `vazio`, `montarContinuar`, `montarInicio`, `montarDia`, `montarTodas`, `montarDiaPronto`, `montarCopiar`, `montarCopiarPrimeiro`, `montarCopiado`, `montarRepetir`, `montarCompletando`, `montarResumo`, `montarSubstituir`, `gerar`, `gerando`, `gerandoDemorado`, `gerandoMovimentoReduzido`, `rascunho`, `avisos`, `doisAvisos`, `aprovar`, `aprovado`, `refeicao`, `refeicaoFlexivel`, `refeicaoFlexivelAjustada`, `refeicaoFlexivelMarina`, `refeicaoFlexivelLia`, `trocarReceita`, `duplicarRefeicao`, `duplicarSemana`, `maisAcoes`, `limparDia`, `diaLimpo`, `descartar`, `descartado`, `semanaPassada`, `hoje`, `hojeFlexivel` | compact, medium, expanded, large | [Cardapio.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/Cardapio.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Cardapio | compact | TabBar (inferior) (6 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| Cardapio | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Cardapio | expanded | NavigationRail (9 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Cardapio | large | rail expandido (gaveta) (9 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |

- Cardapio: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| BannerStack | [BannerStack/app-android.md](../../../00-design-system/BannerStack/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/app-android.md](../../../00-design-system/EnergySummaryCompact/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| MealCard | [MealCard/app-android.md](../../../00-design-system/MealCard/app-android.md) | 3-aprovado |
| ModuleScene | [ModuleScene/app-android.md](../../../00-design-system/ModuleScene/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| SetupGuide | [SetupGuide/app-android.md](../../../00-design-system/SetupGuide/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Slider | [Slider/app-android.md](../../../00-design-system/Slider/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| StepProgress | [StepProgress/app-android.md](../../../00-design-system/StepProgress/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Cardapio | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Cardapio | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-4` | `MfpAvatar` | ✓ |
| Cardapio | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| Cardapio | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Cardapio | `mfp-banner-stack` | `collapsed`, `expanded` | `MfpBannerStack` | ✓ |
| Cardapio | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Cardapio | `mfp-card` | — | `MfpCard` | ✓ |
| Cardapio | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Cardapio | `mfp-chip` | — | `MfpChip` | ✓ |
| Cardapio | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Cardapio | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Cardapio | `mfp-energy-summary-compact` | `over` | `MfpEnergySummaryCompact` | ✓ |
| Cardapio | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| Cardapio | `mfp-field` | — | `MfpField` | ✓ |
| Cardapio | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Cardapio | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Cardapio | `mfp-macro-bar` | — | `MfpMacroBar` | ✓ |
| Cardapio | `mfp-meal-card` | — | `MfpMealCard` | ✓ |
| Cardapio | `mfp-module-scene` | `still` | `MfpModuleScene` | falta |
| Cardapio | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Cardapio | `mfp-progress` | — | `MfpProgressBar` | ✓ |
| Cardapio | `mfp-progress-label` | — | `MfpProgressLabel` | falta |
| Cardapio | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Cardapio | `mfp-setup-guide` | — | `MfpSetupGuide` | ✓ |
| Cardapio | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Cardapio | `mfp-slider` | — | `MfpSlider` | ✓ |
| Cardapio | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Cardapio | `mfp-step-progress` | — | `MfpStepProgress` | ✓ |
| Cardapio | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Cardapio | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Cardapio: `.sx-members`: gap 8px · padding 2px 0 4px
- Cardapio: `.sx-section`: width 100%
- Cardapio: `.sx-stack`: gap 12px · min-width 0
- Cardapio: `.sx-split`: gap 16px
- Cardapio: `.sx-grid`: gap 12px
- Cardapio: `.sx-day`: gap 8px
- Cardapio: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- Cardapio: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- Cardapio: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Cardapio: `.sx-dock`: gap 10px · width 100%
- Cardapio: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Cardapio: `.sx-fields`: gap 16px
- Cardapio: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Cardapio: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- Cardapio: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- Cardapio: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Cardapio: `.sx-big small`: font 500 14px/1 "DM Sans"
- Cardapio: `.sx-chips`: gap 8px
- Cardapio: `.sx-photo`: border-radius 16px
- Cardapio: `.sx-photo svg`: width 40px · height 40px
- Cardapio: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- Cardapio: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- Cardapio: `.sx-qty`: gap 12px
- Cardapio: `.sx-row`: gap 12px
- Cardapio: `.sx-seal`: gap 4px 8px · margin-bottom 4px
- Cardapio: `.sx-met svg`: width 14px · height 14px
- Cardapio: `.sx-flex`: gap 12px
- Cardapio: `.sx-own`: margin-top 8px
- Cardapio: `.sx-flex .mfp-field__input`: width 100%
- Cardapio: `.sx-fab-space`: height 72px
- Cardapio: `.gen`: gap 16px · padding 4px 0 8px
- Cardapio: `.gen__art`: width 100% · max-width 480px · height 280px · padding 24px · border-radius 28px
- Cardapio: `.gen__text`: min-height 62px · max-width 360px
- Cardapio: `.gen__phrase`: margin 0 · font 600 24px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- Cardapio: `.gen__bar`: width 100% · max-width 320px
- Cardapio: `.gen__foot`: min-height 48px
- Cardapio: `.gen__sr`: width 1px · height 1px · margin -1px
- Cardapio: `.wz-copy svg`: width 18px · height 18px
- Cardapio: `.sx-dish`: margin 0 · font 600 20px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- Cardapio: `.sx-impact`: gap 8px · padding 12px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Cardapio: `.sx-impact h3`: margin 0 · font 700 14px/1.3 "DM Sans"
- Cardapio: `.sx-impact .mfp-energy-summary-compact`: padding 0 · border 0 · min-height 0
- Cardapio: `.sx-impact__foot`: gap 2px
- Cardapio: `.sx-impact .mfp-badge`: padding-block 1px
- Cardapio: `.sx-bars`: gap 16px
- Cardapio: `.wz-cov .mfp-progress`: height 6px
- Cardapio: `.wz-cov .sx-row > span:first-child`: font 600 14px/1.3 "DM Sans"
- Cardapio: `.wz-cov .sx-seal`: margin-bottom 2px
- Cardapio: `.wz-row`: width 100% · font inherit
- Cardapio: `.wz-best`: width fit-content · margin-bottom 4px
- Cardapio: `.wz-add svg`: width 22px · height 22px
- Cardapio: `.wz-done`: gap 8px · padding 14px 16px 6px
- Cardapio: `.wz-check`: width 28px · height 28px · border-radius 50%
- Cardapio: `.wz-check svg`: width 16px · height 16px
- Cardapio: `.wz-people`: gap 6px 14px · margin 0 · padding 0 · font 500 13px/1.3 "DM Sans"
- Cardapio: `.wz-people li, .wz-day__p`: gap 6px
- Cardapio: `.wz-people .mfp-avatar, .wz-day__p .mfp-avatar`: width 22px · height 22px · font-size 11px
- Cardapio: `.wz-acts`: gap 4px
- Cardapio: `.wz-warn`: gap 6px · margin-top 4px · font 500 13px/1.35 "DM Sans"
- Cardapio: `.wz-warn svg`: width 16px · height 16px
- Cardapio: `.wz-day`: gap 2px · padding 12px 16px · font inherit
- Cardapio: `.wz-day__t`: font 700 15px/1.3 "DM Sans"
- Cardapio: `.wz-day__m`: font 400 13px/1.4 "DM Sans"
- Cardapio: `.wz-day__c`: gap 16px · margin-top 6px · font 500 13px/1.3 "DM Sans"

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `cardapio-semana-flexivel` | Cardapio `semanaFlexivel` | compact | — |
| `cardapio-refeicao-flexivel` | Cardapio `refeicaoFlexivel` | compact | — |
| `cardapio-hoje-flexivel` | Cardapio `hojeFlexivel` | compact | — |

**Fluxos:** [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-061** (2026-12-13): Com o responsável ausente, a thread segue a decisão que parecer correta e só documenta; ele pode desfazer depois. Aplicado no módulo 02: os ajustes de frase da r07 contam como aprovados; a tela Cardapio ganha a cobertura por macro que o RF pede (DIV-082); MetaNutricional e Diario ganham "Ajustar" e "Planejado"; o PR…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1953** (2026-12-25): **Rodada r27 do 02 aprovada, com as sugestões das duas perguntas.** Onde o cenário era mais antigo que a tela aprovada, vale a tela: porção do item base, cadastro numa página, alérgenos depois de salvar, explicação sem meta, gramas e % por macro, sem "Restaurar" nas calorias, ingrediente sem fibras, "Criar receita"…
- **DEC-1954** (2026-12-25): **Quando o cardápio diz "Meta atendida" (rodada r28 do 02).** Cada macro entre 90% e 110% da meta ganha ✓; o selo "Meta atendida" só aparece quando as calorias e todos os macros da meta da pessoa estão nessa faixa. Alternativa recusada: o selo olhar só as calorias, porque diria "atendida" com gordura em 127%
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-1975** (2026-12-28): **Exceção ao portão só para o PR do Ajustar refeição pela barra no Android.** Ele entra com dois itens em aberto: (1) o registro do `RF-ALI-CARDAPIO-014` a revalidar no web e no iPhone, com as threads de cada plataforma como donas; no Android a revalidação está feita. (2) A captura `cardapio-gerar` do Android abaixo…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2042** (2026-12-26): **As jornadas E2E do RF-SAU-EXECUCAO-017 no Android ficam adiadas até a conversa do assistente chegar ao Android.** Valem para C01, C02, C03 e C08. A única entrada da tela é "Abrir resumo", do assistente, e o app Android ainda não tem a conversa do módulo 04. A tela e os testes de tela saem no fechamento da Saúde
- **DEC-2230** (2026-12-26): **O ícone da lista de compras fica nas quatro seções da Alimentação (rodada r32 do 02).** Diário, Cardápio, Receitas e Alimentos mostram o ícone no topo, antes de "Mais ações", em todos os estados e tamanhos de tela. As telas internas não o mostram. "Voltar" na lista leva à seção de origem; por link direto, ao Cardá…
- **DEC-2252** (2026-12-26): **A evidência de jornada em aparelho continua valendo para um PR quando o código do app é igual ao do SHA em que a jornada rodou, mesmo que a `main` tenha mudado.** Substitui e generaliza a `DEC-2046`. (1) Código do app é o `src/main` do app e `codigo/e2e-mobile`; o resto do repositório pode ter mudado. (2) Vale par… _(vigente; o item 1 e a conferência manual do item 4 foram trocados pela `DEC-2380`)_
- **DEC-2253** (2026-12-26): **Os 12 PRs da rodada única da Saúde no Android entram na `main` como um PR só**, de `claude/rodada-saude-android`, com merge commit: 809, 810, 811, 680, 816, 817, 819, 540, 829, 836, 848 e 852. É uma exceção à `DEC-732`: são cerca de 4.250 linhas de `src/main`, contra as 1.500 dela. (1) O código de cada um já foi a…
- **DEC-2291** (2026-12-27): **O PR 886 entra com as suítes de aparelho do Android que o portão marca como "resultado velho" só porque os roteiros das jornadas 03/33 e 03/43 mudaram.** As duas falharam por causa do roteiro. Na 33, fechar o teclado com ele ainda subindo virava "voltar" e saía da folha. Na 43, uma checagem gastava os 5 s da prepa…
- **DEC-2309** (2026-12-27): **O PR 908 entra sem repetir 7 jornadas do Android no app que o PR 886 trouxe à `main` (exceção à `DEC-2252`).** São a 02-biblioteca, a 02-objetivos, a 03-objetivos, a 06, a 08, a 09 e a 13 do módulo 03: passaram com os roteiros do PR 908, mas no app Android de antes do PR 886. O PR 908 não muda o app Android. O PR…
- **DEC-2330** (2026-12-27): **A revisar pelo Guilherme: criado um exercício da família a partir da busca, a biblioteca volta com a busca vazia e o exercício marcado.** O Android já faz assim, e o iPhone passa a fazer igual (`DIV-2330`). O texto do requisito não muda _(vigente, a revisar)_
- **DEC-2343** (2026-12-28): **Os três textos novos da r41 do módulo 03 em inglês.** `summary.workoutEdited`: "The workout changed after this session started. Nothing was updated."; `goals.updated`: "Goal updated."; `progress.entryDeleted`: "Entry deleted.". Em português, valem os textos da `DEC-2293` e da `DEC-2296`, sem mudança. A rodada r41…
- **DEC-2350** (2026-12-27): **As jornadas E2E do Android para a nota geral salva (RF-SAU-EXECUCAO-006 C02) e para o nome antigo do exercício na sessão salva (RF-SAU-EXERCICIO-004 C01) esperam a conversa do assistente chegar ao Android.** Os dois só aparecem no resumo do treino já salvo, que no Android só abre por "Abrir resumo", do assistente.…
- **DEC-2351** (2026-12-27): **"Sem grupo muscular não aparece no mapa" (RF-SAU-EXERCICIO-003 C03) se prova por teste de tela e captura no Android e no iPhone, sem jornada E2E nos dois apps.** O mapa é um desenho sem texto, e a jornada no aparelho não lê o que está pintado. A jornada 68 segue conferindo que o exercício é salvo sem grupo, e o we…
- **DEC-2353** (2026-12-27): **O PR 873 leva a rodada completa das 43 jornadas Android do módulo 03, no commit dele, em vez de só o que o portão cobra.** Uma rodada feita antes venceria quando ele entrasse. Depois dela, um PR só de documentos marca as specs provadas. Na mesma decisão, a ordem dos PRs de aparelho: no Android, o 897 antes do 914;…
- **DEC-2360** (2026-12-27): **O cardápio se monta passo a passo, e o diário mostra os ingredientes (rodadas r33 e r34 do 02).** A pessoa monta o cardápio dia a dia, com sugestões do app, a cobertura do dia à vista e "Copiar do dia anterior"; "Gerar cardápio" vira o atalho. O ingrediente flexível muda no lugar da porção, de metade ao triplo da…
- **DEC-2364** (2026-12-27): **O Cardápio ganha "Limpar o dia" e "Descartar o cardápio" (rodada r35 do 02).** As duas ficam em "Mais ações", só para membro adulto, na semana atual e nas futuras, com confirmação. Limpar tira as refeições do dia aberto e deixa "Escolher" em cada uma; o aprovado continua aprovado. Descartar apaga o cardápio da sem…
- **DEC-2411** (2026-12-28): **Cada PR de código da rodada r41 do módulo 03 entra só com a própria plataforma completa.** Vale para três PRs: o do iPhone (955), o do serviço e web (957) e o do Android. O portão de código cobra de cada um a validação, os testes e as capturas dos RFs da r41 em todas as plataformas, e nenhum entraria primeiro. Cad…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-017` | **Ingredientes flexíveis no cardápio:** ao gerar, ajustar ou replicar, depois de calcular as porções das refeições sem ingrediente flexível (`RN-ALI-CARDAPIO-004`, `-019`), o app ajusta a quantidade dos ingredientes flexíveis (`RN-ALI-RECEITA-014`) de cada membro **com meta**, um dia de cada vez. (1) **Só quando precisa:** com as calorias e os macros do dia já na faixa atendida (`RN-ALI-CARDAPIO-005`), nada muda. (2) **O mínimo:** muda só os ingredientes que aproximam o que está fora da faixa, para mais ou para menos, e para assim que o dia entra na faixa; não tira da faixa um macro, nem as calorias, que já estavam nela. (3) **Distribuído no dia:** a mudança é repartida na mesma proporção entre os ingredientes flexíveis que servem, em todas as refeições do dia (o pão do café, o arroz do almoço, o macarrão do jantar); uma refeição só recebe mais que as outras quando as outras chegaram ao limite. (4) **Limites:** entre metade e o **triplo** da quantidade da receita para a porção do membro; antes era o dobro (`ALI-P-38`), e o triplo acompanha a porção, que também ia até 3. (5) **Passo:** 5 g ou 5 mL, ou 0,25 unidade, como em `RN-ALI-DIARIO-020`. Os ingredientes não flexíveis ficam na proporção da receita. Se no limite a meta ainda não é atendida, vale o melhor esforço, com o aviso (`RN-ALI-CARDAPIO-007`). Membro sem meta come a quantidade da receita. A cobertura, o instantâneo do aprovado (`RN-ALI-CARDAPIO-010`) e o registro "Comi o planejado" (`RN-ALI-DIARIO-007`) usam as quantidades ajustadas do membro. |
| `RN-ALI-CARDAPIO-018` | **Ver e mudar as quantidades ajustadas:** o cartão da refeição mostra a quem está vendo as quantidades **dele** que ficaram diferentes da receita; sem ajuste, o cartão não muda. Ajustar refeição mostra, para cada ingrediente flexível, a quantidade da receita por porção, a de cada membro e o **total a preparar**, a soma de todos [sugestão ALI-P-40]. O membro adulto pode mudar a quantidade de qualquer membro, sem o limite do ajuste automático; a quantidade mudada à mão fica marcada como manual, não é recalculada ao ajustar a refeição e é descartada ao gerar de novo ou trocar a receita, como a porção manual (`RN-ALI-CARDAPIO-004`) [sugestão ALI-P-39]. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DESEMP-008](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ajuste distribuído no dia | provável N/A | Screenshot, E2E | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |
| C02 Dia que já atende a meta | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |
| C03 Só o que precisa muda | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |
| C04 Diminuir quando passa da meta | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |
| C05 Limite do ajuste | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |
| C06 Membro sem meta | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |
| C07 Ver as próprias quantidades | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |
| C08 Ver as quantidades de todos e o total a preparar | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |
| C09 Mudar uma quantidade à mão | provável N/A | E2E | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |
| C10 Registrar o que estava no cardápio | provável N/A | E2E | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |
| C11 Receita sem ingrediente flexível | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio014Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-014] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-014 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-014.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-014.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-014 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-014` | `7d31615169a6e1f7` |
| Cenário | `Ajuste distribuído no dia` | `2e5079303dabbcf8` |
| Cenário | `Dia que já atende a meta` | `3c389724fb74a8f8` |
| Cenário | `Diminuir quando passa da meta` | `cb29c016e6613709` |
| Cenário | `Limite do ajuste` | `69f6e193c4f801d1` |
| Cenário | `Membro sem meta` | `b2b7f9573bad480a` |
| Cenário | `Mudar uma quantidade à mão` | `e3dc3635a74d4b67` |
| Cenário | `Receita sem ingrediente flexível` | `d77a63a4052d3528` |
| Cenário | `Registrar o que estava no cardápio` | `63aab19ec7ec7157` |
| Cenário | `Só o que precisa muda` | `91245b77673cc1bb` |
| Cenário | `Ver as próprias quantidades` | `e90ed37e87b858f8` |
| Cenário | `Ver as quantidades de todos e o total a preparar` | `dd6c63ca2495c03d` |
| RN | `RN-ALI-CARDAPIO-017` | `af3c88d65526a713` |
| RN | `RN-ALI-CARDAPIO-018` | `721f23686c2651bc` |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `9fdac01a11e78534` |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `415ce96b3b801c8b` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `3e17a70aa48942f0` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `e57a82df85c85cdf` |
| Tela | `alimentacao/Cardapio` | `ba6f6f1012a76ffd` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `BannerStack` | `9d22d682b2284825` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MealCard` | `9641d3c1801d0c47` |
| Componente | `ModuleScene` | `77aaa83ea60dc251` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Slider` | `6680928fe2752492` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `StepProgress` | `31f512198ce7e7a4` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `alimentacao/02-planejar-a-semana` | `aada71a3dae7c33f` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (f039e7e4→5f0b5fcb) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f); Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (3b1200bd→ef9f23e8); Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (2f932aa7→ea8f8908); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (f039e7e4→8648b815); Tela `alimentacao/Cardapio` (0fe378b8→0b7b890f) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (8648b815→02a8cf1e) |
| 2026-12-24 | base alterada | Tela `alimentacao/Cardapio` (0b7b890f→c3860d37) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (9112ddfd→48ccb430) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (ef9f23e8→3a8813e2) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (ea8f8908→ed6de08a); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (02a8cf1e→cf00d232) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (ed6de08a→1bfd1439) |
| 2026-12-26 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (cf00d232→d973f4ea); Tela `alimentacao/Cardapio` (c3860d37→e7483a7e) |
| 2026-12-27 | base alterada | Cenário `Ajuste distribuído no dia` (54d676b5→2e507930); Cenário `Limite do ajuste` (b4406d2f→69f6e193); Cenário `Mudar uma quantidade à mão` (63e16b61→e3dc3635); Cenário `Registrar o que estava no cardápio` (31f3ff8a→63aab19e); Cenário `Ver as próprias quantidades` (139143ee→e90ed37e); Cenário `Ver as quantidades de todos e o total a preparar` (8d04b016→dd6c63ca); Componente `EnergySummaryCompact` (novo); Componente `ModuleScene` (novo); Componente `Slider` (novo); Componente `StepProgress` (novo); Fluxo `alimentacao/02-planejar-a-semana` (novo); RF `RF-ALI-CARDAPIO-014` (2bbd50fa→7d316151); RN `RN-ALI-CARDAPIO-017` (3ef32615→af3c88d6); Tela `alimentacao/Cardapio` (e7483a7e→083b905a) |
| 2026-12-28 | status a fazer → em implementação | Levar os RFs novos da alimentação ao Android |
| 2026-12-28 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (3a8813e2→9fdac01a); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (48ccb430→415ce96b); Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (1bfd1439→3e17a70a); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (d973f4ea→e57a82df); Fluxo `alimentacao/02-planejar-a-semana` (3555754e→aada71a3); Tela `alimentacao/Cardapio` (083b905a→ba6f6f10) |
| 2027-01-02 | status a atualizar → implementada |  |
