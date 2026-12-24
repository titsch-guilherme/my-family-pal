---
id: UA-TAR-AGENDA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

**Nenhuma.** As conexões são feitas só pela interface.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Conecta minha agenda do Google" | Explica que a conexão é feita em "Agendas conectadas" e oferece o caminho. |
| "Por que a agenda da escola não atualiza?" | Leva a "Agendas conectadas", onde está o motivo e como resolver. |

## Permissões e limites

- O assistente não recebe links, contas nem o estado das conexões.
- Quem não tem permissão não recebe a ferramenta; o serviço confere de novo a cada chamada (`RN-IA-LIMITES-004`).

## O que não é feito pelo assistente

- Conectar, escolher, reconectar e desconectar: a autorização acontece na tela do provedor e o link da agenda é um segredo, que não deve passar pela conversa.

## Critérios de aceite

```gherkin
Cenário: Pedido para conectar
  Quando Jessica pede ao assistente para conectar o iCloud
  Então ele explica onde fazer e oferece o caminho
  E não pede o link nem a senha na conversa
```
