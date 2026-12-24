---
status: ativo
resumo: "Cartões de visualização do assistente, serviço e web (RF-IA-CONVERSA-016)"
---
# 2026-12-24: cartões de visualização do assistente (RF-IA-CONVERSA-016)

- Pedido: a frente 3 do assistente ([prompt](../../98-prompt/2026-12-24-001-cartoes-de-visualizacao.md)). Faixa: DEC, DIV e PQ 1540 a 1549 (usadas: DEC-1540 e DIV-1540).
- Dois PRs: serviço (`claude/assistente-cartoes`) e web (`claude/assistente-cartoes-web`, o segundo da ordem das telas).
- Serviço: o cartão nasce da resposta da consulta (`view-cards.ts`), sai pelo campo `shown` do `ToolOutcome`, e o pedido (`turn.ts`) decide quais entram na resposta (DEC-1540).
- "Treino concluído" não entra aqui: a consulta do resumo da sessão não é exposta ao assistente. O construtor dela entra com o modo treino, em `VIEWS`.
- Web: `ViewCard` em `@mfp/ui` e `ViewCardView` no módulo `assistant` desenham os seis tipos; 24 telas novas com 97% ou mais do protótipo. "Começar treino" abre a execução; quem liga o botão ao modo treino é a frente dele.
- Número de pessoas no cartão do cardápio: falta o texto no catálogo (`PQ-1540`).
- Pendente: teste com o modelo real (bloqueio da conta na AWS), jornadas E2E, Android e iOS.
- Depois da revisão do PR 511, um PR com as três pendências dela: a consulta repetida depois de uma alteração traz o dado novo (DEC-1541); o cartão do cardápio diz o número de pessoas (DIV-1542); e a jornada E2E `04-assistente-ia/02-cartoes-de-visualizacao` cobre C05, C06 e C07 no web. A jornada nunca rodou: espera o modelo real. A matriz `cobertura-e2e.json` do módulo 04 está na branch da jornada 01 (`claude/assistente-e2e`), e é lá que os três casos passam a `coberto`.
