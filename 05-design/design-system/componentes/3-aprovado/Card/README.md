---
id: DS-COMP-CARD
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/_arquivo/0-prototipo-inicial/Main.dc.html, 05-design/telas/3-aprovado/identidade-e-familia/Dependente/Dependente.dc.html]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-18
aprovado_em: 2026-12-08
reaprovar: "2026-12-18: variante Perigo (mfp-card--danger), para a zona de perigo do perfil (RN-IDF-MEMBRO-014, rodada r27 do 01)"
---

# Card

Contêiner que agrupa um conteúdo e suas ações: objetivo, próximo treino, seção de um perfil, destaque da semana. É a base do [MealCard](../MealCard/README.md) e da [ConfirmCard](../ConfirmCard/README.md).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

```
┌────────────────────────────────────────┐
│ OVERLINE (contexto)                     │
│ Título                                  │
│ Corpo em text-secondary                 │
│ [ Ação primária ] [ Ação de apoio ]     │
└────────────────────────────────────────┘
```

1. **Contêiner** `mfp-card`: `bg-surface`, borda 1 px `border-default`, `radius-lg`, preenchimento 16 px.
2. **Cabeçalho** `__header` (opcional): ícone de módulo ou avatar + textos, em linha.
3. **Overline** `__overline`: 12 px 700, caixa alta, `text-secondary` ("Objetivo de Guilherme", "Jantar · 19:30").
4. **Título** `__title` (DM Sans 17/700) ou `__title--display` (Fraunces, `h3`) para destaques.
5. **Corpo** `__body`: 14 px, `text-secondary`.
6. **Ações** `__actions`: até dois [Button](../Button/README.md); no máximo um primário por vista, não por cartão.

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Contorno (padrão) | `mfp-card` | Conteúdo comum sobre `bg-app` | `bg-surface`, `border-default` |
| Preenchido | `mfp-card--filled` | Explicações e grupos secundários dentro de uma tela | `bg-subtle` |
| Elevado | `mfp-card--elevated` | O item em foco da tela (próximo treino); no máximo um por vista | `bg-surface-raised`, `shadow-raised` |
| Marca | `mfp-card--brand` | Destaque da semana no Início ("O rascunho do cardápio está pronto"); um por tela | `bg-brand`, `text-on-brand`, `radius-2xl` |
| Perigo | `mfp-card--danger`, com `__danger-item` (botão `mfp-button--danger` + `__danger-note`) | A **zona de perigo**: última seção da tela, só com as ações que apagam dados ou tiram o acesso ("Sair da família", "Excluir conta", "Remover da família"). Sobretítulo "Zona de perigo"; uma linha abaixo de cada botão diz o que ele apaga. No máximo uma por tela; sem ação destrutiva, não aparece (`RN-IDF-MEMBRO-014`) | `bg-surface`, borda `danger-fg` a 45%, `danger-fg` no sobretítulo, `border-default` entre os itens, `text-secondary` e tipografia `caption` na nota |
| Interativo | `<a class="mfp-card">`, `<button class="mfp-card">` ou `mfp-card--interactive` | O cartão inteiro leva a outra tela ("Próxima refeição") | `state-hover`, `state-pressed` |

Dentro do cartão de marca, o `mfp-button--secondary` passa a usar `bg-surface` + `text-primary` (regra já na folha), porque o abeto claro sobre sálvia perde força.

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Cores da variante | — |
| Hover | Só no interativo: camada `state-hover` | `:hover` (`.is-hover`) |
| Pressionado | Só no interativo: camada `state-pressed` | `:active` (`.is-pressed`) |
| Foco | Só no interativo: anel 2 px `border-focus` | `:focus-visible` (`.is-focus`) |
| Desativado | Não se aplica. Conteúdo indisponível ("Compras — em breve") usa cartão preenchido com selo, não aparência desativada | — |
| Carregando | O conteúdo do cartão mostra [ProgressBar](../ProgressBar/README.md) indeterminada ou o spinner da ação; esqueleto planejado | — |
| Erro | Não há cartão de erro: use [Banner](../Banner/README.md) `danger` no lugar do conteúdo | — |

## Tokens usados

`bg-surface`, `bg-subtle`, `bg-surface-raised`, `bg-brand`, `danger-fg`, `text-primary`, `text-secondary`, `text-on-brand`, `border-default`, `border-focus`, `shadow-raised`, `state-hover`, `state-pressed`, `radius-lg`, `radius-2xl`, `space-4`, `space-5`, tipografia `title`, `h3`, `body-sm`, `overline`, `caption`.

## Acessibilidade

- Corpo em `text-secondary` sobre `bg-surface`: 7,18:1 (claro) e 6,16:1 (escuro); sobre `bg-subtle` (preenchido): 6,02:1 e 5,09:1; sobre `bg-surface-raised` no escuro: 5,09:1. Texto sobre marca: 7,93:1 (claro) e 10,73:1 (escuro).
- Cartão interativo: um único link envolvendo o conteúdo; sem botões dentro dele. Se o cartão tem ações próprias, ele não é interativo (o título vira o link).
- Use `<section aria-labelledby>` quando o cartão é uma região com título; `<article>` para itens independentes (refeição, receita).
- Não dependa da sombra para separar: no claro a borda faz isso; no escuro a superfície mais clara.

## Tema escuro e telas grandes

- No escuro a **elevação vem da cor**: `bg-surface-raised` (`neutro-800`) é mais clara que `bg-surface` (`neutro-900`); `shadow-raised` fica como reforço. A borda do cartão contorno continua necessária (superfície x fundo = 1,12:1).
- Dentro de um cartão elevado no escuro, não use `bg-subtle` para destacar blocos internos (é a mesma cor, `neutro-800`): use borda `border-default`.
- Em `medium` e maiores, cartões formam grade (`minmax(280px, 1fr)`), nunca esticam além de `size-content-max`. O cartão de marca pode ocupar duas colunas.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Contorno | `OutlinedCard(colors = CardDefaults.outlinedCardColors(containerColor = MfpColors.bgSurface), border = BorderStroke(1.dp, MfpColors.borderDefault), shape = RoundedCornerShape(16.dp))` | `VStack { … }.padding(16).background(.mfpBgSurface, in: .rect(cornerRadius: 16)).overlay(RoundedRectangle(cornerRadius: 16).stroke(.mfpBorderDefault))` (modificador `.mfpCard()`) | `<Card>` → `.mfp-card` |
| Preenchido | `Card(colors = CardDefaults.cardColors(containerColor = MfpColors.bgSubtle))` | `.mfpCard(.filled)` | `<Card variant="filled">` |
| Elevado | `ElevatedCard` com `bgSurfaceRaised` e elevação 3 dp | `.mfpCard(.elevated)` com `.shadow` só no claro | `<Card variant="elevated">` |
| Marca | `Card(colors = …bgBrand / textOnBrand, shape = RoundedCornerShape(28.dp))` | `.mfpCard(.brand)` | `<Card variant="brand">` |
| Interativo | `Card(onClick = …)` | `NavigationLink { } label: { … }.buttonStyle(.plain)` com o cartão no label | `<Card as="a" href>` |

Não use `.glassEffect()` (Liquid Glass) em cartões de conteúdo: o vidro é reservado à navegação do sistema (ver [`../../../plataformas.md`](../../../plataformas.md)).
