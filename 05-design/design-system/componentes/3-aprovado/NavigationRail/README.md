---
id: DS-COMP-NAVIGATIONRAIL
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/design-system/adaptatividade.md, 05-design/design-system/componentes/3-aprovado/TabBar/README.md]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-17
aprovado_em: 2026-12-08
---

# NavigationRail

Navegação lateral com os mesmos cinco destinos da [TabBar](../TabBar/README.md), para janelas largas: tablets, foldables abertos, celular em paisagem e web. Tem duas formas: **rail** (80 px, ícone sobre rótulo) e **rail expandido** (320 px, ícone ao lado do rótulo; funciona como gaveta permanente).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Quando usar cada forma

| Classe de largura (janela) | Navegação | Classe |
|---|---|---|
| `compact` (< 600 px) | [TabBar](../TabBar/README.md) inferior | `mfp-tab-bar` |
| `medium` (600–839 px) | Rail | `mfp-nav-rail` |
| `expanded` (840–1199 px) | Rail (deixa espaço para lista-detalhe) | `mfp-nav-rail` |
| `large` (1200–1599 px) e `xlarge` (≥ 1600 px) | Rail expandido (gaveta permanente) | `mfp-nav-rail mfp-nav-rail--expanded` |

A casa `mfp-shell` já troca TabBar por rail a partir de 600 px; a passagem para `--expanded` em 1200 px é feita pelo app (classe aplicada pelo código), porque depende também do espaço que os painéis precisam. Ver [`../../../adaptatividade.md`](../../../adaptatividade.md).

## Anatomia

```
┌──────┐        ┌──────────────────────────┐
│ [+]  │ header │ [+ Nova receita]         │  ← __header: FAB da tela (opcional)
│ (⌂)  │        │ (⌂)  Início              │
│Início│        │ ((ícone)) Alimentação  ← ativo, pílula do módulo na linha toda
│ ...  │ itens  │ ...                      │  ← __item + __icon + rótulo
│      │        │                          │
│ (G)  │ footer │ (G)                      │  ← __footer: perfil (opcional)
└──────┘        └──────────────────────────┘
  80 px            320 px (--expanded)
```

1. **Contêiner** `mfp-nav-rail`: `bg-surface`, borda direita `border-default`, altura total, respeita as áreas seguras.
2. **Header** `__header`: [Fab](../Fab/README.md) com a ação principal do destino (ícone no rail, estendido no `--expanded`). Substitui o FAB flutuante do `compact`.
3. **Itens** `__item` com `__icon` (pílula 56×32) e rótulo; mesmos `data-module` e selos `__badge` da TabBar.
4. **Footer** `__footer`: avatar do perfil (ação global que no `compact` fica na TopBar do Início).
5. **Seções** `__section` (só no `--expanded`): as seções do destino atual (Saúde: Treinos · Objetivos · Medidas), logo abaixo dele, em linhas de 48 px alinhadas ao rótulo; a seção atual em `text-primary` 700 sobre `bg-subtle`, com `aria-current="page"` (fundo incluído em 2026-12-17, `DEC-577`). São os mesmos destinos do seletor de seção do topo da tela (RF-APP-NAV-007, `RN-APP-NAV-008`); tocar numa seção abre o destino nela. Rodada r11 do módulo 03.

## Variantes

| Variante | Classe | Uso |
|---|---|---|
| Rail | `mfp-nav-rail` | `medium` e `expanded` |
| Rail expandido | `mfp-nav-rail--expanded` | `large` e `xlarge`; também web-admin-app em desktop |
| Sem FAB | sem `__header` | Destinos sem ação principal (Início, Assistente) |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | `text-secondary`, peso 500 | — |
| Ativo | Rótulo `text-primary` 700; pílula do ícone (rail) ou da linha (expandido) com `module-*-bg/fg` ou `bg-subtle` | `aria-current="page"` |
| Hover | Pílula com `state-hover` | `:hover` (`.is-hover`) |
| Pressionado | Feedback da plataforma; na web igual ao hover | `:active` |
| Foco | Anel `border-focus` no item | `:focus-visible` (`.is-focus`) |
| Desativado / carregando / erro | Não se aplicam (como na TabBar); falha num destino usa o selo | — |

## Tokens usados

`bg-surface`, `border-default`, `text-primary`, `text-secondary`, `bg-subtle`, `module-*-bg/fg`, `state-hover`, `danger-fg`, `size-nav-rail`, `size-nav-drawer`, `size-icon-md`, `radius-full`, `space-1`, `space-3`, `space-4`.

## Acessibilidade

- Mesmo `<nav aria-label="Navegação principal">` e mesma ordem da TabBar: quem troca de orientação não perde a referência.
- Contraste igual ao da TabBar (rótulo inativo 7,18:1 claro / 6,16:1 escuro). FAB primário 7,59:1 (claro) e 6,07:1 (escuro).
- Itens com 60 px de altura no rail e 56 px no expandido (acima de 48 px).
- A ordem de foco é: header (FAB) → destinos → footer → conteúdo. Em teclado, a seta vertical pode mover entre destinos (opcional na web).

## Tema escuro e telas grandes

- No escuro o rail é `neutro-900` com borda `neutro-700`; o conteúdo à direita fica em `bg-app` (`neutro-950`).
- Foldable aberto em postura de livro: o rail fica na borda externa, nunca sobre a dobradiça.
- Ao passar de `compact` para `medium` (desdobrar, girar, redimensionar janela no iPad), o destino ativo, a pilha de cada destino e os rascunhos são preservados.

## Mapeamento por plataforma

| Forma | Jetpack Compose (Material 3) | SwiftUI (iOS 26 / iPadOS 26) | React (web) |
|---|---|---|---|
| Troca automática | `NavigationSuiteScaffold` com `NavigationSuiteType` calculado de `currentWindowAdaptiveInfo().windowSizeClass` | `TabView` + `.tabViewStyle(.sidebarAdaptable)`: barra de abas no topo ou barra lateral no iPad | `.mfp-shell` (media query) + classe `--expanded` por `matchMedia('(min-width: 1200px)')` |
| Rail | `NavigationRail(header = { FloatingActionButton(…) }) { NavigationRailItem(…) }` com `indicatorColor` do módulo | Não há rail nativo no iOS: o equivalente é a barra lateral recolhível do `sidebarAdaptable` | `<NavRail>` → `.mfp-nav-rail` |
| Rail expandido | `PermanentNavigationDrawer` com `NavigationDrawerItem` (ou `WideNavigationRail` do Material 3 Expressive, se adotado) | Barra lateral do `NavigationSplitView`/`sidebarAdaptable` | `<NavRail expanded>` |

No iOS não se desenha um rail próprio: o padrão do iPad (barra lateral do sistema, em Liquid Glass) é mais familiar ao usuário. Regras de cor (rótulos, módulo ativo como ícone tingido) se aplicam até onde o sistema permite.
