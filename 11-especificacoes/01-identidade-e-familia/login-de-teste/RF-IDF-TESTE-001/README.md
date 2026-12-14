---
id: ESP-RF-IDF-TESTE-001
status: gerado
rf: RF-IDF-TESTE-001
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste]
afeta: [servico-identidade-familia]
atualizado: 2026-12-13
---

# RF-IDF-TESTE-001 — Criar conta de teste por API

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-TESTE-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-001--criar-conta-de-teste-por-api) · capacidade `login-de-teste` · revisão: aprovado em 2026-12-13-r17 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/login-de-teste/RF-IDF-TESTE-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-CreateTestAccount` ([CreateTestAccount.v1.json](../../../../codigo/contratos/family/commands/CreateTestAccount.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

Sem tela.
