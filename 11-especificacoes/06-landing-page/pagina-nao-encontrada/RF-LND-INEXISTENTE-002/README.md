---
id: ESP-RF-LND-INEXISTENTE-002
status: gerado
rf: RF-LND-INEXISTENTE-002
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-nao-encontrada]
afeta: [web-app, landing-page]
atualizado: 2026-12-10
---

# RF-LND-INEXISTENTE-002 — Endereços reservados não usam o 404 da landing

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-LND-INEXISTENTE-002](../../../../01-requisitos-funcionais/06-landing-page/capacidades/pagina-nao-encontrada/historias-de-usuario/README.md#rf-lnd-inexistente-002--endereços-reservados-não-usam-o-404-da-landing) · capacidade `pagina-nao-encontrada` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/06-landing-page/pagina-nao-encontrada/RF-LND-INEXISTENTE-002.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |
| `landing-page` | [landing-page.md](landing-page.md) | implementada | pronta |

## Contratos (costura entre componentes)

`QRY-GetInvitePreview` ([GetInvitePreview.v1.json](../../../../codigo/contratos/family/queries/GetInvitePreview.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `web-app`, `landing-page`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Landing404](../../../../05-design/telas/2-em-revisao/landing-page/Landing404/README.md) · fluxos: [02-cookies-e-idioma](../../../../05-design/fluxos/3-aprovado/landing-page/02-cookies-e-idioma/README.md) · componentes do design system: ActionDock, Banner, Button, Checkbox, ConsentBanner, SiteFooter, SiteHeader
