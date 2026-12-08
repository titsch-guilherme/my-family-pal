---
id: TELA-LND-404
status: rascunho
modulo: landing-page
componentes: [SiteHeader, SiteFooter, Button, ConsentBanner, Banner, Checkbox]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-08
---

# Página não encontrada (404)

Protótipo: [`Landing404.dc.html`](Landing404.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva: redimensione a janela (celular, tablet, desktop largo). A barra "Protótipo" flutuante pode ser ocultada; `&dock=0` abre sem ela.

| | |
|---|---|
| Estados (`?state=`) | `padrao`, `en-US` |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Requisitos | RF-LND-INEXISTENTE-001 (o -002, prefixos reservados, não é tela) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/1-rascunho/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/1-rascunho/SiteFooter/README.md), [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [ConsentBanner](../../../../design-system/componentes/2-em-revisao/ConsentBanner/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md), [Checkbox](../../../../design-system/componentes/2-em-revisao/Checkbox/README.md) |
| Classes usadas | `mfp-button--primary --lg` ("Ir para o início"), `mfp-button--outline --lg` ("Ver os recursos") |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Conteúdo

"Esta página não está aqui." com o motivo provável, uma dica para quem chegou por um **link de convite incompleto** (os convites começam com `my-family-pal.com/invite/`) e dois caminhos de volta. Ao lado, uma porta de armário vazia (contorno tracejado) e uma bola rosé fora do lugar: ilustração de marca, decorativa (`aria-hidden`). O "Erro 404" aparece só como texto pequeno, sem número gigante. Cabeçalho e rodapé completos (RN-LND-INICIO-014).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (SiteHeader, SiteFooter, StoreBadge e Accordion ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro, em 390, 768 e 1440 px.
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
