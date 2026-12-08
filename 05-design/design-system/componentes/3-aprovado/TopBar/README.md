---
id: DS-COMP-TOPBAR
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/_arquivo/0-prototipo-inicial/Main.dc.html, 05-design/telas/2-em-revisao/identidade-e-familia/Familia/Familia.dc.html, 05-design/telas/2-em-revisao/identidade-e-familia/Convite/Convite.dc.html]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# TopBar (AppBar)

Barra superior de cada tela: navegação para trás, título da tela e até duas ações. Fica no fundo do app (`bg-app`), sem faixa colorida: a marca aparece no conteúdo, não na barra.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

```
[←]  OVERLINE / data (opcional)                      [ação] [ação]
     Título da tela (Fraunces)
     Subtítulo (opcional)
```

1. **Contêiner** `mfp-top-bar`: altura mínima `size-top-bar` (64 px), margem lateral `layout-margin-*`, respeita `safe-area-inset-top`, fixo no topo (`sticky`).
2. **Voltar** (opcional): [IconButton](../IconButton/README.md) `--outline` com `aria-label` que diz o destino ("Voltar para Família"). Só Android e web; no iOS é o botão do sistema.
3. **Títulos** `__titles`: `__overline` (data no Início), `__title` (Fraunces `h2`, 22 px; `h1` 28 px no `--large`), `__subtitle` (13 px, `text-secondary`).
4. **Ações** `__actions`: até duas; IconButton ou um [Button](../Button/README.md) `--sm` ("Adicionar"). Mais que isso vai para um menu de overflow.

## Variantes

| Variante | Classe | Uso |
|---|---|---|
| Padrão | `mfp-top-bar` | Telas internas com voltar ("Adicionar membro", "Lia") |
| Grande | `mfp-top-bar--large` | Telas raiz de cada destino da navegação ("Família", "Alimentação", Início); título quebra em 2 linhas se precisar |
| Rolada | `mfp-top-bar--scrolled` | Aplicada quando o conteúdo rolou: linha de 1 px `border-default` separa barra e conteúdo |
| Início | `--large` + `__overline` (data) + avatar do perfil em `__actions` | Só na tela Início |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Fundo `bg-app`, sem sombra | — |
| Hover / pressionado / foco | Nas ações (IconButton/Button), não na barra | ver IconButton (`.is-hover`, `.is-pressed`, `.is-focus`) |
| Rolado | Linha inferior `border-default` | `.mfp-top-bar--scrolled` |
| Desativado | Não se aplica à barra; ação indisponível some ou fica desativada com explicação na tela | — |
| Carregando | A barra não carrega; o progresso aparece logo abaixo dela ([ProgressBar](../ProgressBar/README.md) indeterminada de largura total) | — |
| Erro | Não se aplica; erros ficam no conteúdo ([Banner](../Banner/README.md)) | — |

## Tokens usados

`bg-app`, `text-primary`, `text-secondary`, `border-default`, `size-top-bar`, `layout-margin-compact|medium`, `space-1`, `space-2`, tipografia `h1`, `h2`, `caption`.

## Acessibilidade

- O título da barra é o `<h1>` da tela (um por tela). Overline e subtítulo são texto comum.
- Subtítulo e data em `text-secondary` sobre `bg-app`: 6,59:1 (claro) e 6,88:1 (escuro).
- Ações só com ícone exigem `aria-label`; alvo de 44 px no mínimo. O avatar do perfil fica dentro de um IconButton (alvo de 44 px), não como link solto de 40 px.
- Com fonte grande, o título `--large` quebra em linhas; o padrão trunca com reticências e o título completo continua disponível ao leitor de tela.

## Tema escuro e telas grandes

- No escuro a barra continua `bg-app` (`neutro-950`); a linha de rolagem usa `border-default` (`neutro-700`). Não use `bg-brand` na barra.
- A partir de `medium` a margem lateral passa a 24 px. Em lista-detalhe (`expanded`+), cada painel tem a sua TopBar: a do painel de lista com o título do destino, a do detalhe com o título do item e **sem** botão voltar (os dois painéis estão visíveis).
- Em `medium`+ com [NavigationRail](../NavigationRail/README.md), ações globais (perfil) podem migrar para o rail.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Padrão | `TopAppBar(title, navigationIcon = { IconButton(onBack) }, colors = TopAppBarDefaults.topAppBarColors(containerColor = MfpColors.bgApp, scrolledContainerColor = MfpColors.bgApp))` | `NavigationStack` + `.navigationTitle("…")` + `.navigationBarTitleDisplayMode(.inline)`; botão voltar do sistema | `<TopBar title back>` → `.mfp-top-bar` |
| Grande | `LargeTopAppBar` (ou `MediumTopAppBar`) com `TopAppBarDefaults.exitUntilCollapsedScrollBehavior()` | `.navigationBarTitleDisplayMode(.large)` | `<TopBar size="large">` |
| Ações | `actions = { IconButton(…) }` | `.toolbar { ToolbarItem(placement: .topBarTrailing) { … } }` (vidro Liquid Glass do sistema) | `.mfp-top-bar__actions` |
| Rolada | `scrollBehavior` (linha via `Modifier.drawBehind` quando `overlappedFraction > 0`) | Automático (a barra do sistema reage à rolagem) | `.mfp-top-bar--scrolled` por `IntersectionObserver` |

Fonte do título: Fraunces no Android e na web. No iOS a barra é do sistema; aplicar Fraunces ao título grande exige `UINavigationBarAppearance.largeTitleTextAttributes` — decidir se vale (ver perguntas em [`../../../plataformas.md`](../../../plataformas.md)).
