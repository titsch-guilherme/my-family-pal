---
id: UA-LND-IDIOMA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/idioma-e-regiao, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, landing-page]
atualizado: 2026-12-08
---

# uso-via-assistente — idioma-e-regiao

## Ferramentas

**Nenhuma.** O idioma da landing é preferência do navegador de um visitante anônimo; não há usuário autenticado, conta nem contrato CQRS envolvido, e o assistente não atua na landing (motivos em [`pagina-inicial/uso-via-assistente`](../../pagina-inicial/uso-via-assistente/README.md)).

## O que se aplica ao assistente nesta capacidade

- O idioma em que o assistente conversa **dentro do app** é tratado em `04-assistente-ia` (`RNF-I18N-005`, PQ-219). A landing não muda esse comportamento: ela só passa ao `web-app` o idioma inicial (`RN-LND-IDIOMA-007`), que vale até o usuário ter preferência própria.

## O que não é feito pelo assistente

| Ação | Motivo |
|---|---|
| Trocar o idioma da landing | Preferência local do visitante, sem sessão nem contrato |

## Critérios de aceite

```gherkin
Cenário: Landing sem assistente
  Dado que o visitante troca o idioma da landing
  Então nenhuma chamada ao /agent acontece
```
