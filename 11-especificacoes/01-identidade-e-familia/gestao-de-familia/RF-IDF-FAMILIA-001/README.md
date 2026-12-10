---
id: ESP-RF-IDF-FAMILIA-001
status: gerado
rf: RF-IDF-FAMILIA-001
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# RF-IDF-FAMILIA-001 — Criar a primeira família

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-FAMILIA-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-001--criar-a-primeira-família-decidido-em-2026-12-07-pq-022) · capacidade `gestao-de-familia` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/gestao-de-familia/RF-IDF-FAMILIA-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-CreateFamily` ([CreateFamily.v1.json](../../../../codigo/contratos/family/commands/CreateFamily.v1.json)), `EVT-FamilyCreated` ([FamilyCreated.v1.json](../../../../codigo/contratos/family/events/FamilyCreated.v1.json)), `EVT-MemberJoined` ([MemberJoined.v1.json](../../../../codigo/contratos/family/events/MemberJoined.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[CriarFamilia](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarFamilia/README.md) · fluxos: [01-entrada](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/01-entrada/README.md) · componentes do design system: Avatar, Banner, Button, Field, IconButton, ProgressBar, Sheet
