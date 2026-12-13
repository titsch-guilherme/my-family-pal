---
id: ADR-0063
status: aprovado
deriva_de: [10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-12-r01/decisoes.json, 01-requisitos-funcionais/04-assistente-ia (RF-IA-LIMITES-015, RF-IA-CONVERSA-008, RF-IA-CONVERSA-012), 02-requisitos-nao-funcionais/02-por-componente/api-agente (RNF-AGENTE-CUSTOS-001 a -003), ADR-0052, ADR-0054]
afeta: [api-agente, web-admin-app]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (04-assistente-ia)
---

# ADR-0063 — Limite de tentativas e de passos do agente por pedido

## Contexto

Pedido do responsável na rodada r01 do módulo 04 (2026-12-13): "definir ADR para limite máximo que o agente pode tentar realizar uma ação até falhar (redução de custos)".

Um agente que insiste custa caro de três jeitos: repete a mesma ferramenta depois de um erro, pede de novo ao modelo uma resposta que veio inválida, e dá voltas sem chegar a um resultado. Cada volta manda o histórico inteiro de novo ao modelo, então o custo cresce mais rápido que o número de tentativas. O ADR-0052 já fixa 8 chamadas de ferramenta e 60 segundos por pedido, e o ADR-0054 fixa 2 correções de proposta. Faltava uma regra única, com o que fazer em cada tipo de erro.

## Decisão (proposta)

1. **Quem conta é o executor, não o modelo.** Os limites são aplicados pelo laço do `api-agente` (ADR-0052), em código testável com o modelo roteirizado. O modelo não decide se tenta de novo.

2. **Limites por pedido** (um pedido é uma mensagem da pessoa até a resposta terminar):

| Limite | Valor proposto | Ao atingir |
|---|---|---|
| Chamadas de ferramenta | 8 | O pedido termina; o que foi feito aparece nos cartões de resultado |
| Chamadas ao modelo | 6 | Idem |
| Duração | 60 s | Idem |
| Tokens de entrada somados | 40 mil | Idem |

3. **Tentativas por ação**, conforme o tipo de erro:

| Situação | Tentativas automáticas | Depois |
|---|---|---|
| Erro temporário do serviço (tempo esgotado, 5xx, limitação) | 1 repetição, com espera curta e a mesma chave de idempotência | Falha do pedido, com "Tentar de novo" |
| Erro que não muda repetindo (permissão, validação do serviço, não encontrado, conflito) | 0 | O erro volta ao modelo **uma** vez, para ele explicar ou perguntar; ele não pode chamar a mesma ferramenta de novo neste pedido |
| Argumentos fora do schema (barrados pelo executor) | 1 correção pelo modelo | Falha do pedido |
| A mesma ferramenta com os mesmos argumentos, pedida de novo | 0: o executor devolve o resultado anterior, sem chamar o serviço | Na segunda repetição, o pedido termina |
| Proposta inválida (ADR-0054) | 2 correções | Falha do pedido: "não consegui montar" |
| Chamada ao modelo com erro temporário | 2 tentativas no total | Aviso de indisponibilidade |

4. **Commands nunca são repetidos às cegas.** A repetição automática só acontece com a mesma chave de idempotência, e nunca depois que o serviço respondeu.

5. **O que a pessoa vê** (`RF-IA-LIMITES-015`): um aviso do sistema dizendo que o assistente não conseguiu concluir depois de algumas tentativas, com os cartões do que foi feito e o botão "Tentar de novo". Tocar no botão começa um pedido novo, que conta nos limites de uso (`RNF-AGENTE-CUSTOS-002`). Não há repetição automática entre pedidos.

6. **Sem troca automática de modelo.** Um erro não faz o pedido ser refeito em outro modelo.

7. **Valores em configuração.** Os números das duas tabelas são parâmetros do `api-agente`, mudados sem deploy de código, com valor padrão no repositório e faixa permitida validada na leitura. O backoffice mostra os valores em uso e, quando o módulo 05 definir a tela, permite alterá-los junto com o teto mensal de uso.

8. **Tudo é contado.** Cada corte gera o evento `turn.limited`, com o limite que atuou e a ferramenta envolvida (sinal `SIN-IA-14`). É por esse sinal que os valores serão calibrados.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Deixar o modelo decidir quando desistir | É exatamente o comportamento que custa caro e varia entre versões de modelo |
| Só o teto mensal por família | Protege a conta do mês, mas não impede um pedido de gastar dezenas de vezes mais que o normal |
| Repetir toda falha até 3 vezes | Erros de permissão e de validação não mudam repetindo; só gastam |
| Limite só de tempo | Um laço rápido de chamadas ao modelo cabe em 60 s e ainda custa caro |

## Consequências

- O custo de um pedido passa a ter teto conhecido: no pior caso, 6 chamadas ao modelo e 40 mil tokens de entrada.
- Alguns pedidos legítimos e longos ("monta o cardápio e a lista e registra o almoço") podem bater no limite de 8 ferramentas. O aviso mostra o que foi feito, e a pessoa pede o resto.
- Os testes do laço ganham casos para cada linha das tabelas, todos com o modelo roteirizado.
- Complementa o ADR-0052 (item 4) e o ADR-0054 (item 2) sem mudá-los.

## Perguntas em aberto

- Os valores propostos (`IA-P-25`, PQ-321): confirmar agora e calibrar com o sinal `SIN-IA-14` depois das primeiras semanas de uso.
