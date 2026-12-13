---
id: DS-COMP-NUTRITIONFACTS
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/02-alimentacao (RF-ALI-ALIMENTO-013, RF-ALI-DIARIO-012, -016, RF-ALI-RECEITA-009), 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-12
---

# NutritionFacts

Tabela de **nutrientes** na ordem e na árvore do [`ART-NUTRIENTES`](../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-nutrientes/README.md): calorias e macros em destaque (`is-core`), filhos recuados (fibras e açúcares sob carboidrato; saturada e insaturada sob gordura) e outros (colesterol, sódio, potássio). Quando algum item do dia ou da receita não informa o nutriente, o valor leva `*` e a nota "Parcial: 1 item sem este dado" (`RN-ALI-DIARIO-013`). Usada no detalhe do alimento, da receita (por porção), da refeição e em "Nutrientes do dia".

Referência de funcionalidade: "Nutritional information" do Lifesum. Diferenças: árvore do catálogo do app, unidade sempre ao lado do número, e a marca de parcial.

## Acessibilidade

- `<dl>` com `<dt>`/`<dd>`; a indentação é só visual, o rótulo diz o que é ("Saturada").
- O `*` tem a nota textual logo abaixo.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android / iOS | Lista de linhas rótulo e valor; recuo pelo nível do catálogo |
| Web | `dl` em grade de duas colunas |

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes na seção "Alimentação" de [`../../mfp-components.css`](../../mfp-components.css). **Rascunho**: não implementar antes de aprovado.
