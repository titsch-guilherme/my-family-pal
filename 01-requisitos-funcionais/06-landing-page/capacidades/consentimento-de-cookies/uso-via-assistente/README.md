---
id: UA-LND-COOKIES
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/consentimento-de-cookies, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, landing-page]
atualizado: 2026-12-08
---

# uso-via-assistente — consentimento-de-cookies

## Ferramentas

**Nenhuma.** A escolha de cookies é uma preferência do navegador de um visitante anônimo, guardada no próprio navegador, sem conta e sem serviço CQRS por trás. O assistente age só com as capacidades de um usuário autenticado e por contratos CQRS publicados (invariante 4, ADR-0017), então não tem como ler nem alterar essa escolha. Motivos gerais em [`pagina-inicial/uso-via-assistente`](../../pagina-inicial/uso-via-assistente/README.md).

## O que não é feito pelo assistente

| Ação | Motivo |
|---|---|
| Dar ou retirar o consentimento de cookies | Consentimento é ato do próprio visitante no navegador dele (`RNF-PRIV-014`); não pode ser delegado a um agente nem existe contrato para isso |
| Consultar dados de medição da landing | Medição é da equipe do produto, sem dado por família; fora das permissões de qualquer usuário do app |

## Critérios de aceite

```gherkin
Cenário: Pedido ao assistente no app
  Dado que um usuário do app pede ao assistente "desliga os cookies do site"
  Então o assistente explica que a escolha é feita em "Preferências de cookies", no rodapé do site
  E não executa nenhuma ação
```
