---
id: DS-COMP-SITEFOOTER
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/marca/README, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---
# SiteFooter

Rodapé das páginas públicas, sobre a faixa da marca (`bg-brand`, sálvia escura, o "armário" que fecha a página). **Rascunho**, criado para [`landing-page`](../../../../telas/landing-page.md).

Prévia: [`preview.html`](preview.html). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

1. **Marca:** `logotipo-horizontal-escuro.svg` (nome claro) nos dois temas, porque o fundo é sempre escuro; assinatura em Fraunces ("A rotina da família, num só lugar." / "The family routine, all in one place.").
2. **Colunas** (`__cols`): Produto, Legal, Idioma. Cada uma é um `<nav aria-labelledby>`.
3. **Legal:** Política de privacidade (`/privacy/`), Termos de uso (`/terms/`), Excluir sua conta (`/delete-account/`), com o prefixo `/pt-br/` em pt-BR e os mesmos caminhos em inglês, e o botão **Preferências de cookies**, que reabre o [ConsentBanner](../ConsentBanner/README.md).
4. **Idioma:** os dois idiomas pelo nome, com `lang` e `aria-current="true"` no atual.
5. **Linha legal** (`__legal`): direitos e a frase "não faz orientação médica nem nutricional".

## Estados

| Estado | Como aparece |
|---|---|
| Link | Texto `text-on-brand`, sublinhado a 45% |
| Hover / atual | Sublinhado cheio; atual também em negrito |
| Foco | Anel em `text-on-brand` (o `border-focus` some sobre a faixa sálvia) |

## Tokens usados

`bg-brand`, `text-on-brand`, `font-display`, `size-touch-min`, `size-content-max`, `layout-margin-*`, `space-*`.

## Acessibilidade

- `<footer>` (contentinfo). Contraste `text-on-brand` sobre `bg-brand`: 7,93 (claro) e 10,73 (escuro).
- Alvos de 44 px de altura em cada link.
- Botões (cookies, idioma) são `<button>`, não links, porque não navegam.

## Tema escuro e telas grandes

`bg-brand` vira `salvia-800` no escuro. Em ≥ 840 a marca fica à esquerda (5/12) e as colunas à direita (7/12); em compact, duas colunas de links.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Web (landing-page; o web-app pode reaproveitar só a parte legal) | Componente React estático |
| Android / iOS | Não se aplica |
