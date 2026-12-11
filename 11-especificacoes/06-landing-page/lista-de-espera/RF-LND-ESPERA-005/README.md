---
id: ESP-RF-LND-ESPERA-005
status: gerado
rf: RF-LND-ESPERA-005
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera]
afeta: [landing-page]
atualizado: 2026-12-10
---

# RF-LND-ESPERA-005 — Sair da lista

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-LND-ESPERA-005](../../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario/README.md#rf-lnd-espera-005--sair-da-lista) · capacidade `lista-de-espera` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/06-landing-page/lista-de-espera/RF-LND-ESPERA-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `landing-page` | [landing-page.md](landing-page.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-LeaveWaitlist` ([LeaveWaitlist.v1.json](../../../../codigo/contratos/waitlist/commands/LeaveWaitlist.v1.json)), `EVT-WaitlistEntryRemoved` ([WaitlistEntryRemoved.v1.json](../../../../codigo/contratos/waitlist/events/WaitlistEntryRemoved.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `landing-page`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[EmailListaDeEspera](../../../../05-design/telas/3-aprovado/landing-page/EmailListaDeEspera/README.md), [LandingListaDeEspera](../../../../05-design/telas/2-em-revisao/landing-page/LandingListaDeEspera/README.md) · fluxos: [03-lista-de-espera](../../../../05-design/fluxos/3-aprovado/landing-page/03-lista-de-espera/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Checkbox, ConsentBanner, Field, SiteFooter, SiteHeader, StoreBadge
