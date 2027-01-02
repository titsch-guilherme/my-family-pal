---
status: ativo
data: 2027-01-02
resumo: "No Android, a tela Exercícios abre sem 28 pedidos em série (DIV-2933)"
pedido: 98-prompt/2027-01-02-tela-exercicios-android.md
---

# 2027-01-02: a tela Exercícios mais rápida, no Android

- **Medido da nuvem contra dev, três vezes, repetindo os pedidos do app:** de 28 pedidos em 3,7 s para 20 pedidos em 0,7 s. Não é medida de aparelho.
- **Por que por equipamento:** cada exercício tem um só, então as listas não se repetem, e o contrato já aceita o filtro. Um equipamento novo precisa entrar em `Equipment.ALL`; um teste compara essa lista com o catálogo.
- **Limite:** o servidor ainda manda a base inteira, que o app já tem. Um filtro por origem em `SearchExercises` deixaria a abertura em 1 ou 2 pedidos, mas muda o contrato e exige o serviço publicado antes do app.
