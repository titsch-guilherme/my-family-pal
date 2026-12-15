---
id: GOV-ATA-2026-12-14-REV-INI-R07
status: rascunho
deriva_de: [10-revisoes-de-requisitos/07-inicio/revisoes/2026-12-13-r07/decisoes.json]
afeta: [01-requisitos-funcionais/07-inicio, 03-arquitetura/01-sistema/02-decisoes-adr, 08-governanca/backlog/perguntas-em-aberto.md]
atualizado: 2026-12-14
---

# Ata da revisão r07 de `07-inicio` (2026-12-14)

O responsável aprovou a [rodada r07](../../10-revisoes-de-requisitos/07-inicio/revisoes/2026-12-13-r07/resumo.md) inteira na thread do Início ("r07 aprovado", 2026-12-14 12:14 UTC). A propagação foi feita com essa confirmação.

| Item | Decisão | Efeito |
|---|---|---|
| ADR-0070 (preferências do membro) | Aprovado | Status `aprovado` no front matter e no índice de ADRs. Responde também a PQ-344 (ordem da navegação só no aparelho). |
| INI-P-10 (PQ-347) | Aceita a sugestão | O passo "Falar com o assistente" aparece **não feito** até o `api-agente` servir `QRY-ListConversations`; some com o destino Assistente fora do ambiente. |
| INI-P-11 (PQ-348) | Aceita a sugestão | De 0h até 4h vale o lanche da noite **de ontem**; sem ele, a próxima refeição é o café da manhã de hoje. |
| Catálogo de textos (`ART-TEXTOS`) | Aprovado | O catálogo mudou depois que a página foi gerada (chaves de Android e iOS em `menu.rangeSameMonth` e `menu.rangeTwoMonths`, mais o que veio da `main`). A aprovação vale para a versão da rodada; a auditoria reabre o artefato na próxima rodada. |
