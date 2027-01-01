---
status: ativo
data: 2027-01-01
resumo: "Web: a execução e os resumos do treino abertos sem conexão dizem isso e leem de novo sozinhos quando ela volta (DIV-2806); treino em duas abas provado em dev (DIV-2789)"
pedido: 98-prompt/2027-01-01-treino-aberto-sem-conexao.md
atualizado: 2027-01-01
---
# 2027-01-01 — Execução e resumo do treino abertos sem conexão no web

- **Agente:** Claude Code (nuvem)
- **Objetivo:** fechar a sobra da `DIV-2804` nas telas do treino.

## Antes, a prova das duas abas em dev

Site com `60c3fc84e6` (PR 1218), conta de teste criada e apagada pela jornada. Aba A sem conexão registra 60 kg, aba B registra 70 kg, as duas na série 1. Na volta da conexão da A, o serviço fica com 70 e 60, a tela da A mostra as duas, e a próxima série da B dá 3 de 3. Na versão anterior do site, a mesma jornada deixava só a da A.

## O que foi feito

- `Opening` (`SessionPages.tsx`) substitui `Loading` e `LoadError` na execução, no treino antes de começar, no resumo e no resumo já salvo.
- Sem conexão, diz "Sem conexão. Tente quando estiver online" e lê de novo sozinha quando ela volta.
- Iniciar um treino não sai sozinho na volta (`RN-APP-DADOS-005`).
- O botão passa de "Continuar" a "Tentar de novo". Nenhum requisito nem protótipo citava o texto antigo, e o novo já estava no catálogo.

## O que os testes pegaram

A primeira versão perdia um caso: a leitura que começa sem conexão e só falha depois da volta ficava em "Não foi possível carregar". Apareceu como falha só na suíte inteira e virou teste próprio.
