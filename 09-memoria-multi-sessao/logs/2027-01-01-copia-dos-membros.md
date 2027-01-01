---
status: ativo
data: 2027-01-01
resumo: "Cópia dos membros em Tarefas, Saúde e Alimentação certa em qualquer ordem de eventos, e alarme em dev para consumidores que devolvem mensagens (DIV-1261)"
pedido: 98-prompt/2026-12-31-finalizar-tarefas.md
---

# 2027-01-01: cópia dos membros da família

- O reenvio dos lembretes em `dev` acusou `ProjectionBehindError` em cerca de 630 eventos. A cópia dos membros guardava famílias apagadas.
- Contagem só de leitura em `dev` (00:42 UTC), em Tarefas, Saúde e Alimentação: 4.189, 3.758 e 3.184 famílias apagadas na cópia, com alguém ativo e com conta em 158, 1 e 1.
- A maior parte é resto do apagar antigo: quem sai por último gera `MemberLeft` e `FamilyDeleted` juntos, e o primeiro, entregue depois, criava a família de novo só com a saída. Fica o id do membro, o tipo, a situação e a data; não há nome, conta nem e-mail. A marca da `DIV-2347` (30/12) já impede casos novos.
- As 158 de Tarefas combinam com o reenvio de 24/12, antes da marca: `MemberJoined` entregue depois de `FamilyDeleted` trazia a pessoa de volta.
- A correção segue `DIV-1261`. Limpar o que já está em `dev` é repetir o reenvio dos membros depois deste PR; em `prod`, só com o sim do Guilherme.
- Fora deste PR: nenhum serviço apaga os documentos de uma família excluída (`RNF-PRIV-006`). O item do backlog agora inclui Tarefas.
