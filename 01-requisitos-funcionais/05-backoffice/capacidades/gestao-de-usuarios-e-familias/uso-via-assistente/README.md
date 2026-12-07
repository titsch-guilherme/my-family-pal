---
id: UA-BKO-USUARIO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-usuarios-e-familias, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-07
---

# uso-via-assistente — gestao-de-usuarios-e-familias

## Ferramentas

**Nenhuma.** O assistente atende o usuário da família, não o operador (`IA-P-12`). Operadores não usam o assistente, e funções de suporte e administração de contas não são expostas a ele.

## Relação com o assistente do app

- O usuário de uma família que tem a conta bloqueada não consegue usar o assistente (a sessão foi revogada; `RN-IA-LIMITES-012`).
- O assistente não revela a existência de bloqueios, de operadores ou de outras famílias (`RN-IA-LIMITES-014`).
- Pedidos de exclusão de conta ou de dados feitos no chat são **ações só pela interface** (`RN-IA-LIMITES-006`): o assistente explica o caminho no app e, se for o caso, o contato do suporte.

## O que não é feito pelo assistente

- Bloquear, desbloquear, revogar sessões ou cancelar convites em nome de operadores.
- Informar dados de outras contas ou famílias.

## Critérios de aceite

```gherkin
Cenário: Pedido de exclusão de conta no chat
  Quando um usuário pede "apaga minha conta"
  Então o assistente explica que isso só é feito pela interface e indica o caminho

Cenário: Conta bloqueada
  Dado que o usuário foi bloqueado por um operador durante uma conversa
  Quando envia a próxima mensagem
  Então a requisição é recusada pela sessão revogada e nenhuma ferramenta é executada
```
