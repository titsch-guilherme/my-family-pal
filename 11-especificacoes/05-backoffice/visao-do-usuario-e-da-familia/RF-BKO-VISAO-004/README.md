---
id: ESP-RF-BKO-VISAO-004
status: gerado
rf: RF-BKO-VISAO-004
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
atualizado: 2026-12-24
---

# RF-BKO-VISAO-004 — Dados do membro em cada módulo

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-VISAO-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario/README.md#rf-bko-visao-004--dados-do-membro-em-cada-módulo) · capacidade `visao-do-usuario-e-da-familia` · revisão: aprovado em 2026-12-23-r09 · registro de validação: `06-qualidade/validacoes/05-backoffice/visao-do-usuario-e-da-familia/RF-BKO-VISAO-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | bloqueada |
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | bloqueada |
| `servico-saude` | [servico-saude.md](servico-saude.md) | em implementação | bloqueada |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | bloqueada |

## Contratos (costura entre componentes)

`QRY-AdminGetMemberData` ([AdminGetMemberData.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetMemberData.v1.json), [AdminGetMemberData.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetMemberData.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `servico-alimentacao`, `servico-saude`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[FichaFamilia](../../../../05-design/telas/3-aprovado/backoffice/FichaFamilia/README.md) · fluxos: [01-atender-suporte](../../../../05-design/fluxos/3-aprovado/backoffice/01-atender-suporte/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, DataTable, Field, InlineConfirm, NavigationRail, ProgressBar, Sheet, Snackbar
