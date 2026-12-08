---
id: CAP-LND-INEXISTENTE
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page, 02-requisitos-nao-funcionais/02-por-componente/landing-page]
afeta: [landing-page]
atualizado: 2026-12-08
---

# pagina-nao-encontrada

## Resumo

Quem abre um endereço que não existe na landing (link antigo, erro de digitação) vê uma página 404 própria, com a marca, no idioma certo e com caminhos de volta, em vez de uma página de erro genérica. Os endereços reservados a outros componentes (`/app`, `/api`, `/agent`, `/invite/`, `/.well-known/`) não caem neste 404 (`RNF-LANDING-COMPAT-001`).

## Atores

Visitante.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-LND-INEXISTENTE-001 | Página 404 própria com caminhos de volta | pedido (iteração 2026-12-08); `RNF-LANDING-COMPAT-001` | proposto |
| RF-LND-INEXISTENTE-002 | Endereços reservados não usam o 404 da landing | `RNF-LANDING-COMPAT-001`; ADR-0003; ADR-0023 | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/telas/2-em-revisao/landing-page/Landing404/`.
- RNF: `RNF-LANDING-COMPAT-001`, `RNF-LANDING-SEO-001`, `RNF-LANDING-I18N-001`.
- Arquitetura: ADR-0003 (roteamento por path), [`03-arquitetura/02-por-componente/landing-page`](../../../../03-arquitetura/02-por-componente/landing-page/README.md).
- Validação: `06-qualidade/validacoes/06-landing-page/pagina-nao-encontrada/`.
