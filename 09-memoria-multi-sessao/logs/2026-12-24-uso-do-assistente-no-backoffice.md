---
status: ativo
---
# 2026-12-24: Uso do assistente no backoffice (módulo 05, frente C)

- Pedido: implementar `RF-BKO-USOIA-001` a `-008` em paralelo com as outras frentes do backoffice ([prompt](../../98-prompt/2026-12-24-003-uso-do-assistente-no-backoffice.md)).
- r40 aprovada em 2026-12-24 11:22 UTC (DIV-1440, DEC-1440): a tela aprovada não mostrava parte do que os requisitos pedem. DIV-1441 acertou os contratos de consulta com a tela.
- Telas de visão do mês, teto e limites, e exceções no `web-admin-app` (`assistant-monitoring`). "Salvar" usa dois comandos, um do teto e um dos limites; se o segundo falha, a tela diz o que ficou salvo.
- O papel do operador chega às rotas dos módulos pelo contexto do `Outlet` do `AdminLayout`.
- DEC-1441 deixa `RF-BKO-USOIA-005` C01 e `-002` C04 para os próximos PRs da frente.
- DIV-1442: `<sc-if>` dentro de `<table>` não funciona no protótipo aberto por arquivo, como faz a comparação de design; use `display`. As tabelas de MCP, pausas e confirmações ainda têm `<sc-for>` e `<sc-if>` dentro de `<table>`: conferir antes de comparar.
- Até o serviço de gestão do `api-agente` entrar, em dev as três abas mostram o erro de carga (ADR-0067).
- Falta: o serviço, com o `@mfp/admin-kit`; pausas, alertas e o cartão da ficha da família (`-003`, `-005` C01, `-007`); confirmações (`-008`); jornadas E2E depois do deploy em dev.
- Antes do `-007`: `AdminListAssistantControls.alerts` precisa trazer o limiar e a janela do alerta.
- Faixas: DEC e DIV 1440 a 1459 (usadas DEC-1440 e 1441, DIV-1440 a 1443), rodadas r40 a r49.
