---
id: REV-ALI-2026-12-27-r33
status: registrado
deriva_de: [10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-27-r33/decisoes.json]
afeta: [01-requisitos-funcionais/02-alimentacao]
atualizado: 2026-12-27
---

# Rodada 2026-12-27-r33 — 02-alimentacao

Revisor: **Guilherme** · exportado em 2026-12-27T13:17:57.328Z · registrado em 2026-12-27T13:18:18

Resultado: **8 aprovados**, **2 rejeitados (retrabalho)**, 19 sem decisão, de 29 itens.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Pergunta em aberto | ALI-P-61 | Ao registrar, dá para ajustar também os ingredientes que **não são flexíveis**? | no caso do diário é possivel sim, eu posso não ter um ingrediente e nao ter usado no dia, nao deve impactar o cardapio, apenas o log no diario |
| Tela | alimentacao/Cardapio | Cardápio | No "gerando" vamos melhorar a UX usando o mesmo conceito de animação do onboarding, e também vamos fazer uma visão como no "The Sims" que tinha exibia varias frazes do que estava sendo feito para dar a sensação de progresso |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Pergunta em aberto | ALI-P-58 | Numa receita com ingrediente flexível, se mudar só os flexíveis **não fecha a meta**, o app muda a porção como último recurso? | — |
| Pergunta em aberto | ALI-P-59 | Até onde o app pode **aumentar ou diminuir** um ingrediente flexível sozinho? Hoje vai de metade ao dobro da receita (`ALI-P-38`) | — |
| Pergunta em aberto | ALI-P-60 | No diário, o prato vira **um registro com os ingredientes dentro** ou **um registro separado para cada ingrediente**? | — |
| Pergunta em aberto | ALI-P-62 | No passo a passo, cada tela é **um dia com todas as refeições** ou **uma refeição por vez**? | ao passar no dia adicionar uma "copiar do dia anterior" para copiar no almoco a refeição que foi feita na janta pr exemplo, no primeiro dia ele pega do cardapio anterior se houver |
| Pergunta em aberto | ALI-P-63 | O que acontece com as refeições que a pessoa **não escolheu** no passo a passo? | — |
| Pergunta em aberto | ALI-P-64 | Se a pessoa **sai no meio** do passo a passo, onde ficam as escolhas? | — |
| Pergunta em aberto | ALI-P-65 | O **alimento composto** também pode ter ingrediente flexível? | — |
| ADR | ADR-0092 | Montagem do cardápio com prévia do dia no serviço, barra calculada no aparelho e ingredientes congelados no diário | — |

