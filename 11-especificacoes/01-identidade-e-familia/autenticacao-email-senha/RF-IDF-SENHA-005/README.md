---
id: ESP-RF-IDF-SENHA-005
status: gerado
rf: RF-IDF-SENHA-005
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# RF-IDF-SENHA-005 — Regras de senha

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-SENHA-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-005--regras-de-senha) · capacidade `autenticacao-email-senha` · revisão: aprovado em 2026-12-13-r24 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-SignUpWithPassword` ([SignUpWithPassword.v1.json](../../../../codigo/contratos/family/commands/SignUpWithPassword.v1.json)), `CMD-ConfirmPasswordReset` ([ConfirmPasswordReset.v1.json](../../../../codigo/contratos/family/commands/ConfirmPasswordReset.v1.json)), `CMD-ChangePassword` ([ChangePassword.v1.json](../../../../codigo/contratos/family/commands/ChangePassword.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[CodigoEmail](../../../../05-design/telas/3-aprovado/identidade-e-familia/CodigoEmail/README.md), [CriarConta](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarConta/README.md), [TrocarSenha](../../../../05-design/telas/3-aprovado/identidade-e-familia/TrocarSenha/README.md) · componentes do design system: Banner, Button, Checkbox, Field, IconButton
