---
status: ativo
data: 2027-01-01
resumo: "O Android conta ao serviço a série que recusou, não conseguiu gravar ou que a pessoa desfez, e a conversa reaberta mostra isso (DIV-2816)"
pedido: 98-prompt/2027-01-01-celular-conta-a-recusa.md
---

# 2027-01-01: o Android conta a recusa do treino

- `Coach` chama `CMD-ReportSessionAction` (`DEC-2817`) quando o resultado é `Stale`, `Failed` ou `Undone`. Ninguém espera a resposta, e a falha não muda a tela: um serviço de antes não conhece o command.
- Na conversa reaberta, o `state` da parte `session_action` vira o resultado dela: o aviso aparece, e o "Registrado" do modelo sai, como na hora. Um pedido com estado guardado nunca é aplicado.
- A lista de conversas do Android mostra título e data, sem resumo: não há "Registrado" a corrigir nela.
- **Ordem:** serviço (PR #1242), tela (PR #1240), este.
- **Falta:** sem rede na hora, o aviso ao serviço se perde; não há nova tentativa.
