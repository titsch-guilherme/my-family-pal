---
id: DS-COMP-DATATABLE
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-13
aprovado_em: 2026-12-13
---

# DataTable

Tabela densa para as telas do backoffice: resultados de busca, itens do catálogo, prévia de lote, consumo do assistente, trilha de auditoria e operadores. Só no `web-admin-app` (os apps da família usam listas, `ListItem`). Responde à pergunta de densidade do web-admin (`adaptatividade.md`, pergunta 5): **mesma escala tipográfica** do design system, com linhas mais baixas (variante `--compact`) em vez de uma escala menor.

Prévia: [`preview.html`](preview.html). Classes `mfp-data-table` (`<table>`), `mfp-data-table__wrap` (rolagem horizontal), `__num`, `__muted`, `__row-link`, `__diff-old`, `__diff-new`, `__footer`; variante `--compact`.

## Variantes

| Variante | Uso | Tokens |
|---|---|---|
| Padrão | Listas com até ~50 linhas por página (busca, operadores) | `bg-surface`, `bg-subtle` (cabeçalho e hover), `border-default`, corpo `body-sm` |
| Compacta (`--compact`) | Trilha de auditoria, prévia de lote, consumo (muitas linhas) | Mesmo texto, padding 6 × 12 |
| Linha selecionada | `aria-selected="true"` na `tr` | `info-bg` |
| Diferença (antes e depois) | Prévia de lote e histórico de item | `danger-fg` riscado (antes) e `success-fg` (depois), sempre com o rótulo da coluna; a cor não é a única pista |

## Comportamento

- Cabeçalho fixo (`position: sticky`) ao rolar a tabela.
- A primeira coluna leva o link da linha (`__row-link`); a linha inteira não é clicável, para não roubar seleção de texto.
- Números alinhados à direita com algarismos tabulares (`__num`).
- Paginação e total no rodapé (`__footer`), nunca rolagem infinita: o operador precisa citar "página 2" num caso.
- Abaixo de 1024 px a tabela rola na horizontal dentro de `__wrap`.

## Acessibilidade

- `<table>` com `<caption>` (pode ser visualmente oculta) e `<th scope="col">`.
- Ordenação, quando houver, por `aria-sort` no `<th>` e botão dentro do cabeçalho.
- Estado (ativo, bloqueado) sempre em texto, com `Badge`.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Web (`web-admin-app`) | `<table>` nativa com as classes acima; dados e paginação pela API de gestão |
| Android / iOS | Não se aplica |
