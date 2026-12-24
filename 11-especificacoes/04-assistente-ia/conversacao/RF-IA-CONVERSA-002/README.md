---
id: ESP-RF-IA-CONVERSA-002
status: gerado
rf: RF-IA-CONVERSA-002
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao]
afeta: [api-agente]
atualizado: 2026-12-24
---

# RF-IA-CONVERSA-002 — Pedido em linguagem natural

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-CONVERSA-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-002--pedido-em-linguagem-natural) · capacidade `conversacao` · revisão: aprovado em 2026-12-13-r02 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/conversacao/RF-IA-CONVERSA-002.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `api-agente` | [api-agente.md](api-agente.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-SendMessage` ([SendMessage.v1.json](../../../../codigo/contratos/agent/commands/SendMessage.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `api-agente`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

Sem tela.
