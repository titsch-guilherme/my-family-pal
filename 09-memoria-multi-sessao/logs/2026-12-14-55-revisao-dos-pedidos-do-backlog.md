---
status: ativo
resumo: "Revisão dos pedidos do backlog (78 itens, PR 116)"
---
# 2026-12-14 — Revisão dos pedidos do backlog

- Prompt: [98-prompt/2026-12-14-002-revisao-dos-pedidos-do-backlog.md](../../98-prompt/2026-12-14-002-revisao-dos-pedidos-do-backlog.md).
- Ferramenta nova `10-revisoes-de-requisitos/_ferramentas/revisao_backlog.py`, que reaproveita o CSS e o JS de `revisao_requisitos.py` (aprovar, rejeitar, pendente, comentário, exportar `decisoes.json`) e acrescenta um filtro por estado do backlog.
- Rodada `2026-12-14-pedidos` em `08-governanca/backlog/revisoes/2026-12-14-pedidos-do-backlog/`: 78 itens (4 de produto `BL-`, 1 pedido dentro do EP-10, 12 capacidades futuras dos requisitos, 21 do EP-14 ao EP-20, 40 de ferramentas e processo). EP-27 ficou de fora: vem do ADR-0057, não de pedido.
- BKL-001 marcado como parcial: só artefatos JSON mostram "O que mudou".
- Pendente: o responsável exportar o `decisoes.json`; as decisões mudam o estado de cada item no backlog.
