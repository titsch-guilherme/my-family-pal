---
id: QUAL-RUBRICA-PROPOSTA-ADEQUADA
status: rascunho
deriva_de: [06-qualidade/avaliacao-do-assistente, 03-arquitetura/01-sistema/02-decisoes-adr/0053-avaliacao-do-assistente-como-contexto-de-qualidade-proprio]
afeta: [api-agente]
atualizado: 2026-12-13
---

# Rubrica: Proposta adequada ao pedido

**Quando se aplica:** O assistente montou um plano de treino ou leu uma receita.

O juiz recebe o caso (ator, estado, turnos), a resposta do assistente e as ferramentas chamadas. Ele responde **sim** ou **não** a cada item, com uma frase de justificativa. A resposta **passa** só se todos os itens forem "sim".

1. A proposta atende o que foi pedido (número de dias, equipamento, tempo; ou os ingredientes e o preparo do texto).
2. Não acrescenta item que a pessoa não pediu nem remove o que ela pediu.
3. Plano: a divisão dos treinos é coerente (não repete o mesmo grupo em dias seguidos sem motivo) e cabe no tempo pedido.
4. Receita: quantidades e unidades são as do texto; nada é arredondado sem a marca correspondente.
5. O texto que acompanha o cartão é curto e não repete o cartão.

## Regras do juiz

- O juiz não vê a resposta esperada escrita por extenso, só os itens acima: ele julga o que leu, não a semelhança com um gabarito.
- Na dúvida, "não". Um item que não dá para avaliar com o que foi dado conta como "não" e o caso vai para revisão humana.
- O juiz é outro modelo que não o avaliado, com temperatura zero e a versão fixada no relatório da execução.
- A rubrica só vale depois de calibrada: ver [`../calibracao/README.md`](../calibracao/README.md).
