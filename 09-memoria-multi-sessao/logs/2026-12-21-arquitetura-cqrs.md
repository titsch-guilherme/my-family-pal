---
status: ativo
resumo: "Arquitetura do CQRS: desenho draw.io e narrativa elo por elo, com as divergências entre documento e código"
---
# 2026-12-21: Arquitetura do CQRS, desenho e narrativa

- Pedido: visão detalhada do CQRS em draw.io e narrativa, com cada elo da cadeia ([prompt](../../98-prompt/2026-12-21-001-arquitetura-cqrs.md)).
- Criados em `03-arquitetura/02-por-componente/servicos-cqrs`: [`diagramas/cqrs-detalhado.drawio`](../../03-arquitetura/02-por-componente/servicos-cqrs/diagramas/README.md) (4 páginas) e [`narrativa-cqrs.md`](../../03-arquitetura/02-por-componente/servicos-cqrs/narrativa-cqrs.md) (34 elos, com a mesma numeração).
- Fonte: código dos serviços, `service-kit` e IaC. Nenhuma conta AWS foi consultada.
- A seção 10 da narrativa lista 8 divergências entre documento e código, e a falta de DLQ na entrega da regra para a fila. Nada foi corrigido; falta o responsável decidir caso a caso.
