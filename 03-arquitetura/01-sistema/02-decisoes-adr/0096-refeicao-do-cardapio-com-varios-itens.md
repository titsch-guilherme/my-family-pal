---
id: ADR-0096
status: aprovado
deriva_de: [01-requisitos-funcionais/02-alimentacao (RF-ALI-CARDAPIO-021; RN-ALI-CARDAPIO-026, -027), ADR-0050, ADR-0092, ADR-0017]
afeta: [servico-alimentacao, api-agente, codigo/contratos/nutrition, app-android, app-ios, web-app]
atualizado: 2026-12-31
aprovado_em: 2026-12-31   # revisão holística (02-alimentacao)
---

# ADR-0096 — Refeição do cardápio com vários itens, numa entrada só por refeição

## Contexto

- A refeição do cardápio passa a aceitar vários alimentos e receitas (`RN-ALI-CARDAPIO-026`). Hoje o cardápio guarda uma lista plana, com **um prato por dia e refeição**.
- **Quem já aceita mais de uma entrada:** a lista de compras, a cobertura e a prévia de "Comi o planejado" somam o que houver. **Quem supõe uma só:** ajustar, repetir, a prévia do dia, "Comi o planejado" no serviço, o backoffice e a ferramenta do assistente procuram a primeira entrada da refeição.
- **Apps já instalados:** o iPhone identifica a refeição do dia pelo nome dela, e o Android e o web pegam a primeira. Duas entradas para o mesmo almoço sumiriam da tela ou se repetiriam.
- **Conta das porções:** hoje cada entrada recebe a parte inteira da meta da refeição. Com 3 itens por refeição o dia ficou entre 220% e 264% da meta, e com 5 bateu no teto de 300% (medido em 2026-12-31 com o gerador atual).
- **Tempo:** o dia com receitas de ingrediente flexível, 6 pessoas e 5 refeições leva 12 ms com um item por refeição e 3,8 s com três, porque a busca move cada item em separado.
- **Tamanho:** o cardápio é um documento só, e o banco aceita até 400 KB. Com 6 pessoas e as 35 refeições da semana, só alimentos: 57 KB com 1 item, 172 KB com 3, 287 KB com 5 e 459 KB com 8. Com uma receita flexível em cada refeição: 128 KB com 1 item e 245 KB com 3.

## Decisão

1. **Uma entrada por dia e refeição, com `items` dentro.** `items` é um campo novo e opcional nas respostas. Cada item tem o alimento ou a receita, a quantidade e a medida da porção de partida e a quantidade de cada membro.
2. **Os campos de hoje resumem o prato inteiro:** o nome junto, os valores somados de 1 porção e a porção do prato de cada membro. O app antigo mostra a refeição certa, sem os itens separados.
3. **Comandos com a refeição inteira.** `UpdateMenuMeal`, `PreviewMenuDay` e `GenerateWeeklyMenu` aceitam `items` com a refeição como ela deve ficar, no lugar de `recipeId`. Quem manda só `recipeId` continua trocando a refeição por aquele prato. `LogPlannedMeal` aceita quais itens registrar; sem isso, registra todos, um registro do diário por item.
4. **Uma porção para o prato.** O gerador trata os itens sem flexível de uma refeição como **um movimento só**, com a mesma porção, e a parte da meta é da refeição. Isso corrige a soma e devolve a busca ao número de movimentos de hoje. O orçamento do ADR-0050 e a meta de 300 ms da prévia são medidos de novo antes do merge, com 10 itens por refeição.
5. **Limites:** 10 itens por refeição e 150 por semana. O instantâneo do alimento passa a guardar só a medida usada e os valores por essa medida, e o mesmo item repetido na semana é guardado uma vez. A gravação confere o tamanho e recusa com mensagem própria, antes do limite do banco.
6. **Sem migração.** O cardápio gravado sem `items` é lido como uma refeição de um item. Ele só ganha `items` quando alguém o ajusta.
7. **Ordem de entrega:** contratos e serviço, web e assistente, depois Android e iPhone. Só campos opcionais, sem versão nova.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Várias entradas para a mesma refeição na lista plana | Rejeitada: menos código no serviço, mas os apps instalados mostrariam a refeição errada ou repetida |
| Criar uma receita escondida para cada combinação | Rejeitada: encheria o catálogo de receitas que ninguém cadastrou, e tirar um item viraria outra receita |
| Usar o alimento composto (`RF-ALI-ALIMENTO-018`) | Rejeitada: serve para o que se repete com nome próprio; a combinação de um dia não precisa de cadastro. Continua valendo como item da refeição |
| Um documento do banco por dia | Adiada: resolveria o tamanho sem limite por semana, mas exige migração e gravação em vários documentos |
| Cada item com a própria porção calculada | Rejeitada: o prato perderia a proporção que a pessoa montou, e a busca ficaria 300 vezes mais lenta |

## Consequências

- (+) A tela antiga continua certa enquanto os apps não são atualizados.
- (+) A cobertura, a lista de compras e o diário não mudam de regra, só passam a receber mais itens.
- (−) Num app antigo, trocar a receita substitui a refeição inteira, e "Comi o planejado" registra todos os itens.
- (−) O limite por semana existe por causa do banco, não da família. Se alguém chegar perto dele, a alternativa de um documento por dia volta.

## Relação com outros ADRs

**Atualiza** o ADR-0050 (porções por prato) e o ADR-0092 (as escolhas da montagem levam itens). Usa o ADR-0017 (contratos).

## Perguntas em aberto

Nenhuma: ALI-P-79 a ALI-P-83 foram decididas na r38 (`DEC-2700`).
