---
id: DS-COMP-STOREBADGE
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/marca/README, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-09
aprovado_em: 2026-12-09
---
# StoreBadge

Marcador dos **selos oficiais** das lojas ("Disponível no Google Play", "Baixar na App Store"). Promove a moldura `proto-store-badge` do protótipo de convite ([ConviteWeb](../../../../telas/3-aprovado/identidade-e-familia/ConviteWeb/README.md)) a componente, porque a landing usa o par em várias páginas. **Rascunho.**

Prévia: [`preview.html`](preview.html). Classes `mfp-store-badges` (grupo) e `mfp-store-badge` (`__icon`, `__small`).

## Regra principal

Em produção, **o selo é a arte oficial** de cada loja (Google Play badge e "Download on the App Store"), no idioma da página, sem recolorir nem redesenhar, seguindo as diretrizes de marca do Google e da Apple. Este componente define **só o espaço**: altura de 54 px, cantos `radius-md`, espaçamento entre os dois e quebra de linha. O desenho em `bg-inverse` existe para o protótipo.

## Anatomia

`[ícone 26 px] [linha pequena 11 px / nome da loja 17 px]`, mínimo 160 px de largura, até 224 px; os dois dividem a linha e quebram quando não cabem.

## Estados

Padrão, hover (camada de 12% de `text-inverse`), foco (anel global). Sem estado desativado: se a loja ainda não tem o app, o selo não aparece (ver o estado `lista-de-espera`, padrão, da [LandingInicio](../../../../telas/2-em-revisao/landing-page/LandingInicio/README.md)).

## Tokens usados

`bg-inverse`, `text-inverse`, `radius-md`, `size-control-lg`, `space-3`, `space-4`.

## Acessibilidade

- O link tem nome acessível completo ("Baixar o My Family Pal no Google Play").
- Texto no selo é texto real enquanto for marcador; a arte oficial terá `alt` equivalente.
- Rosé e latão nunca aparecem no selo.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Web (landing-page, página `/invite/{token}`) | `<a>` com a imagem oficial; link direto da loja da plataforma detectada, ou os dois |
| Android / iOS | Não se aplica |

## Pontos a confirmar

- Links finais das lojas (dependem da publicação dos apps) e se a página mostra só o selo da plataforma detectada.
