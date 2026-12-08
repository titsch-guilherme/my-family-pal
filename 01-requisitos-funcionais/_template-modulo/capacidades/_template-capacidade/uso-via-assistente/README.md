---
id: UA-XXX-CAP                  # UA-<SIGLA>-<CAP>
status: rascunho
deriva_de: [01-requisitos-funcionais/NN-modulo/capacidades/<capacidade>, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: AAAA-MM-DD
---

# uso-via-assistente

Como a capacidade é usada pelo assistente (premissa AI Native, invariante 5 do `AGENTS.md`). Obrigatório para toda capacidade.

## Regras de escrita

- O assistente age **com as capacidades do usuário autenticado no chat**: só oferece o que esse usuário poderia fazer pela interface (ver `01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites`).
- Liste cada ferramenta com nome em inglês (`snake_case`), tipo (query ou command), quem pode usar e se exige confirmação. Registre a mesma ferramenta no catálogo `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`.
- Se algo **não** pode ser feito pelo assistente, diga explicitamente e por quê.
- Níveis de confirmação: **nenhuma**, **simples** (resumo + botão Confirmar) e **reforçada** (ação destrutiva ou irreversível; resumo do impacto + botão de ação destrutiva). Definição em `RF-IA-LIMITES-004`.

---

## Modelo

~~~markdown
## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `verb_object` | command / query | ... | administrador / qualquer membro / responsável pelo dependente | nenhuma / simples / reforçada | RF-... |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "..." | Chama `...`; mostra ...; pede confirmação ... |

## Permissões e limites
- Quem não tem permissão: a ferramenta não aparece para o assistente; se o pedido vier mesmo assim, ele explica que o usuário não pode fazer isso e onde pedir.
- Ações sobre outro membro ou dependente: ...

## O que não é feito pelo assistente
- ... (motivo)

## Critérios de aceite

```gherkin
Cenário: ...
  Dado ...
  Quando ...
  Então ...
```
~~~
