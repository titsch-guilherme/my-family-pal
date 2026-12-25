---
id: MEM-LOG-2026-12-06-02
iteracao: 02
status: ativo
data: 2026-12-06
executado_por: responsável + agente de IA — reconstruído do git em 2026-12-07
pedido: 98-prompt/2026-12-07-001-initial-review.md (bloco <segunda_iteracao>)
atualizado: 2026-12-07
resumo: "Estrutura de pastas, AGENTS.md, visão inicial"
---

# Iteração 02 — Estrutura de pastas, AGENTS.md e visão inicial

> Log reconstruído a partir do histórico do git (commits `9655b23` e `dc5c7ee`).

## Pedido

Criar uma estrutura hierárquica (macro → micro), flexível, para todas as informações funcionais e não funcionais do app. Componentes planejados: apps Android (Kotlin) e iOS (Swift), web-app, web-admin-app (React), microsserviços CQRS e uma API de agente isolada.

## O que foi feito

| Pasta | Mudança |
|---|---|
| raiz | Pastas `00-visao` a `08-governanca`, `README.md`, `AGENTS.md` (hierarquia, invariantes, convenções, regras para agentes), `GEMINI.md`, configuração de MCP e CodeGraph |
| `00-visao/README.md` | Draft da visão com perguntas em aberto |
| `01`, `02`, `04` | Módulos, atributos e componentes como stubs, com templates |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Hierarquia de níveis 0–4 e governança | Responsável + agente | `AGENTS.md` §2 |
| Invariantes: nativo Kotlin/Swift, admin React, CQRS, api-agente isolada, AI Native | Responsável | `AGENTS.md` §1 |
