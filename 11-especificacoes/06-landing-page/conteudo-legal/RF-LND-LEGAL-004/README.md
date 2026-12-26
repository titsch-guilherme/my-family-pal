---
id: ESP-RF-LND-LEGAL-004
status: gerado
rf: RF-LND-LEGAL-004
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal]
afeta: [web-app, landing-page]
atualizado: 2026-12-26
---

# RF-LND-LEGAL-004 — Página pública de exclusão de conta

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-LND-LEGAL-004](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-004--página-pública-de-exclusão-de-conta) · capacidade `conteudo-legal` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/06-landing-page/conteudo-legal/RF-LND-LEGAL-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |
| `landing-page` | [landing-page.md](landing-page.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-DeleteUserAccount` ([DeleteUserAccount.v1.json](../../../../codigo/contratos/family/commands/DeleteUserAccount.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `web-app`, `landing-page`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[LandingExcluirConta](../../../../05-design/telas/3-aprovado/landing-page/LandingExcluirConta/README.md) · fluxos: [01-visitante-ate-o-app](../../../../05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/README.md) · componentes do design system: ActionDock, Banner, Button, Card, Checkbox, ConsentBanner, SiteFooter, SiteHeader
