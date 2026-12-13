---
id: ART-RESTRICOES
status: aprovado
titulo: Catálogo de restrições alimentares
modulos: [02-alimentacao]
requisitos: [RF-ALI-RESTRICAO-*, RF-ALI-DIARIO-003, RF-ALI-ALIMENTO-003]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 98-prompt/2026-12-12-001-alimentacao-lifesum.md]
afeta: [servico-alimentacao, app-android, app-ios, web-app, api-agente, web-admin-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-12   # revisão holística (02-alimentacao)
---

# Catálogo de restrições alimentares

Artefato **anexo aos requisitos** do módulo [`02-alimentacao`](../../02-alimentacao/README.md). Define as **dietas** (vegetariana, vegana, pescetariana), o que cada uma exclui, os **alérgenos** que um alimento pode conter e as **alergias e intolerâncias** que um membro pode ter, cada uma ligada aos alérgenos (`RN-ALI-RESTRICAO-001`, `-002`). Referência de funcionalidade: "Dietary needs & preferences" do Lifesum; a lista de alérgenos segue os nove alérgenos principais dos EUA (`usMajor: true`: leite, ovo, peixe, crustáceos, castanhas e nozes, amendoim, trigo, soja e gergelim), mais moluscos e cereais com glúten. **Rascunho, (decidido em 2026-12-12, ALI-P-26).**

| Arquivo | O que é |
|---|---|
| [`catalogo-de-restricoes-alimentares.json`](catalogo-de-restricoes-alimentares.json) | Dados (versão `2026-12-12`) |
| [`catalogo-de-restricoes-alimentares.schema.json`](catalogo-de-restricoes-alimentares.schema.json) | JSON Schema (draft 2020-12) que valida o arquivo de dados |

## Conteúdo (versão `2026-12-12`)

| Seção | Conteúdo |
|---|---|
| `allergens` | 11 alérgenos, com `usMajor` |
| `dietExclusions` | Grupos que uma dieta pode excluir (carnes, aves, peixes, frutos do mar, leite e derivados, ovos, mel) |
| `diets` | 3 dietas e o que cada uma exclui |
| `restrictions` | 11 alergias e intolerâncias do membro, cada uma com os alérgenos que dispara (intolerância à lactose → leite; glúten → trigo e cereais com glúten) |

## Regras do artefato

- **Ids e chaves em inglês**; textos em mapas por idioma (`{"pt-BR": …, "en-US": …}`), como no catálogo de textos.
- O `id` de um item **nunca muda nem é reaproveitado**: registros guardam o id. Para tirar um item das opções, use `status: inactive` quando o item tiver status.
- Mudanças passam pela revisão do módulo 02 como qualquer requisito. A `version` é a data da última mudança.
- Validação: `python3 -I -c "import json,jsonschema; jsonschema.validate(json.load(open('catalogo-de-restricoes-alimentares.json')), json.load(open('catalogo-de-restricoes-alimentares.schema.json')))"`.
