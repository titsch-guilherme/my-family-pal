---
id: DS-COMP-FAB
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/prototipos/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Fab

Botão flutuante para **criar o item principal da tela**: "Nova receita" em Receitas, "Novo treino" em Saúde. É abeto porque é uma ação primária; por isso, na tela que tem Fab, não use outro Button primário.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
[ +  Nova receita ]   ← 56 px de altura, radius-lg, sombra shadow-raised
```

1. **Contêiner:** 56 px de altura, `radius-lg` (16 px), `action-primary-bg`, `shadow-raised`.
2. **Ícone:** 22 px, normalmente "+".
3. **Rótulo:** DM Sans 700, 15 px. Obrigatório no estendido; no `--icon` vira `aria-label`.

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Estendido (padrão) | `mfp-fab` | Padrão em todas as telas: o texto diz o que será criado | `action-primary-bg`, `action-primary-fg`, `shadow-raised` |
| Só ícone | `mfp-fab--icon` | Só quando o texto já está muito claro pelo contexto e a lista precisa de espaço; recolher o estendido ao rolar também resulta nele | idem |
| Flutuante | `mfp-fab--floating` | Posiciona no canto inferior direito, 16 px das bordas, acima da TabBar | `space-4` |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | `action-primary-bg` com sombra | — |
| Hover | `action-primary-bg-hover` | `:hover` (`.is-hover`) |
| Pressionado | `action-primary-bg-pressed` | `:active` (`.is-pressed`) |
| Foco | Anel de 2 px `border-focus` | `:focus-visible` (`.is-focus`) |
| Desativado | Não se aplica: se a criação não é possível, **esconda** o Fab e explique no conteúdo (por exemplo, num [EmptyState](../EmptyState/README.md)) | — |
| Carregando | Não se aplica: o Fab abre uma tela ou folha; o carregamento acontece nela | — |
| Erro | Não se aplica | — |

## Tokens usados

`action-primary-bg`, `action-primary-bg-hover`, `action-primary-bg-pressed`, `action-primary-fg`, `shadow-raised`, `radius-lg`, `border-focus`, `space-4`.

## Acessibilidade

- Texto e ícone sobre o fundo: 7,59:1 (claro) e 6,07:1 (escuro).
- O Fab vem **depois** do conteúdo principal na ordem de foco e de leitura, mesmo aparecendo por cima dele.
- Não deixe o Fab cobrir o último item da lista: reserve espaço inferior (56 px + 16 px) no fim da rolagem.
- No `--icon`, `aria-label` com o verbo e o objeto: "Novo treino".

## Tema escuro e telas grandes

- No escuro: `abeto-300` com texto `abeto-900`. A sombra `shadow-raised` fica mais densa (preto 48 %), mas o contraste com o fundo vem da própria cor.
- Em `medium` e maiores, o Fab **sai do canto e vai para o topo da [NavigationRail](../NavigationRail/README.md)** (`mfp-nav-rail__header`) ou vira Button primário na TopBar da tela. Não existe Fab flutuante com rail visível.
- Em lista-detalhe (`expanded`), a ação de criar fica no painel da lista.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Estendido | `ExtendedFloatingActionButton(text = { Text("Nova receita") }, icon = { Icon(...) }, containerColor = MfpColors.actionPrimaryBg, contentColor = MfpColors.actionPrimaryFg)`; `expanded = !listState.isScrollInProgress` para recolher | iOS não tem Fab nativo: use botão "+" na barra de ferramentas (`ToolbarItem(placement: .primaryAction)`) ou, se a tela pedir, um botão flutuante com `.buttonStyle(.mfpPrimary)` sobre `safeAreaInset(edge: .bottom)` | `<Fab icon={<Plus/>}>Nova receita</Fab>` → `button.mfp-fab` |
| Só ícone | `FloatingActionButton { Icon(..., contentDescription = "Novo treino") }` | `ToolbarItem` com `Image(systemName: "plus")` e rótulo acessível | `mfp-fab--icon` com `aria-label` |
| Na rail | `NavigationRail(header = { FloatingActionButton {...} })` ou `NavigationSuiteScaffold` | Botão na barra de ferramentas do `NavigationSplitView` | dentro de `mfp-nav-rail__header` |

Decisão proposta: no iOS a ação de criar fica na barra de ferramentas, como nos apps do sistema; o Fab é padrão Android e web.
