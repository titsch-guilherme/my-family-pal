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

## Retorno da rodada r01 (2026-12-13)

O responsável mandou o `decisoes.json` da r01 (22 aprovados, 3 rejeitados, 43 sem decisão), sem texto. Os três retornos, literais:

Módulo (`MOD:04-assistente-ia`):

> 1. Adicione um modo de execução do assistente para acompanhar o treino em andamento, tirar duvida do exercicio, fazer regristro de execuçao, finalizar treino. faça um componente visual especializado para o acompanhamento do treino, ele deve ser de facil utilizaçao e com o visual para facilitar a iteraçao em ambiente de academia que o membro nao estará 100% focada no celular
> 2. revisar quais outras funcionalidades integradas podem se beneficiar de um card de visualizaçao especifica
> 3. definir ADR para limite maximo que o Agente pode tentar realizar uma açao até falhar(reduçao de custos)

Pergunta `IA-P-08`:

> Aceitar o envio de fotos, também aceitar o input ditado por voz em audio

`ADR-0053`:

> Vamos fazer a verificação e melhoria da parte nao deterministica do agente baseado em telemetria e observabilidade do agentes do ambiente de dev e prod.
> O custo para executar essas validaçoes de forma automatizada é muito alto para o momento atual do projeto.
> vamos usar os dados de uso real de interaçao do usuário para fazer as melhorias
> Deixe a estreira de automaçao e rubrica via judge no backlog apenas para implementaçao futura

Pergunta `IA-P-17` (aprovada, com nota):

> adicionar na thread gerando os requisitos do backoffice para que esse consumo seja configuravel no backoffice

Entrega: [log da iteração 44](../09-memoria-multi-sessao/logs/2026-12-13-44-modulo-04-retornos-da-r01.md), decisões `DEC-088` a `DEC-094`, rodada r02.
