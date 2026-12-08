---
id: CAP-LND-RECURSOS
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap]
afeta: [landing-page]
atualizado: 2026-12-08
---

# recursos

## Resumo

A página de recursos (`/features/`) detalha o que cada módulo do produto faz para a família: família e convites, alimentação, saúde e exercícios e o assistente. Serve a quem quer mais do que o resumo da página inicial antes de baixar o app. Segue as mesmas regras de fidelidade à fase da página inicial (`RN-LND-INICIO-003`).

## Atores

Visitante.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-LND-RECURSOS-001 | Página de recursos com seções por módulo | pedido (iteração 2026-12-08); código atual `/features/` | proposto |
| RF-LND-RECURSOS-002 | Seção Família e convites | `01-identidade-e-familia` | proposto |
| RF-LND-RECURSOS-003 | Seção Alimentação | `02-alimentacao`; `VIS-FASE-1` | proposto |
| RF-LND-RECURSOS-004 | Seção Saúde e exercícios | `03-saude-e-exercicios`; `VIS-FASE-2` | proposto |
| RF-LND-RECURSOS-005 | Seção Assistente | pedido; `04-assistente-ia`; `VIS-PRI-03` | proposto |
| RF-LND-RECURSOS-006 | Chamada para obter o app no fim da página | pedido | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: tela `05-design/telas/2-em-revisao/landing-page/LandingRecursos/`; fluxo `05-design/fluxos/2-em-revisao/landing-page/01-visitante-ate-o-app/`.
- RNF: `RNF-LANDING-DESEMP-001`, `RNF-LANDING-SEO-001`, `RNF-LANDING-USAB-001`, `RNF-LANDING-I18N-001`.
- Arquitetura: [`03-arquitetura/02-por-componente/landing-page`](../../../../03-arquitetura/02-por-componente/landing-page/README.md).
- Validação: `06-qualidade/validacoes/06-landing-page/recursos/`.
