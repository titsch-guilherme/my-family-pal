---
id: CAP-LND-LEGAL
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page, 01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade]
afeta: [landing-page, web-app, app-android, app-ios]
atualizado: 2026-12-08
---

# conteudo-legal

## Resumo

A landing é a casa pública da **Política de privacidade** (`/privacy/`), dos **Termos de uso** (`/terms/`) e da **página de exclusão de conta** (`/delete-account/`), exigida pelas lojas (PQ-180). Os apps, o fluxo de aceite no primeiro acesso (`RF-IDF-AUTH-011`), o aviso ao marcar um dependente (`RF-IDF-CONVITE-001`) e as fichas das lojas apontam para esses endereços. Os textos finais estão a definir pelo responsável (PQ-179, PQ-205) e a validação jurídica está adiada (PQ-050, `ADI-009`).

A exclusão em si **não** acontece na landing: a página explica o caminho e leva ao fluxo autenticado de `RF-IDF-AUTH-010`.

## Atores

Visitante, usuário existente, responsável por dependente, lojas (Google Play e App Store), equipe do produto.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-LND-LEGAL-001 | Política de privacidade pública | `RNF-PRIV-011`; PQ-051; (decidido em 2026-12-08, LND-P-08) | proposto |
| RF-LND-LEGAL-002 | Termos de uso públicos | `RNF-PRIV-011`; PQ-051; (decidido em 2026-12-08, LND-P-08) | proposto |
| RF-LND-LEGAL-003 | Versão e data de vigência dos textos legais | `RF-IDF-AUTH-011`; `RN-IDF-AUTH-011` | aprovado |
| RF-LND-LEGAL-004 | Página pública de exclusão de conta | PQ-180; `RF-IDF-AUTH-010`; (decidido em 2026-12-08, LND-P-13, LND-P-03) | proposto |
| RF-LND-LEGAL-005 | Endereços legais estáveis para apps e lojas | PQ-180; `RNF-PRIV-011` | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/telas/2-em-revisao/landing-page/LandingPrivacidade/` (modelo também para Termos de uso) e `05-design/telas/2-em-revisao/landing-page/LandingExcluirConta/`.
- RNF: `RNF-PRIV-006` (exclusão), `RNF-PRIV-011` (termos e política), `RNF-PRIV-012` (canal do titular), `RNF-PRIV-016` (COPPA), `RNF-LANDING-SEO-001`, `RNF-LANDING-USAB-001` em [`privacidade-e-conformidade`](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) e [`landing-page`](../../../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md).
- Requisitos ligados: `RF-IDF-AUTH-010` (excluir conta), `RF-IDF-AUTH-011` (aceite), `RF-IDF-CONVITE-001` (aviso de dependente), `RF-IDF-FAMILIA-007` (remover perfil de dependente).
- Arquitetura: [`03-arquitetura/02-por-componente/landing-page`](../../../../03-arquitetura/02-por-componente/landing-page/README.md) ("Lojas: página pública de exclusão de conta").
- Validação: `06-qualidade/validacoes/06-landing-page/conteudo-legal/`.
