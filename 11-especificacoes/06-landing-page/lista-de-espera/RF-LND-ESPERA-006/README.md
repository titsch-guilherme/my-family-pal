---
id: ESP-RF-LND-ESPERA-006
status: gerado
rf: RF-LND-ESPERA-006
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera]
afeta: [landing-page]
atualizado: 2026-12-10
---

# RF-LND-ESPERA-006 — Fim do modo lista de espera e retenção da inscrição

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-LND-ESPERA-006](../../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario/README.md#rf-lnd-espera-006--fim-do-modo-lista-de-espera-e-retenção-da-inscrição) · capacidade `lista-de-espera` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/06-landing-page/lista-de-espera/RF-LND-ESPERA-006.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `landing-page` | [landing-page.md](landing-page.md) | implementada | pronta |

## Contratos (costura entre componentes)

nenhum (aviso de lançamento e contratos `*LaunchNotice*` reservados para requisito futuro, PQ-238)

## Ordem e paralelismo

Sem contrato: os componentes (`landing-page`) são independentes entre si.

## Design

[EmailListaDeEspera](../../../../05-design/telas/3-aprovado/landing-page/EmailListaDeEspera/README.md), [LandingListaDeEspera](../../../../05-design/telas/2-em-revisao/landing-page/LandingListaDeEspera/README.md) · fluxos: [03-lista-de-espera](../../../../05-design/fluxos/3-aprovado/landing-page/03-lista-de-espera/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Checkbox, ConsentBanner, Field, SiteFooter, SiteHeader, StoreBadge
