---
id: TELA-LND-404
status: aprovado
modulo: landing-page
componentes: [SiteHeader, SiteFooter, Button, ConsentBanner, Banner, Checkbox]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# Página não encontrada (404)

Protótipo: [`Landing404.dc.html`](Landing404.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva: redimensione a janela (celular, tablet, desktop largo). A barra "Protótipo" flutuante pode ser ocultada; `&dock=0` abre sem ela.

| | |
|---|---|
| Estados (`?state=`) | `padrao`, `en-US`, `rotas-reservadas` (anotação do protótipo: endereços que nunca chegam a este 404) |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Requisitos | RF-LND-INEXISTENTE-001; RF-LND-INEXISTENTE-002 (rotas reservadas não usam este 404: estado `rotas-reservadas`) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md), [Checkbox](../../../../design-system/componentes/2-em-revisao/Checkbox/README.md) |
| Classes usadas | `mfp-button--primary --lg` ("Ir para o início"), `mfp-button--outline --lg` ("Ver os recursos") |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Conteúdo

"Esta página não está aqui." com o motivo provável, uma dica para quem chegou por um **link de convite incompleto** (os convites começam com `my-family-pal.com/invite/`) e dois caminhos de volta. Ao lado, uma porta de armário vazia (contorno tracejado) e uma bola rosé fora do lugar: ilustração de marca, decorativa (`aria-hidden`). O "Erro 404" aparece só como texto pequeno, sem número gigante. Cabeçalho e rodapé completos (RN-LND-INICIO-014).

## Rotas reservadas (RF-LND-INEXISTENTE-002)

O estado `rotas-reservadas` acrescenta, abaixo da página, um quadro tracejado marcado "Anotação do protótipo (não faz parte da página)" com os endereços que **nunca** mostram este 404 (RN-LND-INEXISTENTE-003) e para onde vão:

| Endereço | Destino |
|---|---|
| `/invite/{token}` | Página de convite ([ConviteWeb](../../../2-em-revisao/identidade-e-familia/ConviteWeb/README.md)), mesmo com token inválido ou vencido |
| `/app` e `/app/*` | Web-app ([Login](../../../2-em-revisao/identidade-e-familia/Login/README.md)); ele trata as próprias rotas inexistentes |
| `/api/*`, `/agent/*` | Erro próprio da API e do agente, sem página HTML da landing |
| `/.well-known/*` | Arquivos de verificação (App Links, Universal Links) |
| `/privacidade/`, `/termos/`, `/excluir-conta/` | Endereços legais estáveis; se um mudar, o antigo redireciona de forma permanente (RF-LND-LEGAL-005), nunca cai no 404 |

Essas rotas também não ganham prefixo de idioma (RN-LND-IDIOMA-003).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (SiteHeader, SiteFooter, StoreBadge e Accordion ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro, em 390, 768 e 1440 px.
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
