---
id: REV-IA-2026-12-12-r01
status: registrado
deriva_de: [10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-12-r01/decisoes.json]
afeta: [01-requisitos-funcionais/04-assistente-ia]
atualizado: 2026-12-13
---

# Rodada 2026-12-12-r01 — 04-assistente-ia

Revisor: **Guilherme** · exportado em 2026-12-13T13:17:48.342Z · registrado em 2026-12-13T09:34:46

Resultado: **22 aprovados**, **3 rejeitados (retrabalho)**, 43 sem decisão, de 68 itens.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-IA | 04-assistente-ia | 1. Adicione um modo de execução do assistente para acompanhar o treino em andamento, tirar duvida do exercicio, fazer regristro de execuçao, finalizar treino. faça um componente visual especializado para o acompanhamento do treino, ele deve ser de facil utilizaçao e com o visual para facilitar a iteraçao em ambiente de academia que o membro nao estará 100% focada no celular  2. revisar quais outras funcionalidades integradas podem se beneficiar de um card de visualizaçao especifica  3. definir ADR para limite maximo que o Agente pode tentar realizar uma açao até falhar(reduçao de custos) |
| Pergunta em aberto | IA-P-08 | Entradas por voz, foto e código de barras? | Aceitar o envio de fotos, também aceitar o input ditado por voz em audio |
| ADR | ADR-0053 | Qualidade do assistente: testes determinísticos para o sistema, telemetria e observabilidade para o modelo | Vamos fazer a verificação e melhoria da parte nao deterministica do agente baseado em telemetria e observabilidade do agentes do ambiente de dev e prod. O custo para executar essas validaçoes de forma automatizada é muito alto para o momento atual do projeto.  vamos usar os dados de uso real de interaçao do usuário para fazer as melhorias  Deixe a estreira de automaçao e rubrica via judge no backlog apenas para implementaçao futura |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Capacidade | CAP-IA-CARDAPIO | cardapio-por-pedido | — |
| Artefato | ART-TEXTOS | Catálogo de textos dos apps | — |
| Artefato | ART-DADOS-EXEMPLO | Dados de exemplo canônicos | — |
| Pergunta em aberto | IA-P-07 | O assistente pode iniciar conversas (lembretes, avisos)? | — |
| Pergunta em aberto | IA-P-11 | Quem vê o registro de ações do assistente? | — |
| Pergunta em aberto | IA-P-12 | Operadores do backoffice usam o assistente? | — |
| Pergunta em aberto | IA-P-13 | Como o assistente sugere planos de treino: só a pedido, com quais dados, e com que limites (cargas, dor e lesão, dependentes)? (vem de `SAU-P-14`, 2026-12-09) | — |
| Pergunta em aberto | IA-P-14 | O registro de refeição por descrição livre entra na primeira versão do assistente? (era `ALI-P-33`, `ADI-013`) | — |
| Pergunta em aberto | IA-P-15 | O assistente gera o cardápio da semana com pedidos pontuais? (volta de `BL-ALI-CARDAPIO-01`) | — |
| Pergunta em aberto | IA-P-16 | O assistente cria receita a partir de foto ou de texto colado? (volta de `BL-ALI-RECEITA-01`) | — |
| Pergunta em aberto | IA-P-17 | O que a pessoa vê quando a família atinge o teto mensal de uso do assistente (`RNF-CUSTOS-006`, PQ-038)? | adicionar na thread gerando os requisitos do backoffice para que esse consumo seja configuravel no backoffice |
| Pergunta em aberto | IA-P-18 | Como o assistente responde a temas de saúde (sintomas, dietas restritivas, remédios, emergência)? | — |
| Pergunta em aberto | IA-P-19 | Por quanto tempo uma proposta (plano, refeição, receita) pode ser salva? | — |
| ADR | ADR-0024 | Provedor de LLM: Amazon Bedrock (proposto) | — |
| ADR | ADR-0052 | Laço do agente próprio, em TypeScript, sobre a API Converse | — |
| ADR | ADR-0054 | Propostas do assistente: validadas pelo sistema e salvas de uma vez | — |
| ADR | ADR-0055 | Fotos enviadas ao assistente: envio direto, leitura única e descarte | — |
| ADR | ADR-0056 | Conversa por fluxo de eventos tipados; cartões são do sistema, não do modelo | — |
| Componente | ProposalCard | ProposalCard | — |
| Tela | assistente-ia/AcoesDoAssistente | Ações do assistente | — |
| Tela | assistente-ia/Assistente | Assistente | — |
| Tela | assistente-ia/HistoricoConversas | Conversas | — |

## Atenção

Estes itens mudaram entre a geração da página e o registro; a decisão vale para a versão revisada e a próxima auditoria os marca como alterados:

- MOD:04-assistente-ia
- CAP:cardapio-por-pedido
- ART:catalogo-de-textos
- ART:dados-de-exemplo
- PQ:IA-P-08
- ADR:ADR-0053
- TELA:assistente-ia/Assistente

