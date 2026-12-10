---
id: ESP-RF-IDF-AUTH-011
status: gerado
rf: RF-IDF-AUTH-011
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# RF-IDF-AUTH-011 — Aceitar Termos de Uso e Política de Privacidade no primeiro acesso

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-AUTH-011](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-011--aceitar-termos-de-uso-e-política-de-privacidade-no-primeiro-acesso) · capacidade `autenticacao-google` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-011.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-RegisterUserAccount` ([RegisterUserAccount.v1.json](../../../../codigo/contratos/family/commands/RegisterUserAccount.v1.json)), `QRY-GetMyContext` ([GetMyContext.v1.json](../../../../codigo/contratos/family/queries/GetMyContext.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Termos](../../../../05-design/telas/3-aprovado/identidade-e-familia/Termos/README.md) · fluxos: [01-entrada](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/01-entrada/README.md) · componentes do design system: Banner, Button, ListItem
