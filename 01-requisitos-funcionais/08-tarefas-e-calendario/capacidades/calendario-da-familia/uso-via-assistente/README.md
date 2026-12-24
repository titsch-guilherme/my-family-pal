---
id: UA-TAR-CALENDARIO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `list_calendar_events` | query | Lista ou busca eventos num período, por membro | qualquer membro (dependente: os próprios e os da família toda) | nenhuma | RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-005, RF-TAR-CALENDARIO-007 |
| `create_event` | command | Cria um evento | adulto | simples | RF-TAR-CALENDARIO-002 |
| `update_event` | command | Muda um evento, com o alcance | adulto | simples | RF-TAR-CALENDARIO-003 |
| `delete_event` | command | Exclui um evento, com o alcance | adulto | simples | RF-TAR-CALENDARIO-003 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "O que temos no sábado?" | Chama `list_calendar_events` e, se fizer sentido, `list_tasks`. |
| "Marca consulta da Maya terça às 10h" | Mostra o resumo, avisa de conflito e chama `create_event` com a confirmação. |

## Permissões e limites

- Eventos de agendas conectadas entram só nas consultas, com o detalhe escolhido por quem conectou: "Só ocupado" aparece como ocupado. No acesso por MCP eles ficam de fora até a validação com o Google (decidido em 2026-12-24, TAR-P-12).
- Quem não tem permissão não recebe a ferramenta; o serviço confere de novo a cada chamada (`RN-IA-LIMITES-004`).

## O que não é feito pelo assistente

- Filtrar o calendário e ligar camadas (`RF-TAR-CALENDARIO-004` e `-006`): são escolhas de exibição do aparelho. Refeições e treinos já têm as próprias ferramentas.

## Critérios de aceite

```gherkin
Cenário: Evento com conflito
  Dado que Jessica já tem um evento às 10h
  Quando pede "marca consulta às 10h30 para mim e para a Maya"
  Então o assistente avisa do conflito no resumo
  E cria só depois da confirmação

Cenário: Agenda só com ocupado
  Dado que a agenda "Trabalho" do Guilherme está em "Só ocupado"
  Quando Jessica pergunta "o Guilherme pode às 15h?"
  Então o assistente diz que ele está ocupado, sem inventar o motivo
```
