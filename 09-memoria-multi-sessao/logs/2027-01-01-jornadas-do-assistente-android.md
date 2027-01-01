---
status: ativo
data: 2027-01-01
resumo: "Três jornadas novas do assistente no Android (04/06, 04/07 e 04/08) cobrem 16 casos que não tinham prova contra dev"
pedido: 98-prompt/2027-01-01-jornadas-do-assistente-android.md
---

# 2027-01-01: jornadas do assistente no Android

- **04/06:** registrar refeição, escolher por botão, um pedido de cada vez, cartão de outro membro, toque repetido, proposta que expira e escolha de foto.
- **04/07:** modo treino com dois exercícios: "Como fazer", ir para outro exercício e opção de levar a carga para o treino.
- **04/08:** cardápio pela conversa, "Pensando…", conexão que cai no meio da resposta e mensagem longa demais. Só Android: o Maestro não liga o modo avião no simulador do iPhone.

## O que os roteiros ensinaram

- O teclado em português tem a própria tecla "Enviar" e põe acento no que se digita ("paragrafos" vira "parágrafos"). O botão da conversa é o que fica acima de "Em nome de"; palavra digitada que leva acento não se confere.
- "1 banana" faz o assistente às vezes perguntar qual. O pedido diz peso e estado de cada alimento.
- Uma resposta longa acaba de 12 a 20 s depois do envio. Quem confere algo durante ela não pode esperar a tela parar.
- No Android, o estado desligado fica no botão, não no texto: `enabled: false` com `containsChild`.
- Cada comando do Maestro tem até 120 s no Android: texto longo entra em pedaços.
