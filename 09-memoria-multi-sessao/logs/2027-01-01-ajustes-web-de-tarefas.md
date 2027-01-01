---
status: ativo
data: 2027-01-01
resumo: "No web, o modelo recém-salvo abre a tarefa nova com os valores novos (DIV-1268), e o calendário apaga da memória a visão e o filtro ao sair da família"
pedido: 98-prompt/2027-01-01-ajustes-web-de-tarefas.md
---

# 2027-01-01: dois ajustes do web de Tarefas e calendário

- **Modelo recém-salvo (DIV-1268):** a caixa recebe na hora o que foi salvo e é lida de novo em seguida, para mostrar também o que outra pessoa mudou. A primeira versão perdia essa leitura com os 30 s de validade do app; a revisão achou, e há um teste com esse tempo.
- **Calendário ao sair da família (`pr-1166.md`):** a cópia da memória some com a do navegador, como já acontece em Tarefas. Eram só identificadores.
- Os quatro testes novos falham sem as mudanças.
