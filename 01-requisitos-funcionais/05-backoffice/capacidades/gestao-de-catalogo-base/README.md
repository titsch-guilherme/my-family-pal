---
id: CAP-BKO-CATBASE
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [web-admin-app, servico-alimentacao]
atualizado: 2026-12-07
---

# gestao-de-catalogo-base

## Resumo

Curadoria do **catálogo base de alimentos** (banco pré-cadastrado, com código de barras) usado por todas as famílias: criar, editar, desativar e importar itens, revisar sugestões vindas das famílias e consultar o histórico de alterações. Quem usa: o **curador de catálogo** e o administrador da plataforma.

## Atores

Operador (papéis Curador de catálogo e Administrador da plataforma; Suporte só consulta). Os efeitos chegam às famílias pela capacidade `01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos`.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-CATBASE-001 | Listar e buscar itens do catálogo base | pedido (iteração 1: "banco de dados de alimentos pre cadastrados") | rascunho |
| RF-BKO-CATBASE-002 | Criar item do catálogo base | derivado | rascunho |
| RF-BKO-CATBASE-003 | Editar item do catálogo base | derivado; [sugestão BKO-P-03] | rascunho |
| RF-BKO-CATBASE-004 | Desativar e reativar item | derivado | rascunho |
| RF-BKO-CATBASE-005 | Importar itens em lote | [sugestão BKO-P-02] | rascunho |
| RF-BKO-CATBASE-006 | Revisar sugestões de produtos das famílias | [sugestão BKO-P-04] | rascunho |
| RF-BKO-CATBASE-007 | Histórico de alterações do item | derivado | rascunho |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Consumidor: `01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos` (`RN-ALI-ALIMENTO-001`, `-003`, `-006`, `-008`) e `catalogo-de-receitas`.
- RNF: `02-requisitos-nao-funcionais/01-sistema/seguranca` (acesso de operadores), `02-requisitos-nao-funcionais/02-por-componente/web-admin-app`.
- Arquitetura: `03-arquitetura/01-sistema/06-integracoes` (fonte dos dados do catálogo base).
- Perguntas em aberto: `BKO-P-01` a `BKO-P-04` no [README do módulo](../../README.md#perguntas-em-aberto) e `ALI-P-12`, `ALI-P-13`.
