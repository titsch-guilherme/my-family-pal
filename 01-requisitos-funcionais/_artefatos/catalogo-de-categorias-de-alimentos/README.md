---
id: ART-CATEGORIAS-ALIMENTOS
status: aprovado
titulo: Catálogo de categorias de alimentos
modulos: [02-alimentacao]
requisitos: [RF-ALI-ALIMENTO-012]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 98-prompt/2026-12-12-001-alimentacao-lifesum.md]
afeta: [servico-alimentacao, app-android, app-ios, web-app, api-agente, web-admin-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-12   # revisão holística (02-alimentacao)
---

# Catálogo de categorias de alimentos

Artefato **anexo aos requisitos** do módulo [`02-alimentacao`](../../02-alimentacao/README.md). Define as 21 categorias de alimento (frutas, verduras e legumes, grãos, pães, massas, leguminosas, leite e derivados, ovos, aves, carne bovina, carne suína, peixes e frutos do mar, proteína vegetal, castanhas, óleos, molhos, petiscos, doces, bebidas, pratos prontos, outros), usadas no filtro da busca e em "excluir categorias" na geração do cardápio (`RN-ALI-ALIMENTO-015`, `RN-ALI-CARDAPIO-008`). Referência de funcionalidade: "Category" no "Create food" do Lifesum. **Rascunho.**

| Arquivo | O que é |
|---|---|
| [`catalogo-de-categorias-de-alimentos.json`](catalogo-de-categorias-de-alimentos.json) | Dados (versão `2026-12-12`) |
| [`catalogo-de-categorias-de-alimentos.schema.json`](catalogo-de-categorias-de-alimentos.schema.json) | JSON Schema (draft 2020-12) que valida o arquivo de dados |

## Conteúdo (versão `2026-12-12`)

| Seção | Conteúdo |
|---|---|
| `categories` | 21 categorias, com a ordem de exibição |

## Regras do artefato

- **Ids e chaves em inglês**; textos em mapas por idioma (`{"pt-BR": …, "en-US": …}`), como no catálogo de textos.
- O `id` de um item **nunca muda nem é reaproveitado**: registros guardam o id. Para tirar um item das opções, use `status: inactive` quando o item tiver status.
- Mudanças passam pela revisão do módulo 02 como qualquer requisito. A `version` é a data da última mudança.
- Validação: `python3 -I -c "import json,jsonschema; jsonschema.validate(json.load(open('catalogo-de-categorias-de-alimentos.json')), json.load(open('catalogo-de-categorias-de-alimentos.schema.json')))"`.
