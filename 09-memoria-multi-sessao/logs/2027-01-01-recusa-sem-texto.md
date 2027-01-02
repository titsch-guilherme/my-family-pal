---
status: ativo
data: 2027-01-01
resumo: "O assistente não lê mais o próprio \"Registrei\" do que o celular recusou ou a pessoa desfez (DIV-2834)"
pedido: 98-prompt/2027-01-01-recusa-sem-texto.md
---

# 2027-01-01: a recusa do celular e o "Registrei" de antes

- **Medida do PR 1242 (`8352dc86df`, modelo real):** em 9 perguntas depois de recusa, falha ou desfazer, 7 respostas certas, 1 errada ("sim, a série ficou salva") e 1 que se contradiz. Nas 3 de controle, certas. Nenhuma gravou sem pedido.
- **Causa:** o modelo lia duas coisas opostas, a própria frase "Registrei…" e o cartão que a desmente.
- **Conserto (`DIV-2834`):** `transcript.ts` tira do que o modelo lê a frase que diz que foi feito, quando o cartão da mesma resposta diz que não foi.
- **Falta:** repetir a medida depois do deploy (`roteiro-item-21.mjs`, no armazenamento do projeto).
