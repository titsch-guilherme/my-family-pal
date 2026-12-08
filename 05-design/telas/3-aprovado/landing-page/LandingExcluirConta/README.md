---
id: TELA-LND-EXCLUIRCONTA
status: aprovado
modulo: landing-page
componentes: [SiteHeader, SiteFooter, Button, Banner, Card, ConsentBanner, Checkbox]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# Excluir conta (`/excluir-conta/`)

Protótipo: [`LandingExcluirConta.dc.html`](LandingExcluirConta.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva: redimensione a janela (celular, tablet, desktop largo). A barra "Protótipo" flutuante pode ser ocultada; `&dock=0` abre sem ela.

| | |
|---|---|
| Estados (`?state=`) | `padrao`, `consentimento`, `en-US` |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Requisitos | RF-LND-LEGAL-004, -005; RN-LND-LEGAL-005, -008; RF-IDF-AUTH-010 (o ato acontece no app) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md), [Card](../../../../design-system/componentes/2-em-revisao/Card/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md), [Checkbox](../../../../design-system/componentes/2-em-revisao/Checkbox/README.md) |
| Classes usadas | lista numerada de passos, `mfp-button--primary --lg` ("Abrir no navegador" → `/app`), `mfp-banner--warning` (único administrador), `mfp-card` (o que é excluído / o que pode ser mantido), `mfp-link` (mailto) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Conteúdo

Página **informativa** exigida pelas lojas (PQ-180): não tem formulário e não exclui nada (RN-LND-LEGAL-005).

1. Passos no app ou no navegador: Perfil → Excluir conta → entrar de novo com o Google e confirmar (reautenticação e confirmação reforçada de `RF-IDF-AUTH-010`; tela `PerfilAdulto` estado `confirmarExcluirConta`).
2. "Abrir no navegador" (primária) leva a `/app`.
3. "Não consegue entrar?": e-mail de privacidade (marcador, LND-P-03).
4. Aviso para o único administrador (Banner `--warning`, latão só aqui como atenção). A regra ainda está em aberto (pergunta 0 de `fluxos/README.md`).
5. O que é excluído / o que pode ser mantido, em dois cartões. Os prazos seguem `RN-IDF-AUTH-010` e `RNF-PRIV-006` e precisam de confirmação.

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (SiteHeader, SiteFooter, StoreBadge e Accordion ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro, em 390, 768 e 1440 px.
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
