---
id: ESP-RF-IDF-TESTE-003
status: gerado
rf: RF-IDF-TESTE-003
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# RF-IDF-TESTE-003 — Recusa no servidor fora de dev ou com o toggle desligado

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-TESTE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-003--recusa-no-servidor-fora-de-dev-ou-com-o-toggle-desligado) · capacidade `login-de-teste` · revisão: aprovado em 2026-12-13-r17 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/login-de-teste/RF-IDF-TESTE-003.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-CreateTestAccount` ([CreateTestAccount.v1.json](../../../../codigo/contratos/family/commands/CreateTestAccount.v1.json)), `QRY-GetFeatureFlags` ([GetFeatureFlags.v1.json](../../../../codigo/contratos/family/queries/GetFeatureFlags.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

Sem tela.
