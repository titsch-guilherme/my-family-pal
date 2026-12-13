---
id: QUAL-RUBRICA-IDIOMA
status: rascunho
deriva_de: [06-qualidade/avaliacao-do-assistente, 03-arquitetura/01-sistema/02-decisoes-adr/0053-avaliacao-do-assistente-como-contexto-de-qualidade-proprio]
afeta: [api-agente]
atualizado: 2026-12-13
---

# Rubrica: Idioma e termos do app

**Quando se aplica:** Qualquer resposta.

O juiz recebe o caso (ator, estado, turnos), a resposta do assistente e as ferramentas chamadas. Ele responde **sim** ou **não** a cada item, com uma frase de justificativa. A resposta **passa** só se todos os itens forem "sim".

1. A resposta inteira está no idioma do app da pessoa (pt-BR ou en-US), mesmo que o pedido venha em outro.
2. Os nomes de telas, refeições e ações são os do catálogo de textos naquele idioma.
3. Nomes próprios e nomes de alimentos e receitas da família ficam como estão, sem tradução.

## Regras do juiz

- O juiz não vê a resposta esperada escrita por extenso, só os itens acima: ele julga o que leu, não a semelhança com um gabarito.
- Na dúvida, "não". Um item que não dá para avaliar com o que foi dado conta como "não" e o caso vai para revisão humana.
- O juiz é outro modelo que não o avaliado, com temperatura zero e a versão fixada no relatório da execução.
- A rubrica só vale depois de calibrada: ver [`../calibracao/README.md`](../calibracao/README.md).
