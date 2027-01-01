---
status: ativo
data: 2027-01-01
resumo: "No site, a conversa feita no celular não diz mais que registrou a série que o celular recusou (DIV-2820)"
pedido: 98-prompt/2027-01-01-assistente-web-recusa-do-celular.md
---

# 2027-01-01: a recusa do celular na conversa aberta no site

- **Quando acontece (`DIV-2820`):** a pessoa treina pelo assistente no celular, ele recusa a série e conta isso ao serviço (`DEC-2817`). Depois ela abre a mesma conversa no site, que mostrava o "Registrei…" do modelo e o aviso de que nada foi registrado.
- **Regra (`claimNotDone`, a mesma do Android):** com a parte `session_action` em `stale` ou `failed`, sai o último texto da resposta. O que foi dito antes de um cartão de confirmação fica, e os cartões também. Em `undone` o texto fica: a série foi registrada, e o cartão diz "Desfeito".
- **Treino pelo próprio site:** não tem o caso. Ali quem grava é o serviço, e o modelo sabe da recusa antes de escrever o fim da resposta.
- **Limite:** com a conversa já aberta no site durante a recusa, a tela só muda quando a conversa é lida de novo. O site não acompanha o que é dito no celular.
