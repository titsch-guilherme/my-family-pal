---
id: ESP-RF-BKO-ACESSO-009
status: gerado
rf: RF-BKO-ACESSO-009
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores]
afeta: [servico-backoffice, web-admin-app]
atualizado: 2026-12-24
---

# RF-BKO-ACESSO-009 — Operador de teste, só em dev

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-ACESSO-009](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-009--operador-de-teste-só-em-dev) · capacidade `acesso-de-operadores` · revisão: aprovado em 2026-12-24-r14 · registro de validação: `06-qualidade/validacoes/05-backoffice/acesso-de-operadores/RF-BKO-ACESSO-009.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-backoffice` | [servico-backoffice.md](servico-backoffice.md) | a atualizar | bloqueada |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | bloqueada |

## Contratos (costura entre componentes)

`CMD-CreateTestOperator` ([CreateTestOperator.v1.json](../../../../codigo/contratos/backoffice/commands/CreateTestOperator.v1.json)), `CMD-DeleteTestOperator` ([DeleteTestOperator.v1.json](../../../../codigo/contratos/backoffice/commands/DeleteTestOperator.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-backoffice`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-backoffice` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

Sem tela.
