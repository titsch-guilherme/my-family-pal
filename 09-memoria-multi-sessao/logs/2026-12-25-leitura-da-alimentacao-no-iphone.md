---
id: MEM-LOG-2026-12-25-LEITURA-ALIMENTACAO-IPHONE
iteracao: leitura-da-alimentacao-no-iphone
status: ativo
data: 2026-12-25
executado_por: Claude (MacBook Air)
pedido: 98-prompt/2026-12-25-001-leitura-da-alimentacao-no-iphone.md
atualizado: 2026-12-25
resumo: "No iPhone, Alimentos, Receitas, Cardápio e Início esperam o que a pessoa acabou de gravar (DIV-1723)"
---

# Leitura da alimentação recém-gravada no iPhone

## Pedido

Fazer as leituras de alimentação do iPhone mandarem as versões gravadas (DIV-1723, ADR-0078) e repetir as suítes do iPhone que o PR 485 deixou antigas (DEC-1180). Prompt em [`98-prompt`](../../98-prompt/2026-12-25-001-leitura-da-alimentacao-no-iphone.md).

## O que foi feito

| Item | Mudança |
|---|---|
| Núcleo | `ReadYourWrites.readMany` e `versionsParam`, com a mesma regra da web e do Android: no máximo 50 versões, as mais novas, e nova leitura se outra gravação chega no caminho |
| Núcleo | `NutritionReads.swift`: `queryNutrition` manda as versões dos tipos que a consulta lê; `commandNutrition` guarda as que o comando gravou. `NutritionReadScopes.swift` copia `nutrition/read-scopes.json`, e um teste compara os dois |
| Alimentos, Receitas, Cardápio | Todo comando guarda versões; toda consulta sem agregado próprio espera por elas |
| Início | Cardápio da semana e contagem de receitas esperam o que foi gravado nas outras telas |
| DIV-1723 | Registrada, com o mesmo texto do PR do Android |

## Provas

- Os testes novos citam `RNF-CQRS-CONS-001`. Os quatro das telas falham quando os gateways voltam ao código anterior.
- Suítes do iPhone em `32d824e79`: 00, 01, 02 e 07, com unidade e telas, sem falha. Uma captura do 00 caiu, sem relação com a mudança: `ios-nav-mais-personalizar`, de 96% para 88% no claro e de 97% para 88% no escuro, porque Preferências ganhou "Padrões de treino" (PR 598) e o protótipo `NavegacaoPrincipal` não tem essa linha. As outras não mudaram de situação. A primeira versão deste log dizia que nenhuma tinha mudado: a comparação lia um campo que não existe.
- Portão com `--rfs RF-APP-DADOS-006`: passou, sem bloqueio.

## Decisões

Nenhuma nova. A parte do iPhone da DEC-1180 foi cumprida: objetivos, conta, alimentos, receitas e telas do 00, 01, 02 e 07 repetidas, com as capturas. A decisão segue a revisar pelo Guilherme.

## Observações para a próxima sessão

- As telas de Alimentos, Receitas e Cardápio ainda recarregam uma segunda vez depois de 1 s (`reloadTwice`). Com as versões, a segunda leitura deixou de ser necessária para o que a própria pessoa gravou; tirar isso é outra mudança.
- A branch local `wip/lista-de-compras-ios` tem um `readMany` próprio: ao trazer a main, fica o da main.

## Próximos passos

- Saúde no iPhone: `HTTPWorkoutsGateway` e `HTTPGoalsGateway` não guardam as versões que gravam, então o resumo de saúde do Início não teria o que esperar. Fica com a thread que assumir a ADR-0078 na saúde.
- PR do "Sair da conta" na tela de erro (`RF-IDF-AUTH-008` C01) e PR da nova tentativa das leituras recusadas com 429, nos dois apps.
