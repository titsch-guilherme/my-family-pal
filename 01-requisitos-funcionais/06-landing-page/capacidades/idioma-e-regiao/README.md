---
id: CAP-LND-IDIOMA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page, 02-requisitos-nao-funcionais/01-sistema/internacionalizacao, 02-requisitos-nao-funcionais/02-por-componente/landing-page]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
---

# idioma-e-regiao

## Resumo

A landing existe em inglês dos EUA (en-US, idioma padrão, mercado primário) e português do Brasil (pt-BR), decisão de 2026-12-07 (PQ-147, `VIS-PQ-04`). Cada página tem um endereço por idioma, os buscadores recebem a indicação das versões (`hreflang`) e o visitante pode trocar de idioma a qualquer momento. Os endereços são **em inglês**: en-US sem prefixo e pt-BR sob `/pt-br/` com os mesmos slugs (`/features/` e `/pt-br/features/`), sem redirecionamento automático pelo idioma do navegador (decidido em 2026-12-08, LND-P-02, PQ-233; URLs em inglês por decisão do responsável na r01, `RNF-I18N-010`). en-US é o idioma padrão e primário e o nome do produto não é traduzido (decidido em 2026-12-08, LND-P-12, PQ-004).

"Região" aqui cobre só o que muda por mercado na landing: selos e links das lojas no idioma da página e formatos de data. Preço, moeda e disponibilidade por país ficam fora (PQ-003).

## Atores

Visitante, buscadores.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-LND-IDIOMA-001 | Todo o conteúdo em en-US e pt-BR | (decidido em 2026-12-07, PQ-147); `RNF-I18N-001` | aprovado |
| RF-LND-IDIOMA-002 | Idioma da primeira visita | (decidido em 2026-12-08, LND-P-02, LND-P-12) | proposto |
| RF-LND-IDIOMA-003 | Trocar o idioma na mesma página | pedido | proposto |
| RF-LND-IDIOMA-004 | Endereço por idioma e indicação aos buscadores | `RNF-LANDING-I18N-001`; (decidido em 2026-12-08, LND-P-02) | proposto |
| RF-LND-IDIOMA-005 | Idioma levado ao app | (decidido em 2026-12-08, LND-P-02); PQ-211 | proposto |
| RF-LND-IDIOMA-006 | Selos das lojas e formatos por idioma | `RNF-I18N-003` | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: troca de idioma no cabeçalho e no rodapé de todas as telas de `05-design/telas/1-rascunho/landing-page/` (referência: `LandingInicio`).
- RNF: `RNF-LANDING-I18N-001`, `RNF-LANDING-SEO-001`, `RNF-I18N-001` a `RNF-I18N-004`.
- Arquitetura: [`03-arquitetura/02-por-componente/landing-page`](../../../../03-arquitetura/02-por-componente/landing-page/README.md) (pergunta 3: forma de rota por idioma).
- Validação: `06-qualidade/validacoes/06-landing-page/idioma-e-regiao/`.
