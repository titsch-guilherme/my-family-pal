---
status: ativo
data: 2026-12-31
resumo: "Estrelas e recompensas no web (RF-TAR-ESTRELA-001 a 006), quarta das cinco PRs do web de Tarefas; aviso de caixa cheia também na segunda tentativa"
pedido: 98-prompt/2026-12-31-finalizar-tarefas.md
---

# 2026-12-31: estrelas e recompensas no web

- O código de 2026-12-25 foi trazido para cima do PR 1102, com as correções da revisão dele.
- Achado 4 da revisão do PR 1102: com a caixa cheia e uma falha ao criar a tarefa, o aviso agora aparece também na segunda tentativa.
- `04-dados` e `03-cqrs-e-eventos` passam a dizer que o código guarda o arquivo de eventos por 365 dias em `prod`. A proposta de retenção é de 30, e o prazo de `prod` ainda precisa da decisão do responsável.
- As capturas de todas as telas ficam para a quinta PR (`DEC-1257`). No ensaio, 120 de 129 batem com o protótipo.
