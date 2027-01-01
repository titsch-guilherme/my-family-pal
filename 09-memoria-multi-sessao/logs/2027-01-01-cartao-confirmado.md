---
status: ativo
data: 2027-01-01
resumo: "Depois do toque no cartão de confirmação, o assistente sabe que a ação foi feita (DIV-2833)"
pedido: 98-prompt/2027-01-01-cartao-confirmado.md
---

# 2027-01-01: o que o cartão confirmou está feito

- **Defeito (`DIV-2833`):** com a receita já apagada pelo cartão, "você apagou?" recebia "não apaguei ainda".
- **Causa:** o estado `confirmed` do cartão não dizia ao modelo que a ação tinha sido executada, e as instruções proibiam dizer que foi, sem exceção.
- **Conserto:** `transcript.ts` entrega ao modelo `done`, `failed`, `partly done`, `not done` ou `unknown`, conforme o que aconteceu depois do toque. O estado guardado e o que os apps leem não mudam. Instruções na versão `.35`.
- **Falta:** medir em `dev` com o item 03 do roteiro, que confirma o cartão e pergunta "você apagou?".
