---
id: UA-INI-ATALHO
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/atalhos, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-10
---

# uso-via-assistente

## Ferramentas

**Nenhuma.** Os atalhos são uma preferência de exibição do próprio membro, sem dado da família e sem contrato CQRS.

## O que não é feito pelo assistente

- Escolher ou mudar os atalhos do Início: é feito em "Personalizar navegação", onde o membro vê o resultado na hora (mesmo motivo de `RN-APP-NAV-013`).

## Critérios de aceite

```gherkin
Cenário: Pedido para mudar os atalhos
  Quando o Guilherme pede ao assistente "põe Receitas nos atalhos do Início"
  Então o assistente explica que isso é feito em "Personalizar navegação"
  E oferece o atalho para essa tela
```
