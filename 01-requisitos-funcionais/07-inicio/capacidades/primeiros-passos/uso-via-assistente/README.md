---
id: UA-INI-PASSOS
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-10
---

# uso-via-assistente

## Ferramentas

**Nenhuma nova.** Os primeiros passos só levam a ações que já são ferramentas dos módulos donos (`create_invite`, `add_dependent_member`, `create_recipe`, `create_workout`). Dispensar a área é uma preferência de interface, sem efeito nos dados da família.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Por onde eu começo?" | O assistente sugere os mesmos passos que faltam no Início (lidos pelas ferramentas de consulta dos módulos) e oferece fazer cada um pela conversa, com a confirmação de cada ferramenta |
| "Convida a Jessica" | Segue o uso via assistente de `convites` (módulo 01); depois disso, "Adicionar membros" sai do Início |

## O que não é feito pelo assistente

- Dispensar os primeiros passos: é uma escolha de exibição da própria tela, feita no Início.

## Critérios de aceite

```gherkin
Cenário: Passo feito pelo assistente sai do Início
  Dado que o Início mostra "Cadastrar a primeira receita"
  Quando o Guilherme pede ao assistente para criar a receita "Panqueca de banana" e confirma
  Então, ao voltar ao Início, "Cadastrar a primeira receita" não aparece mais
```
