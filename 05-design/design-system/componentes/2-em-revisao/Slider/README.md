---
id: DS-COMP-SLIDER
status: proposto
deriva_de: [05-design/design-system/README, 05-design/design-system/componentes/3-aprovado/ProgressBar/README, 01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal (RN-ALI-CARDAPIO-020), 01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar (RN-ALI-DIARIO-022)]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-27
---

# Slider

**Barra de ajuste compacta** para mudar uma quantidade arrastando: a porção de um prato ou os gramas de um ingrediente flexível. Tem a mesma barra de 8 px do [ProgressBar](../../3-aprovado/ProgressBar/README.md), com um pegador. A diferença é o papel: o ProgressBar **mostra** quanto foi feito; o Slider **muda** um valor, por isso usa a cor de ação.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes `mfp-slider`, `__head`, `__label`, `__value`, `__number`, `__control`, `__input`, `__mark`, `__hint` em [`../../mfp-components.css`](../../mfp-components.css), seção "Alimentação".

## Anatomia

```
Arroz branco cru                       [ 80 g ]   nome e valor (tocar no valor permite digitar)
━━━━━━━━━┃━━━━━━━━━◯──────────────────            barra de 8 px, pegador de 22 px, marca da receita
Na receita: 46 g                       290 kcal   de onde partiu e o efeito
```

- **Marca:** um traço que atravessa a barra na quantidade de referência (a da receita). Arrastar para perto dela encaixa no valor exato, mesmo fora do passo.
- **Valor:** campo pequeno com a unidade. Aceita digitar acima do fim da barra; aí a barra fica cheia.
- **Linha de apoio:** a referência à esquerda e as calorias à direita, que mudam durante o arraste.

## Uso

| Valor | Faixa | Passo |
|---|---|---|
| Porção | 0,5 a 3 | 0,25 |
| Ingrediente em g ou mL | 0 a 3 vezes a receita | 5 |
| Ingrediente em unidades | 0 a 3 vezes a receita | 0,25 |

Não usar para escolher entre poucas opções ([SegmentedControl](../../3-aprovado/SegmentedControl/README.md)) nem para número sem faixa conhecida ([Field](../../3-aprovado/Field/README.md)).

## Estados

| Estado | Como aparece | Token |
|---|---|---|
| Padrão | Parte escolhida e borda do pegador na cor de ação; resto no trilho | `action-primary-bg`, `progress-track` |
| Zero | Barra vazia; a linha de apoio diz "Não entra" | — |
| Acima da barra | Barra cheia, valor digitado no campo | — |
| Foco | Anel em volta da barra ou do campo | `border-focus` |
| Desativado | 50% de opacidade (sem conexão) | — |

Nunca fica vermelho: comer mais do que a receita não é erro.

## Acessibilidade

- Papel de barra deslizante, com nome e valor falados: "Arroz branco cru, 80 g, na receita 46 g".
- Teclado: setas mudam um passo; Page Up e Page Down, cinco; Home e End, os extremos.
- Área de toque de 44 px de altura, com 8 px visíveis. O gesto só conta na horizontal, para não atrapalhar a rolagem da tela.
- Quem não consegue arrastar digita o valor no campo.
- As calorias atualizadas são anunciadas quando a pessoa solta a barra, não a cada passo.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `Slider` do Material 3 com `track` e `thumb` próprios e `semantics { stateDescription }`; `BasicTextField` no valor |
| iOS | `Slider` do SwiftUI com `accessibilityValue`; barra e pegador desenhados num `ZStack`; `TextField` com teclado decimal |
| Web | `Slider`, `SliderTrack` e `SliderThumb` do React Aria (ADR-0035) e um campo de texto; classes acima |

## Onde é usado

- `Cardapio`, estados `refeicao`, `refeicaoFlexivel` e `trocarReceita` (`RF-ALI-CARDAPIO-015`).
- `Diario`, estados `registrarFlexivel` e `editarFlexivel`, e `AdicionarAlimento`, estado `receitaFlexivel` (`RF-ALI-DIARIO-019`).
