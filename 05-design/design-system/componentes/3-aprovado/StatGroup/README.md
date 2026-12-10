---
id: DS-COMP-STATGROUP
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
aprovado_em: 2026-12-10
---

# StatGroup

Grupo de **números de destaque** com rótulo, usado no resumo do treino (duração, volume, séries, recordes; `RF-SAU-EXECUCAO-007`). Duas colunas no celular e quatro a partir do foldable (regra da tela, por `@container`). **Rascunho.**

Prévia: [`preview.html`](preview.html). Classes `mfp-stat-group` (`<dl>`), `mfp-stat` (`--accent`).

## Variantes

| Variante | Uso | Tokens |
|---|---|---|
| Padrão | Número neutro | `bg-subtle`, `text-secondary` (rótulo), `text-primary` (valor, Fraunces 22 px) |
| Acento | Conquista (recordes) | `accent-bg`, `accent-fg` (rosé como acento afetivo, regra do design system) |

## Acessibilidade

- `<dl>` com `<dt>` (rótulo) e `<dd>` (valor); unidade sempre no texto ("58 min", "6.418 kg").
- O acento é reforço; o rótulo "Recordes" diz o que é.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android / iOS | Grade de cartões pequenos; valores com `FontFeature` tabular |
| Web | `<dl>` em grade |
