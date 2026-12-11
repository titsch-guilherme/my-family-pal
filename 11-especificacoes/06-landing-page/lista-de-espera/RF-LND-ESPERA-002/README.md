---
id: ESP-RF-LND-ESPERA-002
status: gerado
rf: RF-LND-ESPERA-002
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera]
afeta: [landing-page]
atualizado: 2026-12-10
---

# RF-LND-ESPERA-002 — Inscrever o e-mail

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-LND-ESPERA-002](../../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario/README.md#rf-lnd-espera-002--inscrever-o-e-mail) · capacidade `lista-de-espera` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/06-landing-page/lista-de-espera/RF-LND-ESPERA-002.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `landing-page` | [landing-page.md](landing-page.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-JoinWaitlist` ([JoinWaitlist.v1.json](../../../../codigo/contratos/waitlist/commands/JoinWaitlist.v1.json)), `EVT-WaitlistSignupRequested` ([WaitlistSignupRequested.v1.json](../../../../codigo/contratos/waitlist/events/WaitlistSignupRequested.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `landing-page`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[LandingInicio](../../../../05-design/telas/2-em-revisao/landing-page/LandingInicio/README.md), [LandingListaDeEspera](../../../../05-design/telas/2-em-revisao/landing-page/LandingListaDeEspera/README.md), [LandingRecursos](../../../../05-design/telas/2-em-revisao/landing-page/LandingRecursos/README.md) · fluxos: [01-visitante-ate-o-app](../../../../05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/README.md), [03-lista-de-espera](../../../../05-design/fluxos/3-aprovado/landing-page/03-lista-de-espera/README.md) · componentes do design system: Accordion, ActionDock, Avatar, Badge, Banner, Button, Card, ChatBubble, Checkbox, Chip, Composer, ConfirmCard, ConsentBanner, Field, IconButton, ListItem, MealCard, ProgressBar, SiteFooter, SiteHeader, StoreBadge
