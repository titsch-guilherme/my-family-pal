---
id: ESP-RF-BKO-ACESSO-008
status: gerado
rf: RF-BKO-ACESSO-008
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores]
afeta: [web-admin-app]
atualizado: 2026-12-23
---

# RF-BKO-ACESSO-008 — Recuperar o acesso quando perde a passkey

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-ACESSO-008](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-008--recuperar-o-acesso-quando-perde-a-passkey) · capacidade `acesso-de-operadores` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/acesso-de-operadores/RF-BKO-ACESSO-008.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-AdminResetOperatorFactors` ([AdminResetOperatorFactors.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminResetOperatorFactors.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Entrar](../../../../05-design/telas/3-aprovado/backoffice/Entrar/README.md) · componentes do design system: Badge, Banner, Button, Card, Field, Sheet
