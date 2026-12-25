---
id: MEM-LOG-2026-12-06-01
iteracao: 01
status: ativo
data: 2026-12-06
executado_por: responsável + Claude (claude.ai) — reconstruído do git em 2026-12-07
pedido: 98-prompt/2026-12-07-001-initial-review.md (bloco <primeira_iteracao>)
atualizado: 2026-12-07
resumo: "Ideia do produto e protótipo inicial"
---

# Iteração 01 — Ideia do produto e protótipo inicial

> Log reconstruído a partir do histórico do git (commit `f5996d7`) e do texto da primeira iteração. Detalhes finos podem faltar.

## Pedido

Desenhar o app "My Family Pal": hub do dia a dia da família, começando por alimentação (cardápio semanal único da família, receitas, alimentos com código de barras, metas de macros por membro) e saúde (treinos, objetivos, progresso). AI Native (tudo pelo assistente). Login Google; convite por e-mail, SMS ou WhatsApp.

## O que foi feito

| Pasta | Mudança |
|---|---|
| `05-design/prototipos/0-prototipo-inicial` | 10 telas `.dc.html` (Login, Convite, Início, Assistente, Cardápio, Receitas, Alimento, Família, Saúde, Objetivo) com runtime próprio |
| `03-arquitetura/README.md` | Draft inicial: estrutura, princípios, template de ADR, decisões a tomar |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Módulos iniciais: alimentação e saúde | Responsável | `00-visao` |
| Login Google; AI Native | Responsável | `AGENTS.md` (invariantes) |

## Observações para a próxima sessão

O protótipo usa cores antigas (verde `#2F6B4F`), substituídas pela paleta do design system na iteração 03.
