---
id: DS-COMPONENTES
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/backup-claude-artifacts/design-system/components, 05-design/prototipos/0-prototipo-inicial, 05-design/prototipos/1-auth-e-convite]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, 05-design/prototipos]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# componentes

Catálogo de componentes do design system. Cada pasta tem um `README.md` (propósito, anatomia, variantes, estados, tokens, acessibilidade, tema escuro e telas grandes, mapeamento para Compose/SwiftUI/React) e um `preview.html` autocontido que mostra as variantes **nos temas claro e escuro lado a lado**.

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

Status: **rascunho** = documentado com prévia, ainda sem revisão do responsável; **planejado** = identificado nos protótipos/requisitos, sem documentação.

### Ações

| Componente | Classes principais | Origem | Status |
|---|---|---|---|
| [Button](Button/README.md) | `mfp-button` + `--primary`, `--secondary`, `--outline`, `--text`, `--danger`, `--google`, `--sm`, `--lg`, `--block`; `__icon`, `__google-logo` | backup | rascunho |
| [IconButton](IconButton/README.md) | `mfp-icon-button` + `--outline`, `--tonal`, `--filled`, `--lg` | protótipos (voltar, trocar receita, enviar) | rascunho |
| [Fab](Fab/README.md) | `mfp-fab` + `--icon`, `--floating` | protótipo (Nova receita, Novo treino) | rascunho |
| [Chip](Chip/README.md) | `mfp-chip` + `--suggestion`; `__icon`, `__check`; selecionado por `aria-pressed`/`aria-checked` | protótipo (filtros, sugestões do assistente) | rascunho |

### Formulários

| Componente | Classes principais | Origem | Status |
|---|---|---|---|
| [Field](Field/README.md) | `mfp-field` + `--error`, `--leading`; `__label`, `__optional`, `__control`, `__input`, `__leading`, `__trailing`, `__help`, `__error`; `mfp-field-row` | backup | rascunho |
| [Checkbox](Checkbox/README.md) | `mfp-checkbox` + `--card`, `--error`; `__input`, `__box`, `__text`, `__label`, `__description`, `__error` | protótipo 1 ("É menor de idade") | rascunho |
| SegmentedControl (ver Navegação) | | | |
| Switch | — | Checkbox (alternância imediata) | planejado |
| Select / Menu | (Field com `select`; menu de opções a definir) | protótipo inicial (Permissão) | planejado |
| DatePicker | (nativo do sistema) | Objetivo (data do registro) | planejado |

### Conteúdo e dados

| Componente | Classes principais | Origem | Status |
|---|---|---|---|
| [Badge](Badge/README.md) | `mfp-badge` + `--success`, `--warning`, `--danger`, `--info`, `--module-alimentacao|saude|assistente`, `--lg`; `__icon` | backup | rascunho |
| [Avatar](Avatar/README.md) | `mfp-avatar` + `--sm`, `--lg`, `--xl`, `--tone-1..4`, `--placeholder`, `--ring`; `mfp-avatar-stack` | protótipos (membros) | rascunho |
| [ListItem](ListItem/README.md) (inclui MemberRow) | `mfp-list` + `--divided`; `mfp-list-item` + `--selected`, `--compact`, `--interactive`; `__leading`, `__content`, `__overline`, `__title`, `__meta`, `__trailing`, `__chevron`, `__icon` (`--alimentacao|saude|assistente`) | protótipos (Família, Início, Saúde) | rascunho |
| [Card](Card/README.md) | `mfp-card` + `--filled`, `--elevated`, `--brand`, `--interactive`; `__header`, `__overline`, `__title` (`--display`), `__body`, `__actions` | protótipos | rascunho |
| [MealCard](MealCard/README.md) | `mfp-meal-card` (com `mfp-card`); `__time`, `__name`, `__kcal`, `__action`, `__servings`, `__serving` | backup | rascunho |
| [ProgressBar](ProgressBar/README.md) (inclui MacroBar e Spinner) | `mfp-progress` + `--lg`, `--saude`, `--assistente`, `--indeterminate`; `__fill`; `mfp-progress-label`; `mfp-macro-bar` + `__seg--proteina|carboidrato|gordura`; `mfp-macro-legend` + `__item--*`; `mfp-spinner` | backup (barra de nutrientes), protótipo (objetivo) | rascunho |
| [EmptyState](EmptyState/README.md) | `mfp-empty-state`; `__illustration` (`--alimentacao|saude|assistente|success|danger`), `__title`, `__body`, `__actions` | protótipo 1 (convite indisponível) | rascunho |
| Chart (barras de progresso semanal) | — | protótipo inicial (Objetivo) | planejado |
| DayStrip (seletor de dia da semana) | — | protótipo inicial (Cardápio) | planejado |
| Skeleton | — | carregamento de listas | planejado |
| BarcodeScanner (moldura da câmera) | — | protótipo inicial (Alimento) | planejado |

### Navegação

