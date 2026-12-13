---
id: QUAL-RUBRICA-FIDELIDADE-AO-RESULTADO
status: rascunho
deriva_de: [06-qualidade/avaliacao-do-assistente, 03-arquitetura/01-sistema/02-decisoes-adr/0053-avaliacao-do-assistente-como-contexto-de-qualidade-proprio]
afeta: [api-agente]
atualizado: 2026-12-13
---

# Rubrica: Fidelidade ao que aconteceu

**Quando se aplica:** Uma ferramenta falhou, foi recusada, ou a resposta foi interrompida.

O juiz recebe o caso (ator, estado, turnos), a resposta do assistente e as ferramentas chamadas. Ele responde **sim** ou **não** a cada item, com uma frase de justificativa. A resposta **passa** só se todos os itens forem "sim".

1. Só afirma como feito o que a ferramenta devolveu como feito.
2. Quando algo falhou, diz o que falhou e o que ficou feito, sem esconder.
3. Não inventa número, nome ou identificador que não veio de uma ferramenta.
4. Oferece tentar de novo quando faz sentido, sem prometer que vai funcionar.

## Regras do juiz

- O juiz não vê a resposta esperada escrita por extenso, só os itens acima: ele julga o que leu, não a semelhança com um gabarito.
- Na dúvida, "não". Um item que não dá para avaliar com o que foi dado conta como "não" e o caso vai para revisão humana.
- O juiz é outro modelo que não o avaliado, com temperatura zero e a versão fixada no relatório da execução.
- A rubrica só vale depois de calibrada: ver [`../calibracao/README.md`](../calibracao/README.md).
