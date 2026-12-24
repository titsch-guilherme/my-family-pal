---
status: ativo
resumo: "Cartões de visualização do assistente, serviço e web (RF-IA-CONVERSA-016)"
---
# 2026-12-24: cartões de visualização do assistente (RF-IA-CONVERSA-016)

- Pedido: a frente 3 do assistente ([prompt](../../98-prompt/2026-12-24-001-cartoes-de-visualizacao.md)). Faixa: DEC, DIV e PQ 1540 a 1549 (usadas: DEC-1540 e DIV-1540).
- Dois PRs: serviço (`claude/assistente-cartoes`) e web (`claude/assistente-cartoes-web`, o segundo da ordem das telas).
- Serviço: o cartão nasce da resposta da consulta (`view-cards.ts`), sai pelo campo `shown` do `ToolOutcome`, e o pedido (`turn.ts`) decide quais entram na resposta (DEC-1540).
- "Treino concluído" não entra aqui: a consulta do resumo da sessão não é exposta ao assistente. O construtor dela entra com o modo treino, em `VIEWS`.
- Pendente: teste com o modelo real (bloqueio da conta na AWS), jornadas E2E, Android e iOS.
