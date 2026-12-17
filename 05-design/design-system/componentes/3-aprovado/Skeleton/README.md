---
id: DS-COMP-SKELETON
status: aprovado
deriva_de: [08-governanca/backlog/README.md (BL-APP-DADOS-01), 01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao (RF-APP-DADOS-001, RN-APP-DADOS-007), 05-design/design-system/componentes/3-aprovado/ProgressBar]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-16
aprovado_em: 2026-12-14
---

# Skeleton (esqueleto com brilho)

Enquanto os dados de uma tela chegam pela **primeira vez** (nada guardado no aparelho, `RF-APP-DADOS-001` C02), a tela desenha o **esqueleto do próprio conteúdo**: as mesmas linhas, avatares, cartões e blocos que vão aparecer, em formas neutras, com um brilho que passa da esquerda para a direita. Ele substitui as "linhas de espera" e o ProgressBar do carregamento inicial. Atualizar uma tela que já tem dados continua com o ProgressBar indeterminado no topo (`RF-APP-DADOS-001`, `-002`): o esqueleto nunca cobre dados já mostrados.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

```
(●)  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬        (▬▬)     ← linha de lista: circle + text + text-sm + chip
     ▬▬▬▬▬▬▬▬
▬▬▬▬▬▬▬▬▬▬▬▬                       ← title
[████████████████████████████]     ← block (gráfico, foto, cartão)
```

O esqueleto segue o layout real da tela em cada tamanho (Celular, Foldable, Tablet, Web): o número de linhas que cabem na primeira dobra e as colunas e espaçamentos do conteúdo.

## Variantes

| Forma | Classe | Uso |
|---|---|---|
| Contêiner | `mfp-skeleton` (coluna com `space-3`), `__row`, `__lines` | Agrupa as formas e leva o anúncio |
| Texto | `mfp-skeleton__shape--text`, `--text-sm`, `--title` | Linhas de título e meta |
| Círculo | `--circle` (40 px) | Avatar, ícone do item |
| Bloco | `--block` (96 px, `radius-md`) | Gráfico, cartão, imagem |
| Selo | `--chip` | Badge e chip de estado |

Plataformas: o Compose desenha as mesmas formas com um modificador de brilho próprio do `:core:designsystem` (sem biblioteca nova); o SwiftUI usa `.redacted(reason: .placeholder)` sobre o conteúdo de exemplo da tela, com o brilho por cima; o web usa as classes acima.

## Formatos prontos

Atualizado em 2026-12-16 (`FB-DAD-01`); aguarda reaprovação. As telas montam o esqueleto com estes formatos, para que o mesmo conteúdo tenha o mesmo esqueleto em todo módulo. Qual tela usa qual está em [Esqueleto por tela](../../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/README.md#esqueleto-por-tela).

| Formato | Composição |
|---|---|
| Lista | `row` repetido: `circle` + `text` + `text-sm`, com `chip` quando o item tem selo |
| Lista simples | `row` sem `circle` |
| Detalhe | `circle` ou `block`, `title` e linhas |
| Resumo e lista | `block` e linhas |
| Cartões | `title` e `block` repetidos, no tamanho real do cartão |
| Conversa | `block` alternando início e fim |

## Estados

| Estado | Como aparece |
|---|---|
| Carregando (padrão) | Formas em `bg-subtle` com o brilho em `bg-surface` a 70%, ciclo de 1,4 s |
| Movimento reduzido | Formas paradas, sem brilho (`prefers-reduced-motion`, "Reduzir movimento" do iOS, "Remover animações" do Android) |
| Carga rápida | Se os dados chegam em até 300 ms, o esqueleto não aparece (para não piscar) |
| Falha | O esqueleto sai e entra o estado de erro da tela (Banner ou EmptyState com "Tentar de novo"); nunca fica na tela para sempre |
| Hover, foco, desativado | Não se aplicam: não é interativo |

## Tokens usados

`bg-subtle`, `bg-surface`, `radius-sm`, `radius-md`, `radius-full`, `space-2`, `space-3`.

## Acessibilidade

- O contêiner tem `role="status"` e um rótulo do que carrega ("Carregando membros"); as formas são `aria-hidden`. O leitor de tela ouve o rótulo **uma vez**; quando os dados chegam, ouve o conteúdo (`RNF-USAB-006`).
- Android: `contentDescription` no contêiner com `liveRegion` educada; iOS: `accessibilityLabel` no contêiner e as formas com `accessibilityHidden(true)`.
- As formas não são informação: o contraste mínimo não se aplica, mas elas precisam se distinguir do fundo nos dois temas.
