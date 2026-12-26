---
id: CAP-ALI-RECEITA
status: aprovado   # aprovado na r03 (2026-12-13)
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/_arquivo/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-26
---

# catalogo-de-receitas

## Resumo

Catálogo de receitas da família: cada receita tem as refeições em que se aplica, tempo de preparo, número de porções, ingredientes (alimentos com quantidade) e modo de preparo. Calorias e macros por porção são **sempre calculados** a partir dos ingredientes. O catálogo é a base do [cardápio semanal](../cardapio-semanal/README.md).

## Atores

Administrador e membro adulto (criam, editam, excluem), dependente com conta vinculada (só consulta), assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-ALI-RECEITA-001 | Listar e buscar receitas da família | protótipo `Receitas` | aprovado |
| RF-ALI-RECEITA-002 | Ver receita | protótipo `Receitas` | aprovado |
| RF-ALI-RECEITA-003 | Criar receita | pedido (iteração 1) | aprovado |
| RF-ALI-RECEITA-004 | Editar receita | derivado; (decidido em 2026-12-12, ALI-P-10) | aprovado |
| RF-ALI-RECEITA-005 | Excluir receita | derivado; (decidido em 2026-12-12, ALI-P-10) | aprovado |
| RF-ALI-RECEITA-006 | Macros calculados da receita | pedido (iteração 1), protótipo `Receitas` | aprovado |
| RF-ALI-RECEITA-008 | Ingrediente numa medida do alimento | referência Lifesum ("0.5 tablespoon (15 ml)"); (decidido em 2026-12-12, ALI-P-28) | aprovado |
| RF-ALI-RECEITA-009 | Valores por ingrediente e nutrientes por porção | referência Lifesum ("Meal content (per serving)", "Nutritional information (per serving)"); (decidido em 2026-12-12, ALI-P-27) | aprovado |
| RF-ALI-RECEITA-010 | Ver as receitas do app e adicionar à família | feedback CAR-04 (`BL-ALI-CARGA-02`, DEC-521) | aprovado |
| RF-ALI-RECEITA-011 | Gerar o catálogo base de receitas e aplicá-lo no deploy | feedback CAR-04 (`BL-ALI-CARGA-02`, DEC-521, ADR-0074) | aprovado |
| RF-ALI-RECEITA-012 | Marcar um ingrediente como flexível | feedback ALI-09 (pedido do responsável em 2026-12-22) | aprovado |
| RF-ALI-RECEITA-013 | Escolher o ingrediente pelo código de barras | pedido do responsável em 2026-12-26 | proposto |

## Backlog

| ID | Item | Origem |
|---|---|---|
| BL-ALI-RECEITA-01 | **Foto da receita** (galeria ou câmera): era o `RF-ALI-RECEITA-007` e a regra `RN-ALI-RECEITA-009`. | (adiado em 2026-12-12, revisão r02 do módulo 02: "adiar impl do requisito de foto da receita") |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/_arquivo/0-prototipo-inicial/Receitas.dc.html` (aba Receitas).
- Depende de: `01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos` (ingredientes).
- Usada por: `01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal`.
- RNF: `02-requisitos-nao-funcionais/01-sistema/desempenho`, `usabilidade-e-acessibilidade`.
- Perguntas em aberto: `ALI-P-09`, `ALI-P-10`, `ALI-P-11` no [README do módulo](../../README.md#perguntas-em-aberto).
