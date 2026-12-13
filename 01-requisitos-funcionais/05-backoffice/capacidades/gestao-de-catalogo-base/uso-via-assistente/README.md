---
id: UA-BKO-CATBASE
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base, 01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-13
---

# uso-via-assistente — gestao-de-catalogo-base

**Assistente da família:** só **lê** o catálogo base pelas ferramentas de alimentos do módulo 04; não altera nada aqui (IA-P-12).

**Canal de IA do backoffice (servidor MCP):**

| Ferramenta MCP | Operação da API de gestão | Papel | Confirmação |
|---|---|---|---|
| `search_base_catalog` | `QRY-AdminSearchBaseFoods` | todos | — |
| `get_base_food` | `QRY-AdminGetBaseFood` (com histórico) | todos | — |
| `update_base_food` | `CMD-AdminUpdateBaseFood` | Curador, Admin | duas etapas |
| `submit_catalog_batch` | `CMD-AdminSubmitCatalogBatch` (gera a prévia) | Curador, Admin | a própria prévia é a primeira etapa |
| `get_catalog_batch` | `QRY-AdminGetCatalogBatch` (estado, resumo, relatório) | Curador, Admin, Leitura | — |
| `apply_catalog_batch` | `CMD-AdminApplyCatalogBatch` | Curador, Admin | segunda etapa (id da prévia) |
| `undo_catalog_batch` | `CMD-AdminUndoCatalogBatch` (gera a prévia do desfazer) | Curador, Admin | duas etapas |
| `list_food_suggestions` / `review_food_suggestions` | `QRY-AdminListFoodSuggestions` / `CMD-AdminReviewFoodSuggestions` | Curador, Admin | duas etapas |

O cliente MCP pode enviar o lote como conteúdo (até 10.000 linhas) ou como um arquivo já enviado; o resultado longo (relatório) volta como recurso para download, não no texto da conversa. Nomes provisórios até o catálogo administrativo (ADR-0061). Exemplo de pedido: "desativa estes 300 códigos, produtos descontinuados" → `submit_catalog_batch` → resumo da prévia → "aplicar" → `apply_catalog_batch`.
