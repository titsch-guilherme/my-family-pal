---
id: DS-COMP-LISTITEM
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/telas/2-em-revisao/identidade-e-familia/Familia/Familia.dc.html, 05-design/telas/2-em-revisao/identidade-e-familia/Dependente/Dependente.dc.html]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# ListItem (e MemberRow)

Linha de lista para membros, receitas, treinos e atalhos de navegação. A **MemberRow** da tela Família é uma composição de ListItem: avatar + nome + meta + selo de estado. A linha inteira é um único alvo de toque.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

```
[ leading ]  Título (1 linha, reticências)          [ trailing ]
             Meta em text-secondary (pode quebrar)   selo · texto · chevron
```

1. **Contêiner** `mfp-list-item`: `bg-surface`, borda `border-default`, `radius-lg`, altura mínima 64 px (48 px no `--compact`).
2. **Leading** `__leading`: [Avatar](../Avatar/README.md) 40 px ou ícone de módulo `__icon` (`--alimentacao`, `--saude`, `--assistente`, 44 px).
3. **Conteúdo** `__content`: `__overline` (opcional), `__title` (DM Sans 700, 16 px), `__meta` (13 px, `text-secondary`).
4. **Trailing** `__trailing`: [Badge](../Badge/README.md), valor curto ou `__chevron` (20 px) quando a linha navega.
5. **Contêiner de lista** `mfp-list` (cartões separados por 8 px) ou `mfp-list--divided` (um cartão com divisórias).

**MemberRow:** `leading` = avatar com a inicial (tom `--tone-1..4` estável por membro), `title` = nome ("Guilherme (você)"), `meta` = "Conta Google · Administrador" / "Convite compartilhado · aguardando" / "Menor de idade · gerenciada por você", `trailing` = selo `Ativo` (success), `Pendente` (warning), `Dependente` (info), `Falhou` (danger).

## Variantes

| Variante | Classe | Uso |
|---|---|---|
| Em cartão (padrão) | `mfp-list` > `mfp-list-item` | Listas curtas de entidades (membros, treinos) |
| Dividida | `mfp-list mfp-list--divided` | Grupos de configurações e atalhos (perfil da Lia) |
| Navegação | `__trailing` com `__chevron` | A linha abre outra tela |
| Compacta | `mfp-list-item--compact` | Listas densas e web-admin; altura 48 px |
| Selecionada | `aria-current="true"` ou `mfp-list-item--selected` | Item aberto no painel de detalhe (lista-detalhe) |
| Interativa sem link | `mfp-list-item--interactive` | Quando o elemento não é `<a>`/`<button>` (evite; prefira o elemento nativo) |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | `bg-surface`, borda `border-default` | — |
| Hover | Camada `state-hover` | `:hover` (`.is-hover`) |
| Pressionado | Camada `state-pressed` | `:active` (`.is-pressed`) |
| Foco | Anel de 2 px `border-focus` | `:focus-visible` (`.is-focus`) |
| Selecionado | Borda e contorno interno de 1 px em `border-focus` | `aria-current="true"` |
| Desativado | Não se aplica: não mostre linhas inertes. Remova a linha ou explique na meta ("Disponível quando o convite for aceito") | — |
| Carregando | [ProgressBar](../ProgressBar/README.md) indeterminada acima da lista; esqueleto de linha está planejado | — |
| Erro | Erro de um item: selo `danger` ("Falhou") + meta explicando. Erro ao carregar a lista: [Banner](../Banner/README.md) `danger` com "Tentar de novo" | — |

## Tokens usados

`bg-surface`, `border-default`, `border-focus`, `text-primary`, `text-secondary`, `state-hover`, `state-pressed`, `module-*-bg/fg`, `avatar-1..4-bg/fg`, `radius-lg`, `radius-md`, `space-2`, `space-3`, `size-control-md`.

## Acessibilidade

- Use `<ul>`/`<li>` e um único `<a>` ou `<button>` por linha; não aninhe botões dentro de um link. Ações secundárias (remover, reenviar convite) vão para a tela de detalhe ou para um menu.
- O avatar com inicial é decorativo (`aria-hidden="true"`) porque o nome está no título.
- O estado nunca é só cor: o selo tem texto ("Pendente"). Pares de selo: 8,74 / 6,73 / 7,51 / 7,90:1 (claro) e 8,78 / 10,14 / 11,49 / 8,70:1 (escuro).
- Meta em `text-secondary` sobre `bg-surface`: 7,18:1 (claro) e 6,16:1 (escuro). Avatares: 8,41 a 9,55:1 nos dois temas.
- Com fonte grande (Dynamic Type/escala 200 %), o título quebra em até 2 linhas e o `trailing` desce para baixo do conteúdo; nunca corte o nome.

## Tema escuro e telas grandes

- No escuro, `bg-surface` (`neutro-900`) sobre `bg-app` (`neutro-950`) tem pouca diferença de luminância (1,12:1): a borda `border-default` é que separa os cartões. Não remova a borda no escuro.
- Em `expanded` e maiores, listas de entidades viram o painel esquerdo de [lista-detalhe](../../../adaptatividade.md) com largura `size-list-pane` (360 px); a linha aberta recebe `aria-current="true"`. Em `compact`/`medium`, tocar na linha navega para a tela de detalhe.
- Não estique a linha além de `size-content-max`; em painel único largo, prefira grade de cartões.

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Linha | `ListItem(headlineContent, supportingContent, leadingContent, trailingContent)` com `Modifier.clickable` e `ListItemDefaults.colors(containerColor = MfpColors.bgSurface)` | `NavigationLink { … } label: { HStack { avatar; VStack { Text(nome); Text(meta).foregroundStyle(.secondary) }; Spacer(); badge } }` | `<ListItem as="a" leading title meta trailing>` → `.mfp-list-item` |
| Lista em cartão | `LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp))` com `Card` por item | `List` com `.listRowBackground` em cartão e `.listRowSeparator(.hidden)` | `<List>` → `.mfp-list` |
| Lista dividida | `Column` em `Surface` com `HorizontalDivider` | `List` + `.listStyle(.insetGrouped)` | `<List divided>` |
| Selecionada | `ListItemDefaults.colors(selectedContainerColor…)` ou borda `border-focus` no `ListDetailPaneScaffold` | `List(selection:)` dentro de `NavigationSplitView` (a seleção do sistema é aceita no iPad) | `aria-current="true"` |
| Chevron | Ícone Lucide `chevron-right` | Sem chevron manual: o `NavigationLink` em `List` já desenha o indicador | `.mfp-list-item__chevron` |
