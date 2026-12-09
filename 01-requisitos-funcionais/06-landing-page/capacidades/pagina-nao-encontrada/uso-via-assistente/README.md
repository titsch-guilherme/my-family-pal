---
id: UA-LND-INEXISTENTE
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-nao-encontrada, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, landing-page]
atualizado: 2026-12-08
---

# uso-via-assistente — pagina-nao-encontrada

## Ferramentas

**Nenhuma.** O 404 é uma resposta de endereço de uma página pública e sem sessão; não há usuário autenticado nem dado para o assistente operar, e o assistente não atua na landing (motivos em [`pagina-inicial/uso-via-assistente`](../../pagina-inicial/uso-via-assistente/README.md)).

## O que não é feito pelo assistente

| Ação | Motivo |
|---|---|
| Ajudar o visitante a achar a página certa por conversa | Sem usuário autenticado; os links do 404 cumprem esse papel |

## Critérios de aceite

```gherkin
Cenário: 404 sem assistente
  Dado que o visitante está no 404 da landing
  Então nenhuma conversa com o assistente é oferecida
```
