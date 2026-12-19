---
id: DS-COMP-SETUPGUIDE
status: proposto
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-19
---

# SetupGuide

Guia de primeiro uso: um [Card](../../3-aprovado/Card/README.md) com os **passos** que deixam uma área pronta para uso e o **progresso de cada passo** ("1 de 2 adultos"). Nasceu no cardápio (`RF-ALI-CARDAPIO-013`, feedback ALI-01) e é o mesmo componente do guia por módulo no Início (`BL-INI-GUIA-01`). Diferente do [StepProgress](../../3-aprovado/StepProgress/README.md), que mostra a posição numa sequência que se percorre em ordem: aqui os passos podem ser feitos em qualquer ordem e cada um tem a sua contagem.

Prévia: [`preview.html`](preview.html). Classes `mfp-setup-guide`, `__head`, `__steps`, `__step` (`--done`, `--current`), `__marker`, `__content`, `__title`, `__meta`, `__action` em [`../../mfp-components.css`](../../mfp-components.css) (seção "SetupGuide"), dentro de um `mfp-card`.

## Anatomia

```
PRIMEIROS PASSOS                                   [Dispensar]
Prepare o primeiro cardápio
[███████░░░░░░░░░░░░░░]   1 de 4 passos feitos
(✓) Receitas de almoço e jantar   3 de 3
( ) Meta de cada adulto           1 de 2 adultos     [Calcular]
( ) Receitas de café da manhã     1 de 2 receitas    [Adicionar]
( ) Receitas de lanche            0 de 2 receitas    [Adicionar]
```

- Cabeçalho: sobretítulo (`mfp-card__overline`), título (`mfp-card__title`) e o botão de texto "Dispensar" à direita.
- [ProgressBar](../../3-aprovado/ProgressBar/README.md) com o rótulo "N de M passos feitos".
- Lista ordenada de passos: marcador (círculo; feito = preenchido com o visto), título, contagem do passo e uma ação ([Button](../../3-aprovado/Button/README.md) `secondary sm`) que leva à tela que resolve o passo. O passo feito não tem ação.
- Rodapé opcional com a ação principal da área (no cardápio, "Gerar cardápio"), que continua disponível com passos por fazer.

## Variantes e estados

| Estado | Como aparece | Token |
|---|---|---|
| Passo por fazer | Círculo vazio, título em `text-primary`, ação visível | `border-strong` |
| Passo atual (o primeiro por fazer) | Círculo com a borda da cor de ação | `action-primary-bg` |
| Passo feito | Círculo preenchido com visto, título em `text-secondary`, sem ação | `success-fg` |
| Todos feitos | O guia some; a área mostra o conteúdo normal | — |

Ordem: os passos por fazer vêm na ordem definida pela regra da área; os feitos descem para o fim da lista, para a próxima ação ficar no alto.

## Acessibilidade

- `section` com `aria-labelledby` no título; a ProgressBar tem `aria-valuetext` "1 de 4 passos feitos".
- Cada passo é um `li`; o estado vem em texto ("feito", "1 de 2 adultos"), não só no marcador (o visto tem `aria-hidden` e o passo feito ganha o texto "Feito" para leitor de tela).
- A ação do passo tem nome que inclui o passo quando o rótulo é genérico ("Adicionar receitas de lanche").
- Área de toque de 48 px por passo.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `Card` com `Column`; `LinearProgressIndicator`; passos em `Row` com `semantics(mergeDescendants)` |
| iOS | `VStack` num cartão; `ProgressView(value:)`; passos em `HStack` com `accessibilityElement(children: .combine)` |
| Web | `section.mfp-card.mfp-setup-guide` com `ol`; classes acima |

## Onde é usado

- `Cardapio`, estado `guia` (`RF-ALI-CARDAPIO-013`).
- Início, guia por módulo (`BL-INI-GUIA-01`, módulo 07), depois da rodada do 07.