| Componente | Classes principais | Origem | Status |
|---|---|---|---|
| [TopBar](TopBar/README.md) | `mfp-top-bar` + `--large`, `--scrolled`; `__titles`, `__overline`, `__title`, `__subtitle`, `__actions` | protótipos | rascunho |
| [TabBar](TabBar/README.md) | `mfp-tab-bar`; `__item` (`aria-current="page"`, `data-module`), `__icon`, `__badge` | backup | rascunho |
| [NavigationRail](NavigationRail/README.md) (inclui gaveta) | `mfp-nav-rail` + `--expanded`; `__header`, `__item`, `__icon`, `__badge`, `__footer` | novo (tablets/foldables) | rascunho |
| [SegmentedControl](SegmentedControl/README.md) (inclui Tabs) | `mfp-segmented` + `--inline`; `__item`; `mfp-tabs`, `__tab` | protótipo inicial (Cardápio/Receitas/Alimentos) | rascunho |
| Layout de tela | `mfp-app`, `mfp-screen`, `__body`, `__body--form`; `mfp-shell` (TabBar → rail em 600 px); `mfp-list-detail` (`__list`, `__detail`, `data-pane`) | novo | rascunho (só no CSS; ver [`../adaptatividade.md`](../adaptatividade.md)) |

### Feedback e sobreposições

| Componente | Classes principais | Origem | Status |
|---|---|---|---|
| [Banner](Banner/README.md) | `mfp-banner` + `--info`, `--success`, `--warning`, `--danger`; `__icon`, `__content`, `__title`, `__body`, `__actions`, `__close` | protótipo 1 (nota do convite) | rascunho |
| [Snackbar](Snackbar/README.md) | `mfp-snackbar`; `__icon`, `__text`, `__action`, `__close`; `mfp-snackbar-host` | novo | rascunho |
| [ConsentBanner](ConsentBanner/README.md) | composição de `mfp-banner` (`role="region"`) + `mfp-button`; só nos frontends web (consentimento do GA4) | decisão do responsável (iteração 07) | proposto (especificação) |
| [Sheet](Sheet/README.md) (inclui Dialog) | `mfp-scrim` (`--contained`); `mfp-sheet` + `--contained`, `--static`, `--side`; `__handle`, `__header`, `__title`, `__body`, `__actions`; `mfp-dialog`; `__icon`, `__title`, `__body`, `__actions` | protótipo 1 (compartilhar) | rascunho |

### Assistente

| Componente | Classes principais | Origem | Status |
|---|---|---|---|
| [ChatBubble](ChatBubble/README.md) | `mfp-chat`; `mfp-chat-bubble` + `--user`, `--assistant`, `--error`, `--streaming`; `__text`, `__meta`; `mfp-typing`; `mfp-chat-status`; `mfp-chat-result` (`__icon` `--saude`, `__content`, `__title`, `__meta`) | protótipo inicial (Assistente) | rascunho |
| [ConfirmCard](ConfirmCard/README.md) | `mfp-confirm-card` + `--destructive`, `--resolved`; `__header`, `__title`, `__details`, `__actor`, `__actions` | ADR-0017 (`PendingAction`) | rascunho |
| [Composer](Composer/README.md) | `mfp-composer` + `--entry`; `__suggestions`, `__bar`, `__input`, `__context`, `__placeholder`, `__spark` | protótipo inicial (Assistente, Início) | rascunho |

### Marca

| Item | Onde | Status |
|---|---|---|
| Capa (Cover) e símbolo provisório | [`../../marca/capa.html`](../../marca/capa.html) | rascunho |

## Componentes usados por tela do protótipo 1 (auth e convite)

Referência para quem atualizar [`../../prototipos/1-auth-e-convite`](../../prototipos/1-auth-e-convite/README.md):

| Tela | Componentes |
|---|---|
| Login (introdução) | `mfp-button--google --lg --block`, `mfp-avatar-stack`, `mfp-card` (cartões da ilustração), `mfp-text-display`, `mfp-link` |
| Família | `mfp-top-bar--large` + `mfp-button--secondary --sm` (Adicionar), `mfp-list` + `mfp-list-item` + `mfp-avatar--tone-*` + `mfp-badge--success|warning|info`, `mfp-tab-bar` (ou `mfp-nav-rail` em `medium`+), `mfp-snackbar` |
| Adicionar membro | `mfp-top-bar` + `mfp-icon-button--outline` (voltar), `mfp-field`, `mfp-checkbox--card`, `mfp-banner--info`, `mfp-button--primary --lg --block`, `mfp-button--text` |
| Compartilhar | marcador da folha nativa: `mfp-scrim--contained` + `mfp-sheet--contained` (só para indicar; a folha real é do sistema) |
| Aceitar convite | `mfp-avatar--xl` + `mfp-avatar--placeholder`, `mfp-button--google --lg --block`, `mfp-empty-state` (indisponível), `mfp-progress--indeterminate` (validando) |
| Menor | `mfp-top-bar`, `mfp-card` + `mfp-avatar--lg` + `mfp-badge--info`, `mfp-list-item` (atalhos), `mfp-button--primary` |

Observações para o protótipo: o avatar amarelo (latão) da Lia deve passar para um dos tons `--tone-1..4`; botões primários passam a abeto (`action-primary-*`, revisado em 2026-12-07); bordas de campos usam `border-control`; o link do convite é `my-family-pal.com/invite/{token}` (o protótipo `1-auth-e-convite` atualizado em 2026-12-07 já usa esse formato; vale como checklist para os próximos protótipos).
