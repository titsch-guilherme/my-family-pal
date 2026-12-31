---
status: ativo
data: 2026-12-31
resumo: "Calendário da família no serviço de Tarefas (RF-TAR-CALENDARIO-001, 002, 003, 005, 006 e 007): criar, editar e excluir eventos, período, detalhe e busca"
pedido: 98-prompt/2026-12-31-finalizar-tarefas.md
---

# 2026-12-31: calendário da família no serviço de Tarefas

- O código de 2026-12-24 foi trazido para cima da `main`, com o que a revisão do PR 664 mudou em `changes.ts`.
- Um evento é um documento só. As repetições são calculadas na leitura, como nas tarefas (ADR-0087).
- "Só este" grava uma exceção no evento; "este e os próximos" encerra a repetição na véspera e começa outro evento.
- Fica fora: agendas por link e do Google (`RF-TAR-AGENDA`), lembretes de evento e as telas, que vêm em PRs seguintes. O módulo segue escondido (`DEC-1257`).
