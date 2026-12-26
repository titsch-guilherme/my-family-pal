---
id: CAP-ALI-ALIMENTO
status: aprovado   # aprovado na r03 (2026-12-13)
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/_arquivo/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-26
---

# catalogo-de-alimentos

## Resumo

Banco de alimentos usado nas receitas: o **catálogo base** (pré-cadastrado e mantido pela equipe do produto), com busca por nome e por **código de barras**, e os **alimentos próprios** da família. Cada alimento traz valores de calorias e macros por 100 g e uma porção padrão.

## Atores

Administrador, membro adulto (cadastram e editam), dependente com conta vinculada (só consulta), assistente. Operador mantém o catálogo base em `01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base`.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-ALI-ALIMENTO-001 | Buscar alimento por nome | pedido (iteração 1), protótipo `Alimento` | aprovado |
| RF-ALI-ALIMENTO-002 | Buscar alimento por código de barras | pedido (iteração 1), protótipo `Alimento` | aprovado |
| RF-ALI-ALIMENTO-003 | Ver detalhes do alimento | protótipo `Alimento` | aprovado |
| RF-ALI-ALIMENTO-004 | Adicionar alimento do catálogo base ao catálogo da família | protótipo `Alimento`; (decidido em 2026-12-12, ALI-P-13) | aprovado |
| RF-ALI-ALIMENTO-005 | Cadastrar alimento próprio | pedido (iteração 1) | aprovado |
| RF-ALI-ALIMENTO-006 | Editar alimento próprio | derivado | aprovado |
| RF-ALI-ALIMENTO-007 | Excluir alimento próprio | derivado | aprovado |
| RF-ALI-ALIMENTO-008 | Código de barras não encontrado | derivado de RF-ALI-ALIMENTO-002 | aprovado |
| RF-ALI-ALIMENTO-009 | Catálogo base somente leitura para a família | derivado; (decidido em 2026-12-12, ALI-P-13) | aprovado |
| RF-ALI-ALIMENTO-010 | Medidas do alimento ("Quanto?") | referência Lifesum (fatia, colher, porção padrão, gramas); (decidido em 2026-12-12, ALI-P-28) | aprovado |
| RF-ALI-ALIMENTO-011 | Alimento líquido em mililitros | referência Lifesum ("grams (g)" ou "milliliter (ml)") | aprovado |
| RF-ALI-ALIMENTO-012 | Categoria do alimento | referência Lifesum ("Category") | aprovado |
| RF-ALI-ALIMENTO-013 | Informação nutricional completa | referência Lifesum ("Nutritional information"); (decidido em 2026-12-12, ALI-P-27) | aprovado |
| RF-ALI-ALIMENTO-014 | Distribuição das calorias por macro | referência Lifesum (anéis de carboidrato, proteína e gordura em %) | aprovado |
| RF-ALI-ALIMENTO-015 | Selo de alimento verificado | referência Lifesum ("Verified by …"); (decidido em 2026-12-12, ALI-P-32) | aprovado |
| RF-ALI-ALIMENTO-016 | Cadastrar alimento com os valores de uma porção do rótulo | referência Lifesum ("Create food" em etapas: informações básicas, porção, valores); (decidido em 2026-12-12, ALI-P-28) | aprovado |
| RF-ALI-ALIMENTO-017 | Gerar o catálogo inicial de alimentos e aplicá-lo no deploy | (decidido em 2026-12-12, revisão r02 do módulo 02, ADR-0046; revisto em 2026-12-14, ADR-0074) | aprovado |
| RF-ALI-ALIMENTO-018 | Cadastrar alimento composto | feedback ALI-06; (decidido em 2026-12-19, resposta 3A da rodada r18) | aprovado |
| RF-ALI-ALIMENTO-019 | Refeições em que o alimento entra no cardápio | feedback ALI-06; (decidido em 2026-12-19, rodada r19 do 02: "falta adicionar em quais refeições um alimento pode ser adicionado no cardápio, tanto para alimentos pre cadastrados quanto alimentos da família, e alimentos compostos") | aprovado |
| RF-ALI-ALIMENTO-020 | Usar um produto de marca do Open Food Facts | feedback CAR-02; ADR-0046 | aprovado |
| RF-ALI-ALIMENTO-021 | Dividir o alimento composto em porções | pedido do responsável em 2026-12-25 | aprovado |
| RF-ALI-ALIMENTO-022 | Escolher o ingrediente do alimento composto pelo código de barras | pedido do responsável em 2026-12-26 | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/_arquivo/0-prototipo-inicial/Alimento.dc.html` (aba Alimentos).
- Usado por: `01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas` (ingredientes).
- Curadoria: `01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base`.
- RNF: `02-requisitos-nao-funcionais/01-sistema/desempenho` (busca), `02-requisitos-nao-funcionais/02-por-componente/app-android` e `app-ios` (acesso à câmera para leitura do código).
- Arquitetura: `03-arquitetura/01-sistema/06-integracoes` (fonte do catálogo base).
- Artefatos: `_artefatos/catalogo-de-medidas-de-porcao`, `_artefatos/catalogo-de-categorias-de-alimentos`, `_artefatos/catalogo-de-nutrientes`, `_artefatos/catalogo-de-restricoes-alimentares` (alérgenos do alimento, `RF-ALI-RESTRICAO-006`).
- Perguntas em aberto: `ALI-P-27`, `ALI-P-28`, `ALI-P-32`, `ALI-P-09`, `ALI-P-12`, `ALI-P-13`, `ALI-P-14` no [README do módulo](../../README.md#perguntas-em-aberto).
