---
status: ativo
data: 2027-01-01
resumo: "Lista de compras: recalculada quando a limpeza tira do cardápio aprovado as porções de quem saiu da família (RN-ALI-COMPRAS-007, DIV-2741)"
pedido: 98-prompt/2027-01-01-apagar-dados-da-familia.md
---

# 2027-01-01: a lista de compras depois que alguém sai da família

- Achado na revisão do PR 1145: a limpeza tirava as porções da pessoa do cardápio aprovado, e a lista continuava pedindo essas quantidades.
- O `data-erasure` do kit ganhou o passo `afterMember`, depois de apagar. Em Alimentação, ele refaz as semanas da lista com os cardápios aprovados e grava as duas tabelas, com condição na versão. Repetir dá o mesmo resultado.
- A lista é lida antes dos cardápios: quem muda um cardápio aprovado muda também a lista, então a versão dela acusa a mudança, e a mensagem é tentada de novo.
- Ficam como estavam: o que já foi comprado, os itens escritos, a semana que voltou a rascunho e a de um cardápio anterior à lista, que não guarda os ingredientes.
