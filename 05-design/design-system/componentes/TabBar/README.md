---
id: DS-COMP-TABBAR
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/backup-claude-artifacts/design-system/components/TabBar, 05-design/prototipos/0-prototipo-inicial/Main.dc.html]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# TabBar

Barra de navegação inferior com os **cinco destinos** do app: Início, Alimentação, Saúde, Assistente e Família. Só existe na classe de largura `compact`; a partir de `medium` ela é substituída pela [NavigationRail](../NavigationRail/README.md) (ver [`../../adaptatividade.md`](../../adaptatividade.md)).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
┌────────┬────────────┬────────┬────────────┬────────┐
│ (ícone)│  (ícone)   │ (ícone)│  (ícone)   │ (ícone)│  ← __icon: indicador em pílula 56×30 no ativo
│ Início │ Alimentação│ Saúde  │ Assistente │ Família│  ← rótulo sempre visível (12 px; 700 no ativo)
└────────┴────────────┴────────┴────────────┴────────┘
  bg-surface, borda superior border-default, respeita safe-area-inset-bottom
```

1. **Contêiner** `mfp-tab-bar`: `bg-surface`, borda superior `border-default`, área inferior segura.
2. **Item** `__item` (`<a>`): altura mínima `size-tabbar` (52 px), ícone + rótulo.
3. **Ícone** `__icon`: 24 px, traço Lucide de 2 px (1,8 inativo, 2,4 ativo, controlado pela folha).
4. **Indicador**: a pílula do ícone recebe o par do módulo (`data-module="alimentacao|saude|assistente"`); Início e Família, sem módulo, usam `bg-subtle` + `text-primary`.
5. **Selo** `__badge` (opcional): número sobre o ícone.

## Variantes

| Variante | Como | Uso |
|---|---|---|
| Destino com módulo | `data-module="alimentacao"`, `"saude"`, `"assistente"` | Indicador com `module-*-bg` e ícone `module-*-fg` |
| Destino sem módulo | sem `data-module` | Início, Família: indicador `bg-subtle` |
| Com selo | `<span class="mfp-tab-bar__badge">` dentro de `__icon` + texto oculto no rótulo | Só para algo que **exige ação** e é erro/falha (ex.: convite que falhou). Novidades comuns não levam selo |

Mudança em relação ao backup: o par do módulo pinta a **pílula do ícone** (padrão Material 3 e mais legível no escuro), não o item inteiro.

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão (inativo) | Ícone e rótulo `text-secondary`, peso 500 | — |
| Ativo | Rótulo `text-primary` 700; pílula com o par do módulo | `aria-current="page"` |
| Hover | Pílula com `state-hover` | `:hover` (`.is-hover`) |
| Pressionado | Mesmo da plataforma (ripple no Android, realce no iOS); na web, igual ao hover | `:active` |
| Foco | Anel `border-focus` em volta do item | `:focus-visible` (`.is-focus`) |
| Desativado | Não se aplica: destinos nunca ficam desativados. Módulos futuros ("Agenda") não entram na barra | — |
| Carregando / erro | Não se aplica à barra; o selo sinaliza falha no destino | — |

## Tokens usados

`bg-surface`, `border-default`, `text-primary`, `text-secondary`, `bg-subtle`, `module-*-bg/fg`, `state-hover`, `danger-fg` (selo), `size-tabbar`, `size-icon-md`, `radius-full`, `radius-md`, `duration-base`, `easing-standard`.

## Acessibilidade

- `<nav aria-label="Navegação principal">` com links; o destino atual tem `aria-current="page"`. Rótulo escrito sempre, mesmo com ícone.
- Rótulo inativo `text-secondary` sobre `bg-surface`: 7,18:1 (claro) e 6,16:1 (escuro). Ícone ativo sobre a pílula do módulo: 8,41:1 (Alimentação, claro) a 8,78:1 (Assistente, escuro).
- O selo tem texto equivalente oculto ("Família, 1 convite falhou"); a cor (cereja, só erro) não é o único sinal. Selo: 9,56:1 (claro) e 12,29:1 (escuro).
- Com fonte grande, o rótulo trunca em uma linha; no iOS o sistema oferece o visualizador de conteúdo grande ao manter pressionado. Não reduza a fonte do rótulo abaixo de 12 px.
- Alvo de toque: largura de 1/5 da tela × 52 px (≥ 48 px).

## Tema escuro e telas grandes

- No escuro, os módulos usam os pares escuros (`salvia-900`/`salvia-200` etc.) e a barra fica `neutro-900` com borda `neutro-700`.
- **Só em `compact`.** Em `medium` e `expanded` vira [NavigationRail](../NavigationRail/README.md); em `large`/`xlarge`, o rail expandido (gaveta). A troca preserva o destino ativo e o estado de cada destino (pilha de navegação, rolagem, rascunhos).
- No celular em paisagem a largura costuma ser `medium` → rail, o que libera altura.

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Barra | `NavigationBar(containerColor = MfpColors.bgSurface)` dentro de `NavigationSuiteScaffold` (troca automática barra → rail → gaveta pela classe de largura) | `TabView { Tab("Início", image: "home") { … } … }`; no iOS 26 a barra é a do sistema (Liquid Glass) | `<TabBar items active>` → `nav.mfp-tab-bar` |
| Indicador do módulo | `NavigationBarItemDefaults.colors(indicatorColor = moduleBg, selectedIconColor = moduleFg, selectedTextColor = MfpColors.textPrimary)` | Não personalizável na barra de vidro: usar `.tint(.mfpTextPrimary)` e aceitar o realce do sistema | `data-module` |
| Selo | `BadgedBox(badge = { Badge(containerColor = MfpColors.dangerFg) { Text("1") } })` | `.badge(1)` no `Tab` | `.mfp-tab-bar__badge` |
| iPad / tablet | `NavigationSuiteScaffold` decide | `.tabViewStyle(.sidebarAdaptable)` (barra no topo ou barra lateral no iPad) | `.mfp-shell` troca por media query |
| Ícones | Lucide exportado como `ImageVector` | Lucide em asset catalog (template) | Lucide SVG |
