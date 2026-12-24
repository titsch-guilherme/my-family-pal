---
id: UA-TAR-MODELO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `list_task_templates` | query | Lista os modelos da caixa | adulto | nenhuma | RF-TAR-MODELO-002 |
| `create_task_from_template` | command | Cria uma tarefa a partir de um modelo | adulto | simples | RF-TAR-MODELO-002 |
| `save_task_template` | command | Guarda uma tarefa como modelo | adulto | nenhuma | RF-TAR-MODELO-001 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Usa o modelo da mala da escola para amanhã, para a Maya" | Mostra o resumo e chama `create_task_from_template` com a confirmação. |

## Permissões e limites

- Dependente com conta não vê a caixa.
- Quem não tem permissão não recebe a ferramenta; o serviço confere de novo a cada chamada (`RN-IA-LIMITES-004`).

## O que não é feito pelo assistente

- Mudar e excluir modelos (`RF-TAR-MODELO-003`): pouco frequentes e melhores de fazer vendo a caixa.

## Critérios de aceite

```gherkin
Cenário: Usar um modelo por pedido
  Dado que a caixa tem "Preparar a mala da escola"
  Quando Jessica pede para usar esse modelo amanhã para a Maya
  Então o assistente mostra a tarefa preenchida
  E só cria depois da confirmação
```
