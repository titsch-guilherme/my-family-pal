---
id: PROMPT-2026-12-13-008
status: registro
atualizado: 2026-12-13
---

# Prompt bruto: RF, RNF, ADR, design e qualidade do assistente (módulo 04)

O responsável escreveu, no chat do projeto (encaminhado a uma thread):

> Já considerando o output da thread cmsg_01BhvHafZXCXoX3zaoHyXggyX83F4cCNyb4EfVEFUscGgx, vamos escrever os RF, RNF, ADR, Design do assistente, ajuste o que for necessário em Qualidade também, já que testes com LLM nao são deterministicos e precisam ter um contexto distinto

A thread citada é a do pacote de implementação (PR 56: auditoria do protótipo, catálogo de textos completo, dados de exemplo no formato do contrato, matriz cenário, estado e captura, comando de prontidão).

Entrega: módulo [`04-assistente-ia`](../01-requisitos-funcionais/04-assistente-ia/README.md) reescrito, RNFs do `api-agente`, ADRs propostos, telas do assistente em rascunho, pacote de implementação do módulo e a avaliação do assistente como contexto próprio de qualidade em [`06-qualidade/avaliacao-do-assistente`](../06-qualidade/avaliacao-do-assistente/README.md).

## Mensagem seguinte do responsável (2026-12-13)

> vou ficar AFK siga o maximo que puder sem depender de mim. se uma decisão parecer ser a correta, siga com ela e apenas documente

Efeito: as escolhas de trabalho desta entrega foram tomadas sem consulta e estão registradas como `DEC-081` a `DEC-087` em [`decisoes-de-implementacao.md`](../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md). As perguntas de produto (`IA-P-13` a `IA-P-19`) continuam como sugestão, para o responsável decidir na rodada r01 do módulo.
