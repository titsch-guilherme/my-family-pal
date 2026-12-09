---
id: UA-LND-RECURSOS
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/recursos, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, landing-page]
atualizado: 2026-12-08
---

# uso-via-assistente — recursos

## Ferramentas

**Nenhuma.** O assistente não atua na landing. A página de recursos é pública, sem sessão, e só apresenta conteúdo; o assistente age sempre com as capacidades de um usuário autenticado (`RF-IA-LIMITES-001`, ADR-0017) e aqui não há usuário nem dado da família para operar. Motivos completos em [`pagina-inicial/uso-via-assistente`](../../pagina-inicial/uso-via-assistente/README.md).

## O que se aplica ao assistente nesta capacidade

- A seção "Assistente" (`RF-LND-RECURSOS-005`) é **descrição** do assistente do app. Cada exemplo publicado precisa corresponder a uma ferramenta em produção no [catálogo de ferramentas](../../../../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md), com o nível de confirmação que o catálogo define (`RN-LND-RECURSOS-005`).
- Mudança no catálogo (ferramenta nova, retirada ou com outra confirmação) pede revisão dos exemplos desta página.

## O que não é feito pelo assistente

| Ação | Motivo |
|---|---|
| Demonstrar o assistente ao vivo para visitantes | Sem usuário autenticado; uso anônimo do LLM fora do teto de custo por família |

## Critérios de aceite

```gherkin
Cenário: Exemplo com confirmação
  Dado que a página mostra o exemplo "Cancela o convite do Pedro"
  Então o exemplo mostra o pedido de confirmação antes da ação, como define a ferramenta cancel_invite no catálogo

Cenário: Página sem assistente
  Então a página de recursos não oferece conversa com o assistente
```
