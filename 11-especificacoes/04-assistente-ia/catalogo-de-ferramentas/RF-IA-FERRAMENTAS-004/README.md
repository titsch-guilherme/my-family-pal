---
id: ESP-RF-IA-FERRAMENTAS-004
status: gerado
rf: RF-IA-FERRAMENTAS-004
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas]
afeta: [api-agente]
atualizado: 2026-12-24
---

# RF-IA-FERRAMENTAS-004 — Ferramentas visíveis conforme o papel do usuário

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-FERRAMENTAS-004](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario/README.md#rf-ia-ferramentas-004--ferramentas-visíveis-conforme-o-papel-do-usuário) · capacidade `catalogo-de-ferramentas` · revisão: aprovado em 2026-12-13-r02 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/catalogo-de-ferramentas/RF-IA-FERRAMENTAS-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `api-agente` | [api-agente.md](api-agente.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`QRY-GetMyContext` ([GetMyContext.v1.json](../../../../codigo/contratos/family/queries/GetMyContext.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `api-agente`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

Sem tela.
