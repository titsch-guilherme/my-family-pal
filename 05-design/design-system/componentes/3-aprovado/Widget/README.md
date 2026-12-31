---
id: DS-COMP-WIDGET
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia, 05-design/marca]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-31
aprovado_em: 2026-12-20
---

# Widget

Bloco do painel do Início (`RF-INI-PAINEL-001`, feedback INI-02) que mostra o dado de um módulo dono e leva à tela dele. Tem **três formatos** fixos, com as formas dos blocos da marca (retângulo de cantos grandes e círculo, ADR-0080), e **três estados**: vazio, em andamento e feito. Diferente do [Card](../Card/README.md), que tem altura livre: o widget ocupa células de uma grade e nunca muda de formato com o conteúdo.

Prévia: [`preview.html`](preview.html). Classes na seção "Widget" de [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

```
retangular (2x1)                          quadrado (1x1)        circular (1x1)
┌──────────────────────────────────────┐  ┌─────────────────┐   ┌─────────────────┐
│ (ícone) DIÁRIO DA FAMÍLIA            │  │ (ícone) TREINO  │   │ (ícone) SEQUÊNC.│
│  ◯G   ◯M   ◯L                         │  │ 1 de 2 feitos   │   │    ╭──────╮     │
│  59%  ✓    —                          │  │ G · 18:00       │   │    │6 dias│     │
│                                       │  │ M · feito       │   │    ╰──────╯     │
└──────────────────────────────────────┘  └─────────────────┘   └─────────────────┘
```

- Cabeçalho: ícone redondo na cor do módulo (`__icon`, `--alimentacao`, `--saude`, `--familia`) e título em sobretítulo (`__title`).
- Corpo: valor em destaque (`__value`, fonte de exibição), rótulo (`__label`) e informação secundária (`__meta`); no circular, o corpo fica dentro do anel (`__ring`).
- Anel (`__ring`): progresso em 0–100% por `--mfp-widget-value`, na cor do módulo ou do avatar (`--_ring-color`).
- Peças do painel: membros com anel e avatar (`mfp-widget-members`), refeições do dia (`mfp-widget-meals`), lista curta por membro (`mfp-widget-list`), semana de 7 dias com um ponto por membro (`mfp-widget-week`), cardápio da semana com um ponto por refeição, cheio quando registrada e vazado quando planejada (`mfp-widget-plan`), nomes na lista curta só no retangular, comemoração do dia completo (`mfp-widget-celebrate`).

## Formatos

| Formato | Classe | Células | Usado em |
|---|---|---|---|
| Retangular | `mfp-widget--rect` | 2 colunas, 1 linha | Diário da família, Cardápio de hoje, Treino de hoje, Cardápio da semana |
| Quadrado | `mfp-widget--square` | 1 coluna, proporção 1:1; cresce na altura quando o conteúdo não cabe (texto longo, tela de 320 px, fonte grande), sem cortar; valor em 22 px quando a área tem até 350 px ou de 600 a 699 px | Semana de treinos |
| Circular | `mfp-widget--circle` | 1 coluna, proporção 1:1, conteúdo no anel | Dia completo, Sequência, Objetivos |

Grade (`mfp-widget-area` > `mfp-widget-grid`, por container query na largura da área): 2 colunas abaixo de 600 px, 4 de 600 a 899 px e 6 de 900 px em diante; o circular tem no máximo 220 px (`RN-INI-PAINEL-001`). `grid-auto-flow: dense` deixa dois quadrados ou dois circulares lado a lado no celular.

### Letra de acessibilidade (Android e iOS, `DEC-2388`)

Quando a letra do sistema chega à faixa de acessibilidade (iPhone: `accessibility1` em diante; Android: escala de fonte a partir de 1,5), e só nela:

- Todo widget ocupa a linha inteira da grade, em qualquer largura, com a altura do conteúdo.
- O **circular** vira cartão retangular: cabeçalho em cima e, embaixo, o anel de 72 px (traço de 9 px, centrado na altura do texto) à esquerda do valor e das informações secundárias, alinhados ao início. O visto de feito fica no canto, como no retangular.
- As refeições de `mfp-widget-meals` ficam uma embaixo da outra, com o nome inteiro.
- O widget vazio não mostra a arte do canto, e o texto usa a largura toda.
- Título, valor e textos não têm limite de linhas.
- Com erro, o circular não tem cabeçalho: o anel fica ao lado da mensagem e de "Tentar de novo".

O responsável aceitou o arranjo, "só com letra de acessibilidade". Os limites de cada plataforma, a regra valer em qualquer largura e as medidas do anel são escolhas da implementação, a revisar por ele.

Na letra comum nada muda, e o web não tem este arranjo. O nome acessível e a ordem de leitura são os mesmos. Desenho: `InicioPainel.dc.html?font=200`.

## Estados

| Estado | Como aparece | Token |
|---|---|---|
| Vazio (`--empty`) | Fundo `bg-app` com um recorte da arte da marca no canto (blocos sálvia, rosé, abeto e nogueira, `__art`), texto curto e uma ação `secondary sm` que leva ao primeiro passo | `bg-app`, rampas `-200` da marca |
| Em andamento | Anel ou contagem parcial, próxima ação | `progress-track`, cor do módulo |
| Feito (`--done`) | Borda e visto de sucesso no canto (`__check`) | `success-fg` |
| Carregando | Espaço reservado do tamanho do widget (como `RN-INI-RESUMO-007`) | `bg-subtle` |
| Erro | "Não foi possível carregar {item}" e "Tentar de novo" no próprio widget | — |

A Sequência sem dia completo hoje usa `--off`: a chama fica cinza.

## Acessibilidade

- O widget inteiro é um link (`a.mfp-widget`) com nome acessível que inclui o título e o estado ("Treino de hoje, 1 de 2 feitos"); dentro dele, alvos separados (o anel de cada membro) só no retangular, cada um com 48 px.
- O anel tem `role="img"` e `aria-label` com o valor em texto; a cor nunca é a única pista (`RN-INI-PAINEL-012`).
- A arte do estado vazio tem `aria-hidden`.
- A comemoração tem `role="status"` e respeita `prefers-reduced-motion`.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `LazyVerticalGrid` com `GridItemSpan(2)` no retangular; `Canvas.drawArc` para o anel; `Modifier.aspectRatio(1f)` no quadrado e no circular |
| iOS | `LazyVGrid` com colunas adaptativas e `gridCellColumns(2)`; `Circle().trim(from:to:)` para o anel; `aspectRatio(1, contentMode: .fit)` |
| Web | `section.mfp-widget-area` > `.mfp-widget-grid` com `a.mfp-widget`; classes acima |

## Onde é usado

- `InicioPainel` (módulo 07), todos os estados.
