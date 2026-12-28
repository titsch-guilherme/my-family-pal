---
id: DS-COMPONENTES
status: proposto
deriva_de: [05-design/design-system/README, 05-design/_arquivo/backup-claude-artifacts/design-system/components, 05-design/_arquivo/0-prototipo-inicial, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, 05-design/telas]
atualizado: 2026-12-13
---

# componentes

Catálogo de componentes do design system. Cada componente é uma pasta dentro da etapa em que está: `1-rascunho/`, `2-em-revisao/` ou `3-aprovado/`. **Só os de `3-aprovado/` podem ser implementados.** O ciclo está em [`../../README.md`](../../README.md#ciclo-de-aprovação). Cada pasta de componente tem um `README.md` (propósito, anatomia, variantes, estados, tokens, acessibilidade, tema escuro e telas grandes, mapeamento para Compose/SwiftUI/React) e um `preview.html` autocontido que mostra as variantes **nos temas claro e escuro lado a lado**.

- **CSS de referência:** [`mfp-components.css`](mfp-components.css) — todas as classes `mfp-*` em um arquivo. Depende de [`../tokens/tokens.css`](../tokens/tokens.css). É a base para os protótipos HTML e para a biblioteca web `@mfp/ui` ([ADR-0026](../../../03-arquitetura/01-sistema/02-decisoes-adr/0026-componentes-nativos-tematizados-por-plataforma.md)).
- **Como abrir as prévias:** abra o `preview.html` direto no navegador (não precisa de servidor). As fontes vêm do Google Fonts só por conveniência.
- **Estratégia por plataforma:** componentes nativos (Material 3 / SwiftUI) tematizados pelos tokens; ver [`../plataformas.md`](../plataformas.md).

## Convenções de CSS

| Convenção | Exemplo |
|---|---|
| Bloco com prefixo `mfp-` | `.mfp-button` |
| Elemento com `__` | `.mfp-button__icon` |
| Variante com `--` | `.mfp-button--primary`, `.mfp-button--lg` |
| Estado por atributo ARIA ou nativo | `aria-pressed`, `aria-selected`, `aria-current="page"`, `aria-invalid`, `aria-busy`, `aria-disabled`, `:disabled`, `:checked` |
| Variáveis internas | `--_bg`, `--_fg` (não use fora do componente) |
| Estados forçados (só documentação/protótipo) | `.is-hover`, `.is-pressed`, `.is-focus` |
| Módulo ativo em navegação | `data-module="alimentacao|saude|assistente"` |
| Tema num trecho da página | `data-theme="light|dark"` em qualquer elemento (repor `background`/`color` nele, ex. com `.mfp-app`) |

## Índice

A etapa de cada componente é a pasta do link (`2-em-revisao/…`, `3-aprovado/…`). **Planejado** = identificado nas telas ou nos requisitos, ainda sem pasta. Lista sempre atual: `python3 -I 05-design/_ferramentas/design_status.py listar`.

### Ações

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [Button](3-aprovado/Button/README.md) | `mfp-button` + `--primary`, `--secondary`, `--outline`, `--text`, `--danger`, `--google`, `--sm`, `--lg`, `--block`; `__icon`, `__google-logo` | backup | — |
| [IconButton](3-aprovado/IconButton/README.md) | `mfp-icon-button` + `--outline`, `--tonal`, `--filled`, `--lg` | protótipos (voltar, trocar receita, enviar) | — |
| [Fab](3-aprovado/Fab/README.md) | `mfp-fab` + `--icon`, `--floating` | protótipo (Nova receita, Novo treino) | — |
| [ActionDock](3-aprovado/ActionDock/README.md) | `mfp-action-dock` + `--with-tabbar`, `--overlay` | revisão r01 (tela Família: ação primária no rodapé) | — |
| [Chip](3-aprovado/Chip/README.md) | `mfp-chip` + `--suggestion`; `__icon`, `__check`; selecionado por `aria-pressed`/`aria-checked` | protótipo (filtros, sugestões do assistente) | — |

### Formulários

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [Field](3-aprovado/Field/README.md) | `mfp-field` + `--error`, `--leading`, `--unit`; `__unit`, `__pair`; `__label`, `__optional`, `__control`, `__input`, `__leading`, `__trailing`, `__help`, `__error`; `mfp-field-row` | backup | — |
| [Checkbox](3-aprovado/Checkbox/README.md) | `mfp-checkbox` + `--card`, `--error`; `__input`, `__box`, `__text`, `__label`, `__description`, `__error` | protótipo 1 ("É dependente") | — |
| SegmentedControl (ver Navegação) | | | |
| Switch | — | Checkbox (alternância imediata) | planejado |
| Select / Menu | (Field com `select`; menu de opções a definir) | protótipo inicial (Permissão) | planejado |
| [DatePicker](3-aprovado/DatePicker/README.md) | `mfp-date-field`, `mfp-date-popover`, `mfp-calendar` | Objetivo (data do registro) | — |

### Conteúdo e dados

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [Badge](3-aprovado/Badge/README.md) | `mfp-badge` + `--success`, `--warning`, `--danger`, `--info`, `--module-alimentacao|saude|assistente`, `--lg`; `__icon` | backup | — |
| [Avatar](3-aprovado/Avatar/README.md) | `mfp-avatar` + `--sm`, `--lg`, `--xl`, `--tone-1..4`, `--placeholder`, `--ring`; `mfp-avatar-stack` | protótipos (membros) | — |
| [ListItem](3-aprovado/ListItem/README.md) (inclui MemberRow) | `mfp-list` + `--divided`; `mfp-list-item` + `--selected`, `--compact`, `--interactive`; `__leading`, `__content`, `__overline`, `__title`, `__meta`, `__trailing`, `__chevron`, `__icon` (`--alimentacao|saude|assistente`) | protótipos (Família, Início, Saúde) | — |
| [Card](3-aprovado/Card/README.md) | `mfp-card` + `--filled`, `--elevated`, `--brand`, `--interactive`; `__header`, `__overline`, `__title` (`--display`), `__body`, `__actions` | protótipos | — |
| [MealCard](3-aprovado/MealCard/README.md) | `mfp-meal-card` (com `mfp-card`); `__time`, `__name`, `__kcal`, `__action`, `__servings`, `__serving` | backup | — |
| [ProgressBar](3-aprovado/ProgressBar/README.md) (inclui MacroBar e Spinner) | `mfp-progress` + `--lg`, `--saude`, `--assistente`, `--indeterminate`; `__fill`; `mfp-progress-label`; `mfp-macro-bar` + `__seg--proteina|carboidrato|gordura`; `mfp-macro-legend` + `__item--*`; `mfp-spinner` | backup (barra de nutrientes), protótipo (objetivo) | — |
| [Skeleton](3-aprovado/Skeleton/README.md) | `mfp-skeleton` + `__row`, `__lines`, `__shape--text`, `--text-sm`, `--title`, `--circle`, `--block`, `--chip` | `BL-APP-DADOS-01` (primeiro carregamento, `RN-APP-DADOS-007`) | — |
| [EmptyState](3-aprovado/EmptyState/README.md) | `mfp-empty-state`; `__illustration` (`--alimentacao|saude|assistente|success|danger`), `__title`, `__body`, `__actions` | protótipo 1 (convite indisponível) | — |
| [ProgressChart](3-aprovado/ProgressChart/README.md) | `mfp-progress-chart` | Objetivos e medidas | — |
| Chart (barras de progresso semanal) | — | protótipo inicial (Objetivo) | planejado |
| DayStrip (seletor de dia da semana) | — | protótipo inicial (Cardápio) | planejado |
| Skeleton | — | carregamento de listas | planejado |

### Treinos

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [StepProgress](3-aprovado/StepProgress/README.md) | `mfp-step-progress` | execução guiada | — |
| [SetRow](3-aprovado/SetRow/README.md) | `mfp-set-table`, `mfp-set-row` | alvo e registro de séries | — |
| [RestTimer](3-aprovado/RestTimer/README.md) | `mfp-rest-timer` | descanso entre séries | — |
| [SetTimer](3-aprovado/SetTimer/README.md) | `mfp-set-timer` + `--prep`, `--paused`, `--target` | série por tempo: contagem regressiva ou cronômetro (`RF-SAU-EXECUCAO-016`) | — |
| [MuscleMap](3-aprovado/MuscleMap/README.md) | `mfp-muscle-map`, `mfp-muscle-legend` | resumo do treino | — |
| [StatGroup](3-aprovado/StatGroup/README.md) | `mfp-stat-group`, `mfp-stat` | resumo do treino | — |
| [SessionBar](3-aprovado/SessionBar/README.md) | `mfp-session-bar` + `--rest`, `--paused`; `__icon`, `__text`, `__title`, `__meta`, `__time`, `__action` | `RF-SAU-EXECUCAO-015` (TRE-04) | — |

### Alimentação

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [EnergySummary](3-aprovado/EnergySummary/README.md) | seção "Alimentação" do CSS | diário | — |
| [EnergySummaryCompact](3-aprovado/EnergySummaryCompact/README.md) | seção "Alimentação" do CSS | Adicionar alimento | — |
| [Slider](3-aprovado/Slider/README.md) | `mfp-slider`; `__head`, `__label`, `__value`, `__number`, `__control`, `__input`, `__mark`, `__hint` | porção e ingredientes flexíveis (`RF-ALI-CARDAPIO-015`, `RF-ALI-DIARIO-019`) | aprovado (r34 do módulo 02) |
| [MealLog](3-aprovado/MealLog/README.md) | seção "Alimentação" do CSS | diário | — |
| [FoodItem](3-aprovado/FoodItem/README.md) | seção "Alimentação" do CSS | busca de alimentos | — |
| [NutritionFacts](3-aprovado/NutritionFacts/README.md) | seção "Alimentação" do CSS | detalhe do alimento | — |
| [MacroSplit](3-aprovado/MacroSplit/README.md) | seção "Alimentação" do CSS | detalhe do alimento e da refeição | — |
| [ScannerFrame](3-aprovado/ScannerFrame/README.md) | seção "Alimentação" do CSS | leitor de código de barras | — |

### Tarefas e calendário

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [TaskItem](3-aprovado/TaskItem/README.md) | `mfp-task-item` + `--tone-1..4`, `--done`, `--skipped`; `__check`, `__circle`, `__icon`, `__text`, `__title`, `__meta`, `__stars`, `__trailing` | quadro de tarefas (módulo 08) | aprovado (r04 do módulo 08) |
| [EventItem](3-aprovado/EventItem/README.md) | `mfp-event-item` + `--tone-1..4`, `--all-day`, `--past`, `--busy`, `--layer`, `--stacked`, `--chip`; `__time`, `__content`, `__title`, `__meta`, `__who` | calendário da família (módulo 08) | aprovado (r04 do módulo 08) |
| [MonthGrid](3-aprovado/MonthGrid/README.md) | `mfp-month-grid` + `--habit`; `__weekdays`, `__week`, `__day` (`--outside`, `--done`, `--skipped`, `--off`), `__number`, `__dots`, `__dot`, `__events`, `__more` | calendário e histórico de hábito (módulo 08) | aprovado (r04 do módulo 08) |

### Onboarding

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [ModuleScene](3-aprovado/ModuleScene/README.md) | `mfp-module-scene` + `--still`; `__n`, `__a`, `__b`, `__c`, `__d1` a `__d4` | `RF-ONB-MODULOS-004` | aprovado (r01 do módulo 09) |

### Backoffice

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [DataTable](3-aprovado/DataTable/README.md) | `mfp-data-table` + `--compact`; `__wrap`, `__num`, `__muted`, `__row-link`, `__diff-old`, `__diff-new`, `__footer` | backoffice v1 (busca, catálogo, lotes, trilha); só `web-admin-app` | aprovado |
| [InlineConfirm](3-aprovado/InlineConfirm/README.md) | `mfp-inline-confirm` + `--danger`, `--end`; `__panel`, `__title`, `__body`, `__actions`, `__passkey` | backoffice v1 (ações de um clique, BKO-P-22); só `web-admin-app` | aprovado |

### Navegação

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [TopBar](3-aprovado/TopBar/README.md) | `mfp-top-bar` + `--large`, `--scrolled`; `__titles`, `__overline`, `__title`, `__subtitle`, `__actions` | protótipos | — |
| [TabBar](3-aprovado/TabBar/README.md) | `mfp-tab-bar`; `__item` (`aria-current="page"`, `data-module`), `__icon`, `__badge` | backup | — |
| [NavigationRail](3-aprovado/NavigationRail/README.md) (inclui gaveta) | `mfp-nav-rail` + `--expanded`; `__header`, `__item`, `__icon`, `__badge`, `__footer` | novo (tablets/foldables) | — |
| [SegmentedControl](3-aprovado/SegmentedControl/README.md) (inclui Tabs) | `mfp-segmented` + `--inline`; `__item`; `mfp-tabs`, `__tab` | protótipo inicial (Cardápio/Receitas/Alimentos) | — |
| Layout de tela | `mfp-app`, `mfp-screen`, `__body`, `__body--form`; `mfp-shell` (TabBar → rail em 600 px); `mfp-list-detail` (`__list`, `__detail`, `data-pane`) | novo | só no CSS ( ver [`../adaptatividade.md`](../adaptatividade.md)) |

### Feedback e sobreposições

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [Banner](3-aprovado/Banner/README.md) | `mfp-banner` + `--info`, `--success`, `--warning`, `--danger`; `__icon`, `__content`, `__title`, `__body`, `__actions`, `__close` | protótipo 1 (nota do convite) | — |
| [Snackbar](3-aprovado/Snackbar/README.md) | `mfp-snackbar`; `__icon`, `__text`, `__action`, `__close`; `mfp-snackbar-host` | novo | — |
| [ConsentBanner](3-aprovado/ConsentBanner/README.md) | composição de `mfp-banner` (`role="region"`) + `mfp-button`; só nos frontends web (consentimento do GA4) | decisão do responsável (iteração 07) | — |
| [Sheet](3-aprovado/Sheet/README.md) (inclui Dialog) | `mfp-scrim` (`--contained`); `mfp-sheet` + `--contained`, `--static`, `--side`; `__handle`, `__header`, `__title`, `__body`, `__actions`; `mfp-dialog`; `__icon`, `__title`, `__body`, `__actions` | protótipo 1 (compartilhar) | — |

### Assistente

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [ChatBubble](3-aprovado/ChatBubble/README.md) | `mfp-chat`; `mfp-chat-bubble` + `--user`, `--assistant`, `--error`, `--streaming`; `__text`, `__meta`; `mfp-typing`; `mfp-chat-status`; `mfp-chat-result` (`__icon` `--saude`, `__content`, `__title`, `__meta`) | protótipo inicial (Assistente) | — |
| [ConfirmCard](3-aprovado/ConfirmCard/README.md) | `mfp-confirm-card` + `--destructive`, `--resolved`; `__header`, `__title`, `__details`, `__actor`, `__actions` | ADR-0017 (`PendingAction`) | — |
| [ProposalCard](3-aprovado/ProposalCard/README.md) | `mfp-proposal-card` + `--resolved`; `__header`, `__title`, `__subtitle`, `__target`, `__items`, `__item` (`--attention`), `__item-title`, `__item-detail`, `__lines`, `__total`, `__notice` (`--emphasis`), `__actions` | ADR-0054 |
| [ViewCard](3-aprovado/ViewCard/README.md) | `mfp-view-card` + `--day-summary`, `--week-menu`, `--todays-workout`, `--exercise-guide`, `--workout-summary`, `--measure-trend`; `__header`, `__title`, `__subtitle`, `__target`, `__energy`, `__macros`, `__rows`, `__steps`, `__spark`, `__actions`. Avaliação da resposta: `mfp-chat-feedback`, `__panel`, `__reasons` | ADR-0056; `RF-IA-CONVERSA-016`, `-017` |
| [WorkoutCoach](3-aprovado/WorkoutCoach/README.md) | `mfp-workout-coach` + `--set`, `--rest`, `--finish`, `--idle`, `--collapsed`, `--strip`; `__target`, `__top`, `__workout`, `__exercise`, `__set`, `__values`, `__value`, `__step`, `__number`, `__bodyweight`, `__primary`, `__secondary`, `__more`, `__compact` | ADR-0065; `RF-IA-TREINO-001` a `-008` |
| [Composer](3-aprovado/Composer/README.md) | `mfp-composer` + `--entry`; `__suggestions`, `__bar`, `__input`, `__context`, `__placeholder`, `__spark` | protótipo inicial (Assistente, Início) | — |

### Site público (landing-page)

| Componente | Classes principais | Origem | Situação |
|---|---|---|---|
| [SiteHeader](3-aprovado/SiteHeader/README.md) | `mfp-site-header`; `__skip`, `__inner`, `__brand`, `__nav`, `__list`, `__link` (`aria-current`), `__actions`, `__lang`, `__menu`, `__panel`; `mfp-brand-logo` (`__light`, `__dark`) | telas da landing-page (2026-12-08) | — |
| [SiteFooter](3-aprovado/SiteFooter/README.md) | `mfp-site-footer`; `__inner`, `__brand`, `__tagline`, `__cols`, `__title`, `__list`, `__link`, `__legal` | telas da landing-page | — |
| [StoreBadge](3-aprovado/StoreBadge/README.md) | `mfp-store-badges`; `mfp-store-badge`, `__icon`, `__small` (marcador do selo oficial) | `proto-store-badge` (ConviteWeb) | — |
| [Accordion](3-aprovado/Accordion/README.md) | `mfp-accordion`; `__item` (`<details>`), `__summary`, `__icon`, `__panel` | perguntas frequentes da landing e do app (Sobre o app), sumário da landing | — |

### Marca

| Item | Onde | Status |
|---|---|---|
| Capa (Cover), símbolo e logotipo | [`../../marca/capa.html`](../../marca/capa.html), arquivos em [`../../marca/logotipo/`](../../marca/logotipo/) | símbolo decidido (2026-12-08); capa em rascunho |

## Componentes usados por tela

Cada tela lista os componentes de que depende no front matter do próprio `README.md` (`componentes: [...]`), por exemplo [`Login`](../../telas/3-aprovado/identidade-e-familia/Login/README.md). Uma tela só pode ser aprovada depois desses componentes.

Observações para o protótipo: o avatar amarelo (latão) da Lia deve passar para um dos tons `--tone-1..4`; botões primários passam a abeto (`action-primary-*`, revisado em 2026-12-07); bordas de campos usam `border-control`; o link do convite é `my-family-pal.com/invite/{token}` (o protótipo `1-auth-e-convite` atualizado em 2026-12-07 já usa esse formato; vale como checklist para os próximos protótipos).
