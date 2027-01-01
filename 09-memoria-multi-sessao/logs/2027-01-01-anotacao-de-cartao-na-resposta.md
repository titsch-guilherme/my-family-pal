---
status: ativo
data: 2027-01-01
resumo: "A anotação interna de cartão que o modelo copia sai da resposta do assistente (DIV-2775)"
pedido: 98-prompt/2027-01-01-anotacao-de-cartao-na-resposta.md
---

# 2027-01-01: anotação de cartão na resposta do assistente

- No ensaio contra `dev` do modo treino no Android, a segunda resposta de "Como fazer" trouxe `[card {"shown":"exercise_guide",...}]` no texto. É a forma como o histórico conta ao modelo o que foi feito de cada cartão. A instrução já proíbe copiar; não bastou.
- `AnswerText` passa a segurar o texto enquanto ele pode ser uma anotação e a tirá-la inteira. Não depende do tamanho dos pedaços do streaming: os testes passam de um em um caractere.
- Só sai a forma exata, com um JSON completo. "[carga]", "[card x]" e uma lista JSON ficam. Sem fim, só a linha da anotação sai. Ela é escrita numa linha só: quando a linha acaba sem fechar, o resto da resposta segue no streaming (revisão do PR 1192).
- A linha da `DIV-2774` ganhou a correção sobre a avaliação em `dev`, que é feita à mão.
- **Limite:** resposta guardada antes desta mudança ainda mostra a anotação ao reabrir a conversa.
