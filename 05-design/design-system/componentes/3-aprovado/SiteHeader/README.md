---
id: DS-COMP-SITEHEADER
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/marca/README, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2027-01-02
aprovado_em: 2027-01-02
---
# SiteHeader

Cabeçalho das páginas públicas de `my-family-pal.com` (landing-page). Não é a [TopBar](../TopBar/README.md) do app: aqui há navegação entre páginas, troca de idioma e a entrada no web-app. **Rascunho**, criado para as telas de [`landing-page`](../../../../telas/landing-page.md).

Prévia: [`preview.html`](preview.html) (claro e escuro). Classes em [`../../mfp-components.css`](../../mfp-components.css), seção "Site público".

## Anatomia

```
[Pular para o conteúdo]  (só aparece com foco do teclado)
[Logotipo oficial]  Recursos  Como funciona  Privacidade  Perguntas   (globo) English   [Entrar]
                    /features/ /#how-it-works /privacy/ /#faq
                    └ só em ≥ 840                               └ ≥ 600          └ Button --secondary --sm
compact/medium: [Logotipo]  ......  [Entrar] [menu]  →  painel com a navegação e o idioma
```

1. **Pular para o conteúdo** (`__skip`): primeiro elemento focável; leva a `#content` (`<main>`).
2. **Logotipo** (`mfp-brand-logo` + `__brand`): os SVGs oficiais de [`marca/logotipo/`](../../../../marca/logotipo/), `logotipo-horizontal.svg` no claro e `logotipo-horizontal-escuro.svg` no escuro (dois `<img>`, um visível por tema, seguindo `data-theme` ou `prefers-color-scheme`). 36 px de altura em compact, 40 px a partir de 600 (mínimo da marca: 24 px). Nunca redesenhado em HTML.
3. **Navegação** (`__nav`, `__list`, `__link`): Recursos (`/features/`), Como funciona (`/#how-it-works`), Privacidade (`/privacy/`), Perguntas (`/#faq`); em pt-BR, os mesmos caminhos com o prefixo `/pt-br/`. Os rótulos seguem o idioma da página; os endereços são sempre em inglês. link atual com `aria-current="page"`, em negrito e sublinhado de 2 px na cor de ação (abeto).
4. **Idioma** (`__lang`): mostra o **outro** idioma pelo próprio nome ("English" / "Português"), com `lang` correto e ícone de globo. No protótipo troca o estado; em produção é um link para a mesma página e a mesma âncora no outro idioma (`hreflang`): `/features/` ⇄ `/pt-br/features/`.
5. **Entrar**: `mfp-button--secondary --sm` (abeto claro), para não competir com a ação principal da página. Leva a `/app`.
6. **Menu** (`__menu`, `mfp-icon-button`): só abaixo de 840; `aria-expanded` + `aria-controls`; abre o painel (`__panel`) com os mesmos links e o idioma, em alvos de 48 px.

## Estados

| Estado | Como aparece |
|---|---|
| Link padrão / hover | Texto primário / camada `state-hover` em pílula |
| Link atual | `aria-current="page"`: negrito + sublinhado `action-primary-bg` |
| Foco | Anel global `border-focus` (2 px, afastado 2 px) |
| Menu aberto | Ícone vira "fechar", `aria-expanded="true"`, painel abaixo da barra |
| Pré-lançamento | "Entrar" some (não há app para entrar) |

## Tokens usados

`bg-app`, `border-default`, `text-primary`, `text-secondary`, `state-hover`, `action-primary-bg`, `bg-inverse`/`text-inverse` (pular para o conteúdo), `size-top-bar`, `size-touch-min`, `size-touch-comfortable`, `size-content-max`, `layout-margin-*`, `radius-full`, `radius-md`.

## Acessibilidade

- `<header>` (landmark banner) com `<nav aria-label>`; um só `<h1>` fica na página, não no cabeçalho.
- Link "Pular para o conteúdo" visível no foco.
- Logotipo com nome acessível no link ("My Family Pal, início"); as imagens têm `alt=""`.
- Botão de idioma com `lang` do idioma de destino e `aria-label` escrito nesse idioma.
- Fixo no topo (`position: sticky`) com 64 px: as seções usam `scroll-margin-top` para âncoras não ficarem escondidas.

## Tema escuro e telas grandes

Papéis semânticos trocam sozinhos; o logotipo troca de arquivo. Largura máxima do conteúdo = `size-content-max` + margens.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Web (landing-page, React pré-renderizado) | Componente em `@mfp/ui` (ou na própria landing), sem JS obrigatório para os links; o menu compacto pode usar `<details>` para funcionar sem hidratação |
| Android / iOS | Não se aplica |

## Pontos a confirmar

- Detecção do idioma pelo navegador (internacionalizacao.md, pergunta 3). A estrutura de URL está decidida: caminhos em inglês, en-US sem prefixo e pt-BR em `/pt-br/` (rodada r01 da landing, 2026-12-08).
- "Entrar" no cabeçalho no modo lista de espera (estado de lançamento da landing), para quem já foi convidado a testar.
