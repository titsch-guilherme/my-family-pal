---
id: UA-LND-LEGAL
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, landing-page]
atualizado: 2026-12-08
---

# uso-via-assistente — conteudo-legal

## Ferramentas

**Nenhuma nova.** As páginas legais são públicas e só de leitura, sem usuário autenticado; o assistente não atua na landing (motivos em [`pagina-inicial/uso-via-assistente`](../../pagina-inicial/uso-via-assistente/README.md)).

## O que se aplica ao assistente nesta capacidade

- **Excluir conta:** a exclusão continua sendo feita só pela interface, com reautenticação e confirmação reforçada; o assistente do app explica onde fica, mas não executa (`01-identidade-e-familia/capacidades/autenticacao-google/uso-via-assistente`, PQ-030, PQ-041). A página pública de exclusão não muda esse limite.
- **Textos legais no app:** se o usuário do app pedir ao assistente a política ou os termos, vale o que o módulo `04-assistente-ia` definir; este módulo só fornece os endereços estáveis (`RF-LND-LEGAL-005`) que qualquer canal pode linkar.

## O que não é feito pelo assistente

| Ação | Motivo |
|---|---|
| Aceitar termos em nome do usuário | O aceite é ato pessoal e registrado na interface (`RF-IDF-AUTH-011`) |
| Executar a exclusão a partir da página pública | A página pública não tem sessão nem assistente; a exclusão exige o fluxo autenticado de `RF-IDF-AUTH-010` |

## Critérios de aceite

```gherkin
Cenário: Página legal sem assistente
  Dado que a pessoa está em /privacidade/, /termos/ ou /excluir-conta/
  Então nenhuma conversa com o assistente é oferecida
```
