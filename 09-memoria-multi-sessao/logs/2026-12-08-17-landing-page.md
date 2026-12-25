---
id: MEM-LOG-2026-12-08-17
iteracao: 17
status: ativo
data: 2026-12-08
executado_por: Claude (Opus 5.5), com dois agentes em paralelo (requisitos e design)
pedido: 98-prompt/2026-12-08-007-landing-page.md
atualizado: 2026-12-08
resumo: "Requisitos (módulo `06-landing-page`) e design em rascunho da landing page"
---

# Iteração 17: requisitos e design da landing page

## Pedido

O responsável pediu, usando múltiplos agentes, os requisitos e o design da landing page, numa branch baseada em `docs/revisao-holistica-de-requisitos`.

## O que foi feito

| Pasta | Mudança |
|---|---|
| `01-requisitos-funcionais/06-landing-page/` | Novo módulo (sigla `LND`, VIS-FASE-0) com 7 capacidades e 42 RF `proposto`: página inicial, recursos, conteúdo legal (privacidade, termos, exclusão de conta), consentimento de cookies, idioma e região, lista de espera (hipótese) e 404. O fallback de convite continua em `01-identidade-e-familia/convites`. |
| `05-design/telas/1-rascunho/landing-page/` | Telas `LandingInicio`, `LandingRecursos`, `LandingPrivacidade` (também termos), `LandingExcluirConta`, `Landing404`, com estados e tema claro e escuro; índice em `telas/landing-page.md`. |
| `05-design/design-system/componentes/1-rascunho/` | Componentes novos: `SiteHeader` (com o logotipo K3), `SiteFooter`, `StoreBadge`, `Accordion`. |
| `05-design/fluxos/1-rascunho/landing-page/` | Fluxo `01-visitante-ate-o-app`. |
| `08-governanca/backlog` | PQ-232 a PQ-237; EP-08 aponta para o módulo e o design. |
| `06-qualidade/rastreabilidade`, `AGENTS.md`, `04-componentes/landing-page`, catálogo de ferramentas do assistente | Registro do módulo (assistente: nenhuma ferramenta na landing, por não haver usuário autenticado). |

## Pendências

Tudo em `proposto` e `1-rascunho`. Decisões abertas: lista de espera antes do lançamento (PQ-009, PQ-232), URLs por idioma (PQ-233), contato público (PQ-234), prova social (PQ-235), "Em breve" (PQ-236), CTA por aparelho (PQ-237). Divergência a alinhar: botões do `ConsentBanner` com o mesmo peso (RF-LND-COOKIES-002) versus o preview atual do componente.
