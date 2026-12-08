---
id: CAP-LND-COOKIES
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/02-por-componente/landing-page]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
---

# consentimento-de-cookies

## Resumo

Na primeira visita, a landing pergunta ao visitante se ele aceita a medição de uso (Google Analytics 4). Nada que não seja essencial é carregado antes da resposta, recusar é tão fácil quanto aceitar e a escolha pode ser revista a qualquer momento pelo rodapé. A landing funciona por completo sem consentimento. Aviso próprio, escolha válida por 12 meses e compartilhada com o `web-app` na mesma origem (decidido em 2026-12-08, LND-P-10, PQ-201).

## Atores

Visitante.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-LND-COOKIES-001 | Aviso de cookies na primeira visita | `RNF-PRIV-014`; `RNF-LANDING-PRIV-001` | aprovado |
| RF-LND-COOKIES-002 | Aceitar ou recusar com o mesmo esforço | `RNF-PRIV-014` | aprovado |
| RF-LND-COOKIES-003 | Medição só depois do consentimento | `RNF-OBS-009`; `RNF-LANDING-PRIV-001`; decisão do responsável (GA4, 2026-12-07) | aprovado |
| RF-LND-COOKIES-004 | Rever a escolha pelo rodapé | pedido; `RNF-PRIV-014` (revogável) | aprovado |
| RF-LND-COOKIES-005 | Escolha lembrada e renovada | (decidido em 2026-12-08, LND-P-10) | proposto |
| RF-LND-COOKIES-006 | Landing completa sem consentimento | `RNF-PRIV-014`; `RNF-LANDING-ESCAL-001` | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: o aviso e o painel de preferências aparecem sobre qualquer página; o estado de referência é desenhado em `05-design/telas/2-em-revisao/landing-page/LandingInicio/` (estado do aviso de cookies a definir pelo design).
- RNF: `RNF-PRIV-014`, `RNF-OBS-009`, `RNF-PRIV-008`, `RNF-LANDING-PRIV-001`, `RNF-LANDING-MANUT-001`, `RNF-LANDING-USAB-001`.
- Arquitetura: [`03-arquitetura/02-por-componente/landing-page`](../../../../03-arquitetura/02-por-componente/landing-page/README.md) (GA4 com Consent Mode v2, CSP); ADR-0012, ADR-0014.
- Validação: `06-qualidade/validacoes/06-landing-page/consentimento-de-cookies/`.
