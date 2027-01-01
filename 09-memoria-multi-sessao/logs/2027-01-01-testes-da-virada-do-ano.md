---
status: ativo
data: 2027-01-01
resumo: "Testes da pausa do assistente no backoffice voltam a passar depois da virada do ano, com o relógio fixo"
pedido: 98-prompt/2027-01-01-testes-da-virada-do-ano.md
---

# 2027-01-01: testes que quebraram na virada do ano

- O backoffice só escreve o ano de uma data quando ele não é o atual. Em 2027, "20/02/2027" virou "20/02", e RF-BKO-USOIA-007 C01 e C03 falhavam em `assistant-family-card.test.tsx`. O produto está certo: o teste agora fixa a data em 20/12/2026, o mês dos dados de exemplo dele.
- Em 2027-01-01 (UTC), todas as suítes JS de `codigo/` rodaram sobre a `main` `e4a54b202`: nenhuma outra falha pela data. Android e iPhone não foram conferidos.
- Teste que espera uma data com ou sem o ano precisa fixar o relógio.
