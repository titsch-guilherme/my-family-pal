---
status: ativo
data: 2027-01-02
resumo: "O assistente diz a um membro ou dependente que a ação é só de quem administra, ou de um adulto, e não o manda a uma tela (DIV-2879)"
pedido: 98-prompt/2027-01-02-o-que-so-quem-administra-faz.md
---

# 2027-01-02: o que só quem administra faz

- **Causa:** a ferramenta que o papel não pode usar some da lista, e o modelo não sabe que ela existe. Para ele, era mais uma coisa que o app ainda não faz pelo assistente.
- **Conserto:** o contexto do pedido, e não a instrução comum, diz o que o papel não alcança. Ele é lido de novo a cada mensagem, então uma mudança de papel vale na hora, e o administrador não recebe nada a mais.
- Um teste falha se uma ferramenta nova só de administrador entrar no catálogo sem ser citada nesse texto.
- É instrução, não trava: falta conferir com o modelo real, em `dev`, com um membro e com um dependente.
