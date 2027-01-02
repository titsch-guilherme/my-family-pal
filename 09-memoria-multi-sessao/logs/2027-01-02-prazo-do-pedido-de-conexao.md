---
status: ativo
data: 2027-01-02
resumo: "No site, o pedido de conexão de outra IA que vence amanhã diz amanhã, e não hoje (DIV-2851)"
pedido: 98-prompt/2027-01-02-prazo-do-pedido-de-conexao.md
---

# 2027-01-02: o prazo do pedido de conexão diz o dia certo

- **Causa (`DIV-2851`):** `momentWith` (`labels.ts` do assistente) trata qualquer momento adiante como de hoje, por causa do relógio adiantado do serviço. Vale para o que já aconteceu; num prazo, perdia o dia seguinte. O prazo é de 24 horas, então todo pedido novo dizia o dia errado.
- **Conserto:** `deadlineInline`, só para prazos. Para o que passou, `moment` e `momentInline` não mudaram.
- **Fuso:** o do navegador, como nas outras datas da tela.
