---
id: ART-NUTRIENTES
status: aprovado
titulo: Catálogo de nutrientes
modulos: [02-alimentacao]
requisitos: [RF-ALI-ALIMENTO-013, RF-ALI-DIARIO-012, RF-ALI-RECEITA-009, RF-ALI-ALIMENTO-014]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 98-prompt/2026-12-12-001-alimentacao-lifesum.md]
afeta: [servico-alimentacao, app-android, app-ios, web-app, api-agente, web-admin-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-12   # revisão holística (02-alimentacao)
---

# Catálogo de nutrientes

Artefato **anexo aos requisitos** do módulo [`02-alimentacao`](../../02-alimentacao/README.md). Define os nutrientes que um alimento pode informar, com unidade, ordem de exibição e o "pai" na árvore (fibras e açúcares sob carboidrato; saturada, insaturada e trans sob gordura), e os fatores de energia (4/4/9 kcal por g) usados nas contas (`RN-ALI-ALIMENTO-014`, `-016`). Referência de funcionalidade: "Nutritional information" do Lifesum. `core: true` marca calorias e macros, que continuam obrigatórios; os demais são opcionais. **Rascunho, (decidido em 2026-12-12, ALI-P-27).**

| Arquivo | O que é |
|---|---|
| [`catalogo-de-nutrientes.json`](catalogo-de-nutrientes.json) | Dados (versão `2026-12-12`) |
| [`catalogo-de-nutrientes.schema.json`](catalogo-de-nutrientes.schema.json) | JSON Schema (draft 2020-12) que valida o arquivo de dados |

## Conteúdo (versão `2026-12-12`)

| Grupo | Nutrientes |
|---|---|
| Energia e macros (`core`) | Calorias (kcal), carboidrato, proteína, gordura (g) |
| Sob carboidrato | Fibras, açúcares (e, sob açúcares, açúcares adicionados) |
| Sob gordura | Saturada, insaturada, trans |
| Outros (mg) | Colesterol, sódio, potássio |

## Regras do artefato

- **Ids e chaves em inglês**; textos em mapas por idioma (`{"pt-BR": …, "en-US": …}`), como no catálogo de textos.
- O `id` de um item **nunca muda nem é reaproveitado**: registros guardam o id. Para tirar um item das opções, use `status: inactive` quando o item tiver status.
- Mudanças passam pela revisão do módulo 02 como qualquer requisito. A `version` é a data da última mudança.
- Validação: `python3 -I -c "import json,jsonschema; jsonschema.validate(json.load(open('catalogo-de-nutrientes.json')), json.load(open('catalogo-de-nutrientes.schema.json')))"`.
