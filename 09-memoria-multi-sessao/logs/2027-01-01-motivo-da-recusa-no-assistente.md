---
status: ativo
data: 2027-01-01
resumo: "O assistente passa a saber por que o serviço recusou uma ação (DIV-2774)"
pedido: 98-prompt/2027-01-01-motivo-da-recusa-no-assistente.md
---

# 2027-01-01: motivo da recusa no assistente

- Achado ao ensaiar contra `dev` a jornada do assistente no Android: sem receitas, o pedido de cardápio foi explicado como data recusada.
- O `ServiceClient` só guardava o código `account-blocked`. Todos os outros se perdiam (`future-date`, `past-week`, `recipe-not-found`, `already-approved`, `meal-full` e os demais).
- Agora o código vai até o modelo em toda recusa por regra e em "não encontrado". A frase de instrução deixou de dizer "estes valores", que levava o modelo a culpar um argumento.
- O texto livre da resposta do serviço continua fora, porque pode repetir o que alguém escreveu.
- **Falta:** repetir em `dev`, depois do deploy, o pedido de cardápio numa família sem receitas.
