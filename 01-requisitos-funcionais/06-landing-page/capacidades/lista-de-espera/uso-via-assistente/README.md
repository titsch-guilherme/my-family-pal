---
id: UA-LND-ESPERA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, landing-page]
atualizado: 2026-12-08
---

# uso-via-assistente — lista-de-espera

## Ferramentas

**Nenhuma.** A lista de espera atende pessoas que **ainda não têm conta** e só existe antes do lançamento do app, quando também não há assistente em uso pelas famílias. O assistente age com as capacidades de um usuário autenticado (invariante 4, `RF-IA-LIMITES-001`), e quem está na lista não tem identidade no produto. Motivos gerais em [`pagina-inicial/uso-via-assistente`](../../pagina-inicial/uso-via-assistente/README.md).

## O que não é feito pelo assistente

| Ação | Motivo |
|---|---|
| Inscrever alguém na lista ou consultar a lista | Sem usuário autenticado; inscrever outra pessoa contraria o consentimento do próprio dono do e-mail (`RN-LND-ESPERA-005`) |
| Disparar o aviso de lançamento | Operação da equipe do produto, fora do app da família |

## Critérios de aceite

```gherkin
Cenário: Lista de espera sem assistente
  Dado que a landing está no modo lista de espera
  Então a inscrição acontece só pelo formulário da landing
  E nenhuma ferramenta do assistente lê ou altera a lista
```
