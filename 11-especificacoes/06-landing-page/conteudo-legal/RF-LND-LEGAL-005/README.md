---
id: ESP-RF-LND-LEGAL-005
status: gerado
rf: RF-LND-LEGAL-005
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal]
afeta: [app-android, app-ios, web-app, landing-page]
atualizado: 2026-12-10
---

# RF-LND-LEGAL-005 — Endereços legais estáveis para apps e lojas

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-LND-LEGAL-005](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-005--endereços-legais-estáveis-para-apps-e-lojas) · capacidade `conteudo-legal` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/06-landing-page/conteudo-legal/RF-LND-LEGAL-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | implementada | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | implementada | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |
| `landing-page` | [landing-page.md](landing-page.md) | implementada | pronta |

## Contratos (costura entre componentes)

—

## Ordem e paralelismo

Sem contrato: os componentes (`app-android`, `app-ios`, `web-app`, `landing-page`) são independentes entre si.

## Design

[LandingExcluirConta](../../../../05-design/telas/2-em-revisao/landing-page/LandingExcluirConta/README.md), [LandingPrivacidade](../../../../05-design/telas/2-em-revisao/landing-page/LandingPrivacidade/README.md) · fluxos: [02-cookies-e-idioma](../../../../05-design/fluxos/3-aprovado/landing-page/02-cookies-e-idioma/README.md) · componentes do design system: Accordion, ActionDock, Banner, Button, Card, Checkbox, ConsentBanner, SiteFooter, SiteHeader
